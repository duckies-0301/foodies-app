"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

type Snap = "peek" | "half" | "full";

const PEEK = 176;

function snapHeights() {
  const vh = window.innerHeight;
  return { peek: PEEK, half: Math.round(vh * 0.46), full: vh - 132 };
}

/** FR-09: danh sách kết quả dạng bottom sheet kéo lên/xuống trên mobile. */
export default function BottomSheet({ children, onHeightChange }: { children: ReactNode; onHeightChange?: (h: number) => void }) {
  const [snap, setSnap] = useState<Snap>("half");
  const [dragH, setDragH] = useState<number | null>(null);
  const [heights, setHeights] = useState({ peek: PEEK, half: 380, full: 680 });
  const drag = useRef<{ startY: number; startH: number; moved: boolean; h: number } | null>(null);

  useEffect(() => {
    const update = () => setHeights(snapHeights());
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const height = dragH ?? heights[snap];
  const settledHeight = heights[snap];

  useEffect(() => {
    onHeightChange?.(settledHeight);
  }, [settledHeight, onHeightChange]);

  const onPointerDown = (e: React.PointerEvent) => {
    drag.current = { startY: e.clientY, startH: height, moved: false, h: height };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    const dy = drag.current.startY - e.clientY;
    if (Math.abs(dy) > 4) drag.current.moved = true;
    drag.current.h = Math.max(PEEK - 40, Math.min(heights.full, drag.current.startH + dy));
    setDragH(drag.current.h);
  };
  const finish = useCallback(() => {
    if (!drag.current) return;
    const d = drag.current;
    drag.current = null;
    if (!d.moved) {
      setSnap((s) => (s === "peek" ? "half" : s === "half" ? "full" : "peek"));
      setDragH(null);
      return;
    }
    const entries = Object.entries(heights) as [Snap, number][];
    const nearest = entries.reduce((a, b) => (Math.abs(b[1] - d.h) < Math.abs(a[1] - d.h) ? b : a));
    setSnap(nearest[0]);
    setDragH(null);
  }, [heights]);

  return (
    <div
      className="absolute inset-x-0 bottom-0 z-[1050] flex flex-col rounded-t-[22px] bg-white shadow-sheet"
      style={{ height, transition: dragH == null ? "height 220ms ease" : "none" }}
    >
      <button
        type="button"
        aria-label={snap === "full" ? "Thu gọn danh sách" : "Mở rộng danh sách"}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finish}
        onPointerCancel={finish}
        className="flex h-6 w-full flex-none touch-none items-end justify-center"
      >
        <span className="h-1 w-10 rounded-full bg-handle" />
      </button>
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </div>
  );
}
