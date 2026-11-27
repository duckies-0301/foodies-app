import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import RoutePreview from "@/components/store/RoutePreview";
import { getStore, listStoreIds } from "@/lib/api";

export async function generateStaticParams() {
  return listStoreIds().map((id) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/quan/[id]/chi-duong">): Promise<Metadata> {
  const { id } = await params;
  const store = getStore(id);
  return { title: store ? `Chỉ đường đến ${store.name}` : "Chỉ đường", robots: { index: false } };
}

export default async function DirectionsPage({ params }: PageProps<"/quan/[id]/chi-duong">) {
  const { id } = await params;
  const store = getStore(id);
  if (!store) notFound();
  return (
    <Suspense fallback={<div className="h-dvh animate-pulse bg-paper" />}>
      <RoutePreview storeId={store.id} name={store.name} dest={store.location} />
    </Suspense>
  );
}
