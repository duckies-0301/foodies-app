"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CATEGORIES, PILOT_CENTER, PILOT_NAME } from "@/data/stores";
import { DEFAULT_RADIUS, MAX_RADIUS, RADIUS_OPTIONS, describeLocation, searchNearby } from "@/lib/api";
import { formatRadius } from "@/lib/geo";
import { useDebounced, useGeolocation, useMediaQuery } from "@/lib/hooks";
import type { CategorySlug, LatLng, Place, SortBy } from "@/lib/types";
import AddressSearch from "./AddressSearch";
import BottomSheet from "./BottomSheet";
import { BowlIcon, LocateIcon, PinIcon, SearchIcon } from "./icons";
import { FinderMap } from "./map";
import StoreCard from "./StoreCard";

type Origin = { kind: "pilot" | "me" | "place" | "picked"; location: LatLng; label: string };

const PRICE_CAP = 50_000;

function parseOrigin(sp: URLSearchParams): Origin {
  const lat = Number(sp.get("lat"));
  const lng = Number(sp.get("lng"));
  if (sp.has("lat") && sp.has("lng") && Number.isFinite(lat) && Number.isFinite(lng)) {
    const location = { lat, lng };
    return { kind: "picked", location, label: sp.get("label") || describeLocation(location).label };
  }
  return { kind: "pilot", location: PILOT_CENTER, label: `Khu thí điểm ${PILOT_NAME}` };
}

function parseRadius(v: string | null) {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? Math.min(n, MAX_RADIUS) : DEFAULT_RADIUS;
}

