import type { LatLng } from "./types";

const EARTH_RADIUS_M = 6_371_000;
const toRad = (d: number) => (d * Math.PI) / 180;

/** Khoảng cách chim bay giữa 2 điểm (haversine), đơn vị mét. */
export function distanceMeters(a: LatLng, b: LatLng): number {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(h));
}

/** FR-05: làm tròn 10 m, ghi rõ "~". */
export function formatDistance(m: number): string {
  if (m < 1000) return `~${Math.max(10, Math.round(m / 10) * 10)} m`;
  return `~${(Math.round(m / 100) / 10).toLocaleString("vi-VN")} km`;
}

/** Bán kính hiển thị trên UI. */
export function formatRadius(m: number): string {
  return m < 1000 ? `${m} m` : `${m / 1000} km`;
}

/** Tốc độ trung bình (m/phút) để ước lượng thời gian khi chưa có Directions API. */
export const TRAVEL_SPEED = { walk: 75, bike: 300 } as const;
/** Đường đi thực tế thường dài hơn đường chim bay ~30%. */
const DETOUR_FACTOR = 1.3;

export function estimateMinutes(straightMeters: number, mode: keyof typeof TRAVEL_SPEED) {
  return Math.max(1, Math.round((straightMeters * DETOUR_FACTOR) / TRAVEL_SPEED[mode]));
}

/** Làm tròn toạ độ ~100 m (3 chữ số thập phân) trước khi log – yêu cầu quyền riêng tư. */
export function coarsen(p: LatLng): LatLng {
  return { lat: Math.round(p.lat * 1000) / 1000, lng: Math.round(p.lng * 1000) / 1000 };
}
