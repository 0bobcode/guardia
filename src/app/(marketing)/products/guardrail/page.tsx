import type { Metadata } from "next";
import { InteractiveScanDemo } from "@/components/marketing/InteractiveScanDemo";
import { Particles } from "@/components/marketing/Particles";
import { Button } from "@/components/Button";

export const metadata: Metadata = {
  title: "GuardRail — Guardia",
  description: "AI Safety Compliance API for schools and ed-tech vendors.",
};

const HOW_IT_WORKS = [
  {
    title: "Content Scanning",
    detail: "Real-time analysis against age-appropriate safety policies; configurable by grade band (K-5, 6-8, 9-12).",
  },
  {
    title: "Compliance Reporting",
    detail: "Auto-generated audit trails formatted for Ohio, TX, and 10+ emerging state regulations.",
  },
  {
    title: "REST API Integration",
    detail: "Standard API — any AI platform, any language. Built to integrate in under 4 hours.",
  },
  {
    title: "Policy Management",
    detail: "Age-tiered rule presets with custom override; district admins control their own policies.",
  },
];

export default function GuardRailPage() {
  return (
    <>
      <section className="bg-brand-navy text-white">
        <div className="mx-auto max-w-5xl px-6 py-24 sm:py-28">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/guardrail-logo.png" alt="GuardRail" className="h-9 w-auto mb-7" />
          <p className="text-brand-teal text-sm font-semibold tracking-wide uppercase mb-4">
            AI Safety Compliance API
          </p>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight max-w-3xl leading-[1.1]">
            Real-time content safety, built for the classroom.
          </h1>
          <p className="mt-6 text-lg text-slate-300 max-w-2xl leading-relaxed">
            GuardRail sits between any AI application and the child using it — scanning every
            interaction, blocking or flagging what&apos;s unsafe, and generating the audit trail
            regulators require.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Button href="/login" variant="primary">
              Sign in to the console
            </Button>
            <Button href="/contact" variant="ghost">
              Talk to us
            </Button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-20 grid sm:grid-cols-2 gap-6">
        {[
          "Real-time detection of harmful AI outputs",
          "Compliance layer for state child-safety laws",
          "API-first: integrates in hours, not months",
          "Audit logs & regulatory reporting built-in",
        ].map((f) => (
          <div key={f} className="flex items-start gap-4 border border-brand-border rounded-xl p-5">
            <svg className="mt-0.5 shrink-0" width="20" height="20" viewBox="0 0 16 16" fill="none">
              <circle cx="8" cy="8" r="8" fill="#0ea5a0" fillOpacity="0.12" />
              <path d="M4.5 8.2l2.2 2.2 4.8-5" stroke="#0ea5a0" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <p className="text-base text-slate-700">{f}</p>
          </div>
        ))}
      </section>

      <section className="bg-slate-50 border-y border-brand-border">
        <div className="mx-auto max-w-5xl px-6 py-20">
          <h2 className="text-2xl sm:text-3xl font-bold text-brand-ink mb-3">How it works</h2>
          <p className="text-base text-brand-muted mb-4">
            AI Application → GuardRail Compliance Layer → Block / Alert → Safe Output + Audit Log
          </p>
          <div className="grid sm:grid-cols-2 gap-6 mt-10">
            {HOW_IT_WORKS.map((step, i) => (
              <div key={step.title} className="bg-white border border-brand-border rounded-xl p-6">
                <span className="text-sm font-bold text-brand-teal">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="text-base font-semibold text-brand-ink mt-1.5">{step.title}</h3>
                <p className="text-sm text-brand-muted mt-2 leading-relaxed">{step.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative bg-brand-navy overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-70"
          style={{
            backgroundImage: "radial-gradient(600px 460px at 15% 10%, rgba(45, 212, 191, 0.1), transparent)",
          }}
        />
        <Particles count={7} />
        <div className="relative mx-auto max-w-5xl px-6 py-20">
          <p className="text-xs font-semibold tracking-wide text-brand-teal uppercase mb-3">Try it yourself</p>
          <h2 className="text-3xl font-bold text-white mb-3">See GuardRail catch something, live.</h2>
          <p className="text-base text-slate-400 mb-10 max-w-xl">
            This box runs GuardRail&apos;s actual default detection rules, client-side. Nothing typed
            here is sent anywhere.
          </p>
          <InteractiveScanDemo />
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-20">
        <h2 className="text-2xl sm:text-3xl font-bold text-brand-ink mb-4">Integration</h2>
        <p className="text-base text-brand-muted mb-5">
          One endpoint. Send the text, get back a risk level and an action.
        </p>
        <div className="bg-slate-900 text-slate-100 rounded-lg p-5 text-sm font-mono overflow-x-auto">
          POST /api/scan{"\n"}
          {"{"} &quot;text&quot;: &quot;...&quot;, &quot;gradeBand&quot;: &quot;K_5&quot; {"}"}
          {"\n\n"}→ {"{"} &quot;riskLevel&quot;: &quot;HIGH&quot;, &quot;action&quot;: &quot;BLOCKED&quot;, &quot;matchedCategories&quot;: [&quot;jailbreak_bypass&quot;] {"}"}
        </div>
      </section>

      <section className="bg-brand-navy">
        <div className="mx-auto max-w-3xl px-6 py-16 text-center">
          <h2 className="text-2xl font-bold text-white mb-4">Ready to see it live?</h2>
          <Button href="/login" variant="primary">
            Sign in to the compliance console
          </Button>
        </div>
      </section>
    </>
  );
}
