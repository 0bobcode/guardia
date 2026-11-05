"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/Button";

const NAV = [
  { href: "/products/guardrail", label: "GuardRail" },
  { href: "/products/trusted", label: "TrustEd" },
  { href: "/products/edusafe", label: "EduSafe" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function MarketingHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    // The header itself stays a full-bleed, opaque dark bar — on a light
    // marketing page (About, Contact, etc.) there's no AnimatedWaves behind
    // it to fill that gap, so a transparent inset pill would show that
    // page's white background right through the margin around it.
    <header className="sticky top-0 z-40 bg-brand-navy/85 backdrop-blur-md border-b border-white/5">
      <div className="mx-auto max-w-5xl px-4 py-2">
        <div className="flex items-center justify-between h-12 rounded-full border border-white/10 bg-white/[0.04] pl-5 pr-2">
          <Link href="/" className="flex items-center shrink-0 group">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/guardia-logo.png"
              alt="Guardia"
              className="h-6 w-auto transition-transform group-hover:scale-105"
            />
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {NAV.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-2 text-sm rounded-full transition-colors ${
                    active ? "text-white bg-white/10 font-medium" : "text-slate-300 hover:text-white hover:bg-white/5"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden md:block">
            <Button href="/login" variant="primary" size="sm">
              Sign in
            </Button>
          </div>

          <button
            onClick={() => setOpen((o) => !o)}
            className="md:hidden p-2 -mr-1 text-white"
            aria-label="Toggle menu"
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              {open ? <path d="M5 5l10 10M15 5L5 15" /> : <path d="M3 5h14M3 10h14M3 15h14" />}
            </svg>
          </button>
        </div>

        {open && (
          <div className="md:hidden mt-2 rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-3 flex flex-col gap-1">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`px-3 py-2 text-sm rounded-md ${
                  pathname === item.href ? "text-white bg-white/10 font-medium" : "text-slate-300"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <Button href="/login" variant="primary" size="sm" className="mt-2 w-full">
              Sign in
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}
