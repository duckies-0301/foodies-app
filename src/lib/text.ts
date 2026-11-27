/**
 * FR-02 / FR-03: chuẩn hoá từ khoá (bỏ dấu, viết thường, gộp khoảng trắng),
 * từ đồng nghĩa và so khớp gần đúng. Ở backend sẽ dùng unaccent + pg_trgm;
 * bản client này dùng cho dữ liệu mock và để giữ cùng hành vi.
 */

export function normalize(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Bảng đồng nghĩa: term (đã chuẩn hoá) → canonical (đã chuẩn hoá). Sau này đọc từ bảng `synonyms`. */
const SYNONYMS: Record<string, string> = {
  bm: "banh mi",
  ts: "tra sua",
  "bun bo": "bun bo hue",
  cf: "ca phe",
  cafe: "ca phe",
  coffee: "ca phe",
  "com rang": "com chien",
  "pho bo": "pho",
};

export function expandSynonyms(normalized: string): string {
  return SYNONYMS[normalized] ?? normalized;
}

function levenshtein(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      cur.push(v);
      rowMin = Math.min(rowMin, v);
    }
    if (rowMin > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}

/**
 * Một token truy vấn khớp một token văn bản.
 * - Tiền tố: chỉ cho token cuối (người dùng đang gõ dở).
 * - Sai 1 ký tự: token ≥ 4 ký tự, hoặc ≥ 3 ký tự khi truy vấn có nhiều từ
 *   (tránh "pho" khớp nhầm "phe" trong "cà phê").
 */
function tokenMatches(q: string, t: string, opts: { isLast: boolean; multi: boolean }): number {
  if (t === q) return 1;
  if (opts.isLast && t.startsWith(q)) return 0.9;
  const fuzzyMin = opts.multi ? 3 : 4;
  if (q.length >= fuzzyMin && levenshtein(q, t, 1) <= 1) return 0.7;
  return 0;
}

/**
 * Điểm khớp 0–1 giữa truy vấn và văn bản (cả hai chưa cần chuẩn hoá).
 * Mọi token của truy vấn phải khớp một token của văn bản.
 */
export function matchScore(query: string, text: string): number {
  const q = expandSynonyms(normalize(query));
  if (!q) return 1;
  const t = normalize(text);
  if (t === q) return 1;
  if (` ${t} `.includes(` ${q} `)) return 0.95;
  const qTokens = q.split(" ");
  const tTokens = t.split(" ");
  let total = 0;
  const multi = qTokens.length > 1;
  for (const [i, qt] of qTokens.entries()) {
    const opts = { isLast: i === qTokens.length - 1, multi };
    let best = 0;
    for (const tt of tTokens) best = Math.max(best, tokenMatches(qt, tt, opts));
    if (best === 0) return 0;
    total += best;
  }
  return (total / qTokens.length) * 0.85;
}
