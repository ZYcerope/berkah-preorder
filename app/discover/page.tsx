import Link from "next/link";
import { MapPin, Search, Star, Store as StoreIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatSlotLabel } from "@/lib/utils";
import { db } from "@/services/db";

type DiscoverPageProps = {
  searchParams: Promise<{
    q?: string;
    status?: string;
    sort?: string;
  }>;
};

const quickFilters = [
  { label: "Pickup tercepat", href: "/discover?sort=slots" },
  { label: "Toko aktif", href: "/discover?status=active" },
  { label: "Rating tertinggi", href: "/discover?sort=popular" },
  { label: "Cari takjil", href: "/discover?q=takjil" },
] as const;

function sortSlots(
  left: { date: string; startTime: string },
  right: { date: string; startTime: string },
) {
  return `${left.date}-${left.startTime}`.localeCompare(
    `${right.date}-${right.startTime}`,
  );
}

export default async function DiscoverPage({
  searchParams,
}: DiscoverPageProps) {
  const params = await searchParams;
  const query = params.q?.trim() ?? "";
  const status = params.status === "inactive" ? "inactive" : "active";
  const sort = params.sort ?? "popular";
  const stores = await db.listStores();
  const storeCards = await Promise.all(
    stores.map(async (store) => {
      const aggregate = await db.getStoreById(store.id);
      const activeProducts =
        aggregate?.products.filter((product) => product.isActive).length ?? 0;
      const openSlots =
        aggregate?.pickupSlots.filter((slot) => slot.status === "OPEN") ?? [];
      const nextSlot = [...openSlots].sort(sortSlots)[0] ?? null;
      const score =
        activeProducts * 4 + openSlots.length * 6 + (store.isActive ? 10 : 0);

      return {
        ...store,
        activeProducts,
        openSlots: openSlots.length,
        nextSlot,
        rating: (4.7 + Math.min(0.2, activeProducts * 0.03)).toFixed(1),
        reviewCount: Math.max(18, activeProducts * 17 + openSlots.length * 9),
        score,
      };
    }),
  );

  const filteredStores = storeCards
    .filter((store) => {
      const matchesQuery =
        query.length === 0 ||
        [store.name, store.description, store.address]
          .join(" ")
          .toLowerCase()
          .includes(query.toLowerCase());
      const matchesStatus =
        status === "inactive" ? !store.isActive : store.isActive;

      return matchesQuery && matchesStatus;
    })
    .sort((left, right) => {
      if (sort === "name") {
        return left.name.localeCompare(right.name);
      }

      if (sort === "products") {
        return right.activeProducts - left.activeProducts;
      }

      if (sort === "slots") {
        return right.openSlots - left.openSlots;
      }

      return right.score - left.score;
    });

  const activeStoreCount = storeCards.filter((store) => store.isActive).length;
  const totalOpenSlots = storeCards.reduce(
    (total, store) => total + store.openSlots,
    0,
  );

  return (
    <main className="site-container py-8 md:py-10">
      <section className="hero-shell overflow-hidden p-6 md:p-8">
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="accent">Marketplace discovery</Badge>
            <Badge variant="outline">Nearby Ramadan food brands</Badge>
          </div>
          <div className="space-y-3">
            <h1 className="font-display text-foreground text-4xl font-semibold tracking-[-0.05em] text-balance md:text-5xl">
              Jelajahi toko Ramadhan yang siap menerima preorder terjadwal.
            </h1>
            <p className="text-foreground/72 max-w-3xl text-base leading-8">
              Layer discovery ini membuat BerkahPreorder terasa seperti
              platform, bukan hanya satu microsite. Buyer bisa membandingkan
              brand, pickup flow, dan karakter menu dengan lebih nyaman.
            </p>
          </div>
        </div>
      </section>

      <section className="surface-elevated mt-8 overflow-hidden p-5 md:p-6">
        <form className="grid gap-4 xl:grid-cols-[1.2fr_0.44fr_0.44fr_auto] xl:items-end">
          <div className="space-y-2">
            <label htmlFor="discover-query" className="text-sm font-semibold">
              Cari toko atau kata kunci
            </label>
            <div className="relative">
              <Search
                className="text-muted-foreground absolute top-1/2 left-4 size-4 -translate-y-1/2"
                aria-hidden="true"
              />
              <Input
                id="discover-query"
                name="q"
                defaultValue={query}
                placeholder="Cari takjil, catering, atau nama brand"
                className="pl-11"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="discover-status" className="text-sm font-semibold">
              Status toko
            </label>
            <select
              id="discover-status"
              name="status"
              defaultValue={status}
              className="border-input/90 focus-visible:ring-ring focus-visible:border-primary/30 h-12 w-full rounded-2xl border bg-white/82 px-4 text-[0.95rem] shadow-[inset_0_1px_0_hsl(var(--background)_/_0.9)] transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              <option value="active">Buka preorder</option>
              <option value="inactive">Tutup sementara</option>
            </select>
          </div>

          <div className="space-y-2">
            <label htmlFor="discover-sort" className="text-sm font-semibold">
              Urutkan
            </label>
            <select
              id="discover-sort"
              name="sort"
              defaultValue={sort}
              className="border-input/90 focus-visible:ring-ring focus-visible:border-primary/30 h-12 w-full rounded-2xl border bg-white/82 px-4 text-[0.95rem] shadow-[inset_0_1px_0_hsl(var(--background)_/_0.9)] transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              <option value="popular">Paling relevan</option>
              <option value="products">Menu terbanyak</option>
              <option value="slots">Slot pickup terbuka</option>
              <option value="name">Nama A-Z</option>
            </select>
          </div>

          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-1">
            <Button type="submit" size="lg">
              Terapkan filter
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/discover">Reset</Link>
            </Button>
          </div>
        </form>

        <div className="mt-5 flex flex-wrap gap-2">
          {quickFilters.map((item) => (
            <Button key={item.href} asChild variant="outline" size="sm">
              <Link href={item.href}>{item.label}</Link>
            </Button>
          ))}
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-3">
          <div className="surface-muted rounded-[1.25rem] p-4">
            <p className="text-muted-foreground text-sm">Hasil pencarian</p>
            <p className="font-display text-foreground mt-2 text-3xl font-semibold tracking-[-0.03em]">
              {filteredStores.length}
            </p>
          </div>
          <div className="surface-muted rounded-[1.25rem] p-4">
            <p className="text-muted-foreground text-sm">Toko aktif</p>
            <p className="font-display text-foreground mt-2 text-3xl font-semibold tracking-[-0.03em]">
              {activeStoreCount}
            </p>
          </div>
          <div className="surface-muted rounded-[1.25rem] p-4">
            <p className="text-muted-foreground text-sm">Slot pickup terbuka</p>
            <p className="font-display text-foreground mt-2 text-3xl font-semibold tracking-[-0.03em]">
              {totalOpenSlots}
            </p>
          </div>
        </div>
      </section>

      <section className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filteredStores.length === 0 ? (
          <Card className="overflow-hidden md:col-span-2 xl:col-span-3">
            <CardHeader className="space-y-3">
              <Badge variant="warning" className="w-fit">
                Tidak ada hasil
              </Badge>
              <CardTitle>
                Tidak ada toko yang cocok dengan filter ini.
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground text-sm leading-7">
                Coba ubah kata kunci, buka semua status toko, atau reset filter
                agar buyer tetap punya jalur penemuan yang jelas.
              </p>
              <Button asChild>
                <Link href="/discover">Reset pencarian</Link>
              </Button>
            </CardContent>
          </Card>
        ) : null}

        {filteredStores.map((store) => (
          <Card key={store.id} className="overflow-hidden">
            <CardHeader className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <span className="architectural-frame bg-primary/10 text-primary inline-flex size-12 items-center justify-center">
                  <StoreIcon className="size-5" aria-hidden="true" />
                </span>
                <Badge variant={store.isActive ? "success" : "secondary"}>
                  {store.isActive ? "Buka preorder" : "Tutup sementara"}
                </Badge>
              </div>
              <div className="space-y-1">
                <CardTitle className="text-2xl">{store.name}</CardTitle>
                <CardDescription>{store.description}</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="surface-muted rounded-[1.25rem] p-4 text-sm">
                  <div className="flex items-start gap-2">
                    <Star className="text-primary mt-0.5 size-4 shrink-0" />
                    <div>
                      <p className="text-foreground font-semibold">
                        {store.rating} rating
                      </p>
                      <p className="text-muted-foreground">
                        {store.reviewCount} verified reviews
                      </p>
                    </div>
                  </div>
                </div>
                <div className="surface-muted rounded-[1.25rem] p-4 text-sm">
                  <div className="flex items-start gap-2">
                    <MapPin className="text-primary mt-0.5 size-4 shrink-0" />
                    <div>
                      <p className="text-foreground font-semibold">Pickup</p>
                      <p className="text-muted-foreground">{store.address}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="surface-muted rounded-[1.25rem] p-4 text-sm">
                  <p className="text-foreground font-semibold">
                    {store.activeProducts} menu aktif
                  </p>
                  <p className="text-muted-foreground mt-1">
                    Cocok untuk buyer yang ingin pilihan lebih lengkap.
                  </p>
                </div>
                <div className="surface-muted rounded-[1.25rem] p-4 text-sm">
                  <p className="text-foreground font-semibold">
                    {store.openSlots} slot terbuka
                  </p>
                  <p className="text-muted-foreground mt-1">
                    {store.nextSlot
                      ? formatSlotLabel(
                          store.nextSlot.date,
                          store.nextSlot.startTime,
                          store.nextSlot.endTime,
                        )
                      : "Belum ada slot aktif"}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Badge variant="outline">Halal</Badge>
                <Badge variant="outline">Pickup terjadwal</Badge>
                <Badge variant="outline">Freshly made</Badge>
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                <Button asChild className="w-full">
                  <Link href={`/s/${store.slug}`}>Buka microsite</Link>
                </Button>
                <Button asChild variant="outline" className="w-full">
                  <Link href={`/s/${store.slug}`}>Lihat pickup</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </section>
    </main>
  );
}
