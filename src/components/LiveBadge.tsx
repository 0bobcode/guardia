export type LiveBadgeTone = "teal" | "orange" | "danger" | "neutral";

const TONE: Record<LiveBadgeTone, { dot: string; text: string; bg: string; border: string }> = {
  teal: { dot: "bg-app-teal", text: "text-app-teal", bg: "bg-app-teal-soft", border: "border-app-teal/30" },
  orange: { dot: "bg-app-orange", text: "text-app-orange", bg: "bg-app-orange-soft", border: "border-app-orange/30" },
  danger: { dot: "bg-red-400", text: "text-red-300", bg: "bg-red-400/10", border: "border-red-400/30" },
  neutral: { dot: "bg-app-faint", text: "text-app-muted", bg: "bg-white/5", border: "border-app-border" },
};

/** A pulsing status pill — "Live", "Watching…", a connection indicator —
 *  generalizing the dot+label pattern that was hand-copied across the
 *  marketing demos, GuardRail/TrustEd headers, and ScreenViewer. */
export function LiveBadge({
  label,
  tone = "teal",
  pulse = true,
  className = "",
}: {
  label: string;
  tone?: LiveBadgeTone;
  pulse?: boolean;
  className?: string;
}) {
  const t = TONE[tone];
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border ${t.border} ${t.bg} px-3 py-1 text-xs font-semibold ${t.text} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${t.dot} ${pulse ? "animate-pulse" : ""}`} />
      {label}
    </span>
  );
}
