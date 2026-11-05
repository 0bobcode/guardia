import { Suspense } from "react";
import { requireRole } from "@/lib/requireSession";
import { prisma } from "@/lib/db";
import { Toast } from "@/components/Toast";
import { buttonVariants } from "@/components/Button";
import { SecuritySettingsCard } from "@/components/SecuritySettingsCard";
import { providerLabel } from "@/lib/aiProviders";
import { listCredentials } from "@/lib/webauthn";
import {
  regenerateApiKeyAction,
  changePasswordAction,
  startPasskeyRegistrationAction,
  verifyPasskeyRegistrationAction,
  removePasskeyAction,
} from "./actions";

const ERRORS: Record<string, string> = {
  pwmismatch: "New password and confirmation don't match.",
  pwsso: "This account signs in through SSO — there's no password to change.",
  pwwrong: "Current password is incorrect.",
  pwshort: "New password must be at least 8 characters.",
};

export default async function EduSafeSettings({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await requireRole("VENDOR");
  const vendorId = session.user.vendorId!;
  const params = await searchParams;

  const vendor = await prisma.vendor.findUnique({ where: { id: vendorId } });
  const apps = await prisma.app.findMany({ where: { vendorId } });
  const currentUser = await prisma.user.findUnique({ where: { id: session.user.id }, select: { passwordHash: true } });
  const passkeys = await listCredentials(session.user.id);

  return (
    <div className="px-6 py-8 max-w-3xl">
      <h1 className="text-xl font-semibold text-app-text mb-1">Settings</h1>
      <p className="text-sm text-app-muted mb-6">Your organization, API key, and integrated apps.</p>

      {params.error && (
        <div className="mb-6 text-sm text-red-300 bg-red-500/10 border border-red-500/30 rounded-md px-3 py-2">
          {ERRORS[params.error] ?? "Something went wrong."}
        </div>
      )}

      <div className="app-card rounded-xl p-5 mb-6">
        <h2 className="text-sm font-semibold text-app-text mb-3">Organization</h2>
        <div className="grid sm:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-xs text-app-muted mb-1">Vendor name</p>
            <p className="text-app-text font-medium">{vendor?.name}</p>
          </div>
          <div>
            <p className="text-xs text-app-muted mb-1">Account</p>
            <p className="text-app-text font-medium">{session.user.name}</p>
            <p className="text-app-faint text-xs">{session.user.email}</p>
          </div>
        </div>
      </div>

      <SecuritySettingsCard
        hasPassword={Boolean(currentUser?.passwordHash)}
        credentials={passkeys}
        changePasswordAction={changePasswordAction}
        startPasskeyRegistrationAction={startPasskeyRegistrationAction}
        verifyPasskeyRegistrationAction={verifyPasskeyRegistrationAction}
        removePasskeyAction={removePasskeyAction}
      />

      <div className="app-card rounded-xl p-5 mb-6">
        <h2 className="text-sm font-semibold text-app-text mb-2">API key</h2>
        <p className="text-xs text-app-muted mb-3">
          Send this as a bearer token when your integration calls GuardRail directly as{" "}
          {vendor?.name ?? "your organization"}, rather than through a district-owned app.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <code className="flex-1 min-w-0 truncate rounded-md bg-app-surface-2 border border-app-border px-3 py-2 text-xs font-mono text-app-text">
            {vendor?.apiKey}
          </code>
          <form action={regenerateApiKeyAction}>
            <button type="submit" className={buttonVariants("ghost", "sm")}>
              Regenerate
            </button>
          </form>
        </div>
        <p className="text-[11px] text-app-faint mt-2">
          Regenerating immediately invalidates the key above — update your integration before you do.
        </p>
      </div>

      <div className="app-card rounded-xl p-5 mb-6">
        <h2 className="text-sm font-semibold text-app-text mb-3">Integrated Apps</h2>
        {apps.length === 0 ? (
          <p className="text-xs text-app-muted">No apps linked to this account yet.</p>
        ) : (
          <div className="space-y-2">
            {apps.map((app) => (
              <div key={app.id} className="flex items-center justify-between text-sm border border-app-border rounded-md px-3 py-2">
                <div>
                  <span className="text-app-text font-medium">{app.name}</span>
                  <span className="text-app-faint text-xs"> · {app.subject}</span>
                </div>
                <span className="text-xs text-app-muted">{providerLabel(app.provider)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="app-card rounded-xl p-5">
        <h2 className="text-sm font-semibold text-app-text mb-2">Integration</h2>
        <p className="text-xs text-app-muted mb-3">One endpoint. Send the text, get back a risk level and an action.</p>
        <div className="bg-slate-900 text-slate-100 rounded-lg p-4 text-xs font-mono overflow-x-auto">
          POST /api/scan{"\n"}
          {"{"} &quot;text&quot;: &quot;...&quot;, &quot;gradeBand&quot;: &quot;K_5&quot; {"}"}
          {"\n\n"}→ {"{"} &quot;riskLevel&quot;: &quot;HIGH&quot;, &quot;action&quot;: &quot;BLOCKED&quot;, &quot;matchedCategories&quot;: [&quot;jailbreak_bypass&quot;] {"}"}
        </div>
      </div>

      <Suspense fallback={null}>
        <Toast paramKey="regenerated" message="API key regenerated" />
      </Suspense>
      <Suspense fallback={null}>
        <Toast paramKey="pwsaved" message="Password updated" />
      </Suspense>
      <Suspense fallback={null}>
        <Toast paramKey="pkremoved" message="Passkey removed" />
      </Suspense>
    </div>
  );
}
