import Link from "next/link";
import { requireRole } from "@/lib/requireSession";
import { prisma } from "@/lib/db";
import { ProviderBadge } from "@/components/ProviderBadge";
import { RiskGauge } from "@/components/charts/RiskGauge";
import { RiskBreakdownBars } from "@/components/charts/RiskBreakdownBars";
import { weightedRiskScore, countByRiskLevel } from "@/lib/risk";
import { AskGuardia } from "@/components/AskGuardia";
import { Avatar } from "@/components/Avatar";
import { Button } from "@/components/Button";
import { askGuardiaForStudent } from "./askActions";

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

export default async function TrustedDashboard() {
  const session = await requireRole("PARENT");
  const parentId = session!.user.id;

  const students = await prisma.student.findMany({
    where: { parentId },
    include: {
      enrollments: { include: { app: true } },
      district: true,
    },
  });

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const studentIds = students.map((s) => s.id);
  const todaysFlags = await prisma.scanEvent.findMany({
    where: { studentId: { in: studentIds }, riskLevel: { not: "NONE" }, createdAt: { gte: startOfDay } },
    include: { app: true },
  });
  const pendingConsents = await prisma.consentRequest.findMany({
    where: { studentId: { in: studentIds }, status: "PENDING" },
    include: { app: true, student: true },
  });
  const recentSessions = await prisma.aiSession.findMany({
    where: { studentId: { in: studentIds } },
    orderBy: { startedAt: "desc" },
    take: 3,
    include: { app: true, student: true, messages: true },
  });

  return (
    <div className="relative px-6 sm:px-8 py-8 sm:py-10">
      <div
        aria-hidden="true"
        className="absolute -top-8 left-0 right-0 h-48 pointer-events-none"
        style={{ backgroundImage: "radial-gradient(600px 240px at 15% 0%, rgba(45, 212, 191, 0.1), transparent)" }}
      />
      <h1 className="relative text-3xl font-bold text-app-text tracking-tight load-in">
        {greeting()}, {session!.user.name.split(" ")[0]} 👋
      </h1>
      <p className="relative text-base text-app-muted mt-1.5 mb-10 load-in">
        {students.length === 1
          ? `${students[0].name}'s ${students[0].enrollments.length} school apps are monitored · Live`
          : `Watching over ${students.length} students · Live`}
      </p>

      {students.map((student) => {
        const totalMinutes = student.enrollments.reduce((sum, e) => sum + e.usedTodayMin, 0);
        const flagsForStudent = todaysFlags.filter((f) => f.studentId === student.id);
        const consentsForStudent = pendingConsents.filter((c) => c.studentId === student.id);
        const flagCountsByTier = countByRiskLevel(flagsForStudent);
        const studentRiskScore = weightedRiskScore(flagCountsByTier);
        const h = Math.floor(totalMinutes / 60);
        const m = totalMinutes % 60;

        return (
          <div key={student.id} className="mb-10">
            {students.length > 1 && (
              <div className="flex items-center gap-3 mb-2 load-in">
                <Avatar name={student.name} size={40} />
                <div>
                  <h2 className="text-base font-semibold text-app-text leading-tight">{student.name}</h2>
                  <p className="text-xs text-app-muted">
                    {student.enrollments.length} school apps monitored · Live
                  </p>
                </div>
              </div>
            )}

            <div className="mt-6" data-tour="trusted-ask">
              <AskGuardia
                ask={askGuardiaForStudent.bind(null, student.id)}
                placeholder={`Ask about ${student.name.split(" ")[0]}'s AI activity…`}
                examples={[
                  `What has ${student.name.split(" ")[0]} been using AI for this week?`,
                  "Any concerning topics recently?",
                  "How does this week compare to usual?",
                ]}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mt-6 mb-8">
              <div
                className="app-card rounded-2xl p-6 load-in transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/20 hover:border-app-border-strong"
                style={{ animationDelay: "60ms" }}
                data-tour="trusted-screentime"
              >
                <p className="text-sm text-app-muted mb-2">Today&apos;s screen time</p>
                <p className="text-4xl font-bold text-app-text">
                  {h}h {m.toString().padStart(2, "0")}m
                </p>
              </div>
              <div
                className="app-card rounded-2xl p-6 load-in transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/20 hover:border-app-border-strong"
                style={{ animationDelay: "120ms" }}
                data-tour="trusted-flags"
              >
                <p className="text-sm text-app-muted mb-2">Content flags</p>
                <p className={`text-4xl font-bold ${flagsForStudent.length ? "text-amber-400" : "text-app-text"}`}>
                  {flagsForStudent.length} flag{flagsForStudent.length === 1 ? "" : "s"}
                </p>
              </div>
              <div
                className="app-card rounded-2xl p-6 load-in transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/20 hover:border-app-border-strong"
                style={{ animationDelay: "180ms" }}
                data-tour="trusted-consents"
              >
                <p className="text-sm text-app-muted mb-2">Pending consents</p>
                <p className={`text-4xl font-bold ${consentsForStudent.length ? "text-app-teal" : "text-app-text"}`}>
                  {consentsForStudent.length} pending
                </p>
              </div>
            </div>

            {flagsForStudent.length > 0 && (
              <div
                className="app-card rounded-2xl p-6 sm:p-8 load-in mb-8 grid sm:grid-cols-[auto_1fr] gap-10 items-center"
                style={{ animationDelay: "210ms" }}
                data-tour="trusted-risk"
              >
                <div>
                  <p className="text-sm text-app-muted mb-3 text-center sm:text-left">Today&apos;s Safety Score</p>
                  <RiskGauge score={studentRiskScore} size={200} />
                </div>
                <div className="w-full">
                  <p className="text-sm text-app-muted mb-4">Flags by risk tier, today</p>
                  <RiskBreakdownBars counts={flagCountsByTier} />
                </div>
              </div>
            )}

            <div className="space-y-3 mb-6" data-tour="trusted-apps">
              {student.enrollments.map((e, i) => {
                const hasFlag = flagsForStudent.some((f) => f.appId === e.appId);
                return (
                  <div
                    key={e.id}
                    className={`app-card rounded-xl p-4 flex items-center justify-between transition-all hover:border-app-border-strong hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/20 load-in border-l-2 ${hasFlag ? "border-l-amber-500/60" : "border-l-emerald-500/40"}`}
                    style={{ animationDelay: `${240 + i * 50}ms` }}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-app-text">{e.app.name}</p>
                        <ProviderBadge provider={e.app.provider} appName={e.app.name} />
                      </div>
                      <p className="text-xs text-app-muted">{e.app.subject}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-app-text">
                        🕐 {Math.floor(e.usedTodayMin / 60)}h {(e.usedTodayMin % 60).toString().padStart(2, "0")}m
                      </p>
                      <p className={`text-xs font-medium ${hasFlag ? "text-amber-400" : "text-emerald-400"}`}>
                        {hasFlag ? "⚠ 1 Flag" : "✓ Safe"}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {consentsForStudent.map((c, i) => (
              <div
                key={c.id}
                className="bg-app-teal-soft border border-app-teal/30 rounded-xl p-4 mb-3 load-in transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/10"
                style={{ animationDelay: `${240 + student.enrollments.length * 50 + i * 60}ms` }}
              >
                <p className="text-xs font-semibold text-app-teal uppercase mb-1">Consent Required</p>
                <p className="text-sm text-app-text">{c.reason}</p>
                <p className="text-xs text-app-muted mt-1">
                  Requested {Math.round((Date.now() - c.createdAt.getTime()) / 60000)} min ago
                </p>
                <Button href="/trusted/consents" variant="primary" size="sm" className="mt-3">
                  Review request →
                </Button>
              </div>
            ))}
          </div>
        );
      })}

      <div className="app-card rounded-2xl p-6 load-in" style={{ animationDelay: "360ms" }} data-tour="trusted-sessions">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-semibold text-app-text">Monitor AI Sessions</h2>
            <p className="text-xs text-app-muted mt-0.5">Full conversation transcripts, scanned turn-by-turn.</p>
          </div>
          <Link href="/trusted/sessions" className="group text-xs font-medium text-app-teal hover:underline shrink-0 inline-flex items-center gap-1">
            View all
            <span className="transition-transform group-hover:translate-x-0.5">→</span>
          </Link>
        </div>
        <div className="space-y-2">
          {recentSessions.map((s, i) => {
            const hasFlag = s.messages.some((m) => m.riskLevel !== "NONE");
            return (
              <Link
                key={s.id}
                href={`/trusted/sessions/${s.id}`}
                className="flex items-center justify-between text-sm rounded-lg px-3 py-2.5 bg-app-surface-2/50 hover:bg-app-surface-2 hover:translate-x-0.5 transition-all load-in"
                style={{ animationDelay: `${420 + i * 50}ms` }}
              >
                <div className="min-w-0">
                  <span className="text-app-text font-medium">{s.app.name}</span>
                  <span className="text-app-faint mx-2">·</span>
                  <span className="text-app-muted">{s.student.name}</span>
                </div>
                <span className={`text-xs font-medium shrink-0 ml-3 ${hasFlag ? "text-amber-400" : "text-emerald-400"}`}>
                  {hasFlag ? "Flagged" : "Safe"}
                </span>
              </Link>
            );
          })}
          {recentSessions.length === 0 && (
            <p className="text-sm text-app-muted py-4 text-center">No sessions recorded yet.</p>
          )}
        </div>
      </div>

      {students.length === 0 && (
        <p className="text-sm text-app-muted py-12 text-center">No children linked to this account yet.</p>
      )}
    </div>
  );
}
