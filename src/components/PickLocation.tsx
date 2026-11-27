"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { PILOT_CENTER } from "@/data/stores";
import { DEFAULT_RADIUS, describeLocation, searchNearby } from "@/lib/api";
import { formatRadius } from "@/lib/geo";
import type { LatLng } from "@/lib/types";
import { BackIcon, PinIcon } from "./icons";
import { PickMap } from "./map";

/** Design screen 4: kéo bản đồ để đặt ghim, rồi tìm món quanh điểm đó. */
export default function PickLocation() {
  const sp = useSearchParams();
  const router = useRouter();
  const initial = useMemo<LatLng>(() => {
    const lat = Number(sp.get("lat"));
    const lng = Number(sp.get("lng"));
    return sp.has("lat") && Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : PILOT_CENTER;
  }, [sp]);
  const [center, setCenter] = useState(initial);
  const [moving, setMoving] = useState(false);

  const place = describeLocation(center);
  const count = useMemo(() => searchNearby({ center, radius: DEFAULT_RADIUS }).total, [center]);
  const q = sp.get("q");

  const confirm = () => {
    const p = new URLSearchParams({ lat: center.lat.toFixed(5), lng: center.lng.toFixed(5), label: place.label });
    if (q) p.set("q", q);
    router.push(`/?${p.toString()}`);
  };

  return (
    <main className="relative h-dvh overflow-hidden bg-paper">
      <div className="absolute inset-0">
        <PickMap
          initial={initial}
          onMoveStart={() => setMoving(true)}
          onMove={(c) => {
            setCenter(c);
            setMoving(false);
          }}
        />
      </div>

      {/* Ghim cố định ở tâm bản đồ */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 z-[1000] flex -translate-x-1/2 -translate-y-full flex-col items-center">
        <div className={`mb-1.5 whitespace-nowrap rounded-lg bg-ink px-2.5 py-1.5 text-xs font-semibold text-white transition-opacity ${moving ? "opacity-0" : ""}`}>
          Kéo bản đồ để đặt ghim
        </div>
        <svg width="40" height="52" viewBox="0 0 40 52" aria-hidden className={`transition-transform ${moving ? "-translate-y-2" : ""}`}>
          <path d="M20 2C10 2 2 10 2 20c0 13 18 30 18 30s18-17 18-30C38 10 30 2 20 2z" fill="#C2410C" stroke="#fff" strokeWidth="3" />
          <circle cx="20" cy="20" r="7" fill="#fff" />
        </svg>
      </div>

      <div className="absolute inset-x-4 top-4 z-[1000] flex items-center gap-2.5">
        <Link href="/" aria-label="Quay lại" className="flex size-11 flex-none items-center justify-center rounded-full bg-white shadow-[0_2px_8px_rgba(28,25,23,0.15)]">
          <BackIcon size={20} />
        </Link>
        <h1 className="flex h-11 flex-1 items-center rounded-[14px] bg-white px-3.5 text-[15px] font-semibold shadow-[0_2px_8px_rgba(28,25,23,0.15)]">
          Chọn vị trí trên bản đồ
        </h1>
      </div>

      <div className="absolute inset-x-0 bottom-0 z-[1000] mx-auto flex max-w-xl flex-col gap-3.5 rounded-t-[22px] bg-white px-4 pb-6 pt-[18px] shadow-sheet">
        <div className="flex items-start gap-3">
          <div className="flex size-10 flex-none items-center justify-center rounded-xl bg-accent-soft text-accent">
            <PinIcon size={20} />
          </div>
          <div className="flex flex-col gap-0.5" aria-live="polite">
            <span className="text-base font-bold">{place.label}</span>
            <span className="text-[13px] text-muted">{place.detail}</span>
            <span className={`mt-0.5 text-xs font-semibold ${count ? "text-open" : "text-warn"}`}>
              {count ? `${count} quán trong ${formatRadius(DEFAULT_RADIUS)} quanh đây` : `Chưa có quán nào trong ${formatRadius(DEFAULT_RADIUS)}`}
            </span>
          </div>
        </div>
        <button type="button" onClick={confirm} className="h-[52px] rounded-[14px] bg-accent text-base font-bold text-white hover:bg-accent-dark">
          Tìm món quanh đây
        </button>
      </div>
    </main>
  );
}
