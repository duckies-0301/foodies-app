"use client";

import dynamic from "next/dynamic";

/** Leaflet cần `window`, nên mọi bản đồ chỉ render ở trình duyệt. */
const MapFallback = () => <div className="h-full w-full animate-pulse bg-paper" aria-hidden />;

export const FinderMap = dynamic(() => import("./FinderMap"), { ssr: false, loading: MapFallback });
export const RouteMap = dynamic(() => import("./RouteMap"), { ssr: false, loading: MapFallback });
export const PickMap = dynamic(() => import("./PickMap"), { ssr: false, loading: MapFallback });
