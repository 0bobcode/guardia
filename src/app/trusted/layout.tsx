import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { TrustedNav } from "@/components/TrustedNav";
import { Avatar } from "@/components/Avatar";
import { UrgentAlertPopup } from "@/components/UrgentAlertPopup";
import { DashboardTour, TourButton, type TourStep } from "@/components/DashboardTour";
import { ROLE_HOME } from "@/lib/requireSession";
import { logoutAction } from "../logout-action";

const TOUR_STEPS: TourStep[] = [
  {
    target: "[data-tour='trusted-ask']",
    title: "Ask Guardia",
    body: "Ask about your child's AI activity in plain English — like \u201cwhat has she been using AI for this week?\u201d — and get an instant answer.",
  },
  {
    target: "[data-tour='trusted-screentime']",
    title: "Today's screen time",
    body: "Total minutes spent in AI-enabled apps today, across every device.",
  },
  {
    target: "[data-tour='trusted-flags']",
    title: "Content flags",
    body: "Anything GuardRail flags as risky in your child's conversations shows up here — full detail lives in Sessions.",
  },
  {
    target: "[data-tour='trusted-consents']",
    title: "Pending consents",
    body: "Some AI features need your sign-off before your child can use them. Approve or decline requests right here.",
  },
  {
    target: "[data-tour='trusted-risk']",
    title: "Today's Safety Score",
    body: "A single number summarizing today's flags, broken down by risk tier on the right.",
  },
  {
    target: "[data-tour='trusted-apps']",
    title: "Monitored apps",
    body: "Every school AI app your child is enrolled in, with today's usage and whether anything was flagged.",
  },
  {
    target: "[data-tour='trusted-sessions']",
    title: "Monitor AI Sessions",
    body: "Every AI conversation is scanned turn-by-turn. Open any session to read the full transcript.",
  },
  {
    target: "[data-tour='trusted-nav-sessions']",
    title: "Sessions",
    body: "Browse every past AI conversation, with GuardRail's scan results attached to each message.",
  },
  {
    target: "[data-tour='trusted-nav-activity']",
    title: "Activity",
    body: "A day-by-day timeline of your child's AI usage and any flags.",
  },
  {
    target: "[data-tour='trusted-nav-consents']",
    title: "Consents",
    body: "Review and respond to pending consent requests in one place.",
  },
  {
    target: "[data-tour='trusted-nav-settings']",
    title: "Settings",
    body: "Manage devices, passkeys, and notification preferences.",
  },
];

export default async function TrustedLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role !== "PARENT") redirect(ROLE_HOME[session.user.role]);

  const students = await prisma.student.findMany({ where: { parentId: session.user.id }, select: { id: true } });
  const pendingConsents = await prisma.consentRequest.count({
    where: { studentId: { in: students.map((s) => s.id) }, status: "PENDING" },
  });
  const currentUser = await prisma.user.findUnique({ where: { id: session.user.id }, select: { osVersion: true } });

  return (
    <div className="app-shell flex-1 min-h-screen">
      <header className="border-b border-app-border bg-app-bg/80 backdrop-blur sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 md:h-16 md:py-0 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center justify-between gap-3 md:contents">
            <div className="flex items-center gap-2 shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/trusted-logo.png" alt="TrustEd" className="h-6 w-auto" />
              {currentUser?.osVersion && (
                <span className="text-[10px] text-app-faint hidden sm:inline">· OS {currentUser.osVersion}</span>
              )}
            </div>
            <div className="flex items-center gap-3 md:order-3">
              <TourButton tourId="trusted" className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-app-muted hover:text-app-text transition-colors shrink-0" />
              <div className="text-right hidden sm:block">
                <p className="text-xs font-medium text-app-text leading-none">{session.user.name}</p>
              </div>
              <Avatar name={session.user.name} size={32} />
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="text-xs font-medium text-app-muted hover:text-app-text px-2 py-1 transition-colors"
                >
                  Sign out
                </button>
              </form>
            </div>
          </div>
          <TrustedNav pendingConsents={pendingConsents} />
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-0">{children}</main>
      <UrgentAlertPopup href="/trusted/sessions" linkLabel="Review sessions" />
      <DashboardTour tourId="trusted" steps={TOUR_STEPS} />
    </div>
  );
}
