import { createHmac, timingSafeEqual } from "node:crypto";
import {
  generateRegistrationOptions,
  verifyRegistrationResponse,
  generateAuthenticationOptions,
  verifyAuthenticationResponse,
} from "@simplewebauthn/server";
import { isoBase64URL } from "@simplewebauthn/server/helpers";
import type {
  RegistrationResponseJSON,
  AuthenticationResponseJSON,
  AuthenticatorTransportFuture,
} from "@simplewebauthn/types";
import { prisma } from "@/lib/db";
import { appBaseUrl } from "@/lib/email";

// Passkeys (fingerprint / Face ID / security key), bolted onto the existing
// adapter-less JWT auth as a second Credentials provider (see src/lib/auth.ts)
// rather than Auth.js's built-in WebAuthn provider, which requires a full
// database adapter this app doesn't have. The challenge round-trip here is
// stateless — signed into a short-lived token, same HMAC pattern as
// src/lib/passwordReset.ts — since Vercel's serverless runtime can't hold
// in-memory state between the "generate options" and "verify" requests.

const RP_NAME = "Guardia";
const CHALLENGE_TTL_MS = 2 * 60 * 1000;

function secret(): string {
  const s = process.env.AUTH_SECRET;
  if (!s) throw new Error("AUTH_SECRET is required to sign WebAuthn challenges");
  return s;
}

/** The WebAuthn relying-party id (bare hostname) and origin, from the same
 *  APP_URL/VERCEL_* resolution the rest of the app uses (see appBaseUrl in
 *  src/lib/email.ts) — a passkey is bound to this origin, so one registered
 *  on localhost won't work on the deployed domain and vice versa. */
function rpConfig(devFallbackHost?: string | null) {
  const base = appBaseUrl(devFallbackHost) ?? "http://localhost:3912";
  const origin = base.replace(/\/$/, "");
  const rpID = new URL(origin).hostname;
  return { rpID, origin };
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("hex");
}

function signChallenge(challenge: string): string {
  const payload = Buffer.from(JSON.stringify({ c: challenge, exp: Date.now() + CHALLENGE_TTL_MS })).toString(
    "base64url"
  );
  return `${payload}.${sign(payload)}`;
}

function verifyChallengeToken(token: string | undefined | null): string | null {
  const [payload, sig] = (token || "").split(".");
  if (!payload || !sig) return null;

  const expected = Buffer.from(sign(payload), "hex");
  const given = Buffer.from(sig, "hex");
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;

  let parsed: { c?: unknown; exp?: unknown };
  try {
    parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  } catch {
    return null;
  }
  if (typeof parsed.c !== "string" || typeof parsed.exp !== "number" || parsed.exp < Date.now()) return null;
  return parsed.c;
}

function parseTransports(transports: string | null): AuthenticatorTransportFuture[] | undefined {
  return transports ? (transports.split(",") as AuthenticatorTransportFuture[]) : undefined;
}

export async function buildRegistrationOptions(userId: string, devFallbackHost?: string | null) {
  const { rpID } = rpConfig(devFallbackHost);
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    include: { webauthnCredentials: true },
  });

  const options = await generateRegistrationOptions({
    rpName: RP_NAME,
    rpID,
    userID: user.id,
    userName: user.email,
    userDisplayName: user.name,
    attestationType: "none",
    excludeCredentials: user.webauthnCredentials.map((c) => ({
      id: isoBase64URL.toBuffer(c.credentialId),
      type: "public-key" as const,
      transports: parseTransports(c.transports),
    })),
    authenticatorSelection: { residentKey: "preferred", userVerification: "preferred" },
  });

  return { options, challengeToken: signChallenge(options.challenge) };
}

