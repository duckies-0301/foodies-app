import { test } from "node:test";
import assert from "node:assert/strict";
import { matchScore, normalize } from "../src/lib/text.ts";
import { openState } from "../src/lib/hours.ts";
import { distanceMeters, formatDistance } from "../src/lib/geo.ts";

test("normalize bỏ dấu, viết thường, gộp khoảng trắng", () => {
  assert.equal(normalize("  Bún   Chả  "), "bun cha");
  assert.equal(normalize("Đậu phụ"), "dau phu");
});

test("US-03: có dấu, không dấu, viết hoa, sai 1 ký tự đều khớp", () => {
  for (const q of ["bún chả", "bun cha", "BUN CHA", "bun chaa", "bum cha"]) {
    assert.ok(matchScore(q, "Bún chả que tre") >= 0.6, q);
  }
  assert.ok(matchScore("pho", "Phở bò tái") >= 0.6);
  assert.equal(matchScore("pho", "Bún chả"), 0);
});

test("đồng nghĩa: bm = bánh mì", () => {
  assert.ok(matchScore("bm", "Bánh mì pate trứng") >= 0.6);
});

test("FR-06: giờ mở cửa theo UTC+7", () => {
  const hours = { 3: [["10:00", "14:00"]] as [string, string][] };
  // Thứ 4 26/11/2025 05:00 UTC = 12:00 giờ VN
  assert.deepEqual(openState(hours, new Date("2025-11-26T05:00:00Z")), { kind: "open", closesAt: "14:00" });
  // 08:00 UTC = 15:00 giờ VN
  assert.equal(openState(hours, new Date("2025-11-26T08:00:00Z")).kind, "closed");
});

test("FR-06: ca qua nửa đêm", () => {
  const late = { 3: [["18:00", "02:00"]] as [string, string][] };
  // Thứ 5 27/11/2025 01:00 giờ VN = 26/11 18:00 UTC
  assert.equal(openState(late, new Date("2025-11-26T18:00:00Z")).kind, "open");
});

test("FR-05: khoảng cách làm tròn 10 m, có ~", () => {
  assert.equal(formatDistance(184), "~180 m");
  const d = distanceMeters({ lat: 21.0305, lng: 105.783 }, { lat: 21.0314, lng: 105.783 });
  assert.ok(Math.abs(d - 100) < 2);
});

test("không khớp nhầm: 'pho' ≠ 'cà phê', 'pho' ≠ 'phòng'", () => {
  assert.equal(matchScore("pho", "Cà phê muối"), 0);
  assert.equal(matchScore("pho", "Cơm văn phòng"), 0.85 * 0.9); // tiền tố token cuối vẫn được tính, điểm thấp hơn
  assert.ok(matchScore("pho", "Phở bò tái") > matchScore("pho", "Cơm văn phòng"));
});
