"use server";

import { AuthError } from "next-auth";
import { signIn } from "@/lib/auth";
import { buildAuthenticationOptions } from "@/lib/webauthn";

export async function loginWithMicrosoftAction() {
  await signIn("microsoft-entra-id", { redirectTo: "/dashboard" });
}

// No role gate — the visitor isn't signed in yet. Errors (no account, no
// registered passkey) are returned as data, not thrown, so the client
// component can show them inline without an error boundary.
export async function getWebAuthnLoginOptionsAction(email: string) {
  return buildAuthenticationOptions(email);
}

export async function signInWithPasskeyAction(args: { response: string; challengeToken: string }) {
  try {
    await signIn("webauthn", { ...args, redirectTo: "/dashboard" });
  } catch (err) {
    if (err instanceof AuthError) {
      const { redirect } = await import("next/navigation");
      redirect("/login?error=1");
    }
    throw err;
  }
}

export async function loginAction(formData: FormData) {
  try {
    await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirectTo: "/dashboard",
    });
  } catch (err) {
    if (err instanceof AuthError) {
      const redirectUrl = `/login?error=1`;
      const { redirect } = await import("next/navigation");
      redirect(redirectUrl);
    }
    throw err;
  }
}
