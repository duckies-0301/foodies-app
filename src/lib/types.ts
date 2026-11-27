export type LatLng = { lat: number; lng: number };

/** Loại hình quán (FR-10). */
export type StoreType = "quan" | "via-he" | "xe-day" | "nha-hang";

/** Trạng thái quán (FR-11). */
export type StoreStatus = "pending" | "active" | "hidden" | "closed";

export type CategorySlug = "bun" | "pho" | "com" | "banh-mi" | "do-uong" | "an-vat";

export type Category = { slug: CategorySlug; name: string };

export type Dish = {
  id: string;
  name: string;
  /** Giá VND. Có thể thiếu (FR-10: giá là tuỳ chọn). */
  price?: number;
  category: CategorySlug;
};

/** Khoảng giờ mở cửa "HH:mm"–"HH:mm" theo giờ Việt Nam. */
export type TimeRange = [open: string, close: string];

/** Giờ mở cửa theo thứ trong tuần: 0 = Chủ nhật … 6 = Thứ bảy (FR-06). */
export type OpeningHours = Partial<Record<0 | 1 | 2 | 3 | 4 | 5 | 6, TimeRange[]>>;

export type Store = {
  id: string;
  name: string;
  address: string;
  location: LatLng;
  type: StoreType;
  status: StoreStatus;
  openingHours?: OpeningHours;
  dishes: Dish[];
  photos: string[];
  /** ISO date của lần cập nhật cuối. */
  updatedAt: string;
};

export type SortBy = "distance" | "price" | "relevance";

export type SearchParams = {
  center: LatLng;
  /** Bán kính mét, tối đa 3 km (FR-01). */
  radius: number;
  query?: string;
  category?: CategorySlug | null;
  maxPrice?: number | null;
  openNow?: boolean;
  sort?: SortBy;
  limit?: number;
  offset?: number;
};

export type SearchResult = {
  store: Store;
  /** Khoảng cách chim bay, mét. */
  distance: number;
  /** Các món khớp truy vấn / danh mục; rỗng nếu không lọc theo món. */
  matchedDishes: Dish[];
  /** Điểm khớp 0–1 (1 = khớp hoàn toàn). */
  score: number;
};

export type SearchResponse = {
  results: SearchResult[];
  total: number;
};

export type Place = {
  id: string;
  label: string;
  detail: string;
  location: LatLng;
};
