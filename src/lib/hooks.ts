"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import type { LatLng } from "./types";

export function useDebounced<T>(value: T, delay = 300): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(query);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export type GeoState =
  | { status: "idle" }
  | { status: "locating" }
  | { status: "ok"; position: LatLng; accuracy: number }
  | { status: "denied" }
  | { status: "error"; message: string };

/** F01: lấy vị trí GPS từ trình duyệt (chỉ chạy qua HTTPS hoặc localhost). */
export function useGeolocation() {
  const [state, setState] = useState<GeoState>({ status: "idle" });

  const locate = useCallback((): Promise<GeoState> => {
    return new Promise((resolve) => {
      const done = (s: GeoState) => {
        setState(s);
        resolve(s);
      };
      if (typeof navigator === "undefined" || !navigator.geolocation) {
        done({ status: "error", message: "Trình duyệt không hỗ trợ định vị." });
        return;
      }
      setState({ status: "locating" });
      navigator.geolocation.getCurrentPosition(
        (pos) =>
          done({
            status: "ok",
            position: { lat: pos.coords.latitude, lng: pos.coords.longitude },
            accuracy: pos.coords.accuracy,
          }),
        (err) =>
          done(
            err.code === err.PERMISSION_DENIED
              ? { status: "denied" }
              : { status: "error", message: err.code === err.TIMEOUT ? "Hết thời gian lấy vị trí." : "Không lấy được vị trí." },
          ),
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 60_000 },
      );
    });
  }, []);

  return { state, locate };
}

const subscribeMinute = (cb: () => void) => {
  const t = setInterval(cb, 30_000);
  return () => clearInterval(t);
};

/**
 * Thời điểm hiện tại, làm tròn theo phút. Trả về null khi prerender,
 * để nội dung phụ thuộc giờ (đang mở / giờ đến) chỉ tính ở trình duyệt.
 */
export function useNow(): Date | null {
  const minute = useSyncExternalStore(
    subscribeMinute,
    () => Math.floor(Date.now() / 60_000),
    () => null,
  );
  return minute == null ? null : new Date(minute * 60_000);
}

const noopSubscribe = () => () => {};

/** Giá trị chỉ có ở trình duyệt (UA, …); `fallback` khi prerender. */
export function useClientValue<T>(get: () => T, fallback: T): T {
  return useSyncExternalStore(noopSubscribe, get, () => fallback);
}

const STORAGE_EVENT = "fm:storage";

export function useLocalStorage(key: string): [string | null, (v: string) => void] {
  const value = useSyncExternalStore(
    (cb) => {
      window.addEventListener("storage", cb);
      window.addEventListener(STORAGE_EVENT, cb);
      return () => {
        window.removeEventListener("storage", cb);
        window.removeEventListener(STORAGE_EVENT, cb);
      };
    },
    () => {
      try {
        return localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    () => null,
  );
  const set = useCallback(
    (v: string) => {
      try {
        localStorage.setItem(key, v);
      } catch {
        /* chế độ riêng tư / bị chặn: bỏ qua */
      }
      window.dispatchEvent(new Event(STORAGE_EVENT));
    },
    [key],
  );
  return [value, set];
}
