import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BowlIcon } from "@/components/icons";
import {
  BackButton,
  DistanceLine,
  RoutePreviewLink,
  SaveShareButtons,
  StartNavButton,
  StoreMiniMap,
} from "@/components/store/StoreClientBits";
import { OpenBadge } from "@/components/store/OpenBadge";
import { getStore, listStoreIds } from "@/lib/api";
import { STORE_TYPE_LABEL, formatDate, formatPrice } from "@/lib/format";
import { weeklySchedule } from "@/lib/hours";

/** SEO: mỗi quán có URL riêng, render sẵn (SSR/SSG) để Google index. */
export async function generateStaticParams() {
  return listStoreIds().map((id) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/quan/[id]">): Promise<Metadata> {
  const { id } = await params;
  const store = getStore(id);
  if (!store) return { title: "Không tìm thấy quán" };
  const dishes = store.dishes.slice(0, 3).map((d) => d.name).join(", ");
  return {
    title: store.name,
    description: `${store.name} – ${store.address}. Món: ${dishes}.`,
  };
}

export default async function StorePage({ params }: PageProps<"/quan/[id]">) {
  const { id } = await params;
  const store = getStore(id);
  if (!store) notFound();

  const schedule = weeklySchedule(store.openingHours);
  const fallbackBar = <div className="h-11" />;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col bg-white">
      <div className="relative flex h-[200px] flex-none items-center justify-center bg-accent-tint text-accent-dark lg:mt-6 lg:rounded-2xl">
        <div className="flex flex-col items-center gap-1 text-[13px] font-medium">
          <BowlIcon size={40} />
          Chưa có ảnh
        </div>
        <div className="absolute left-4 top-4">
          <Suspense fallback={fallbackBar}>
            <BackButton />
          </Suspense>
        </div>
        <div className="absolute right-4 top-4">
          <SaveShareButtons storeId={store.id} name={store.name} />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-5 px-4 pb-6 pt-[18px]">
        <section className="flex flex-col gap-1.5">
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-md bg-accent-soft px-2 py-[3px] text-[11px] font-semibold text-accent-dark">{STORE_TYPE_LABEL[store.type]}</span>
            <OpenBadge hours={store.openingHours} />
          </div>
          <h1 className="text-2xl font-bold leading-tight">{store.name}</h1>
          <p className="text-sm text-ink-2">{store.address}</p>
          <p className="text-[13px] text-muted">
            <Suspense fallback={null}>
              <DistanceLine dest={store.location} />
            </Suspense>
            cập nhật {formatDate(store.updatedAt)}
          </p>
        </section>

        <section>
          <h2 className="mb-1 text-base font-bold">Thực đơn</h2>
          <ul>
            {store.dishes.map((d) => (
              <li key={d.id} className="flex items-center justify-between gap-3 border-b border-line py-[11px] last:border-b-0">
                <span className="text-sm">{d.name}</span>
                <span className={`whitespace-nowrap text-sm font-semibold ${d.price == null ? "text-muted" : ""}`}>{formatPrice(d.price)}</span>
              </li>
            ))}
          </ul>
        </section>

        {schedule.length > 0 && (
          <section>
            <h2 className="mb-1 text-base font-bold">Giờ mở cửa</h2>
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm">
              {schedule.map((s) => (
                <div key={s.day} className="contents">
                  <dt className="text-muted">{s.day}</dt>
                  <dd className={s.text === "Nghỉ" ? "text-muted" : ""}>{s.text}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        <section className="flex flex-col gap-2">
          <h2 className="text-base font-bold">Vị trí</h2>
          <Suspense fallback={<div className="h-40 rounded-2xl bg-paper" />}>
            <StoreMiniMap dest={store.location} />
          </Suspense>
          <span title="Sắp có ở bản V1.1" className="min-h-8 cursor-not-allowed self-start text-[13px] text-muted underline">
            Báo sai thông tin
          </span>
        </section>
      </div>

      <div className="sticky bottom-0 flex flex-none gap-2.5 border-t border-line bg-white px-4 pb-5 pt-3">
        <Suspense fallback={<div className="h-[52px] flex-1" />}>
          <RoutePreviewLink storeId={store.id} className="flex-1" />
        </Suspense>
        <StartNavButton dest={store.location} className="flex-[1.6]" />
      </div>
    </main>
  );
}
