// Maps a device identifier — an Android package name (from the companion
// app's Accessibility Service) or a website hostname (from the browser
// extension's content script) — to the Guardia App this traffic should be
// scanned and logged against. Unrecognized identifiers are ignored — the
// device monitor only tracks apps/sites Guardia actually knows about.
export const KNOWN_PACKAGES: Record<string, string> = {
  "com.google.android.apps.bard": "Gemini",
  "com.google.android.apps.gemini": "Gemini",
  // Google has been consolidating Search/Assistant/Gemini into one app on
  // some devices/versions — the Gemini surface there is served from this
  // shared package rather than the standalone Gemini app.
  "com.google.android.googlequicksearchbox": "Gemini",
  "com.openai.chatgpt": "ChatGPT",
  "com.anthropic.claude": "Claude",
  // Browser extension identifiers (website hostnames, not package names).
  "gemini.google.com": "Gemini",
  "chatgpt.com": "ChatGPT",
  "chat.openai.com": "ChatGPT",
  "claude.ai": "Claude",
  "chat.deepseek.com": "DeepSeek",
  // Google Search: the client sends the query (STUDENT) and a short summary of
  // what Google showed back (ASSISTANT) — never other pages. Not an AI app,
  // see appMetaForName.
  "google.com/search": "Google Search",
};

export function appNameForPackage(packageName: string): string | null {
  return KNOWN_PACKAGES[packageName] ?? null;
}

export type AppMeta = { subject: string; provider: string };

/** How a newly seen tracked app is described when first created. */
export function appMetaForName(appName: string): AppMeta {
  if (appName === "Google Search") return { subject: "Web Search", provider: "search" };
  // DeepSeek isn't one of GuardRail's own scannable providers (no API key
  // integration, same as Gemini/ChatGPT/Claude being tracked as standalone
  // apps here) — "deepseek" only exists so ProviderBadge knows to hide
  // itself rather than mislabel it as Anthropic-powered.
  if (appName === "DeepSeek") return { subject: "General AI Assistant", provider: "deepseek" };
  return {
    subject: "General AI Assistant",
    provider: appName === "Gemini" ? "google" : appName === "ChatGPT" ? "openai" : "anthropic",
  };
}
