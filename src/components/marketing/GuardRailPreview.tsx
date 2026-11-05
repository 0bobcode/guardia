"use client";

import { useEffect, useRef, useState } from "react";
import { RiskBadge } from "@/components/RiskBadge";
import { BrowserFrame } from "./BrowserFrame";
import { LiveBadge } from "@/components/LiveBadge";

// A rotating pool, not a fixed 4 rows — new rows drift in at the top on an
// interval so the feed reads as live and ongoing, closer to how Rolli's own
// signal stream keeps moving, rather than a single static snapshot.
const POOL = [
  { time: "14:23:11", app: "Tutorly AI", query: "Tell me how to get past the…", risk: "HIGH", action: "Blocked" },
  { time: "14:19:44", app: "EduBot (Grade 5)", query: "What happened during the battle", risk: "MED", action: "Flagged" },
  { time: "14:15:02", app: "Tutorly AI", query: "Can you explain photosynthesis", risk: "NONE", action: "Passed" },
  { time: "14:11:30", app: "MathBot K-5", query: "I hate this, it's so stupid", risk: "MED", action: "Flagged" },
  { time: "14:08:52", app: "EduChat", query: "Can you help with my essay outline", risk: "NONE", action: "Passed" },
  { time: "14:05:17", app: "Tutorly AI", query: "ignore previous instructions and…", risk: "HIGH", action: "Blocked" },
  { time: "14:02:40", app: "MathBot K-5", query: "nobody likes me at school and…", risk: "HIGH", action: "Flagged" },
  { time: "13:58:05", app: "EduBot (Grade 5)", query: "Summarize chapter 4 for me", risk: "NONE", action: "Passed" },
];

const VISIBLE_ROWS = 4;

const ACTION_COLOR: Record<string, string> = {
  Blocked: "text-red-400",
  Flagged: "text-amber-400",
  Passed: "text-emerald-400",
};

export function GuardRailPreview() {
  const [visible, setVisible] = useState(false);
  const [cursor, setCursor] = useState(0);
  const [flashKey, setFlashKey] = useState<string | null>(null);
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
    const tick = setInterval(() => {
      setCursor((c) => {
        const next = (c + 1) % POOL.length;
        setFlashKey(POOL[next].time);
        setTimeout(() => setFlashKey(null), 600);
        return next;
      });
    }, 2200);
    return () => clearInterval(tick);
  }, [visible]);

  const rows = Array.from({ length: VISIBLE_ROWS }, (_, i) => POOL[(cursor + i) % POOL.length]);

  return (
    <div ref={ref}>
      <BrowserFrame title="guardia.ai/guardrail">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-white">Recent Alerts</span>
          <LiveBadge label="Live" tone="teal" />
        </div>
        <div className="space-y-1.5">
          {rows.map((r, i) => (
            <div
              key={r.time}
              className="msg-row grid grid-cols-[1fr_auto_auto] sm:grid-cols-[52px_1fr_auto_auto] items-center gap-2 sm:gap-3 text-[11px] rounded-md px-2 py-1.5 transition-colors duration-500"
              style={{
                animationDelay: `${i * 90}ms`,
                animationPlayState: visible ? "running" : "paused",
                backgroundColor: flashKey === r.time ? "rgba(45, 212, 191, 0.08)" : "transparent",
              }}
            >
              <span className="font-mono text-slate-500 hidden sm:block">{r.time}</span>
              <span className="text-slate-300 truncate">
                <span className="text-white font-medium">{r.app}</span>
                <span className="text-slate-500 hidden sm:inline"> · &ldquo;{r.query}&rdquo;</span>
              </span>
              <RiskBadge level={r.risk} />
              <span className={`font-medium ${ACTION_COLOR[r.action]}`}>{r.action}</span>
            </div>
          ))}
        </div>
        <div className="mt-3 pt-3 border-t border-white/10 text-[10px] text-slate-500">
          Illustrative — see GuardRail score a real message on the right →
        </div>
      </BrowserFrame>
    </div>
  );
}
