import { providerShortLabel } from "@/lib/aiProviders";

const STYLES: Record<string, string> = {
  anthropic: "text-orange-300 bg-orange-500/10",
  openai: "text-emerald-300 bg-emerald-500/10",
  google: "text-blue-300 bg-blue-500/10",
};

/**
 * Shows which model powers an app — e.g. "Tutorly AI [via Claude]". Hides
 * itself when the app name already IS the provider (e.g. the standalone
 * "Claude" app), where the badge would just repeat the name.
 */
export function ProviderBadge({
  provider,
  appName,
  className,
}: {
  provider: string;
  appName?: string;
  className?: string;
}) {
  // Not a GuardRail-integrated provider — no "via X" relationship to show
  // (Google Search isn't an AI model; DeepSeek is tracked as its own
  // standalone app, same as Claude/ChatGPT/Gemini, not routed through a
  // GuardRail API-key integration).
  if (provider === "search" || provider === "deepseek") return null;
  const label = providerShortLabel(provider);
  if (appName && appName === label) return null;

  return (
    <span
      className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${STYLES[provider] ?? "text-app-faint bg-white/5"} ${className ?? ""}`}
    >
      via {label}
    </span>
  );
}
