import type { StoreType } from "./types";

export function formatPrice(vnd: number | undefined): string {
  if (vnd == null) return "Chưa có giá";
  return `${vnd.toLocaleString("vi-VN")}đ`;
}

/** Giá ngắn cho pin bản đồ: 45000 → "45k". */
export function shortPrice(vnd: number | undefined): string {
  if (vnd == null) return "";
  return vnd >= 1000 ? `${Math.round(vnd / 1000)}k` : `${vnd}đ`;
}

export const STORE_TYPE_LABEL: Record<StoreType, string> = {
  quan: "Quán nhỏ",
  "via-he": "Vỉa hè",
  "xe-day": "Xe đẩy",
  "nha-hang": "Nhà hàng",
};

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });
}
