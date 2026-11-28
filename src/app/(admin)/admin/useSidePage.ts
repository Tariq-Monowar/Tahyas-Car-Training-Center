"use client";
/**
 * Student details as a full-screen page that slides in from the side on phones
 * (a side panel on wider screens). Closes with the back arrow, the phone's own
 * Back button/gesture, or a swipe to the right. Pure client state — no requests.
 */
import { useCallback, useEffect, useRef, useState } from "react";

const OUT_MS = 200;

export function useSidePage(open: boolean, onClose: () => void) {
  const [leaving, setLeaving] = useState(false);
  const [dx, setDx] = useState(0);
  const start = useRef<{ x: number; y: number; lock: "x" | "y" | null } | null>(null);
  const pushed = useRef(false);

  const finish = useCallback(() => {
    setLeaving(true);
    setTimeout(() => { setLeaving(false); setDx(0); onClose(); }, OUT_MS);
  }, [onClose]);

  // Phone Back button closes the page instead of leaving the admin panel
  useEffect(() => {
    if (!open) return;
    if (!pushed.current) { history.pushState({ sidePage: 1 }, ""); pushed.current = true; }
    const onPop = () => { pushed.current = false; finish(); };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [open, finish]);

  /** Close from the UI: undo our history entry (that fires popstate → finish). */
  const close = useCallback(() => {
    if (pushed.current) history.back();
    else finish();
  }, [finish]);

  // Closed some other way (e.g. the student was deleted) → drop our history entry
  useEffect(() => {
    if (!open && pushed.current) { pushed.current = false; history.back(); }
  }, [open]);

  const touch = {
    onTouchStart: (e: React.TouchEvent) => { const t = e.touches[0]; start.current = { x: t.clientX, y: t.clientY, lock: null }; },
    onTouchMove: (e: React.TouchEvent) => {
      const s = start.current; if (!s) return;
      const t = e.touches[0], mx = t.clientX - s.x, my = t.clientY - s.y;
      if (!s.lock && Math.hypot(mx, my) > 10) s.lock = Math.abs(mx) > Math.abs(my) * 1.4 && mx > 0 ? "x" : "y";
      if (s.lock === "x") setDx(Math.max(0, mx));
    },
    onTouchEnd: () => {
      const s = start.current; start.current = null;
      if (s?.lock !== "x") return;
      if (dx > Math.min(120, window.innerWidth * 0.3)) close(); else setDx(0);
    },
  };

  const style: React.CSSProperties | undefined = dx
    ? { transform: `translateX(${dx}px)`, transition: "none" }
    : undefined;

  return { leaving, close, touch, style };
}
