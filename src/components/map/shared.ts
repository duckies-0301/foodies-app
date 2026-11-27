import L from "leaflet";

export const TILE_URL = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
export const TILE_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function pinIcon(opts: { active?: boolean; closed?: boolean } = {}) {
  const cls = ["fm-pin", opts.active && "is-active", opts.closed && "is-closed"].filter(Boolean).join(" ");
  return L.divIcon({ className: "", html: `<div class="${cls}"></div>`, iconSize: [30, 30], iconAnchor: [15, 36], popupAnchor: [0, -34] });
}

export function labelIcon(text: string) {
  return L.divIcon({
    className: "",
    html: `<div class="fm-pin-label"><span class="dot"></span>${escapeHtml(text)}</div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
    popupAnchor: [0, -34],
  });
}

export const meIcon = L.divIcon({ className: "", html: '<div class="fm-me"></div>', iconSize: [18, 18], iconAnchor: [9, 9] });

export function targetIcon(color = "#1C1917") {
  return L.divIcon({
    className: "fm-target",
    html: `<svg width="34" height="44" viewBox="0 0 40 52"><path d="M20 2C10 2 2 10 2 20c0 13 18 30 18 30s18-17 18-30C38 10 30 2 20 2z" fill="${color}" stroke="#fff" stroke-width="3"/><circle cx="20" cy="20" r="7" fill="#fff"/></svg>`,
    iconSize: [34, 44],
    iconAnchor: [17, 43],
  });
}
