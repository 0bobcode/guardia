import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { GuardRailNav } from "@/components/GuardRailNav";
import { UrgentAlertPopup } from "@/components/UrgentAlertPopup";
import { DashboardTour, TourButton, type TourStep } from "@/components/DashboardTour";
import { ROLE_HOME } from "@/lib/requireSession";
import { logoutAction } from "../logout-action";

const TOUR_STEPS: TourStep[] = [
  {
    target: "[data-tour='guardrail-ask']",
    title: "Ask Guardia",
    body: "Ask about district-wide AI activity in plain English — like \u201cany spikes in policy violations this week?\u201d — and get an instant answer pulled straight from the scan data.",
  },
  {
    target: "[data-tour='guardrail-calls']",
    title: "Live traffic",
    body: "Every AI request GuardRail has scanned today, across every connected app, with a 14-day trend underneath.",
  },
  {
    target: "[data-tour='guardrail-blocked']",
    title: "What GuardRail stops",
    body: "Messages GuardRail blocked before they reached a student — plus how many were caught in just the last hour.",
  },
  {
    target: "[data-tour='guardrail-compliance']",
    title: "Compliance Score",
    body: "A rolled-up score against your district's SLA target. Watch this one closely — a dip here is the first sign of a problem.",
  },
  {
    target: "[data-tour='guardrail-risk']",
    title: "Today's Risk Score",
    body: "One gauge summarizing how risky today's AI activity has been, broken down by tier on the right.",
  },
  {
    target: "[data-tour='guardrail-alerts']",
    title: "Recent Alerts",
    body: "The newest flagged or blocked messages, with risk level and the action GuardRail took. Click \u201cView all\u201d for the full history.",
  },
  {
    target: "[data-tour='guardrail-nav-alerts']",
    title: "Alerts",
    body: "Investigate every flagged or blocked message in one place, filterable by risk tier and app.",
  },
  {
    target: "[data-tour='guardrail-nav-reports']",
    title: "Reports",
    body: "Export compliance reports for your board, superintendent, or state filing.",
  },
  {
    target: "[data-tour='guardrail-nav-policies']",
    title: "Policies",
    body: "Tune what GuardRail blocks vs. flags — by category, grade band, or app.",
  },
  {
    target: "[data-tour='guardrail-nav-settings']",
    title: "Settings",
    body: "Manage connected apps, admin access, and notification preferences.",
  },
];

export default async function GuardRailLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role !== "DISTRICT_ADMIN") redirect(ROLE_HOME[session.user.role]);

  return (
    <div className="app-shell flex-1 flex flex-col md:flex-row min-h-screen">
      <aside className="w-full md:w-60 md:shrink-0 bg-[#0b0f1c] border-b md:border-b-0 md:border-r border-app-border text-slate-200 flex flex-col sticky top-0 z-40 md:static">
        <div className="px-4 sm:px-5 py-3 md:py-5 flex items-center justify-between md:justify-start gap-2 border-b border-white/10">
          <div className="flex items-center gap-2 min-w-0">
            <div className="min-w-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/guardrail-logo.png" alt="GuardRail" className="h-6 w-auto" />
              <p className="text-[10px] text-slate-400 mt-1 hidden sm:block">Compliance Console</p>
            </div>
          </div>
          <form action={logoutAction} className="md:hidden shrink-0">
            <button type="submit" className="text-xs font-medium text-slate-300 hover:text-white px-2 py-1 transition-colors">
              Sign out
            </button>
          </form>
        </div>
        <GuardRailNav />
        <div className="hidden md:block px-3 py-4 border-t border-white/10 mt-auto">
          <TourButton
            tourId="guardrail"
            className="w-full justify-start mb-2 flex items-center gap-2 px-3 py-1.5 text-sm text-slate-300 hover:bg-white/5 hover:text-white rounded-md transition-colors"
          />
          <p className="px-3 text-xs text-slate-400">{session.user.name}</p>
          <p className="px-3 text-[11px] text-slate-500 mb-2">{session.user.email}</p>
          <form action={logoutAction}>
            <button
              type="submit"
              className="w-full text-left px-3 py-1.5 text-sm text-slate-300 hover:bg-white/5 hover:text-white rounded-md transition-colors"
            >
              Sign out
            </button>
          </form>
        </div>
      </aside>
      <div className="flex-1 min-w-0">{children}</div>
      <UrgentAlertPopup href="/guardrail/alerts" linkLabel="View alerts" />
      <DashboardTour tourId="guardrail" steps={TOUR_STEPS} />
    </div>
  );
}
