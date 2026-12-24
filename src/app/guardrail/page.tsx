import { requireRole } from "@/lib/requireSession";
import { prisma } from "@/lib/db";
import { RiskBadge, ActionLabel } from "@/components/RiskBadge";
import { Sparkline } from "@/components/charts/Sparkline";
import { RiskGauge } from "@/components/charts/RiskGauge";
import { RiskBreakdownBars } from "@/components/charts/RiskBreakdownBars";
import { formatDate, formatLongDate, formatTime24 } from "@/lib/format";
import { weightedRiskScore } from "@/lib/risk";
import { AskGuardia } from "@/components/AskGuardia";
import { LiveBadge } from "@/components/LiveBadge";
import { askGuardiaForDistrict } from "./askActions";

function pctChange(today: number, yesterday: number) {
  if (!yesterday) return null;
  return ((today - yesterday) / yesterday) * 100;
}

const RISK_BORDER: Record<string, string> = {
  HIGH: "border-l-red-500/60",
  MED: "border-l-amber-500/60",
  LOW: "border-l-sky-500/50",
  NONE: "border-l-transparent",
};

export default async function GuardRailDashboard() {
  const session = await requireRole("DISTRICT_ADMIN");
  const districtId = session.user.districtId!;

  const district = await prisma.district.findUnique({ where: { id: districtId } });

  const statsDesc = await prisma.dailyStat.findMany({
    where: { districtId },
    orderBy: { date: "desc" },
    take: 14,
  });
  const [today, yesterday] = statsDesc;
  const statsAsc = [...statsDesc].reverse();

  const callsChange = today && yesterday ? pctChange(today.apiCallsTotal, yesterday.apiCallsTotal) : null;

  const blockedLastHour = await prisma.scanEvent.count({
    where: {
      districtId,
      action: "BLOCKED",
      // eslint-disable-next-line react-hooks/purity -- Server Component, renders fresh per request
      createdAt: { gte: new Date(Date.now() - 60 * 60 * 1000) },
    },
  });

  const recentAlerts = await prisma.scanEvent.findMany({
    where: { districtId, riskLevel: { not: "NONE" } },
    orderBy: { createdAt: "desc" },
    take: 8,
    include: { app: true },
  });

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const todaysRiskGroups = await prisma.scanEvent.groupBy({
    by: ["riskLevel"],
    where: { districtId, createdAt: { gte: startOfDay } },
    _count: true,
  });
  const riskCounts = Object.fromEntries(todaysRiskGroups.map((g) => [g.riskLevel, g._count])) as Record<string, number>;
  const riskScore = weightedRiskScore(riskCounts);

  const callsTrend = statsAsc.map((s) => ({ label: formatDate(s.date), value: s.apiCallsTotal }));
  const blockedTrend = statsAsc.map((s) => ({ label: formatDate(s.date), value: s.requestsBlocked }));
  const complianceTrend = statsAsc.map((s) => ({ label: formatDate(s.date), value: s.complianceScore }));

  return (
    <div className="relative p-8 sm:p-10 max-w-7xl">
      <div
        aria-hidden="true"
        className="absolute -top-8 left-0 right-0 h-48 pointer-events-none"
        style={{ backgroundImage: "radial-gradient(600px 240px at 15% 0%, rgba(45, 212, 191, 0.1), transparent)" }}
      />
      <div className="relative flex items-center justify-between mb-2 load-in">
        <h1 className="text-3xl font-bold text-app-text tracking-tight">{district?.name}</h1>
        <LiveBadge label={`Live · ${formatLongDate(new Date())}`} tone="teal" />
      </div>
      <p className="relative text-base text-app-muted mb-10 load-in">Compliance Monitoring</p>

      <div className="mb-8" data-tour="guardrail-ask">
        <AskGuardia
          ask={askGuardiaForDistrict}
          placeholder="Ask about district-wide AI activity…"
          examples={[
            "Any spikes in policy violations this week?",
            "Which category is flagged most right now?",
            "How are we trending vs last week?",
          ]}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-10">
        <div
          className="app-card rounded-2xl p-6 load-in transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/20 hover:border-app-border-strong"
          style={{ animationDelay: "60ms" }}
          data-tour="guardrail-calls"
        >
          <p className="text-sm text-app-muted mb-2">API Calls Today</p>
          <p className="text-4xl font-bold text-app-text tabular-nums">
            {(today?.apiCallsTotal ?? 0).toLocaleString("en-US")}
          </p>
          {callsChange !== null && (
            <p className={`text-xs mt-1.5 ${callsChange >= 0 ? "text-emerald-400" : "text-red-400"}`}>
              {callsChange >= 0 ? "↑" : "↓"} {Math.abs(callsChange).toFixed(0)}% vs yesterday
            </p>
          )}
          {callsTrend.length > 1 && (
            <div className="mt-4">
              <Sparkline data={callsTrend} color="#2dd4bf" />
            </div>
          )}
        </div>
        <div
          className="app-card rounded-2xl p-6 load-in transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/20 hover:border-app-border-strong"
          style={{ animationDelay: "120ms" }}
          data-tour="guardrail-blocked"
        >
          <p className="text-sm text-app-muted mb-2">Requests Blocked</p>
          <p className="text-4xl font-bold text-app-text tabular-nums">
            {(today?.requestsBlocked ?? 0).toLocaleString("en-US")}
          </p>
          <p className="text-xs mt-1.5 text-amber-400">↑ {blockedLastHour} in last hour</p>
          {blockedTrend.length > 1 && (
            <div className="mt-4">
              <Sparkline data={blockedTrend} color="#f87171" />
            </div>
          )}
        </div>
        <div
          className="app-card rounded-2xl p-6 load-in transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/20 hover:border-app-border-strong"
          style={{ animationDelay: "180ms" }}
          data-tour="guardrail-compliance"
        >
          <p className="text-sm text-app-muted mb-2">Compliance Score</p>
          <p className="text-4xl font-bold text-app-text tabular-nums">
            {(today?.complianceScore ?? 0).toFixed(1)}%
          </p>
          <p className="text-xs mt-1.5 text-app-muted">SLA target: 99.5%</p>
          {complianceTrend.length > 1 && (
            <div className="mt-4">
              <Sparkline data={complianceTrend} color="#4ade80" />
            </div>
          )}
        </div>
      </div>

      <div
        className="app-card rounded-2xl p-6 sm:p-8 load-in mb-10 grid sm:grid-cols-[auto_1fr] gap-10 items-center"
        style={{ animationDelay: "220ms" }}
        data-tour="guardrail-risk"
      >
        <div>
          <p className="text-sm text-app-muted mb-3 text-center sm:text-left">Today&apos;s Risk Score</p>
          <RiskGauge score={riskScore} size={220} />
        </div>
        <div className="w-full">
          <p className="text-sm text-app-muted mb-4">Scans by risk tier, today</p>
          <RiskBreakdownBars counts={riskCounts} />
        </div>
      </div>

      <div className="app-card rounded-2xl load-in" style={{ animationDelay: "240ms" }} data-tour="guardrail-alerts">
        <div className="flex items-center justify-between px-6 py-5 border-b border-app-border">
          <h2 className="text-base font-semibold text-app-text">Recent Alerts</h2>
          <a
            href="/guardrail/alerts"
            className="group text-xs font-medium text-app-teal hover:underline inline-flex items-center gap-1"
          >
            View all
            <span className="transition-transform group-hover:translate-x-0.5">→</span>
          </a>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="text-left text-xs text-app-muted border-b border-app-border">
                <th className="px-6 py-3 font-medium">Time</th>
                <th className="px-6 py-3 font-medium">App / Platform</th>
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
                  <td className="px-6 py-3.5 text-app-muted font-mono text-xs">
                    {formatTime24(a.createdAt)}
                  </td>
                  <td className="px-6 py-3.5 text-app-text">{a.app.name}</td>
                  <td className="px-6 py-3.5 text-app-muted max-w-xs truncate">
                    &quot;{a.queryText}&quot;
                  </td>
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
                    No alerts yet.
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
