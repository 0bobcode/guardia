import { requireRole } from "@/lib/requireSession";
import { prisma } from "@/lib/db";
import { RiskBadge, ActionLabel } from "@/components/RiskBadge";
import { RiskGauge } from "@/components/charts/RiskGauge";
import { RiskBreakdownBars } from "@/components/charts/RiskBreakdownBars";
import { Sparkline } from "@/components/charts/Sparkline";
import { formatDate, formatLongDate, formatTime24 } from "@/lib/format";
import { weightedRiskScore } from "@/lib/risk";
import { LiveBadge } from "@/components/LiveBadge";
import { AskGuardia } from "@/components/AskGuardia";
import { askGuardiaForVendor } from "./askActions";

const RISK_BORDER: Record<string, string> = {
  HIGH: "border-l-red-500/60",
  MED: "border-l-amber-500/60",
  LOW: "border-l-sky-500/50",
  NONE: "border-l-transparent",
};

const TREND_DAYS = 14;

function bucketByDay(events: { createdAt: Date }[], days: number) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const buckets: { label: string; value: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const day = new Date(today);
    day.setDate(today.getDate() - i);
    const next = new Date(day);
    next.setDate(day.getDate() + 1);
    const value = events.filter((e) => e.createdAt >= day && e.createdAt < next).length;
    buckets.push({ label: formatDate(day), value });
  }
  return buckets;
}

