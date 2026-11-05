"use client";

import { useState, useTransition } from "react";
import { startRegistration } from "@simplewebauthn/browser";
import type { PublicKeyCredentialCreationOptionsJSON, RegistrationResponseJSON } from "@simplewebauthn/types";
import { SubmitButton } from "@/components/SubmitButton";
import { buttonVariants } from "@/components/Button";
import { formatDateTime } from "@/lib/format";

type PasskeyRow = { id: string; deviceLabel: string | null; createdAt: Date; lastUsedAt: Date | null };

type RegistrationResult = { ok: true } | { ok: false; error: string };

export function SecuritySettingsCard({
  hasPassword,
  credentials,
  changePasswordAction,
  startPasskeyRegistrationAction,
  verifyPasskeyRegistrationAction,
  removePasskeyAction,
}: {
  hasPassword: boolean;
  credentials: PasskeyRow[];
  changePasswordAction: (formData: FormData) => void;
  startPasskeyRegistrationAction: () => Promise<{ options: PublicKeyCredentialCreationOptionsJSON; challengeToken: string }>;
  verifyPasskeyRegistrationAction: (args: {
    response: RegistrationResponseJSON;
    challengeToken: string;
    deviceLabel: string | null;
  }) => Promise<RegistrationResult>;
  removePasskeyAction: (formData: FormData) => void;
}) {
  const [passkeyError, setPasskeyError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleAddPasskey() {
    setPasskeyError(null);
    startTransition(async () => {
      const { options, challengeToken } = await startPasskeyRegistrationAction();

      let response: RegistrationResponseJSON;
      try {
        response = await startRegistration(options);
      } catch {
        setPasskeyError("Passkey setup was cancelled or wasn't completed.");
        return;
      }

      const label = navigatorDeviceLabel();
      const result = await verifyPasskeyRegistrationAction({ response, challengeToken, deviceLabel: label });
      if (!result.ok) setPasskeyError(result.error);
    });
  }

  return (
    <div className="app-card rounded-xl p-5 mb-6">
      <h2 className="text-sm font-semibold text-app-text mb-3">Security</h2>

      {hasPassword ? (
        <form action={changePasswordAction} className="space-y-3 pb-4 mb-4 border-b border-app-border">
          <p className="text-xs font-medium text-app-muted">Change password</p>
          <div className="grid sm:grid-cols-3 gap-2">
            <input
              name="currentPassword"
              type="password"
              required
              placeholder="Current password"
              className="app-input w-full rounded-md px-3 py-2 text-sm text-app-text"
            />
            <input
              name="newPassword"
              type="password"
              required
              minLength={8}
              placeholder="New password"
              className="app-input w-full rounded-md px-3 py-2 text-sm text-app-text"
            />
            <input
              name="confirmPassword"
              type="password"
              required
              minLength={8}
              placeholder="Confirm new password"
              className="app-input w-full rounded-md px-3 py-2 text-sm text-app-text"
            />
          </div>
          <SubmitButton pendingLabel="Saving…" className={buttonVariants("secondary", "sm")}>
            Update password
          </SubmitButton>
        </form>
      ) : (
        <p className="text-xs text-app-muted pb-4 mb-4 border-b border-app-border">
          This account signs in through SSO — there&apos;s no password to change.
        </p>
      )}

      <div className="flex items-center justify-between mb-2">
        <p className="text-xs font-medium text-app-muted">Passkeys (fingerprint / Face ID)</p>
        <button
          type="button"
          onClick={handleAddPasskey}
          disabled={pending}
          className="text-xs font-semibold px-3 py-1.5 rounded-md border border-app-border text-app-text hover:border-app-teal/40 hover:bg-white/[0.03] transition-colors disabled:opacity-60 disabled:cursor-wait"
        >
          {pending ? "Setting up…" : "Add a passkey"}
        </button>
      </div>
      {passkeyError && <p className="text-xs text-red-300 mb-2">{passkeyError}</p>}
      <div className="space-y-1.5">
        {credentials.map((c) => (
          <div key={c.id} className="flex items-center justify-between text-xs border border-app-border rounded-md px-3 py-2">
            <div>
              <span className="text-app-text font-medium">{c.deviceLabel || "Passkey"}</span>
              <span className="text-app-faint block">
                Added {formatDateTime(c.createdAt)}
                {c.lastUsedAt ? ` · last used ${formatDateTime(c.lastUsedAt)}` : ""}
              </span>
            </div>
            <form action={removePasskeyAction}>
              <input type="hidden" name="credentialId" value={c.id} />
              <button type="submit" className="text-app-faint hover:text-red-400 transition-colors p-1 shrink-0">
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                  <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              </button>
            </form>
          </div>
        ))}
        {credentials.length === 0 && <p className="text-xs text-app-faint py-1">No passkeys added yet.</p>}
      </div>
    </div>
  );
}

function navigatorDeviceLabel(): string | null {
  const ua = navigator.userAgent;
  const browser = /Edg\//.test(ua) ? "Edge" : /Chrome\//.test(ua) ? "Chrome" : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : null;
  const os = /Mac OS X/.test(ua) ? "Mac" : /Windows/.test(ua) ? "Windows" : /Android/.test(ua) ? "Android" : /iPhone|iPad/.test(ua) ? "iOS" : null;
  if (browser && os) return `${browser} on ${os}`;
  return browser || os || null;
}
