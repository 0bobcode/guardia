import type { Metadata } from "next";
import { Particles } from "@/components/marketing/Particles";
import { Button } from "@/components/Button";
import { EduSafePreview } from "@/components/marketing/EduSafePreview";

export const metadata: Metadata = {
  title: "EduSafe — Guardia",
  description: "The ed-tech vendor dashboard for your own GuardRail activity, risk, and API key.",
};

const WHAT_YOU_GET = [
  "Real-time scan activity for your own app(s)",
  "A live risk score and breakdown by severity",
  "Ask Guardia, scoped to just your own data",
  "Your own API key, regenerate it any time",
];

const HOW_IT_FITS = [
  "Integrate once with GuardRail's /api/scan endpoint",
  "Every scan GuardRail runs for your app shows up here",
  "No district account needed — this is your own view",
  "Set up is by request, not self-serve, while we're early",
];

export default function EduSafePage() {
  return (
    <>
      <section className="bg-brand-navy text-white">
        <div className="mx-auto max-w-5xl px-6 py-24 sm:py-28">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/edusafe-logo.png" alt="EduSafe" className="h-16 w-auto mb-7" />
          <p className="text-brand-teal text-sm font-semibold tracking-wide uppercase mb-4">
            Vendor Dashboard
          </p>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight max-w-3xl leading-[1.1]">
            Your own window into GuardRail, once you&apos;re integrated.
          </h1>
          <p className="mt-6 text-lg text-slate-300 max-w-2xl leading-relaxed">
            Once your app is scoring messages through GuardRail, EduSafe shows you exactly what&apos;s
            being caught, scores your own risk posture, and manages your API key — without needing a
            district to grant you visibility.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Button href="/contact?interest=edusafe" variant="primary">
              Get set up
            </Button>
            <Button href="/products/guardrail" variant="ghost">
              See GuardRail
            </Button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-20 grid md:grid-cols-2 gap-6">
        {WHAT_YOU_GET.map((f) => (
          <div key={f} className="flex items-start gap-4 border border-brand-border rounded-xl p-5">
            <svg className="mt-0.5 shrink-0" width="20" height="20" viewBox="0 0 16 16" fill="none">
              <circle cx="8" cy="8" r="8" fill="#0ea5a0" fillOpacity="0.12" />
              <path d="M4.5 8.2l2.2 2.2 4.8-5" stroke="#0ea5a0" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <p className="text-base text-slate-700">{f}</p>
          </div>
        ))}
      </section>

      <section className="relative bg-brand-navy overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-70"
          style={{
            backgroundImage: "radial-gradient(600px 460px at 85% 10%, rgba(45, 212, 191, 0.1), transparent)",
          }}
        />
        <Particles count={7} />
        <div className="relative mx-auto max-w-5xl px-6 py-20">
          <p className="text-xs font-semibold tracking-wide text-brand-teal uppercase mb-3">Your view</p>
          <h2 className="text-3xl font-bold text-white mb-3">What your team actually sees.</h2>
          <p className="text-base text-slate-400 mb-10 max-w-xl">
            Scan volume, risk breakdown, and a plain-English brief — scoped to just your own app, not
            the whole district.
          </p>
          <EduSafePreview />
        </div>
      </section>

      <section className="bg-slate-50 border-y border-brand-border">
        <div className="mx-auto max-w-5xl px-6 py-20 grid md:grid-cols-2 gap-14 items-center">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-brand-ink mb-4">Built for teams shipping fast.</h2>
            <p className="text-base text-brand-muted leading-relaxed">
              No separate safety team required. Your GuardRail integration already scores every
              message — EduSafe is just the window into what it caught, with nothing to build on your
              end.
            </p>
          </div>
          <ul className="space-y-4">
            {HOW_IT_FITS.map((f) => (
              <li key={f} className="flex items-start gap-3 text-base text-slate-700">
                <svg className="mt-1 shrink-0" width="18" height="18" viewBox="0 0 16 16" fill="none">
                  <path d="M3 8.5l3 3 7-7" stroke="#0ea5a0" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {f}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="relative bg-brand-navy overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-70"
          style={{
            backgroundImage: "radial-gradient(600px 460px at 15% 10%, rgba(249, 115, 22, 0.1), transparent)",
          }}
        />
        <Particles count={7} />
        <div className="relative mx-auto max-w-3xl px-6 py-16 text-center">
          <h2 className="text-2xl font-bold text-white mb-4">Ready to see your own activity?</h2>
          <Button href="/contact?interest=edusafe" variant="primary">
            Get set up
          </Button>
        </div>
      </section>
    </>
  );
}
