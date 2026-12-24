"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/trusted", label: "Dashboard" },
  { href: "/trusted/sessions", label: "Sessions" },
  { href: "/trusted/activity", label: "Activity" },
  { href: "/trusted/consents", label: "Consents" },
  { href: "/trusted/settings", label: "Settings" },
];

export function TrustedNav({ pendingConsents }: { pendingConsents: number }) {
  const pathname = usePathname();

  return (
    <nav className="flex items-center gap-1 overflow-x-auto dark-scroll -mx-4 px-4 md:mx-0 md:px-0 rounded-full border border-app-border bg-white/[0.03] p-1 w-fit max-w-full">
      {NAV.map((item) => {
        const active = item.href === "/trusted" ? pathname === item.href : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            data-tour={`trusted-nav-${item.label.toLowerCase()}`}
            className={`relative shrink-0 px-3 py-1.5 text-sm rounded-full transition-colors ${
              active ? "text-app-text bg-white/10" : "text-app-muted hover:text-app-text hover:bg-white/5"
            }`}
          >
            {item.label}
            {item.href === "/trusted/consents" && pendingConsents > 0 && (
              <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full bg-app-orange text-white text-[10px] font-semibold flex items-center justify-center">
                {pendingConsents}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
