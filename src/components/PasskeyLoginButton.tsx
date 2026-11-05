"use client";

import { useState, useTransition } from "react";
import { startAuthentication } from "@simplewebauthn/browser";
import { getWebAuthnLoginOptionsAction, signInWithPasskeyAction } from "@/app/login/actions";

export function PasskeyLoginButton() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleClick() {
    setError(null);
    const trimmed = email.trim();
    if (!trimmed) {
      setError("Enter your email first.");
      return;
    }

    startTransition(async () => {
      const result = await getWebAuthnLoginOptionsAction(trimmed);
      if (!result.ok) {
        setError(result.error);
        return;
      }

      let assertion;
      try {
        assertion = await startAuthentication(result.options);
      } catch {
        setError("Passkey sign-in was cancelled or wasn't completed.");
        return;
      }

      await signInWithPasskeyAction({ response: JSON.stringify(assertion), challengeToken: result.challengeToken });
    });
  }

  return (
    <div className="mt-5">
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@school.edu"
        autoComplete="username webauthn"
        className="app-input w-full rounded-md px-3 py-2.5 text-sm text-app-text mb-2"
      />
      <button
        type="button"
        onClick={handleClick}
        disabled={pending}
        className="w-full flex items-center justify-center gap-2.5 rounded-md border border-app-border bg-app-surface-2 text-app-text text-sm font-medium py-2.5 hover:border-app-border-strong hover:bg-white/[0.03] active:scale-[0.99] transition-all disabled:opacity-60 disabled:cursor-wait"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path
            d="M8 1.5a4 4 0 0 0-4 4v1.1A2.5 2.5 0 0 0 2.5 9v3A2.5 2.5 0 0 0 5 14.5h6A2.5 2.5 0 0 0 13.5 12V9A2.5 2.5 0 0 0 12 6.6V5.5a4 4 0 0 0-4-4Zm0 7.25a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5Z"
            stroke="currentColor"
            strokeWidth="1.3"
          />
        </svg>
        {pending ? "Verifying…" : "Sign in with a passkey"}
      </button>
      {error && <p className="mt-2 text-xs text-red-300">{error}</p>}
    </div>
  );
}
