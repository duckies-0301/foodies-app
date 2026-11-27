"use client";

import Link from "next/link";
import { forwardRef } from "react";
import { STORE_TYPE_LABEL, formatPrice } from "@/lib/format";
import { formatDistance } from "@/lib/geo";
import { openLabel, openState } from "@/lib/hours";
import type { SearchResult } from "@/lib/types";
import { BowlIcon } from "./icons";

type Props = {
  result: SearchResult;
  active: boolean;
  href: string;
  now: Date;
  onHover: (id: string | null) => void;
};

const TONE = { open: "text-open", closed: "text-warn", muted: "text-muted" } as const;

const StoreCard = forwardRef<HTMLAnchorElement, Props>(function StoreCard({ result, active, href, now, onHover }, ref) {
  const { store, distance, matchedDishes } = result;
  const dish = matchedDishes[0] ?? store.dishes[0];
  const extra = (matchedDishes.length || store.dishes.length) - 1;
  const open = openLabel(openState(store.openingHours, now));

  return (
    <Link
      ref={ref}
      href={href}
      onMouseEnter={() => onHover(store.id)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(store.id)}
      aria-current={active ? "true" : undefined}
      className={`-mx-2 flex gap-3 rounded-xl border-b border-line px-2 py-3 transition-colors last:border-b-0 ${active ? "bg-accent-soft" : "hover:bg-paper/60"}`}
    >
      <div className="flex size-16 flex-none items-center justify-center rounded-xl bg-accent-tint text-accent-dark lg:size-[72px]">
        <BowlIcon size={26} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex justify-between gap-2">
          <span className="truncate text-[15px] font-semibold">{store.name}</span>
          <span className="whitespace-nowrap text-[13px] font-semibold">{formatDistance(distance)}</span>
        </div>
        {dish && (
          <span className="truncate text-[13px] text-ink-2">
            {dish.name} · <strong className="font-semibold">{formatPrice(dish.price)}</strong>
            {extra > 0 && <span className="text-muted"> · +{extra} món</span>}
          </span>
        )}
        <span className="text-xs text-muted">
          <span className={`font-semibold ${TONE[open.tone]}`}>{open.text}</span> · {STORE_TYPE_LABEL[store.type]}
        </span>
      </div>
    </Link>
  );
});

export default StoreCard;
