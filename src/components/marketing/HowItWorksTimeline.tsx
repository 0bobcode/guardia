"use client";

import { useRef } from "react";
import { Reveal } from "./Reveal";
import { DraggableScanPanel } from "./DraggableScanPanel";

type Step = { n: string; title: string; body: string; icon: React.ReactNode };

export function HowItWorksTimeline({ steps }: { steps: Step[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const avoidRef = useRef<HTMLDivElement>(null);

  return (
    <div ref={containerRef} className="relative grid lg:grid-cols-[1fr_380px] gap-12 items-start">
      {/* A vertical dot-timeline rather than a card grid — the three steps
          are sequential, so the rail makes that order legible at a glance,
          like Rolli's stacked "who it's for" cards. */}
      <div ref={avoidRef} className="relative max-w-2xl">
        <div
          aria-hidden="true"
          className="absolute left-[21px] top-5 bottom-5 w-px bg-gradient-to-b from-brand-orange/60 via-brand-orange/15 to-transparent"
        />
        <div className="space-y-10">
          {steps.map((s, i) => (
            <Reveal key={s.n} delay={i * 120} className="relative pl-16">
              <div className="absolute left-0 top-0 h-11 w-11 rounded-full bg-brand-navy border-2 border-brand-orange/50 flex items-center justify-center text-brand-orange">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  {s.icon}
                </svg>
              </div>
              <span className="text-xs font-mono font-semibold text-brand-orange tracking-wider">STEP {s.n}</span>
              <h3 className="mt-2 text-lg font-bold text-white">{s.title}</h3>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed max-w-md">{s.body}</p>
            </Reveal>
          ))}
        </div>
      </div>

      {/* Reserves the column's width so the timeline never reflows while
          dragging — the visible panel floats absolutely on top of it. */}
      <div className="hidden lg:block" aria-hidden="true" />

      <DraggableScanPanel containerRef={containerRef} avoidRef={avoidRef} />
    </div>
  );
}
