"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { RiskBadge } from "@/components/RiskBadge";

const GAP_PX = 24;

/** A "window" the visitor can drag by its title bar — stays inside the
 *  section it's rendered in, and can't be dragged over the step text to
 *  its left (clamped against `avoidRef`'s live bounding box, not a fixed
 *  pixel guess, so it still holds at any viewport width). Pointer events
 *  only bind to the title bar, like a real window, so dragging never
 *  fights with selecting the code inside. */
export function DraggableScanPanel({
  containerRef,
  avoidRef,
}: {
  containerRef: React.RefObject<HTMLDivElement | null>;
  avoidRef: React.RefObject<HTMLDivElement | null>;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  const dragState = useRef<{ pointerId: number; startX: number; startY: number; startTop: number; startLeft: number } | null>(null);

  const clamp = useCallback(
    (top: number, left: number) => {
      const container = containerRef.current;
      const panel = panelRef.current;
      if (!container || !panel) return { top, left };
      const cw = container.clientWidth;
      const ch = container.clientHeight;
      const pw = panel.offsetWidth;
      const ph = panel.offsetHeight;

      let minLeft = 0;
      const avoid = avoidRef.current;
      if (avoid) {
        const containerRect = container.getBoundingClientRect();
        const avoidRect = avoid.getBoundingClientRect();
        minLeft = Math.max(0, avoidRect.right - containerRect.left + GAP_PX);
      }
      const maxLeft = Math.max(minLeft, cw - pw);
      const maxTop = Math.max(0, ch - ph);
      return {
        top: Math.min(Math.max(top, 0), maxTop),
        left: Math.min(Math.max(left, minLeft), maxLeft),
      };
    },
    [containerRef, avoidRef]
  );

  // Re-clamp on resize so a narrower viewport can't leave the panel
  // stranded over the text or hanging off the section.
  useEffect(() => {
    function onResize() {
      setPos((p) => (p ? clamp(p.top, p.left) : p));
    }
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [clamp]);

  const onHandlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      const panel = panelRef.current;
      const container = containerRef.current;
      if (!panel || !container) return;
      const panelRect = panel.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();
      dragState.current = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        startTop: panelRect.top - containerRect.top,
        startLeft: panelRect.left - containerRect.left,
      };
      setPos({ top: dragState.current.startTop, left: dragState.current.startLeft });
      setDragging(true);
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
    },
    [containerRef]
  );

  const onHandlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      const d = dragState.current;
      if (!d || d.pointerId !== e.pointerId) return;
      setPos(clamp(d.startTop + (e.clientY - d.startY), d.startLeft + (e.clientX - d.startX)));
    },
    [clamp]
  );

  const endDrag = useCallback((e: React.PointerEvent) => {
    dragState.current = null;
    setDragging(false);
    (e.target as HTMLElement).releasePointerCapture(e.pointerId);
  }, []);

  return (
    <div
      ref={panelRef}
      className={`hidden lg:block absolute w-[360px] rounded-xl overflow-hidden border border-white/10 bg-[#0b0f1c] shadow-2xl transition-shadow ${
        dragging ? "shadow-brand-orange/20 shadow-2xl" : "shadow-black/40"
      }`}
      style={pos ? { top: pos.top, left: pos.left } : { top: 0, right: 0 }}
    >
      <div
        onPointerDown={onHandlePointerDown}
        onPointerMove={onHandlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        className={`flex items-center gap-2 px-4 py-3 border-b border-white/10 bg-white/[0.03] touch-none select-none ${
          dragging ? "cursor-grabbing" : "cursor-grab"
        }`}
        title="Drag me"
      >
        <div className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
        </div>
        <span className="ml-2 text-[11px] text-slate-400 font-mono">POST guardia.ai/api/scan</span>
      </div>
      <div className="p-4">
        <p className="text-[11px] text-slate-500 mb-3">One endpoint. Any AI app, any language.</p>
        <div className="rounded-md bg-black/40 border border-white/10 p-3 font-mono text-[11px] leading-relaxed overflow-x-auto">
          <p className="text-brand-teal">POST /api/scan</p>
          <p className="mt-1.5 text-slate-300">
            {"{"} <span className="text-slate-500">&quot;text&quot;</span>: &quot;...&quot;,{" "}
            <span className="text-slate-500">&quot;gradeBand&quot;</span>: &quot;K_5&quot; {"}"}
          </p>
          <div className="mt-3 pt-3 border-t border-white/10 flex items-center gap-2">
            <span className="text-slate-600">→</span>
            <RiskBadge level="HIGH" />
            <span className="text-red-300 font-medium">Blocked</span>
          </div>
          <p className="mt-1.5 text-slate-500">matched: jailbreak_bypass</p>
        </div>
      </div>
    </div>
  );
}
