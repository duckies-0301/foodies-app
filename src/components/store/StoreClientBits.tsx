"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { appleMapsNavUrl, googleMapsNavUrl, isAppleDevice } from "@/lib/directions";
import { distanceMeters, estimateMinutes, formatDistance } from "@/lib/geo";
import { useLocalStorage } from "@/lib/hooks";
import type { LatLng } from "@/lib/types";
import { BackIcon, BookmarkIcon, CloseIcon, NavArrowIcon, ShareIcon } from "../icons";
import { RouteMap } from "../map";

/** Đọc điểm xuất phát `?from=lat,lng` do trang tìm kiếm truyền sang. */
export function useFromParam(): LatLng | null {
  const sp = useSearchParams();
  const raw = sp.get("from");
  if (!raw) return null;
  const [lat, lng] = raw.split(",").map(Number);
  return Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null;
}

export function BackButton() {
  const sp = useSearchParams();
  const from = sp.get("from");
  const href = from ? `/?lat=${from.split(",")[0]}&lng=${from.split(",")[1]}` : "/";
  return (
    <Link href={href} aria-label="Quay lại" className="flex size-11 items-center justify-center rounded-full bg-white text-ink shadow-[0_2px_8px_rgba(28,25,23,0.15)]">
      <BackIcon size={20} />
    </Link>
  );
}

export function DistanceLine({ dest }: { dest: LatLng }) {
  const from = useFromParam();
  if (!from) return null;
  const d = distanceMeters(from, dest);
  return (
    <>
      {formatDistance(d)} · {estimateMinutes(d, "walk")} phút đi bộ ·{" "}
    </>
  );
}

const SAVED_KEY = "fm:saved";

function parseSaved(raw: string | null): string[] {
  try {
    const v = JSON.parse(raw ?? "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

/** Lưu quán (F17). Tạm lưu trong trình duyệt; khi có đăng nhập (F16) sẽ chuyển sang bảng `favorites`. */
export function SaveShareButtons({ storeId, name }: { storeId: string; name: string }) {
  const [raw, setRaw] = useLocalStorage(SAVED_KEY);
  const list = parseSaved(raw);
  const saved = list.includes(storeId);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2000);
    return () => clearTimeout(t);
  }, [toast]);

  const toggleSave = () => {
    const next = saved ? list.filter((x) => x !== storeId) : [...list, storeId];
    setRaw(JSON.stringify(next));
    setToast(saved ? "Đã bỏ lưu" : "Đã lưu quán");
  };

  // F13: chia sẻ qua Zalo/Messenger bằng Web Share API, dự phòng sao chép link
  const share = async () => {
    const url = `${window.location.origin}/quan/${storeId}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: name, text: `${name} – trên Foodies Map`, url });
      } catch {
        /* người dùng huỷ */
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setToast("Đã sao chép link");
    } catch {
      setToast(url);
    }
  };

  const btn = "flex size-11 items-center justify-center rounded-full bg-white text-ink shadow-[0_2px_8px_rgba(28,25,23,0.15)]";
  return (
    <div className="flex gap-2">
      <button type="button" onClick={toggleSave} aria-pressed={saved} aria-label={saved ? "Bỏ lưu quán" : "Lưu quán"} className={btn}>
        <BookmarkIcon size={20} fill={saved ? "currentColor" : "none"} className={saved ? "text-accent" : ""} />
      </button>
      <button type="button" onClick={share} aria-label="Chia sẻ" className={btn}>
        <ShareIcon size={20} />
      </button>
      {toast && (
        <div role="status" className="fixed bottom-28 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-white shadow-float">
          {toast}
        </div>
      )}
    </div>
  );
}

export function StoreMiniMap({ dest }: { dest: LatLng }) {
  const from = useFromParam();
  return (
    <div className="h-40 overflow-hidden rounded-2xl bg-paper">
      <RouteMap dest={dest} origin={from} interactive={false} />
    </div>
  );
}

/**
 * FR-16: "Bắt đầu" mở thẳng chế độ dẫn đường. Trên iOS hỏi chọn Google Maps
 * hoặc Apple Maps.
 */
export function StartNavButton({ dest, className = "" }: { dest: LatLng; className?: string }) {
  const [chooser, setChooser] = useState(false);
  const google = googleMapsNavUrl(dest, "bike");
  return (
    <>
      <a
        href={google}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => {
          if (isAppleDevice()) {
            e.preventDefault();
            setChooser(true);
          }
        }}
        className={`flex h-[52px] items-center justify-center gap-2 rounded-[14px] bg-accent text-base font-bold text-white hover:bg-accent-dark ${className}`}
      >
        <NavArrowIcon size={20} />
        Bắt đầu
      </a>
      {chooser && (
        <div role="dialog" aria-modal="true" aria-label="Mở bằng ứng dụng" className="fixed inset-0 z-[2000] flex items-end bg-ink/40" onClick={() => setChooser(false)}>
          <div className="w-full rounded-t-[22px] bg-white p-4 pb-8" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-bold">Mở dẫn đường bằng</h2>
              <button type="button" aria-label="Đóng" onClick={() => setChooser(false)} className="flex size-10 items-center justify-center rounded-full hover:bg-paper">
                <CloseIcon size={18} />
              </button>
            </div>
            <div className="flex flex-col gap-2">
              <a href={google} target="_blank" rel="noopener noreferrer" className="flex h-12 items-center justify-center rounded-xl border border-border font-semibold">
                Google Maps
              </a>
              <a href={appleMapsNavUrl(dest, "bike")} className="flex h-12 items-center justify-center rounded-xl border border-border font-semibold">
                Apple Maps
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function RoutePreviewLink({ storeId, className = "" }: { storeId: string; className?: string }) {
  const sp = useSearchParams();
  const from = sp.get("from");
  return (
    <Link
      href={`/quan/${storeId}/chi-duong${from ? `?from=${from}` : ""}`}
      className={`flex h-[52px] items-center justify-center rounded-[14px] border border-border text-sm font-semibold ${className}`}
    >
      Xem lộ trình
    </Link>
  );
}