export default async function EduSafeDashboard() {
  const session = await requireRole("VENDOR");
  const vendorId = session.user.vendorId!;

  const vendor = await prisma.vendor.findUnique({ where: { id: vendorId } });
  const apps = await prisma.app.findMany({ where: { vendorId }, select: { id: true, name: true } });
  const appIds = apps.map((a) => a.id);

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  // eslint-disable-next-line react-hooks/purity -- Server Component, renders fresh per request
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
  const trendSince = new Date(startOfDay);
  trendSince.setDate(trendSince.getDate() - (TREND_DAYS - 1));

  const [scansToday, blockedToday, blockedLastHour, recentAlerts, todaysRiskGroups, trendEvents] = await Promise.all([
    prisma.scanEvent.count({ where: { appId: { in: appIds }, createdAt: { gte: startOfDay } } }),
    prisma.scanEvent.count({ where: { appId: { in: appIds }, action: "BLOCKED", createdAt: { gte: startOfDay } } }),
    prisma.scanEvent.count({ where: { appId: { in: appIds }, action: "BLOCKED", createdAt: { gte: oneHourAgo } } }),
    prisma.scanEvent.findMany({
      where: { appId: { in: appIds } },
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { app: true },
    }),
    prisma.scanEvent.groupBy({
      by: ["riskLevel"],
      where: { appId: { in: appIds }, createdAt: { gte: startOfDay } },
      _count: true,
    }),
    prisma.scanEvent.findMany({
      where: { appId: { in: appIds }, createdAt: { gte: trendSince } },
      select: { createdAt: true, action: true },
    }),
  ]);

  const flaggedToday = await prisma.scanEvent.count({
    where: { appId: { in: appIds }, action: "FLAGGED", createdAt: { gte: startOfDay } },
  });

  const riskCounts = Object.fromEntries(todaysRiskGroups.map((g) => [g.riskLevel, g._count])) as Record<string, number>;
  const riskScore = weightedRiskScore(riskCounts);
  const scansTrend = bucketByDay(trendEvents, TREND_DAYS);
  const blockedTrend = bucketByDay(trendEvents.filter((e) => e.action === "BLOCKED"), TREND_DAYS);
  const flaggedTrend = bucketByDay(trendEvents.filter((e) => e.action === "FLAGGED"), TREND_DAYS);

  return (
    <div className="relative p-8 sm:p-10 max-w-7xl">
      <div
        aria-hidden="true"
        className="absolute -top-8 left-0 right-0 h-48 pointer-events-none"
        style={{ backgroundImage: "radial-gradient(600px 240px at 15% 0%, rgba(45, 212, 191, 0.1), transparent)" }}
      />
      <div className="relative flex items-center justify-between mb-2 load-in">
        <h1 className="text-3xl font-bold text-app-text tracking-tight">{vendor?.name}</h1>
        <LiveBadge label={`Live · ${formatLongDate(new Date())}`} tone="teal" />
      </div>
      <p className="relative text-base text-app-muted mb-8 load-in">
        {apps.length === 1
          ? `GuardRail activity for ${apps[0].name}`
          : `GuardRail activity across ${apps.length} integrated apps`}
      </p>

      <div className="mb-10" data-tour="edusafe-ask">
        <AskGuardia
          ask={askGuardiaForVendor}
          placeholder="Ask about your app's AI activity…"
          examples={[
            "Any spikes in flagged content this week?",
            "What's our most common risk category?",
            "Were any requests blocked today?",
          ]}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-10">
        <div className="app-card rounded-2xl p-6 load-in transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/20 hover:border-app-border-strong" style={{ animationDelay: "60ms" }} data-tour="edusafe-scans">
          <p className="text-sm text-app-muted mb-2">Scans Today</p>
          <p className="text-4xl font-bold text-app-text tabular-nums">{scansToday.toLocaleString("en-US")}</p>
          <div className="mt-4">
            <Sparkline data={scansTrend} color="#2dd4bf" />
          </div>
        </div>
        <div className="app-card rounded-2xl p-6 load-in transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/20 hover:border-app-border-strong" style={{ animationDelay: "120ms" }} data-tour="edusafe-blocked">
          <p className="text-sm text-app-muted mb-2">Blocked Today</p>
          <p className="text-4xl font-bold text-app-text tabular-nums">{blockedToday.toLocaleString("en-US")}</p>
          <p className="text-xs mt-1.5 text-amber-400">↑ {blockedLastHour} in last hour</p>
          <div className="mt-4">
            <Sparkline data={blockedTrend} color="#f87171" />
          </div>
        </div>
        <div className="app-card rounded-2xl p-6 load-in transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/20 hover:border-app-border-strong" style={{ animationDelay: "180ms" }} data-tour="edusafe-flagged">
          <p className="text-sm text-app-muted mb-2">Flagged Today</p>
          <p className="text-4xl font-bold text-app-text tabular-nums">{flaggedToday.toLocaleString("en-US")}</p>
          <div className="mt-4">
            <Sparkline data={flaggedTrend} color="#fbbf24" />
          </div>
        </div>
      </div>

      <div className="app-card rounded-2xl p-6 sm:p-8 load-in mb-10 grid sm:grid-cols-[auto_1fr] gap-10 items-center" style={{ animationDelay: "220ms" }} data-tour="edusafe-risk">
        <div>
          <p className="text-sm text-app-muted mb-3 text-center sm:text-left">Today&apos;s Risk Score</p>
          <RiskGauge score={riskScore} size={200} />
        </div>
        <div className="w-full">
          <p className="text-sm text-app-muted mb-4">Scans by risk tier, today</p>
          <RiskBreakdownBars counts={riskCounts} />
        </div>
      </div>

      <div className="app-card rounded-2xl load-in" style={{ animationDelay: "240ms" }} data-tour="edusafe-scans-table">
        <div className="flex items-center justify-between px-6 py-5 border-b border-app-border">
          <h2 className="text-base font-semibold text-app-text">Recent Scans</h2>
          <a href="/edusafe/activity" className="group text-xs font-medium text-app-teal hover:underline inline-flex items-center gap-1">
            View all
            <span className="transition-transform group-hover:translate-x-0.5">→</span>
          </a>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="text-left text-xs text-app-muted border-b border-app-border">
                <th className="px-6 py-3 font-medium">Time</th>
                <th className="px-6 py-3 font-medium">App</th>
                <th className="px-6 py-3 font-medium">Query Preview</th>
                <th className="px-6 py-3 font-medium">Risk Level</th>
                <th className="px-6 py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {recentAlerts.map((a, i) => (
                <tr
                  key={a.id}
                  className={`border-b border-l-2 ${RISK_BORDER[a.riskLevel] ?? "border-l-transparent"} border-app-border last:border-b-0 hover:bg-white/5 transition-colors load-in`}
                  style={{ animationDelay: `${280 + i * 40}ms` }}
                >
                  <td className="px-6 py-3.5 text-app-muted font-mono text-xs">{formatTime24(a.createdAt)}</td>
                  <td className="px-6 py-3.5 text-app-text">{a.app.name}</td>
                  <td className="px-6 py-3.5 text-app-muted max-w-xs truncate">&quot;{a.queryText}&quot;</td>
                  <td className="px-6 py-3.5">
                    <RiskBadge level={a.riskLevel} />
                  </td>
                  <td className="px-6 py-3.5">
                    <ActionLabel action={a.action} />
                  </td>
                </tr>
              ))}
              {recentAlerts.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-app-muted text-sm">
                    No scans yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
