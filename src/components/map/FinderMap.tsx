"use client";

import L from "leaflet";
import Link from "next/link";
import { useEffect, useMemo, useRef } from "react";
import { Circle, MapContainer, Marker, Popup, TileLayer, ZoomControl, useMap, useMapEvents } from "react-leaflet";
import { googleMapsNavUrl } from "@/lib/directions";
import { formatPrice, shortPrice } from "@/lib/format";
import { formatDistance } from "@/lib/geo";
import { isOpenNow } from "@/lib/hours";
import type { LatLng, SearchResult } from "@/lib/types";
import { TILE_ATTRIBUTION, TILE_URL, labelIcon, meIcon, pinIcon, targetIcon } from "./shared";

export type FinderMapProps = {
  center: LatLng;
  radius: number;
  /** true nếu điểm tìm là điểm chọn tay / địa chỉ (hiện ghim đen thay vì chấm xanh). */
  centerIsPlace: boolean;
  userLocation: LatLng | null;
  results: SearchResult[];
  activeId: string | null;
  onActivate: (id: string | null) => void;
  pickMode: boolean;
  onPick: (p: LatLng) => void;
  /** Đổi giá trị để bản đồ bay lại vừa khung vòng bán kính. */
  fitKey: string;
  /** Khoảng trống phía dưới (px) bị bottom sheet che trên mobile. */
  bottomInset?: number;
};

function FitToCircle({ center, radius, fitKey, bottomInset = 0 }: Pick<FinderMapProps, "center" | "radius" | "fitKey" | "bottomInset">) {
  const map = useMap();
  const first = useRef(true);
  useEffect(() => {
    const bounds = L.latLng(center.lat, center.lng).toBounds(radius * 2.1);
    map.flyToBounds(bounds, {
      paddingTopLeft: [16, 120],
      paddingBottomRight: [16, 16 + bottomInset],
      duration: first.current ? 0 : 0.6,
    });
    first.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitKey, map]);
  return null;
}

function PickHandler({ pickMode, onPick }: Pick<FinderMapProps, "pickMode" | "onPick">) {
  useMapEvents({
    click(e) {
      if (pickMode) onPick({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

function FlyToActive({ results, activeId }: Pick<FinderMapProps, "results" | "activeId">) {
  const map = useMap();
  useEffect(() => {
    if (!activeId) return;
    const r = results.find((x) => x.store.id === activeId);
    if (r && !map.getBounds().contains([r.store.location.lat, r.store.location.lng])) {
      map.panTo([r.store.location.lat, r.store.location.lng]);
    }
  }, [activeId, results, map]);
  return null;
}

export default function FinderMap(props: FinderMapProps) {
  const { center, radius, centerIsPlace, userLocation, results, activeId, onActivate, pickMode } = props;
  const now = useMemo(() => new Date(), []);

  return (
    <MapContainer
      center={[center.lat, center.lng]}
      zoom={16}
      zoomControl={false}
      zoomSnap={0.25}
      className="h-full w-full"
      attributionControl
    >
      <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} maxZoom={19} />
      <ZoomControl position="bottomright" />
      <FitToCircle center={center} radius={radius} fitKey={props.fitKey} bottomInset={props.bottomInset} />
      <PickHandler pickMode={pickMode} onPick={props.onPick} />
      <FlyToActive results={results} activeId={activeId} />

      {/* FR-08: vòng bán kính và vị trí luôn hiển thị */}
      <Circle
        center={[center.lat, center.lng]}
        radius={radius}
        pathOptions={{ color: "#C2410C", weight: 2, dashArray: "6 6", fillColor: "#C2410C", fillOpacity: 0.07 }}
        interactive={false}
      />
      {userLocation && <Marker position={[userLocation.lat, userLocation.lng]} icon={meIcon} interactive={false} keyboard={false} />}
      {centerIsPlace && <Marker position={[center.lat, center.lng]} icon={targetIcon()} interactive={false} keyboard={false} />}

      {results.map((r) => {
        const active = r.store.id === activeId;
        const dish = r.matchedDishes[0] ?? r.store.dishes[0];
        const closed = !isOpenNow(r.store.openingHours, now) && Boolean(r.store.openingHours);
        const short = r.store.name.length > 22 ? `${r.store.name.slice(0, 21)}…` : r.store.name;
        return (
          <Marker
            key={r.store.id}
            position={[r.store.location.lat, r.store.location.lng]}
            icon={active ? labelIcon(`${short}${dish?.price ? ` · ${shortPrice(dish.price)}` : ""}`) : pinIcon({ closed })}
            zIndexOffset={active ? 1000 : 0}
            title={r.store.name}
            alt={r.store.name}
            eventHandlers={{
              click: () => onActivate(r.store.id),
              popupclose: () => active && onActivate(null),
            }}
          >
            <Popup closeButton={false} autoPan>
              <div className="flex min-w-[200px] flex-col gap-1">
                <Link href={`/quan/${r.store.id}`} className="text-sm font-bold !text-ink hover:underline">
                  {r.store.name}
                </Link>
                <span className="text-xs text-ink-2">
                  {dish ? `${dish.name} · ${formatPrice(dish.price)} · ` : ""}
                  {formatDistance(r.distance)}
                </span>
                <div className="mt-1.5 flex gap-2">
                  <Link
                    href={`/quan/${r.store.id}`}
                    className="flex h-9 flex-1 items-center justify-center rounded-[10px] border border-border text-[13px] font-semibold !text-ink"
                  >
                    Xem quán
                  </Link>
                  <a
                    href={googleMapsNavUrl(r.store.location)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="fm-btn flex h-9 flex-1 items-center justify-center rounded-[10px] bg-accent text-[13px] font-bold"
                  >
                    Bắt đầu
                  </a>
                </div>
              </div>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}
