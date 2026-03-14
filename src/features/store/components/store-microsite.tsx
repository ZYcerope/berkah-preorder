"use client";

import Link from "next/link";
import {
  CalendarClock,
  CheckCircle2,
  Clock3,
  MapPin,
  MessageCircleMore,
  ShieldCheck,
  ShoppingBag,
  Store as StoreIcon,
} from "lucide-react";
import { useMemo } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CartDrawer } from "@/features/cart/components/cart-drawer";
import { useCartHydrated } from "@/features/cart/hooks/use-cart-hydrated";
import { useCartStore } from "@/features/cart/store/cart-store";
import { ProductCard } from "@/features/store/components/product-card";
import { StoreSocialActions } from "@/features/store/components/store-social-actions";
import { buildStoreExperienceData } from "@/features/store/lib/experience-data";
import {
  getStoreThemeStyle,
  type StoreThemePreset,
} from "@/features/admin/lib/store-theme-presets";
import { formatCurrency, formatSlotLabel } from "@/lib/utils";
import type { StoreAggregate } from "@/services/db/contracts";

const trustBadges = [
  "Pembayaran aman",
  "Slot pickup terjadwal",
  "Tiket QR otomatis",
];

export function StoreMicrosite({
  store,
  themePreset,
}: {
  store: StoreAggregate;
  themePreset: StoreThemePreset;
}) {
  const cartItems = useCartStore((state) => state.items);
  const hydrated = useCartHydrated();
  const experience = buildStoreExperienceData(store);

  const activeProducts = useMemo(
    () => store.products.filter((product) => product.isActive),
    [store.products],
  );
  const availableSlots = useMemo(
    () =>
      [...store.pickupSlots].sort((a, b) =>
        `${a.date}-${a.startTime}`.localeCompare(`${b.date}-${b.startTime}`),
      ),
    [store.pickupSlots],
  );
  const nextSlot = availableSlots.find(
    (slot) => slot.status === "OPEN" && slot.capacity - slot.reservedCount > 0,
  );
  const openSlotCount = availableSlots.filter(
    (slot) => slot.status === "OPEN" && slot.capacity - slot.reservedCount > 0,
  ).length;
  const activeCartItems = hydrated
    ? cartItems.filter((item) => item.storeId === store.id)
    : [];
  const cartCount = activeCartItems.reduce(
    (sum, item) => sum + item.quantity,
    0,
  );
  const cartSubtotal = activeCartItems.reduce(
    (sum, item) => sum + item.quantity * item.priceCents,
    0,
  );

  return (
    <div
      className="store-theme-shell space-y-8 rounded-[2rem] pb-28 md:space-y-10 md:pb-10"
      style={getStoreThemeStyle(themePreset)}
    >
      <section className="hero-shell store-theme-hero overflow-hidden p-6 md:p-8">
        <div className="grid gap-6 xl:grid-cols-[1.08fr_0.92fr]">
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <Badge className="store-theme-badge border-none">
                {themePreset.eyebrow}
              </Badge>
              <Badge variant="accent">Ramadan takjil preorder</Badge>
              <Badge variant="outline">Mobile-first buyer flow</Badge>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="architectural-frame bg-primary/10 text-primary inline-flex size-14 items-center justify-center">
                  <StoreIcon className="size-6" aria-hidden="true" />
                </span>
                <div className="space-y-1">
                  <p className="eyebrow">Microsite toko</p>
                  <h1 className="font-display text-foreground text-4xl font-semibold tracking-[-0.05em] text-balance md:text-5xl">
                    {store.name}
                  </h1>
                </div>
              </div>

              <p className="text-foreground/74 max-w-2xl text-base leading-8 md:text-lg">
                {store.description}
              </p>
            </div>

            <StoreSocialActions
              storeName={store.name}
              storeUrl={`/s/${store.slug}`}
              rating={experience.rating}
              reviewCount={experience.reviewCount}
              followers={experience.followers}
            />

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="metric-card">
                <p className="eyebrow text-[0.62rem]">Menu aktif</p>
                <p className="font-display mt-2 text-3xl font-semibold tracking-[-0.03em]">
                  {activeProducts.length}
                </p>
                <p className="text-muted-foreground mt-1 text-sm">
                  Siap masuk slot pickup
                </p>
              </div>
              <div className="metric-card">
                <p className="eyebrow text-[0.62rem]">Slot tersedia</p>
                <p className="font-display mt-2 text-3xl font-semibold tracking-[-0.03em]">
                  {openSlotCount}
                </p>
                <p className="text-muted-foreground mt-1 text-sm">
                  Jadwal pickup aktif
                </p>
              </div>
              <div className="metric-card">
                <p className="eyebrow text-[0.62rem]">Pickup berikutnya</p>
                <p className="text-foreground mt-2 text-sm font-semibold">
                  {nextSlot
                    ? formatSlotLabel(
                        nextSlot.date,
                        nextSlot.startTime,
                        nextSlot.endTime,
                      )
                    : "Akan diumumkan"}
                </p>
                <p className="text-muted-foreground mt-1 text-sm">
                  Dengan kapasitas terkelola
                </p>
              </div>
            </div>

            <div className="glass-strip flex flex-wrap items-center gap-2 rounded-[1.4rem] p-3">
              {[...trustBadges, ...experience.badges].map((item) => (
                <Badge key={item} variant="secondary">
                  {item}
                </Badge>
              ))}
            </div>
          </div>

          <div className="grid gap-4">
            <Card
              variant="primary"
              className="store-theme-surface overflow-hidden"
            >
              <CardHeader className="space-y-3">
                <Badge
                  variant="outline"
                  className="w-fit border-white/15 bg-white/10 text-white"
                >
                  Alur buyer
                </Badge>
                <CardTitle className="text-3xl text-white">
                  Pesan lebih rapi, bayar lebih aman, pickup lebih tenang.
                </CardTitle>
              </CardHeader>
              <CardContent className="text-primary-foreground/82 space-y-3 text-sm">
                <div className="rounded-[1.35rem] border border-white/10 bg-white/10 p-4">
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="mt-0.5 size-4 shrink-0 text-white" />
                    <p>
                      Pembayaran diproses aman dan status order akan diperbarui
                      otomatis.
                    </p>
                  </div>
                </div>
                <div className="rounded-[1.35rem] border border-white/10 bg-white/10 p-4">
                  <div className="flex items-start gap-3">
                    <CalendarClock className="mt-0.5 size-4 shrink-0 text-white" />
                    <p>
                      Slot pickup membantu antrean tetap rapi saat jam ramai.
                    </p>
                  </div>
                </div>
                <div className="rounded-[1.35rem] border border-white/10 bg-white/10 p-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-white" />
                    <p>
                      Tiket QR diterbitkan otomatis setelah pembayaran
                      tervalidasi.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-1">
              <Card>
                <CardContent className="space-y-4 p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="eyebrow text-[0.62rem]">Lokasi pickup</p>
                      <p className="text-foreground mt-2 font-semibold">
                        {store.address}
                      </p>
                    </div>
                    <span className="bg-primary/10 text-primary inline-flex size-11 items-center justify-center rounded-2xl">
                      <MapPin className="size-5" aria-hidden="true" />
                    </span>
                  </div>
                  <p className="text-muted-foreground text-sm leading-6">
                    {store.pickupInstructions}
                  </p>
                </CardContent>
              </Card>

              <Card variant="muted">
                <CardContent className="space-y-4 p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="eyebrow text-[0.62rem]">Kontak admin</p>
                      <p className="text-foreground mt-2 font-semibold">
                        {store.whatsapp}
                      </p>
                    </div>
                    <span className="bg-accent/15 text-accent-foreground inline-flex size-11 items-center justify-center rounded-2xl">
                      <MessageCircleMore
                        className="size-5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                  <p className="text-muted-foreground text-sm leading-6">
                    Gunakan WhatsApp jika perlu konfirmasi order atau kendala
                    pickup.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="space-y-2">
          <p className="eyebrow">Menu preorder</p>
          <h2 className="font-display text-foreground text-3xl font-semibold tracking-[-0.04em]">
            Pilih menu yang siap masuk ke slot pickup berikutnya
          </h2>
          <p className="text-muted-foreground max-w-2xl text-sm leading-7 md:text-base">
            Semua menu diproses berdasarkan kuota harian dan jadwal pickup agar
            tim seller bisa menjaga kualitas saat jam sibuk.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <CartDrawer storeSlug={store.slug} />
          <Button asChild size="lg" className="hidden sm:inline-flex">
            <Link href={`/checkout?store=${store.slug}`}>Checkout</Link>
          </Button>
        </div>
      </section>

      {activeProducts.length === 0 ? (
        <Card variant="muted">
          <CardContent className="text-muted-foreground p-6 text-sm">
            Menu belum tersedia. Coba lagi nanti ya.
          </CardContent>
        </Card>
      ) : (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {activeProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              storeId={store.id}
              storeSlug={store.slug}
            />
          ))}
        </section>
      )}

      <section className="grid gap-6 xl:grid-cols-[1.02fr_0.98fr]">
        <Card className="overflow-hidden">
          <CardHeader className="space-y-2">
            <CardTitle>Review buyer</CardTitle>
            <p className="text-muted-foreground text-sm leading-7">
              Social proof yang membantu buyer baru merasa lebih yakin sebelum
              checkout.
            </p>
          </CardHeader>
          <CardContent className="grid gap-3">
            {experience.reviews.map((review) => (
              <div
                key={review.name}
                className="surface-muted rounded-[1.35rem] p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-foreground font-semibold">
                      {review.name}
                    </p>
                    <p className="text-muted-foreground text-sm">
                      {review.role}
                    </p>
                  </div>
                  <Badge variant="success">Verified</Badge>
                </div>
                <p className="text-foreground/78 mt-3 text-sm leading-7">
                  &ldquo;{review.quote}&rdquo;
                </p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card variant="muted">
          <CardHeader className="space-y-2">
            <CardTitle>Loyalty & reward</CardTitle>
            <p className="text-muted-foreground text-sm leading-7">
              Buyer loyal layak diberi alasan untuk kembali order.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="surface-card rounded-[1.35rem] p-4">
              <p className="text-foreground font-semibold">Poin loyalti</p>
              <p className="text-muted-foreground mt-2 text-sm leading-7">
                {experience.loyaltyCopy}
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="surface-card rounded-[1.35rem] p-4">
                <p className="text-foreground text-sm font-semibold">
                  Voucher repeat order
                </p>
                <p className="text-muted-foreground mt-2 text-sm">
                  Potongan khusus untuk order berikutnya setelah pickup selesai.
                </p>
              </div>
              <div className="surface-card rounded-[1.35rem] p-4">
                <p className="text-foreground text-sm font-semibold">
                  Favorite store
                </p>
                <p className="text-muted-foreground mt-2 text-sm">
                  Ikuti toko agar promo dan slot populer lebih mudah ditemukan.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      <div className="border-border/70 bg-background/96 fixed inset-x-0 bottom-0 z-40 border-t px-4 py-3 shadow-[0_-10px_32px_rgba(23,32,28,0.08)] backdrop-blur-xl md:hidden">
        <div className="mx-auto flex max-w-lg items-center gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <ShoppingBag className="text-primary size-4" aria-hidden="true" />
              <p className="text-foreground text-sm font-semibold">
                {cartCount > 0
                  ? `${cartCount} item siap checkout`
                  : "Keranjang Anda masih kosong"}
              </p>
            </div>
            <p className="text-muted-foreground mt-1 text-sm">
              {cartCount > 0
                ? `Subtotal ${formatCurrency(cartSubtotal)}`
                : "Tambah menu untuk lanjut ke slot pickup."}
            </p>
          </div>

          {cartCount > 0 ? (
            <Button asChild size="lg" className="shrink-0">
              <Link href={`/checkout?store=${store.slug}`}>
                <Clock3 className="size-4" aria-hidden="true" />
                Checkout
              </Link>
            </Button>
          ) : (
            <Button size="lg" className="shrink-0" disabled>
              <Clock3 className="size-4" aria-hidden="true" />
              Checkout
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
