"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { AuthError } from "next-auth";
import { signIn } from "@/lib/auth";
import { buildAuthenticationOptions } from "@/lib/webauthn";
import { rateLimit } from "@/lib/rateLimit";

// Every unauthenticated entry point into sign-in is rate-limited by both
// IP and the email/account being targeted — IP alone lets a botnet spread
// the guesses around, email alone lets one IP exhaust every account on a
// shared network (school/district Wi-Fi) for everyone else. Same two-key
// pattern as src/app/forgot-password/actions.ts.
async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

function tooManyAttempts(ip: string, email: string | undefined, scope: string): boolean {
  const ipBlocked = !rateLimit(`${scope}:ip:${ip}`, { limit: 15, windowMs: 15 * 60_000 }).allowed;
  const emailBlocked =
    !!email && !rateLimit(`${scope}:email:${email.toLowerCase()}`, { limit: 8, windowMs: 15 * 60_000 }).allowed;
  if (ipBlocked || emailBlocked) {
    console.warn(`[auth] rate-limited ${scope} attempt`, { ip, email: email?.toLowerCase() });
    return true;
  }
  return false;
}

export async function loginWithMicrosoftAction() {
  await signIn("microsoft-entra-id", { redirectTo: "/dashboard" });
}

// No role gate — the visitor isn't signed in yet. Errors (no account, no
// registered passkey) are returned as data, not thrown, so the client
// component can show them inline without an error boundary.
export async function getWebAuthnLoginOptionsAction(email: string) {
  const ip = await clientIp();
  if (tooManyAttempts(ip, email, "webauthn-options")) {
    return { ok: false as const, error: "Too many attempts — try again in a few minutes." };
  }
  return buildAuthenticationOptions(email);
}

export async function signInWithPasskeyAction(args: { response: string; challengeToken: string }) {
  const ip = await clientIp();
  if (tooManyAttempts(ip, undefined, "webauthn-verify")) {
    redirect("/login?error=slow");
  }
  try {
    await signIn("webauthn", { ...args, redirectTo: "/dashboard" });
  } catch (err) {
    if (err instanceof AuthError) {
      redirect("/login?error=1");
    }
    throw err;
  }
}

export async function loginAction(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const ip = await clientIp();
  if (tooManyAttempts(ip, email, "login")) {
    redirect("/login?error=slow");
  }

  try {
    await signIn("credentials", {
      email,
      password: formData.get("password"),
      redirectTo: "/dashboard",
    });
  } catch (err) {
    if (err instanceof AuthError) {
      redirect("/login?error=1");
    }
    throw err;
  }
}
