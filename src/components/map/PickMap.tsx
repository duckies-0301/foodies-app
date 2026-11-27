"use client";

import { MapContainer, TileLayer, useMapEvents } from "react-leaflet";
import type { LatLng } from "@/lib/types";
import { TILE_ATTRIBUTION, TILE_URL } from "./shared";

export type PickMapProps = {
  initial: LatLng;
  onMove: (center: LatLng) => void;
  onMoveStart?: () => void;
};

function Watcher({ onMove, onMoveStart }: Omit<PickMapProps, "initial">) {
  const map = useMapEvents({
    movestart: () => onMoveStart?.(),
    moveend: () => {
      const c = map.getCenter();
      onMove({ lat: c.lat, lng: c.lng });
    },
  });
  return null;
}

/** Bản đồ kéo để đặt ghim: ghim cố định ở giữa (vẽ bên ngoài), toạ độ = tâm bản đồ. */
export default function PickMap({ initial, onMove, onMoveStart }: PickMapProps) {
  return (
    <MapContainer center={[initial.lat, initial.lng]} zoom={17} zoomControl={false} className="h-full w-full">
      <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} maxZoom={19} />
      <Watcher onMove={onMove} onMoveStart={onMoveStart} />
    </MapContainer>
  );
}
