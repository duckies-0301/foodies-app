"use client";

import { useNow } from "@/lib/hooks";
import { openLabel, openState } from "@/lib/hours";
import type { OpeningHours } from "@/lib/types";

const TONE = {
  open: "bg-open-soft text-open-ink",
  closed: "bg-danger-soft text-danger",
  muted: "bg-paper text-muted",
} as const;

/** Trạng thái mở cửa phụ thuộc giờ hiện tại nên tính ở trình duyệt (trang quán là trang tĩnh). */
export function OpenBadge({ hours }: { hours?: OpeningHours }) {
  const now = useNow();
  if (!now) return <span className="h-[22px] w-24 rounded-md bg-paper" aria-hidden />;
  const l = openLabel(openState(hours, now));
  return <span className={`rounded-md px-2 py-[3px] text-[11px] font-semibold ${TONE[l.tone]}`}>{l.text}</span>;
}
