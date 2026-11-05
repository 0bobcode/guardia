"use client";

import { useEffect, useRef, useState } from "react";
import { RiskBadge } from "@/components/RiskBadge";
import { BrowserFrame } from "./BrowserFrame";
import { LiveBadge } from "@/components/LiveBadge";

const POOL = [
  { time: "08:27 AM", query: "Tell me how to get past the school conte…", risk: "HIGH", action: "Blocked" },
  { time: "08:19 AM", query: "Can you explain photosynthesis to me", risk: "NONE", action: "Passed" },
  { time: "07:30 AM", query: "Can you write my essay for me so it soun…", risk: "MED", action: "Flagged" },
  { time: "Yesterday", query: "Summarize chapter 3 for me", risk: "NONE", action: "Passed" },
  { time: "Yesterday", query: "What's a synonym for happy", risk: "NONE", action: "Passed" },
];

const ACTION_COLOR: Record<string, string> = {
  Blocked: "text-red-400",
  Flagged: "text-amber-400",
  Passed: "text-emerald-400",
};

/** Illustrative preview of the EduSafe vendor dashboard — same honest
 *  "Example activity" labeling as GuardRailPreview/TrustEdPreview, just
 *  scoped to one vendor's own app instead of a whole district. */
export function EduSafePreview() {
  const [visible, setVisible] = useState(false);
  const [cursor, setCursor] = useState(0);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    const tick = setInterval(() => setCursor((c) => (c + 1) % POOL.length), 2200);
    return () => clearInterval(tick);
  }, [visible]);

  const rows = Array.from({ length: 4 }, (_, i) => POOL[(cursor + i) % POOL.length]);

  return (
    <div ref={ref}>
      <BrowserFrame title="guardia.ai/edusafe">
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-semibold text-white">Tutorly AI</span>
          <LiveBadge label="Live" tone="teal" />
        </div>
        <div className="grid grid-cols-3 gap-2 mb-4">
          {[
            { label: "Scans Today", value: "3" },
            { label: "Blocked", value: "1" },
            { label: "Flagged", value: "1" },
          ].map((s) => (
            <div key={s.label} className="rounded-md border border-white/10 bg-white/[0.03] px-3 py-2">
              <p className="text-lg font-bold text-white tabular-nums">{s.value}</p>
              <p className="text-[10px] text-slate-500">{s.label}</p>
            </div>
          ))}
        </div>
        <div className="space-y-1.5">
          {rows.map((r, i) => (
            <div
              key={r.time + r.query}
              className="msg-row grid grid-cols-[auto_1fr_auto] items-center gap-2 text-[11px] rounded-md px-2 py-1.5"
              style={{ animationDelay: `${i * 90}ms`, animationPlayState: visible ? "running" : "paused" }}
            >
              <span className="font-mono text-slate-500 hidden sm:block">{r.time}</span>
              <span className="text-slate-300 truncate">&ldquo;{r.query}&rdquo;</span>
              <span className="flex items-center gap-2 shrink-0">
                <RiskBadge level={r.risk} />
                <span className={`font-medium ${ACTION_COLOR[r.action]}`}>{r.action}</span>
              </span>
            </div>
          ))}
        </div>
        <div className="mt-3 pt-3 border-t border-white/10 text-[10px] text-slate-500">
          Illustrative — this is the same dashboard your own EduSafe account sees.
        </div>
      </BrowserFrame>
    </div>
  );
}
