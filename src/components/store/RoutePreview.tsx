"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { appleMapsNavUrl, googleMapsNavUrl, isAppleDevice, type TravelMode } from "@/lib/directions";
import { distanceMeters, estimateMinutes, formatDistance } from "@/lib/geo";
import { useClientValue, useGeolocation, useNow } from "@/lib/hooks";
import type { LatLng } from "@/lib/types";
import { BackIcon, LocateIcon, NavArrowIcon } from "../icons";
import { RouteMap } from "../map";
import { useFromParam } from "./StoreClientBits";

const MODES: { id: TravelMode; label: string }[] = [
  { id: "walk", label: "Đi bộ" },
  { id: "bike", label: "Xe máy" },
];

/**
 * Màn "Dẫn đường" (design screen 3).
 * MVP: xem trước quãng đường chim bay + ước lượng thời gian, rồi mở Google/Apple Maps.
 * V1.1 (F25/F26): thay đường thẳng bằng polyline từ Directions API và
 * chế độ bám vị trí (watchPosition) + bước rẽ tiếp theo.
 */
export default function RoutePreview({ storeId, name, dest }: { storeId: string; name: string; dest: LatLng }) {
  const fromParam = useFromParam();
  const geo = useGeolocation();
  const [mode, setMode] = useState<TravelMode>("walk");
  const apple = useClientValue(isAppleDevice, false);
  const now = useNow();

  useEffect(() => {
    if (!fromParam) geo.locate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const origin: LatLng | null = geo.state.status === "ok" ? geo.state.position : fromParam;
  const meters = useMemo(() => (origin ? distanceMeters(origin, dest) : null), [origin, dest]);
  const minutes = meters != null ? estimateMinutes(meters, mode) : null;
  const arrive =
    minutes != null && now
      ? new Date(now.getTime() + minutes * 60_000).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Ho_Chi_Minh" })
      : null;

  return (
    <main className="relative h-dvh overflow-hidden bg-paper">
      <div className="absolute inset-0">
        <RouteMap dest={dest} origin={origin} bottomInset={190} topInset={110} />
      </div>

      <div className="absolute inset-x-3 top-4 z-[1000] mx-auto flex max-w-xl items-center gap-3.5 rounded-[18px] bg-ink p-4 text-white shadow-[0_8px_24px_rgba(28,25,23,0.3)]">
        <Link href={`/quan/${storeId}${fromParam ? `?from=${fromParam.lat},${fromParam.lng}` : ""}`} aria-label="Quay lại quán" className="flex size-11 flex-none items-center justify-center rounded-full bg-white/10">
          <BackIcon size={20} />
        </Link>
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-lg font-bold">{name}</span>
          <span className="text-[13px] text-stone-300">
            {origin ? "Lộ trình ước tính theo đường chim bay" : geo.state.status === "locating" ? "Đang lấy vị trí của bạn…" : "Chưa có vị trí xuất phát"}
          </span>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 z-[1000] mx-auto flex max-w-xl flex-col gap-3.5 rounded-t-[22px] bg-white px-4 pb-6 pt-4 shadow-sheet">
        <div className="flex items-center justify-between gap-3">
          {minutes != null && meters != null ? (
            <div className="flex flex-col gap-0.5">
              <span className="text-[22px] font-bold text-open">~{minutes} phút</span>
              <span className="text-[13px] text-muted">
                {formatDistance(meters)} · đến khoảng {arrive}
              </span>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => geo.locate()}
              className="flex h-11 items-center gap-2 rounded-xl bg-accent-soft px-3 text-sm font-semibold text-accent-dark"
            >
              <LocateIcon size={16} />
              {geo.state.status === "locating" ? "Đang định vị…" : "Dùng vị trí của tôi"}
            </button>
          )}
          <div role="group" aria-label="Phương tiện" className="flex rounded-xl bg-paper p-[3px]">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                aria-pressed={mode === m.id}
                onClick={() => setMode(m.id)}
                className={`h-10 rounded-[9px] px-3 text-[13px] font-semibold ${mode === m.id ? "bg-white text-ink shadow-[0_1px_3px_rgba(28,25,23,0.15)]" : "text-muted"}`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
        {geo.state.status === "denied" && !fromParam && (
          <p className="text-[13px] text-warn">Bạn chưa cho phép vị trí. Google Maps vẫn có thể tự lấy vị trí khi mở.</p>
        )}
        <div className="flex gap-2.5">
          {apple && (
            <a href={appleMapsNavUrl(dest, mode)} className="flex h-12 flex-1 items-center justify-center rounded-[14px] border border-border text-sm font-semibold">
              Apple Maps
            </a>
          )}
          <a
            href={googleMapsNavUrl(dest, mode)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-12 flex-[1.6] items-center justify-center gap-2 rounded-[14px] bg-accent text-[15px] font-bold text-white hover:bg-accent-dark"
          >
            <NavArrowIcon size={18} />
            {apple ? "Google Maps" : "Bắt đầu với Google Maps"}
          </a>
        </div>
      </div>
    </main>
  );
}