export async function verifyAndStoreRegistration(
  userId: string,
  response: RegistrationResponseJSON,
  challengeToken: string,
  deviceLabel: string | null,
  devFallbackHost?: string | null
): Promise<{ ok: true } | { ok: false; error: string }> {
  const expectedChallenge = verifyChallengeToken(challengeToken);
  if (!expectedChallenge) return { ok: false, error: "That registration request expired — try again." };

  const { rpID, origin } = rpConfig(devFallbackHost);
  let verification;
  try {
    verification = await verifyRegistrationResponse({
      response,
      expectedChallenge,
      expectedOrigin: origin,
      expectedRPID: rpID,
    });
  } catch {
    return { ok: false, error: "Couldn't verify that passkey — try again." };
  }
  if (!verification.verified || !verification.registrationInfo) {
    return { ok: false, error: "Couldn't verify that passkey — try again." };
  }

  const { credentialID, credentialPublicKey, counter } = verification.registrationInfo;
  const credentialId = isoBase64URL.fromBuffer(credentialID);

  const existing = await prisma.webAuthnCredential.findUnique({ where: { credentialId } });
  if (existing) return { ok: false, error: "That passkey is already registered." };

  await prisma.webAuthnCredential.create({
    data: {
      userId,
      credentialId,
      publicKey: Buffer.from(credentialPublicKey),
      counter,
      transports: response.response.transports?.join(",") ?? null,
      deviceLabel,
    },
  });
  return { ok: true };
}

export async function buildAuthenticationOptions(email: string, devFallbackHost?: string | null) {
  const { rpID } = rpConfig(devFallbackHost);
  const user = await prisma.user.findUnique({
    where: { email: email.trim().toLowerCase() },
    include: { webauthnCredentials: true },
  });
  if (!user || user.webauthnCredentials.length === 0) {
    return { ok: false as const, error: "No passkey is registered for that email." };
  }

  const options = await generateAuthenticationOptions({
    rpID,
    userVerification: "preferred",
    allowCredentials: user.webauthnCredentials.map((c) => ({
      id: isoBase64URL.toBuffer(c.credentialId),
      type: "public-key" as const,
      transports: parseTransports(c.transports),
    })),
  });

  return { ok: true as const, options, challengeToken: signChallenge(options.challenge) };
}

/** Verifies a login assertion and returns the owning user, or null. Used
 *  directly inside the "webauthn" Credentials provider's authorize() — see
 *  src/lib/auth.ts — so a failure here just means a normal failed sign-in,
 *  not a thrown error. */
export async function verifyAssertion(
  response: AuthenticationResponseJSON,
  challengeToken: string,
  devFallbackHost?: string | null
) {
  const expectedChallenge = verifyChallengeToken(challengeToken);
  if (!expectedChallenge) return null;

  const stored = await prisma.webAuthnCredential.findUnique({
    where: { credentialId: response.id },
    include: { user: true },
  });
  if (!stored) return null;

  const { rpID, origin } = rpConfig(devFallbackHost);
  let verification;
  try {
    verification = await verifyAuthenticationResponse({
      response,
      expectedChallenge,
      expectedOrigin: origin,
      expectedRPID: rpID,
      authenticator: {
        credentialID: isoBase64URL.toBuffer(stored.credentialId),
        credentialPublicKey: new Uint8Array(stored.publicKey),
        counter: stored.counter,
        transports: parseTransports(stored.transports),
      },
    });
  } catch {
    return null;
  }
  if (!verification.verified) return null;

  await prisma.webAuthnCredential.update({
    where: { id: stored.id },
    data: { counter: verification.authenticationInfo.newCounter, lastUsedAt: new Date() },
  });

  return stored.user;
}

export async function listCredentials(userId: string) {
  return prisma.webAuthnCredential.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: { id: true, deviceLabel: true, createdAt: true, lastUsedAt: true },
  });
}

export async function removeCredential(userId: string, credentialRowId: string) {
  // Scoped by userId too, not just the row id — a user can only ever
  // delete their own passkey, never guess another user's row id to remove it.
  await prisma.webAuthnCredential.deleteMany({ where: { id: credentialRowId, userId } });
}
