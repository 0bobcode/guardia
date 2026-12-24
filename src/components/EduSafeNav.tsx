"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/edusafe", label: "Dashboard" },
  { href: "/edusafe/activity", label: "Activity" },
  { href: "/edusafe/settings", label: "Settings" },
];

export function EduSafeNav() {
  const pathname = usePathname();

  return (
    <nav className="flex items-center gap-1 overflow-x-auto dark-scroll -mx-4 px-4 md:mx-0 md:px-0 rounded-full border border-app-border bg-white/[0.03] p-1 w-fit max-w-full">
      {NAV.map((item) => {
        const active = item.href === "/edusafe" ? pathname === item.href : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            data-tour={`edusafe-nav-${item.label.toLowerCase()}`}
            className={`shrink-0 px-3 py-1.5 text-sm rounded-full transition-colors ${
              active ? "text-app-text bg-white/10" : "text-app-muted hover:text-app-text hover:bg-white/5"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
