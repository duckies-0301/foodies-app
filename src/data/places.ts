/**
 * Danh sách địa điểm mẫu để giả lập gợi ý địa chỉ (F02) khi chưa chốt
 * nhà cung cấp geocoding (Goong / VietMap / Google – Giai đoạn 0).
 */
import type { Place } from "@/lib/types";

export const PLACES: Place[] = [
  { id: "duy-tan-18", label: "18 Duy Tân", detail: "Dịch Vọng Hậu, Cầu Giấy, Hà Nội", location: { lat: 21.0305, lng: 105.783 } },
  { id: "duy-tan-82", label: "Ngõ 82 Duy Tân", detail: "Dịch Vọng Hậu, Cầu Giấy, Hà Nội", location: { lat: 21.0289, lng: 105.7834 } },
  { id: "cv-cau-giay", label: "Công viên Cầu Giấy", detail: "Dịch Vọng Hậu, Cầu Giấy, Hà Nội", location: { lat: 21.0322, lng: 105.7889 } },
  { id: "dhqg", label: "Đại học Quốc gia Hà Nội", detail: "144 Xuân Thuỷ, Cầu Giấy, Hà Nội", location: { lat: 21.0381, lng: 105.7826 } },
  { id: "tran-thai-tong", label: "Trần Thái Tông", detail: "Dịch Vọng, Cầu Giấy, Hà Nội", location: { lat: 21.0295, lng: 105.7895 } },
  { id: "dich-vong-hau", label: "Dịch Vọng Hậu", detail: "Cầu Giấy, Hà Nội", location: { lat: 21.0318, lng: 105.786 } },
  { id: "xuan-thuy", label: "Xuân Thuỷ", detail: "Cầu Giấy, Hà Nội", location: { lat: 21.0364, lng: 105.7835 } },
  { id: "hoang-quoc-viet", label: "Hoàng Quốc Việt", detail: "Cầu Giấy, Hà Nội", location: { lat: 21.0466, lng: 105.7849 } },
  { id: "nguyen-phong-sac", label: "Nguyễn Phong Sắc", detail: "Dịch Vọng, Cầu Giấy, Hà Nội", location: { lat: 21.0359, lng: 105.7948 } },
  { id: "toa-fpt-duy-tan", label: "Toà FPT, 17 Duy Tân", detail: "Dịch Vọng Hậu, Cầu Giấy, Hà Nội", location: { lat: 21.0301, lng: 105.7838 } },
];
