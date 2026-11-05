import { Suspense } from "react";
import { requireRole } from "@/lib/requireSession";
import { prisma } from "@/lib/db";
import { PROVIDERS, providerConnected, providerLabel } from "@/lib/aiProviders";
import { Toast } from "@/components/Toast";
import { LiveBadge } from "@/components/LiveBadge";
import { SecuritySettingsCard } from "@/components/SecuritySettingsCard";
import { nextPublishedVersion } from "@/lib/osVersion";
import { listCredentials } from "@/lib/webauthn";
import {
  publishOsUpdateAction,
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

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await requireRole("DISTRICT_ADMIN");
  const districtId = session!.user.districtId!;
  const params = await searchParams;
  const district = await prisma.district.findUnique({
    where: { id: districtId },
    include: { apps: { where: { name: { not: "Policy Tester" } } } },
  });
  const currentUser = await prisma.user.findUnique({ where: { id: session!.user.id }, select: { passwordHash: true } });
  const passkeys = await listCredentials(session!.user.id);

  return (
    <div className="p-8 max-w-3xl">
      <h1 className="text-xl font-semibold text-app-text mb-1">Settings</h1>
      <p className="text-sm text-app-muted mb-6">Organization and integration details.</p>

      {params.error && (
        <div className="mb-6 text-sm text-red-300 bg-red-500/10 border border-red-500/30 rounded-md px-3 py-2">
          {ERRORS[params.error] ?? "Something went wrong."}
        </div>
      )}

      <div className="app-card rounded-xl p-5 mb-6">
        <h2 className="text-sm font-semibold text-app-text mb-3">Organization</h2>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-xs text-app-muted">District name</p>
            <p className="text-app-text font-medium">{district?.name}</p>
          </div>
          <div>
            <p className="text-xs text-app-muted">Admin</p>
            <p className="text-app-text font-medium">{session!.user.name}</p>
          </div>
          <div>
            <p className="text-xs text-app-muted">Contact email</p>
            <p className="text-app-text font-medium">{session!.user.email}</p>
          </div>
          <div>
            <p className="text-xs text-app-muted">Plan</p>
            <p className="text-app-text font-medium">Compliance Suite</p>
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
        <h2 className="text-sm font-semibold text-app-text mb-1">Software Releases</h2>
        <p className="text-xs text-app-muted mb-3">
          The version parents in {district?.name} can install from TrustEd. Publishing a new release
          doesn&apos;t install it for anyone automatically — each parent installs it themselves.
        </p>
        <div className="flex items-center justify-between border border-app-border rounded-md px-3 py-2.5">
          <div>
            <p className="text-sm text-app-text font-medium">Guardia OS {district?.osVersion} approved</p>
            <p className="text-xs text-app-faint">
              Next release: OS {nextPublishedVersion(district?.osVersion ?? "22.0.0")}
            </p>
          </div>
          <form action={publishOsUpdateAction}>
            <button
              type="submit"
              className="text-xs font-semibold px-3 py-1.5 rounded-md border border-app-border text-app-text hover:border-app-teal/40 hover:bg-white/[0.03] transition-colors shrink-0"
            >
              Publish Update
            </button>
          </form>
        </div>
      </div>

      <div className="app-card rounded-xl p-5 mb-6">
        <h2 className="text-sm font-semibold text-app-text mb-1">AI Provider Integrations</h2>
        <p className="text-xs text-app-muted mb-3">
          GuardRail scans content before it reaches any of these models. Connect a provider by adding
          its API key to your environment.
        </p>
        <div className="space-y-2">
          {PROVIDERS.map((p) => {
            const connected = providerConnected(p.id);
            return (
              <div
                key={p.id}
                className="flex items-center justify-between text-sm border border-app-border rounded-md px-3 py-2"
              >
                <div>
                  <span className="text-app-text font-medium">{p.label}</span>
                  <span className="text-app-faint text-xs block font-mono">{p.envVar}</span>
                </div>
                <LiveBadge
                  label={connected ? "Connected" : "Not configured"}
                  tone={connected ? "teal" : "neutral"}
                  pulse={false}
                />
              </div>
            );
          })}
        </div>
      </div>

      <div className="app-card rounded-xl p-5 mb-6">
        <h2 className="text-sm font-semibold text-app-text mb-3">Integrated Apps</h2>
        <p className="text-xs text-app-muted mb-3">
          Apps sending traffic through the GuardRail compliance layer.
        </p>
        <div className="space-y-2">
          {district?.apps.map((app) => (
            <div
              key={app.id}
              className="flex items-center justify-between text-sm border border-app-border rounded-md px-3 py-2"
            >
              <div>
                <span className="text-app-text font-medium">{app.name}</span>
                <span className="text-app-muted text-xs block">{app.subject}</span>
              </div>
              <div className="text-right">
                <span className="text-xs text-app-muted block">{providerLabel(app.provider)}</span>
                <span className="text-app-faint text-[10px] font-mono">{app.model}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="app-card rounded-xl p-5">
        <h2 className="text-sm font-semibold text-app-text mb-3">API Integration</h2>
        <p className="text-xs text-app-muted mb-3">
          REST API — any AI platform, any language. Average integration time under 4 hours.
        </p>
        <div className="bg-black/40 border border-app-border text-slate-300 rounded-md p-3 text-xs font-mono overflow-x-auto">
          POST /api/scan{"\n"}
          {"{"} &quot;text&quot;: &quot;...&quot;, &quot;gradeBand&quot;: &quot;K_5&quot;, &quot;appId&quot;: &quot;...&quot; {"}"}
          {"\n\n"}→ {"{"} &quot;action&quot;: &quot;PASSED&quot;, &quot;reply&quot;: {"{"} &quot;text&quot;: &quot;...&quot;, &quot;live&quot;: true {"}"} {"}"}
        </div>
      </div>

      <Suspense fallback={null}>
        <Toast paramKey="published" message="Update published" />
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
