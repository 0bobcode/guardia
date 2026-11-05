import type { Metadata } from "next";
import { TrustEdPreview } from "@/components/marketing/TrustEdPreview";
import { Particles } from "@/components/marketing/Particles";
import { Button } from "@/components/Button";

export const metadata: Metadata = {
  title: "TrustEd — Guardia",
  description: "Parental Controls SDK for schools and ed-tech.",
};

export default function TrustedPage() {
  return (
    <>
      <section className="bg-brand-navy text-white">
        <div className="mx-auto max-w-5xl px-6 py-24 sm:py-28">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/trusted-logo.png" alt="TrustEd" className="h-9 w-auto mb-7" />
          <p className="text-brand-teal text-sm font-semibold tracking-wide uppercase mb-4">
            Parental Controls SDK
          </p>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight max-w-3xl leading-[1.1]">
            One dashboard for every AI app your child uses at school.
          </h1>
          <p className="mt-6 text-lg text-slate-300 max-w-2xl leading-relaxed">
            TrustEd gives parents real-time visibility and consent controls, and gives schools and
            ed-tech vendors a drop-in SDK that makes COPPA and state compliance automatic.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Button href="/login" variant="primary">
              Sign in to your dashboard
            </Button>
            <Button href="/contact" variant="ghost">
              Talk to us
            </Button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-20 grid md:grid-cols-2 gap-14">
        <div>
          <p className="text-xs font-semibold tracking-wide text-brand-teal uppercase mb-5">
            For schools &amp; ed-tech vendors
          </p>
          <ul className="space-y-4">
            {[
              "Drop-in SDK: embed in any LMS or app in days",
              "Automatic parental consent workflows",
              "Weekly usage digests sent to parents",
              "COPPA & state compliance out-of-the-box",
              "Fully white-labeled as your product",
            ].map((f) => (
              <li key={f} className="flex items-start gap-3 text-base text-slate-700">
                <svg className="mt-1 shrink-0" width="18" height="18" viewBox="0 0 16 16" fill="none">
                  <path d="M3 8.5l3 3 7-7" stroke="#0ea5a0" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {f}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-xs font-semibold tracking-wide text-brand-teal uppercase mb-5">
            For parents
          </p>
          <ul className="space-y-4">
            {[
              "One dashboard: all ed apps, one view",
              "Consent approvals in real time",
              "Real-time alerts on flagged AI content",
              "Time & subject-area controls",
              "No tech skills required",
            ].map((f) => (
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

      <section className="bg-slate-50 border-y border-brand-border">
        <div className="mx-auto max-w-3xl px-6 py-20 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-brand-ink mb-4">Built for non-technical districts</h2>
          <p className="text-base text-brand-muted max-w-xl mx-auto leading-relaxed">
            No engineering team required. Ed-tech vendors embed the SDK once; parents get consent
            requests, usage summaries, and safety alerts automatically — with zero setup on their
            end.
          </p>
        </div>
      </section>

      <section className="relative bg-brand-navy overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-70"
          style={{
            backgroundImage: "radial-gradient(600px 460px at 85% 10%, rgba(129, 140, 248, 0.1), transparent)",
          }}
        />
        <Particles count={7} />
        <div className="relative mx-auto max-w-5xl px-6 py-20">
          <p className="text-xs font-semibold tracking-wide text-brand-teal uppercase mb-3">The parent view</p>
          <h2 className="text-3xl font-bold text-white mb-3">What a parent actually sees.</h2>
          <p className="text-base text-slate-400 mb-10 max-w-xl">
            Every flagged moment, across every AI app their child uses at school, in one feed.
          </p>
          <TrustEdPreview />
        </div>
      </section>

      <section className="bg-brand-navy">
        <div className="mx-auto max-w-3xl px-6 py-16 text-center">
          <h2 className="text-2xl font-bold text-white mb-4">See the parent experience</h2>
          <Button href="/login" variant="primary">
            Sign in to TrustEd
          </Button>
        </div>
      </section>
    </>
  );
}
