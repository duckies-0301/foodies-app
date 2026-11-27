import { Suspense } from "react";
import FoodFinder from "@/components/FoodFinder";

export default function HomePage() {
  return (
    <main className="flex-1">
      <Suspense fallback={<div className="h-dvh animate-pulse bg-paper" />}>
        <FoodFinder />
      </Suspense>
    </main>
  );
}
