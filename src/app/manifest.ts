import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Foodies Map – Tìm món ăn quanh tôi",
    short_name: "Foodies Map",
    description: "Tìm quán theo món, quanh vị trí của bạn.",
    start_url: "/",
    display: "standalone",
    background_color: "#F2EEE7",
    theme_color: "#C2410C",
    lang: "vi",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