export default function FoodFinder() {
  const sp = useSearchParams();
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const geo = useGeolocation();

  const [query, setQuery] = useState(() => sp.get("q") ?? "");
  const [category, setCategory] = useState<CategorySlug | null>(() => (sp.get("cat") as CategorySlug) || null);
  const [radius, setRadius] = useState(() => parseRadius(sp.get("r")));
  const [cheap, setCheap] = useState(false);
  const [openNow, setOpenNow] = useState(false);
  const [sort, setSort] = useState<SortBy>("distance");
  const [origin, setOrigin] = useState<Origin>(() => parseOrigin(sp));
  const [userLocation, setUserLocation] = useState<LatLng | null>(null);
  const [addressOpen, setAddressOpen] = useState(false);
  const [addressHint, setAddressHint] = useState<string | undefined>();
  const [pickMode, setPickMode] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [sheetHeight, setSheetHeight] = useState(0);

  const debouncedQuery = useDebounced(query, 250);
  const now = useMemo(() => new Date(), []);

  const { results, total } = useMemo(
    () =>
      searchNearby({
        center: origin.location,
        radius,
        query: debouncedQuery,
        category,
        maxPrice: cheap ? PRICE_CAP : null,
        openNow,
        sort,
      }),
    [origin.location, radius, debouncedQuery, category, cheap, openNow, sort],
  );

  // Giữ trạng thái tìm kiếm trên URL để chia sẻ / quay lại được
  useEffect(() => {
    const p = new URLSearchParams();
    if (debouncedQuery) p.set("q", debouncedQuery);
    if (category) p.set("cat", category);
    if (radius !== DEFAULT_RADIUS) p.set("r", String(radius));
    if (origin.kind === "picked" || origin.kind === "place") {
      p.set("lat", origin.location.lat.toFixed(5));
      p.set("lng", origin.location.lng.toFixed(5));
      p.set("label", origin.label);
    }
    const qs = p.toString();
    window.history.replaceState(null, "", qs ? `/?${qs}` : "/");
  }, [debouncedQuery, category, radius, origin]);

  const useMyLocation = useCallback(async () => {
    const s = await geo.locate();
    if (s.status === "ok") {
      setUserLocation(s.position);
      setOrigin({ kind: "me", location: s.position, label: "Vị trí của tôi" });
      setAddressOpen(false);
      setAddressHint(undefined);
    } else {
      // US-01: bị từ chối / lỗi GPS → chuyển sang nhập địa chỉ, không báo lỗi trống
      setAddressOpen(true);
      setAddressHint(
        s.status === "denied"
          ? "Bạn chưa cho phép truy cập vị trí. Hãy nhập địa chỉ để tìm quanh đó."
          : `${s.status === "error" ? s.message : "Không lấy được vị trí."} Hãy nhập địa chỉ thay thế.`,
      );
    }
  }, [geo]);

  const selectPlace = (p: Place) => {
    setOrigin({ kind: "place", location: p.location, label: p.label });
    setAddressOpen(false);
    setAddressHint(undefined);
  };

  const pickOnMap = (p: LatLng) => {
    setOrigin({ kind: "picked", location: p, label: describeLocation(p).label });
    setPickMode(false);
  };

  // Bấm pin → cuộn tới thẻ tương ứng (FR-07)
  const cardRefs = useRef(new Map<string, HTMLAnchorElement>());
  useEffect(() => {
    if (activeId) cardRefs.current.get(activeId)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [activeId]);

  const term = debouncedQuery.trim() || CATEGORIES.find((c) => c.slug === category)?.name.toLowerCase();
  const heading = term ? `${total} quán có “${term}”` : `${total} quán quanh đây`;
  const fromParam = `${origin.location.lat.toFixed(5)},${origin.location.lng.toFixed(5)}`;
  const nextRadius = RADIUS_OPTIONS.find((r) => r > radius);
  const hasFilters = Boolean(cheap || openNow || category || debouncedQuery);

  const chips = (variant: "float" | "flat") => (
    <div role="group" aria-label="Danh mục món" className={variant === "float" ? "no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1" : "flex flex-wrap gap-2"}>
      {[{ slug: null, name: "Tất cả" }, ...CATEGORIES].map((c) => {
        const on = category === c.slug;
        return (
          <button
            key={c.name}
            type="button"
            aria-pressed={on}
            onClick={() => setCategory(c.slug as CategorySlug | null)}
            className={`h-9 flex-none rounded-full px-3.5 text-[13px] font-semibold transition-colors ${
              variant === "float" ? "shadow-chip" : "border"
            } ${on ? "border-ink bg-ink text-white" : "border-line-2 bg-white text-ink hover:bg-paper"}`}
          >
            {c.name}
          </button>
        );
      })}
    </div>
  );

  const panel = (
    <>
      <div className="flex flex-col gap-3 border-b border-line px-4 pb-3 pt-3 lg:px-5 lg:pt-4">
        {/* Điểm tìm */}
        {addressOpen ? (
          <AddressSearch onSelect={selectPlace} onCancel={() => { setAddressOpen(false); setAddressHint(undefined); }} autoFocus hint={addressHint} />
        ) : (
          <div className="flex items-center gap-2 text-[13px] text-ink-2">
            <PinIcon size={16} className="flex-none text-accent" />
            <span className="min-w-0 flex-1 truncate">
              Đang tìm quanh: <strong className="font-semibold text-ink">{origin.label}</strong>
            </span>
            <button type="button" onClick={() => setAddressOpen(true)} className="min-h-8 flex-none rounded-lg px-2 font-semibold text-accent-dark hover:bg-accent-soft">
              Đổi địa chỉ
            </button>
          </div>
        )}

        <div className="hidden lg:block">{chips("flat")}</div>

        {/* Bộ lọc (F04) */}
        <div className="no-scrollbar -mx-4 flex items-center gap-1.5 overflow-x-auto px-4 lg:mx-0 lg:flex-wrap lg:px-0">
          <div role="group" aria-label="Bán kính" className="flex flex-none rounded-[10px] bg-paper p-[3px]">
            {RADIUS_OPTIONS.map((m) => {
              const on = radius === m;
              return (
                <button
                  key={m}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setRadius(m)}
                  className={`h-7 whitespace-nowrap rounded-lg px-2.5 text-xs font-semibold ${on ? "bg-white text-ink shadow-[0_1px_3px_rgba(28,25,23,0.15)]" : "text-muted"}`}
                >
                  {formatRadius(m)}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            aria-pressed={cheap}
            onClick={() => setCheap((v) => !v)}
            className={`h-[34px] flex-none whitespace-nowrap rounded-[10px] border px-2.5 text-xs font-medium ${cheap ? "border-ink bg-ink text-white" : "border-line-2 bg-white"}`}
          >
            ≤ 50k
          </button>
          <button
            type="button"
            aria-pressed={openNow}
            onClick={() => setOpenNow((v) => !v)}
            className={`h-[34px] flex-none whitespace-nowrap rounded-[10px] border px-2.5 text-xs font-medium ${openNow ? "border-open bg-open text-white" : "border-line-2 bg-white text-open"}`}
          >
            Đang mở
          </button>
        </div>

        <div className="flex items-baseline justify-between gap-2">
          <h1 className="text-[17px] font-bold lg:text-lg" aria-live="polite">
            {heading}
          </h1>
          <label className="flex items-center gap-1 text-xs text-muted">
            <span className="sr-only">Sắp xếp</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as SortBy)} className="rounded-md bg-transparent py-1 font-medium text-muted outline-none focus:text-ink">
              <option value="distance">Gần nhất trước</option>
              <option value="price">Giá thấp trước</option>
              <option value="relevance">Khớp tên món</option>
            </select>
          </label>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto overscroll-contain px-4 pb-6 pt-1 lg:px-5">
        {results.length > 0 ? (
          results.map((r) => (
            <StoreCard
              key={r.store.id}
              ref={(el) => {
                if (el) cardRefs.current.set(r.store.id, el);
                else cardRefs.current.delete(r.store.id);
              }}
              result={r}
              active={r.store.id === activeId}
              href={`/quan/${r.store.id}?from=${fromParam}`}
              now={now}
              onHover={isDesktop ? setActiveId : () => {}}
            />
          ))
        ) : (
          <div className="flex flex-col items-center gap-3 px-4 py-10 text-center">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-accent-soft text-accent">
              <BowlIcon size={28} />
            </div>
            <p className="text-[15px] font-semibold">Chưa thấy quán nào trong {formatRadius(radius)}</p>
            <p className="text-[13px] text-muted">Thử nới bán kính hoặc bỏ bớt bộ lọc.</p>
            <div className="flex flex-wrap justify-center gap-2">
              {nextRadius && (
                <button type="button" onClick={() => setRadius(nextRadius)} className="h-10 rounded-xl bg-accent px-4 text-sm font-semibold text-white">
                  Tìm trong {formatRadius(nextRadius)}
                </button>
              )}
              {hasFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setCheap(false);
                    setOpenNow(false);
                    setCategory(null);
                    setQuery("");
                  }}
                  className="h-10 rounded-xl border border-border px-4 text-sm font-semibold"
                >
                  Bỏ bộ lọc
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );

  return (
    <div className={`flex h-dvh flex-col overflow-hidden ${pickMode ? "fm-picking" : ""}`}>
      {/* Thanh trên: nổi trên bản đồ ở mobile, header ở desktop */}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-[1100] flex flex-col gap-2.5 p-4 lg:pointer-events-auto lg:static lg:flex-row lg:flex-wrap lg:items-center lg:gap-3 lg:border-b lg:border-line lg:px-6 lg:py-3.5">
        <Link href="/" className="mr-3 hidden items-center gap-2.5 lg:flex">
          <span className="flex size-9 items-center justify-center rounded-[10px] bg-accent text-white">
            <BowlIcon size={20} />
          </span>
          <span className="text-lg font-bold">Foodies Map</span>
        </Link>

        <form
          role="search"
          onSubmit={(e) => e.preventDefault()}
          className="pointer-events-auto flex items-center gap-2.5 rounded-2xl bg-white py-1.5 pl-3.5 pr-1.5 shadow-float lg:h-[46px] lg:max-w-[560px] lg:flex-[1_1_360px] lg:border lg:border-border lg:shadow-none"
        >
          <SearchIcon size={20} className="flex-none text-muted" />
          <label htmlFor="q" className="sr-only">
            Tìm món
          </label>
          <input
            id="q"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm món: phở, bánh mì, cơm…"
            autoComplete="off"
            enterKeyHint="search"
            className="h-10 min-w-0 flex-1 bg-transparent text-base font-medium outline-none placeholder:text-muted/80 lg:text-[15px]"
          />
          <button
            type="button"
            onClick={useMyLocation}
            disabled={geo.state.status === "locating"}
            className="flex h-11 flex-none items-center gap-1.5 rounded-xl bg-accent-soft px-3 text-[13px] font-semibold text-accent-dark disabled:opacity-60 lg:hidden"
          >
            <LocateIcon size={16} />
            {geo.state.status === "locating" ? "Đang định vị…" : "Quanh tôi"}
          </button>
        </form>

        <button
          type="button"
          onClick={useMyLocation}
          disabled={geo.state.status === "locating"}
          className="hidden h-[46px] items-center gap-2 rounded-2xl border border-border bg-white px-3.5 text-sm font-semibold disabled:opacity-60 lg:flex"
        >
          <LocateIcon size={16} className="text-me" />
          {geo.state.status === "locating" ? "Đang định vị…" : "Quanh tôi"}
        </button>
        <button
          type="button"
          aria-pressed={pickMode}
          onClick={() => setPickMode((v) => !v)}
          className={`hidden h-[46px] items-center gap-2 rounded-2xl border px-3.5 text-sm font-semibold lg:flex ${
            pickMode ? "border-ink bg-ink text-white" : "border-border bg-white"
          }`}
        >
          <PinIcon size={16} />
          {pickMode ? "Huỷ chọn" : "Chọn trên bản đồ"}
        </button>
        <span title="Sắp có ở bản V1.1" className="ml-auto hidden h-[46px] cursor-not-allowed items-center rounded-2xl px-4 text-sm font-semibold text-accent-dark/60 lg:flex">
          + Đề xuất quán
        </span>

        <div className="pointer-events-auto lg:hidden">{chips("float")}</div>
      </header>

      <div className="relative flex-1 lg:flex lg:min-h-0">
        {/* Danh sách: bottom sheet ở mobile (FR-09), cột trái ở desktop */}
        {isDesktop ? (
          <aside aria-label="Kết quả" className="flex w-[420px] flex-none flex-col border-r border-line bg-white">
            {panel}
          </aside>
        ) : (
          <BottomSheet onHeightChange={setSheetHeight}>{panel}</BottomSheet>
        )}

        <section aria-label="Bản đồ" className="absolute inset-0 lg:relative lg:flex-1">
          <FinderMap
            center={origin.location}
            radius={radius}
            centerIsPlace={origin.kind !== "me" && origin.kind !== "pilot"}
            userLocation={userLocation}
            results={results}
            activeId={activeId}
            onActivate={setActiveId}
            pickMode={pickMode}
            onPick={pickOnMap}
            fitKey={`${origin.location.lat},${origin.location.lng},${radius}`}
            bottomInset={isDesktop ? 0 : Math.min(sheetHeight, 320)}
          />
          {pickMode && (
            <div className="pointer-events-none absolute left-1/2 top-4 z-[1000] -translate-x-1/2 whitespace-nowrap rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-white shadow-float">
              Bấm vào bản đồ để đặt vị trí tìm kiếm
            </div>
          )}
          {!isDesktop && (
            <Link
              href={`/chon-vi-tri?lat=${origin.location.lat.toFixed(5)}&lng=${origin.location.lng.toFixed(5)}${query ? `&q=${encodeURIComponent(query)}` : ""}`}
              style={{ bottom: sheetHeight + 12 }}
              className="absolute right-4 z-[1000] flex h-10 items-center gap-1.5 rounded-full bg-white px-3.5 text-[13px] font-semibold shadow-[0_3px_10px_rgba(28,25,23,0.18)] transition-[bottom]"
            >
              <PinIcon size={16} className="text-accent" />
              Chọn trên bản đồ
            </Link>
          )}
        </section>
      </div>
    </div>
  );
}
