"use client";

import L from "leaflet";
import { useEffect } from "react";
import { MapContainer, Marker, Polyline, TileLayer, useMap } from "react-leaflet";
import type { LatLng } from "@/lib/types";
import { TILE_ATTRIBUTION, TILE_URL, meIcon, pinIcon } from "./shared";

export type RouteMapProps = {
  dest: LatLng;
  origin?: LatLng | null;
  /** Đường đi thật (từ Directions API); nếu thiếu thì vẽ đường thẳng nét đứt. */
  path?: LatLng[] | null;
  interactive?: boolean;
  /** Padding dưới (px) khi khung nhìn bị panel che. */
  bottomInset?: number;
  topInset?: number;
};

function Fit({ dest, origin, bottomInset = 0, topInset = 0 }: RouteMapProps) {
  const map = useMap();
  useEffect(() => {
    if (origin) {
      map.fitBounds(L.latLngBounds([dest.lat, dest.lng], [origin.lat, origin.lng]), {
        paddingTopLeft: [32, 32 + topInset],
        paddingBottomRight: [32, 32 + bottomInset],
        maxZoom: 18,
      });
    } else {
      map.setView([dest.lat, dest.lng], 17);
    }
  }, [map, dest.lat, dest.lng, origin, bottomInset, topInset]);
  return null;
}

export default function RouteMap({ dest, origin, path, interactive = true, bottomInset, topInset }: RouteMapProps) {
  const line = path ?? (origin ? [origin, dest] : null);
  return (
    <MapContainer
      center={[dest.lat, dest.lng]}
      zoom={17}
      className="h-full w-full"
      zoomControl={false}
      dragging={interactive}
      scrollWheelZoom={interactive}
      doubleClickZoom={interactive}
      touchZoom={interactive}
      keyboard={interactive}
      attributionControl={interactive}
    >
      <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} maxZoom={19} />
      <Fit dest={dest} origin={origin} bottomInset={bottomInset} topInset={topInset} />
      {line && (
        <Polyline
          positions={line.map((p) => [p.lat, p.lng])}
          pathOptions={path ? { color: "#2563EB", weight: 7 } : { color: "#2563EB", weight: 4, dashArray: "1 9", lineCap: "round" }}
        />
      )}
      {origin && <Marker position={[origin.lat, origin.lng]} icon={meIcon} interactive={false} keyboard={false} />}
      <Marker position={[dest.lat, dest.lng]} icon={pinIcon({ active: false })} interactive={false} keyboard={false} />
    </MapContainer>
  );
}
