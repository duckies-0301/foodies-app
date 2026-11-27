import type { LatLng } from "./types";

export type TravelMode = "walk" | "bike";

/**
 * FR-16: deep link mở thẳng chế độ dẫn đường của Google Maps.
 * `two-wheeler` = xe máy; Google Maps tự lấy vị trí hiện tại làm điểm đi.
 */
export function googleMapsNavUrl(dest: LatLng, mode: TravelMode = "bike", navigate = true): string {
  const p = new URLSearchParams({
    api: "1",
    destination: `${dest.lat},${dest.lng}`,
    travelmode: mode === "walk" ? "walking" : "two-wheeler",
  });
  if (navigate) p.set("dir_action", "navigate");
  return `https://www.google.com/maps/dir/?${p.toString()}`;
}

/** Apple Maps: dirflg=w (đi bộ) / d (lái xe – Apple chưa có chế độ xe máy). */
export function appleMapsNavUrl(dest: LatLng, mode: TravelMode = "bike"): string {
  return `https://maps.apple.com/?daddr=${dest.lat},${dest.lng}&dirflg=${mode === "walk" ? "w" : "d"}`;
}

export function isAppleDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  return /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent) && "ontouchend" in document;
}
