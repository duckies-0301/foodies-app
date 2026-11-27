import type { Metadata } from "next";
import { Suspense } from "react";
import PickLocation from "@/components/PickLocation";

export const metadata: Metadata = { title: "Chọn vị trí trên bản đồ", robots: { index: false } };

export default function PickLocationPage() {
  return (
    <Suspense fallback={<div className="h-dvh animate-pulse bg-paper" />}>
      <PickLocation />
    </Suspense>
  );
}
