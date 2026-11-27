# Foodies Map – Web bản đồ món ăn quanh tôi

Gõ tên món (vd. "bún chả") hoặc bấm **Quanh tôi** để thấy các quán có món đó trong vài trăm mét, trên bản đồ và theo khoảng cách. MVP tập trung khu thí điểm **Cầu Giấy – Duy Tân**.

Tài liệu nguồn: PRD và canvas Design “Web bản đồ món ăn quanh tôi”.

## Chạy

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # unit test cho tìm kiếm, giờ mở cửa, khoảng cách
npm run build
```

> Định vị (Quanh tôi) chỉ chạy trên HTTPS hoặc `localhost`.

## Công nghệ

- Next.js 16 (App Router, Cache Components) + React 19 + TypeScript
- Tailwind CSS v4 — design tokens trong `src/app/globals.css`
- Leaflet + react-leaflet, nền OpenStreetMap
- Font Be Vietnam Pro

## Màn hình (theo design)

| Route | Màn | Ghi chú |
|---|---|---|
| `/` | 1 · Tìm món quanh tôi (+ Desktop) | Ô tìm món, chip danh mục, bán kính 300 m–2 km, ≤ 50k, Đang mở, sắp xếp; bottom sheet kéo được ở mobile, cột trái ở desktop; desktop có “Chọn trên bản đồ” bấm trực tiếp lên map |
| `/quan/[id]` | 2 · Chi tiết quán | Render sẵn (SSG) cho SEO; menu + giá, giờ mở cửa, bản đồ nhỏ, lưu, chia sẻ; **Bắt đầu** = deep link dẫn đường Google Maps (iOS hỏi Google/Apple Maps) |
| `/quan/[id]/chi-duong` | 3 · Dẫn đường | Xem trước lộ trình (đường chim bay + ước lượng thời gian đi bộ / xe máy), mở Google/Apple Maps |
| `/chon-vi-tri` | 4 · Chọn vị trí trên bản đồ | Kéo bản đồ đặt ghim, “Tìm món quanh đây” |

## Cấu trúc

```
src/
  app/                     # routes (xem bảng trên), layout, manifest PWA
  components/
    FoodFinder.tsx         # màn tìm kiếm chính
    BottomSheet.tsx        # sheet kéo lên/xuống (FR-09)
    AddressSearch.tsx      # gợi ý địa chỉ (F02)
    StoreCard.tsx
    PickLocation.tsx
    map/                   # FinderMap, RouteMap, PickMap (chỉ render ở client)
    store/                 # phần client của trang quán + màn dẫn đường
  lib/
    api.ts                 # lớp dữ liệu: searchNearby, getStore, suggestPlaces…
    text.ts                # bỏ dấu, đồng nghĩa, khớp gần đúng (FR-02, FR-03)
    hours.ts               # đang mở cửa theo UTC+7 (FR-06)
    geo.ts                 # haversine, làm tròn ~10 m (FR-05)
    directions.ts          # deep link Google/Apple Maps (FR-16)
  data/                    # DỮ LIỆU MẪU: 26 quán + địa điểm quanh Duy Tân
tests/                     # node:test
```

## Đã có / chưa có

Đã có (P0 phía frontend): F01 Quanh tôi (từ chối quyền → chuyển sang nhập địa chỉ), F02 gợi ý địa chỉ (≥ 3 ký tự, tối đa 5, debounce 300 ms), F03 tìm theo món không dấu / sai 1 ký tự / đồng nghĩa, F04 bộ lọc, F05 chip danh mục, F06 pin + vòng bán kính, F07 danh sách đồng bộ pin (hover/bấm), F10 trang quán, F11 chỉ đường deep link, F13 chia sẻ, F17 lưu quán (tạm ở trình duyệt).

Chưa có, cần làm tiếp:

- **Backend**: Supabase (Postgres + PostGIS, RPC `search_nearby`, unaccent + pg_trgm). Toàn bộ dữ liệu hiện là mẫu trong `src/data/`; chỉ cần thay thân hàm trong `src/lib/api.ts`.
- **Geocoding thật** (Goong / VietMap / Google) — đang giả lập bằng danh sách địa điểm mẫu.
- Admin (F18), đăng nhập (F16), đề xuất quán (F14), báo sai (F12): nút đã đặt chỗ, đang tắt.
- Gom cụm pin (F08), tìm trong vùng này (F09).
- Lộ trình thật + dẫn đường trong app (F25–F27, V1.1).
- Ảnh quán, icon PWA dạng PNG, service worker offline.
