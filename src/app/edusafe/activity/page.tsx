import { requireRole } from "@/lib/requireSession";
import { prisma } from "@/lib/db";
import { RiskBadge, ActionLabel } from "@/components/RiskBadge";
import { formatDateTime } from "@/lib/format";

export default async function EduSafeActivity() {
  const session = await requireRole("VENDOR");
  const vendorId = session.user.vendorId!;

  const apps = await prisma.app.findMany({ where: { vendorId }, select: { id: true } });
  const appIds = apps.map((a) => a.id);

  const events = await prisma.scanEvent.findMany({
    where: { appId: { in: appIds } },
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { app: true },
  });

  return (
    <div className="px-6 py-8 max-w-7xl">
      <h1 className="text-xl font-semibold text-app-text mb-1">Activity</h1>
      <p className="text-sm text-app-muted mb-6">Every scan GuardRail has run for your app(s), most recent first.</p>

      <div className="app-card rounded-xl">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="text-left text-xs text-app-muted border-b border-app-border">
                <th className="px-5 py-3 font-medium">Time</th>
                <th className="px-5 py-3 font-medium">App</th>
                <th className="px-5 py-3 font-medium">Grade Band</th>
                <th className="px-5 py-3 font-medium">Query Preview</th>
                <th className="px-5 py-3 font-medium">Risk Level</th>
                <th className="px-5 py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {events.map((e) => (
                <tr key={e.id} className="border-b border-app-border last:border-b-0 hover:bg-white/5 transition-colors">
                  <td className="px-5 py-3 text-app-muted font-mono text-xs whitespace-nowrap">{formatDateTime(e.createdAt)}</td>
                  <td className="px-5 py-3 text-app-text">{e.app.name}</td>
                  <td className="px-5 py-3 text-app-muted">{e.gradeBand.replace("_", "-")}</td>
                  <td className="px-5 py-3 text-app-muted max-w-sm truncate">&quot;{e.queryText}&quot;</td>
                  <td className="px-5 py-3">
                    <RiskBadge level={e.riskLevel} />
                  </td>
                  <td className="px-5 py-3">
                    <ActionLabel action={e.action} />
                  </td>
                </tr>
              ))}
              {events.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-app-muted text-sm">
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
