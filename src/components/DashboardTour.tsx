"use client";

import { useEffect, useState } from "react";

export type TourStep = {
  /** CSS selector for the element to spotlight. Steps whose target isn't
   *  on the page (hidden on this breakpoint, no data yet, etc.) are
   *  skipped automatically. */
  target: string;
  title: string;
  body: string;
};

function startEventName(tourId: string) {
  return `guardia-tour:start:${tourId}`;
}

/** Fires the given tour, whether or not it's been seen before. Used by
 *  TourButton, and anything else that wants to replay a tour on demand. */
export function startDashboardTour(tourId: string) {
  window.dispatchEvent(new Event(startEventName(tourId)));
}

/** A small "Take a tour" trigger — drop one in each dashboard's nav so the
 *  walkthrough can always be replayed, even after its one-time auto-run. */
export function TourButton({ tourId, className = "" }: { tourId: string; className?: string }) {
  return (
    <button
      type="button"
      onClick={() => startDashboardTour(tourId)}
      className={
        className ||
        "inline-flex items-center gap-1.5 text-xs font-medium text-app-muted hover:text-app-text transition-colors shrink-0"
      }
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M9.5 9a2.5 2.5 0 0 1 4.9.8c0 1.7-2.4 2-2.4 3.7" />
        <path d="M12 17.5h.01" />
      </svg>
      Take a tour
    </button>
  );
}

const PAD = 8;
const TOOLTIP_WIDTH = 320;

export function DashboardTour({ tourId, steps }: { tourId: string; steps: TourStep[] }) {
  const storageKey = `guardia-tour-seen:${tourId}`;
  const [active, setActive] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);

  // Auto-run once per browser, the first time this dashboard is visited.
  useEffect(() => {
    try {
      if (localStorage.getItem(storageKey)) return;
    } catch {
      return;
    }
    const t = setTimeout(() => {
      setStepIndex(0);
      setActive(true);
    }, 800);
    return () => clearTimeout(t);
  }, [storageKey]);

  // Let a "Take a tour" button replay it anytime.
  useEffect(() => {
    function onStart() {
      setStepIndex(0);
      setActive(true);
    }
    const name = startEventName(tourId);
    window.addEventListener(name, onStart);
    return () => window.removeEventListener(name, onStart);
  }, [tourId]);

  const finish = () => {
    setActive(false);
    setRect(null);
    try {
      localStorage.setItem(storageKey, "1");
    } catch {}
  };

  // Measure (and re-measure on scroll/resize) the current step's target,
  // skipping steps whose element isn't on the page right now.
  useEffect(() => {
    if (!active) return;
    const step = steps[stepIndex];
    if (!step) {
      const t = setTimeout(finish, 0);
      return () => clearTimeout(t);
    }
    const el = document.querySelector<HTMLElement>(step.target);
    if (!el) {
      const t = setTimeout(() => {
        if (stepIndex < steps.length - 1) setStepIndex((i) => i + 1);
        else finish();
      }, 0);
      return () => clearTimeout(t);
    }
    el.scrollIntoView({ block: "center", behavior: "smooth" });
    const measure = () => setRect(el.getBoundingClientRect());
    const t = setTimeout(measure, 300);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      clearTimeout(t);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, stepIndex]);

  const next = () => {
    if (stepIndex >= steps.length - 1) finish();
    else setStepIndex((i) => i + 1);
  };
  const back = () => setStepIndex((i) => Math.max(0, i - 1));

  useEffect(() => {
    if (!active) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") finish();
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") back();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, stepIndex]);

  if (!active || !rect || typeof window === "undefined") return null;

  const step = steps[stepIndex];
  const top = rect.top - PAD;
  const left = rect.left - PAD;
  const width = rect.width + PAD * 2;
  const height = rect.height + PAD * 2;

  // Clamp against the *visible* edges of the spotlighted element, not its
  // full box — a target taller than the viewport (e.g. a long table)
  // would otherwise push the tooltip off-screen entirely.
  const estTooltipHeight = 190;
  const visibleTop = Math.max(top, 0);
  const visibleBottom = Math.min(top + height, window.innerHeight);
  const spaceBelow = window.innerHeight - visibleBottom;
  const spaceAbove = visibleTop;
  const placeBelow = spaceBelow >= spaceAbove;
  const rawTooltipTop = placeBelow ? visibleBottom + 14 : visibleTop - estTooltipHeight - 14;
  const tooltipTop = Math.max(16, Math.min(rawTooltipTop, window.innerHeight - estTooltipHeight - 16));
  const tooltipLeft = Math.min(Math.max(left, 16), window.innerWidth - TOOLTIP_WIDTH - 16);

  return (
    <div className="fixed inset-0 z-[999]" role="dialog" aria-modal="true" aria-label={step.title}>
      <button
        type="button"
        aria-label="Skip tour"
        onClick={finish}
        className="absolute inset-0 w-full h-full cursor-default bg-transparent"
      />
      <div
        aria-hidden="true"
        className="absolute rounded-xl pointer-events-none transition-all duration-300 ease-out"
        style={{
          top,
          left,
          width,
          height,
          boxShadow: "0 0 0 9999px rgba(3, 7, 13, 0.8)",
          border: "2px solid rgba(45, 212, 191, 0.85)",
        }}
      />
      <div
        className="absolute app-card rounded-2xl p-5 shadow-2xl pointer-events-auto transition-all duration-300 ease-out"
        style={{
          width: TOOLTIP_WIDTH,
          left: tooltipLeft,
          top: tooltipTop,
        }}
      >
        <p className="text-[11px] font-semibold text-app-teal uppercase tracking-wide mb-1.5">
          Step {stepIndex + 1} of {steps.length}
        </p>
        <h3 className="text-sm font-semibold text-app-text mb-1.5">{step.title}</h3>
        <p className="text-sm text-app-muted leading-relaxed">{step.body}</p>
        <div className="flex items-center justify-between mt-4">
          <button type="button" onClick={finish} className="text-xs text-app-muted hover:text-app-text transition-colors">
            Skip tour
          </button>
          <div className="flex items-center gap-2">
            {stepIndex > 0 && (
              <button
                type="button"
                onClick={back}
                className="text-xs font-medium px-3 py-1.5 rounded-full border border-app-border text-app-text hover:bg-white/5 transition-colors"
              >
                Back
              </button>
            )}
            <button
              type="button"
              onClick={next}
              className="text-xs font-semibold px-3 py-1.5 rounded-full bg-app-teal text-[#04211d] hover:opacity-90 transition-opacity"
            >
              {stepIndex === steps.length - 1 ? "Done" : "Next"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
