/**
 * Lớp truy cập dữ liệu. Hiện chạy trên dữ liệu mẫu trong bộ nhớ;
 * khi có Supabase, thay phần thân các hàm bằng RPC `search_nearby`,
 * bảng `stores`, `dishes` và API geocoding — chữ ký giữ nguyên.
 */
import { PLACES } from "@/data/places";
import { STORES } from "@/data/stores";
import { distanceMeters } from "./geo";
import { isOpenNow } from "./hours";
import { matchScore, normalize } from "./text";
import type { LatLng, Place, SearchParams, SearchResponse, SearchResult, Store } from "./types";

export const MAX_RADIUS = 3000;
export const DEFAULT_RADIUS = 500;
export const RADIUS_OPTIONS = [300, 500, 1000, 2000] as const;
export const PAGE_SIZE = 50;

const MIN_MATCH = 0.6;

function minPrice(dishes: { price?: number }[]): number {
  const prices = dishes.map((d) => d.price).filter((p): p is number => p != null);
  return prices.length ? Math.min(...prices) : Number.POSITIVE_INFINITY;
}

/** Tìm quán quanh một điểm (F01–F04, FR-01–FR-06). */
export function searchNearby(params: SearchParams, now: Date = new Date()): SearchResponse {
  const radius = Math.min(params.radius, MAX_RADIUS);
  const query = params.query?.trim() ?? "";
  const filteringDishes = Boolean(query || params.category || params.maxPrice);

  const results: SearchResult[] = [];
  for (const store of STORES) {
    if (store.status !== "active") continue;
    const distance = distanceMeters(params.center, store.location);
    if (distance > radius) continue;
    if (params.openNow && !isOpenNow(store.openingHours, now)) continue;

    let matchedDishes = store.dishes;
    let score = 1;
    if (params.category) matchedDishes = matchedDishes.filter((d) => d.category === params.category);
    if (params.maxPrice) matchedDishes = matchedDishes.filter((d) => d.price != null && d.price <= params.maxPrice!);
    if (query) {
      const scored = matchedDishes
        .map((d) => ({ d, s: matchScore(query, d.name) }))
        .filter((x) => x.s >= MIN_MATCH)
        .sort((a, b) => b.s - a.s);
      // Khớp tên quán chỉ tính khi không món nào khớp, và phải khớp nguyên cụm từ
      if (scored.length === 0) {
        const s = normalize(query).length >= 4 ? matchScore(query, store.name) : 0;
        if (s < 0.95) continue;
        score = s * 0.9;
      } else {
        score = scored[0].s;
        matchedDishes = scored.map((x) => x.d);
      }
    }
    if (filteringDishes && matchedDishes.length === 0) continue;
    results.push({ store, distance, matchedDishes: filteringDishes ? matchedDishes : [], score });
  }

  const sort = params.sort ?? "distance";
  results.sort((a, b) => {
    if (sort === "price") {
      const pa = minPrice(a.matchedDishes.length ? a.matchedDishes : a.store.dishes);
      const pb = minPrice(b.matchedDishes.length ? b.matchedDishes : b.store.dishes);
      return pa - pb || a.distance - b.distance;
    }
    if (sort === "relevance") return b.score - a.score || a.distance - b.distance;
    return a.distance - b.distance;
  });

  const offset = params.offset ?? 0;
  const limit = params.limit ?? PAGE_SIZE;
  return { results: results.slice(offset, offset + limit), total: results.length };
}

export function getStore(id: string): Store | undefined {
  return STORES.find((s) => s.id === id && s.status === "active");
}

export function listStoreIds(): string[] {
  return STORES.filter((s) => s.status === "active").map((s) => s.id);
}

/** F02: gợi ý địa chỉ — từ 3 ký tự, tối đa 5 gợi ý. */
export function suggestPlaces(input: string): Place[] {
  const q = normalize(input);
  if (q.length < 3) return [];
  return PLACES.map((p) => ({ p, s: Math.max(matchScore(input, p.label), matchScore(input, `${p.label} ${p.detail}`) * 0.9) }))
    .filter((x) => x.s >= MIN_MATCH)
    .sort((a, b) => b.s - a.s)
    .slice(0, 5)
    .map((x) => x.p);
}

/** Reverse geocode giả lập: lấy địa điểm mẫu gần nhất. */
export function describeLocation(p: LatLng): { label: string; detail: string } {
  let best = PLACES[0];
  let bestD = Infinity;
  for (const place of PLACES) {
    const d = distanceMeters(p, place.location);
    if (d < bestD) {
      bestD = d;
      best = place;
    }
  }
  return { label: bestD < 150 ? `Gần ${best.label}` : `Khu vực ${best.label}`, detail: best.detail };
}
