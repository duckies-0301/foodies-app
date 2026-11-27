import type { OpeningHours } from "./types";

/** FR-06: luôn tính theo giờ Việt Nam (UTC+7), bất kể múi giờ của máy. */
export function vietnamNow(now: Date = new Date()) {
  const vn = new Date(now.getTime() + 7 * 60 * 60 * 1000);
  return { day: vn.getUTCDay() as 0 | 1 | 2 | 3 | 4 | 5 | 6, minutes: vn.getUTCHours() * 60 + vn.getUTCMinutes() };
}

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

export type OpenState =
  | { kind: "unknown" }
  | { kind: "open"; closesAt: string }
  | { kind: "closed"; opensAt?: string };

export function openState(hours: OpeningHours | undefined, now: Date = new Date()): OpenState {
  if (!hours) return { kind: "unknown" };
  const { day, minutes } = vietnamNow(now);
  const today = hours[day] ?? [];
  for (const [open, close] of today) {
    const o = toMin(open);
    let c = toMin(close);
    if (c <= o) c += 24 * 60; // mở qua nửa đêm
    if (minutes >= o && minutes < c) return { kind: "open", closesAt: close };
  }
  // Ca qua nửa đêm của hôm trước
  const yesterday = hours[((day + 6) % 7) as 0] ?? [];
  for (const [open, close] of yesterday) {
    if (toMin(close) <= toMin(open) && minutes < toMin(close)) return { kind: "open", closesAt: close };
  }
  const next = today.map(([o]) => o).find((o) => toMin(o) > minutes);
  return { kind: "closed", opensAt: next };
}

export function isOpenNow(hours: OpeningHours | undefined, now?: Date) {
  return openState(hours, now).kind === "open";
}

export function openLabel(state: OpenState): { text: string; tone: "open" | "closed" | "muted" } {
  switch (state.kind) {
    case "open":
      return { text: `Đang mở · đến ${state.closesAt}`, tone: "open" };
    case "closed":
      return { text: state.opensAt ? `Đã đóng · mở lúc ${state.opensAt}` : "Đã đóng hôm nay", tone: "closed" };
    default:
      return { text: "Chưa rõ giờ mở cửa", tone: "muted" };
  }
}

const DAY_NAMES = ["Chủ nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];

export function weeklySchedule(hours: OpeningHours | undefined) {
  if (!hours) return [];
  return [1, 2, 3, 4, 5, 6, 0].map((d) => {
    const ranges = hours[d as 0] ?? [];
    return { day: DAY_NAMES[d], text: ranges.length ? ranges.map(([o, c]) => `${o}–${c}`).join(", ") : "Nghỉ" };
  });
}
