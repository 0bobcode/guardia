"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/Button";

// Shows once the hero's own CTAs have scrolled out of view — a flat,
// full-bleed bottom action bar, matching Rolli's own sticky CTA (not a
// floating pill; a pill here would need its own opaque background to avoid
// showing whatever's behind it, same issue the top nav had). Same
// rAF-throttled scroll-listener pattern as ScrollProgress.tsx.
const SHOW_AFTER_PX = 760;

export function StickyCta() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let ticking = false;

    function update() {
      setVisible(window.scrollY > SHOW_AFTER_PX);
      ticking = false;
    }

    function onScroll() {
      if (!ticking) {
        requestAnimationFrame(update);
        ticking = true;
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className={`fixed bottom-0 left-0 right-0 z-50 border-t border-white/10 bg-brand-navy/95 backdrop-blur-md shadow-xl shadow-black/30 transition-transform duration-300 ${
        visible ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        <p className="text-sm font-medium text-white hidden sm:block">Ready to see it in action?</p>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <Button href="/contact" variant="ghost" size="sm" className="hidden sm:inline-flex">
            Talk to us
          </Button>
          <Button href="/login" variant="primary" size="sm" className="flex-1 sm:flex-none">
            Get started
          </Button>
        </div>
      </div>
    </div>
  );
}
