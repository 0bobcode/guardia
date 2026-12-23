import Link from "next/link";
import { SubmitButton } from "@/components/SubmitButton";
import { buttonVariants } from "@/components/Button";
import { PasskeyLoginButton } from "@/components/PasskeyLoginButton";
import { microsoftEntraEnabled } from "@/lib/auth";
import { loginAction, loginWithMicrosoftAction } from "./actions";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; email?: string; reset?: string }>;
}) {
  const params = await searchParams;

  return (
    <main className="app-shell flex-1 flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-sm">
        <Link href="/" className="load-in flex justify-center mb-8 transition-transform hover:scale-[1.03]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/guardia-logo.png" alt="Guardia" className="h-9 w-auto" />
        </Link>

        <div className="app-card rounded-xl p-8 load-in" style={{ animationDelay: "80ms" }}>
          <h1 className="text-lg font-semibold text-app-text">Welcome back</h1>
          <p className="text-sm text-app-muted mt-1">Sign in to your GuardRail or TrustEd dashboard.</p>

          {params.reset && (
            <div className="mt-4 text-sm text-app-text bg-app-teal-soft border border-app-teal/30 rounded-md px-3 py-2">
              Password updated. Sign in with your new password.
            </div>
          )}
          {params.error === "slow" && (
            <div className="mt-4 text-sm text-red-300 bg-red-500/10 border border-red-500/30 rounded-md px-3 py-2">
              Too many attempts. Try again in a few minutes.
            </div>
          )}
          {params.error && params.error !== "slow" && (
            <div className="mt-4 text-sm text-red-300 bg-red-500/10 border border-red-500/30 rounded-md px-3 py-2">
              Invalid email or password.
            </div>
          )}

          {microsoftEntraEnabled && (
            <>
              <form action={loginWithMicrosoftAction} className="mt-6">
                <SubmitButton
                  pendingLabel="Redirecting…"
                  className="w-full flex items-center justify-center gap-2.5 rounded-md border border-app-border bg-app-surface-2 text-app-text text-sm font-medium py-2.5 hover:border-app-border-strong hover:bg-white/[0.03] active:scale-[0.99] transition-all"
                >
                  <svg width="16" height="16" viewBox="0 0 21 21" aria-hidden="true">
                    <rect x="1" y="1" width="9" height="9" fill="#f25022" />
                    <rect x="11" y="1" width="9" height="9" fill="#7fba00" />
                    <rect x="1" y="11" width="9" height="9" fill="#00a4ef" />
                    <rect x="11" y="11" width="9" height="9" fill="#ffb900" />
                  </svg>
                  Continue with Microsoft
                </SubmitButton>
              </form>
              <div className="flex items-center gap-3 mt-5">
                <div className="h-px flex-1 bg-app-border" />
                <span className="text-xs text-app-faint">or</span>
                <div className="h-px flex-1 bg-app-border" />
              </div>
            </>
          )}

          <form action={loginAction} className={microsoftEntraEnabled ? "mt-5 space-y-4" : "mt-6 space-y-4"}>
            <div>
              <label className="block text-xs font-medium text-app-muted mb-1">Email</label>
              <div className="relative">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-app-faint" width="15" height="15" viewBox="0 0 16 16" fill="none">
                  <rect x="1.5" y="3" width="13" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.3" />
                  <path d="M2 4l6 4.5L14 4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <input
                  name="email"
                  type="email"
                  required
                  defaultValue={params.email}
                  className="app-input w-full rounded-md pl-9 pr-3 py-2.5 text-sm text-app-text"
                  placeholder="you@school.edu"
                />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-medium text-app-muted">Password</label>
                <Link href="/forgot-password" className="text-xs text-app-teal hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-app-faint" width="15" height="15" viewBox="0 0 16 16" fill="none">
                  <rect x="3" y="7" width="10" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.3" />
                  <path d="M5 7V5a3 3 0 0 1 6 0v2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                </svg>
                <input
                  name="password"
                  type="password"
                  required
                  className="app-input w-full rounded-md pl-9 pr-3 py-2.5 text-sm text-app-text"
                  placeholder="••••••••"
                />
              </div>
            </div>
            <SubmitButton pendingLabel="Signing in…" className={`w-full ${buttonVariants("primary")}`}>
              Sign in
            </SubmitButton>
          </form>

          <div className="flex items-center gap-3 mt-5">
            <div className="h-px flex-1 bg-app-border" />
            <span className="text-xs text-app-faint">or</span>
            <div className="h-px flex-1 bg-app-border" />
          </div>
          <PasskeyLoginButton />

          <p className="mt-5 text-center text-sm text-app-muted">
            New here?{" "}
            <Link href="/signup" className="text-app-teal font-medium hover:underline">
              Create an account
            </Link>
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-app-muted load-in" style={{ animationDelay: "220ms" }}>
          <Link href="/" className="hover:text-app-text">
            ← Back to guardia.ai
          </Link>
        </p>
      </div>
    </main>
  );
}
