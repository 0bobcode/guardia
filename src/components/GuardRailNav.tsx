"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconDashboard, IconAlert, IconReports, IconPolicies, IconSettings } from "@/components/icons";

const NAV = [
  { href: "/guardrail", label: "Dashboard", Icon: IconDashboard },
  { href: "/guardrail/alerts", label: "Alerts", Icon: IconAlert },
  { href: "/guardrail/reports", label: "Reports", Icon: IconReports },
  { href: "/guardrail/policies", label: "Policies", Icon: IconPolicies },
  { href: "/guardrail/settings", label: "Settings", Icon: IconSettings },
];

export function GuardRailNav() {
  const pathname = usePathname();

  return (
    <nav className="flex md:block md:flex-1 overflow-x-auto dark-scroll gap-1 md:gap-0 md:space-y-1 px-3 py-2 md:py-4">
      {NAV.map((item) => {
        const active = item.href === "/guardrail" ? pathname === item.href : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            data-tour={`guardrail-nav-${item.label.toLowerCase()}`}
            className={`flex items-center gap-3 px-3 py-2 rounded-full text-sm transition-colors shrink-0 whitespace-nowrap ${
              active ? "bg-white/10 text-white" : "text-slate-300 hover:bg-white/5 hover:text-white"
            }`}
          >
            <item.Icon className={active ? "text-app-teal" : "text-slate-400"} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
