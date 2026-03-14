"use client";

import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  LoaderCircle,
  ShieldCheck,
  TimerReset,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCartHydrated } from "@/features/cart/hooks/use-cart-hydrated";
import { SlotPicker } from "@/features/checkout/components/slot-picker";
import { useCartStore } from "@/features/cart/store/cart-store";
import { cn, formatCurrency, formatSlotLabel } from "@/lib/utils";
import type { StoreAggregate } from "@/services/db/contracts";

const checkoutSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter.")
    .max(80, "Nama terlalu panjang."),
  customerWhatsapp: z
    .string()
    .trim()
    .regex(/^(?:\+?62|0)?[0-9]{8,15}$/, "Nomor WhatsApp belum valid."),
  notes: z
    .string()
    .trim()
    .max(500, "Catatan maksimal 500 karakter.")
    .optional()
    .or(z.literal("")),
  slotId: z.string().min(1, "Pilih slot pickup lebih dulu."),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export function CheckoutExperience({ store }: { store: StoreAggregate }) {
  const router = useRouter();
  const cartStoreId = useCartStore((state) => state.storeId);
  const cartStoreSlug = useCartStore((state) => state.storeSlug);
  const cartItems = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);
  const hydrated = useCartHydrated();
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerName: "",
      customerWhatsapp: "",
      notes: "",
      slotId: "",
    },
  });
  const selectedSlotId = useWatch({ control: form.control, name: "slotId" });

  const activeProducts = useMemo(
    () =>
      new Map(
        store.products
          .filter((product) => product.isActive)
          .map((product) => [product.id, product]),
      ),
    [store.products],
  );

  const lineItems = hydrated
    ? cartItems
        .filter((item) => activeProducts.has(item.productId))
        .map((item) => ({
          ...item,
          product: activeProducts.get(item.productId)!,
          lineTotal: item.quantity * item.priceCents,
        }))
    : [];

  const subtotal = lineItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const validSlots = store.pickupSlots.filter(
    (slot) => slot.status !== "CLOSED",
  );
  const selectedSlot = validSlots.find((slot) => slot.id === selectedSlotId);
  const isWrongStore = Boolean(cartStoreId && cartStoreId !== store.id);
  const isEmpty = hydrated && lineItems.length === 0;

  const handleSubmit = form.handleSubmit((values) => {
    if (lineItems.length === 0) {
      setServerError(
        "Keranjang Anda masih kosong. Pilih menu lebih dulu untuk melanjutkan.",
      );
      return;
    }

    setServerError(null);

    startTransition(async () => {
      const response = await fetch("/api/orders/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          storeId: store.id,
          slotId: values.slotId,
          customerName: values.customerName,
          customerWhatsapp: values.customerWhatsapp,
          notes: values.notes?.trim() ? values.notes.trim() : null,
          items: lineItems.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
        }),
      });

      const payload = (await response.json().catch(() => null)) as {
        message?: string;
        redirectTo?: string;
        orderId?: string;
      } | null;

      if (!response.ok) {
        const nextError =
          payload?.message || "Order belum berhasil dibuat. Coba lagi.";
        setServerError(nextError);
        toast.error(nextError);
        return;
      }

      clearCart();
      toast.success("Order berhasil dibuat. Lanjutkan ke pembayaran.");
      router.push(payload?.redirectTo || `/order/${payload?.orderId}`);
      router.refresh();
    });
  });

  if (!hydrated) {
    return (
      <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <Card className="min-h-[32rem]" />
        <Card className="min-h-[32rem]" />
      </div>
    );
  }

  if (isWrongStore) {
    return (
      <Card variant="muted" className="overflow-hidden">
        <CardHeader>
          <Badge variant="warning" className="w-fit">
            Keranjang milik toko lain
          </Badge>
          <CardTitle className="text-2xl">
            Keranjang aktif Anda berasal dari toko berbeda.
          </CardTitle>
          <CardDescription>
            Buka kembali store sebelumnya atau kosongkan keranjang agar checkout
            tetap konsisten.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row">
          <Button asChild variant="outline">
            <Link href={cartStoreSlug ? `/s/${cartStoreSlug}` : "/"}>
              <ArrowLeft className="size-4" aria-hidden="true" />
              Kembali ke toko sebelumnya
            </Link>
          </Button>
          <Button type="button" onClick={clearCart}>
            Kosongkan keranjang
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (isEmpty) {
    return (
      <Card variant="muted" className="overflow-hidden">
        <CardHeader>
          <Badge variant="outline" className="w-fit">
            Keranjang kosong
          </Badge>
          <CardTitle className="text-2xl">
            Keranjang Anda masih kosong.
          </CardTitle>
          <CardDescription>
            Pilih menu lebih dulu untuk melanjutkan ke slot dan pembayaran.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild>
            <Link href={`/s/${store.slug}`}>
              <ArrowLeft className="size-4" aria-hidden="true" />
              Kembali ke menu
            </Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <form
      className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]"
      onSubmit={handleSubmit}
    >
      <div className="space-y-6">
        <Card className="overflow-hidden">
          <CardContent className="p-5 md:p-6">
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                {
                  label: "Keranjang",
                  description: `${lineItems.length} menu siap diproses`,
                },
                {
                  label: "Slot",
                  description: selectedSlot
                    ? formatSlotLabel(
                        selectedSlot.date,
                        selectedSlot.startTime,
                        selectedSlot.endTime,
                      )
                    : "Pilih jadwal pickup",
                },
                {
                  label: "Bayar",
                  description: "Buat order lalu lanjut ke Mayar",
                },
              ].map((step, index) => (
                <div
                  key={step.label}
                  className={cn(
                    "rounded-[1.35rem] border p-4",
                    index === 1 && selectedSlot
                      ? "border-primary/20 bg-primary/[0.08]"
                      : "border-border/75 bg-secondary/35",
                  )}
                >
                  <p className="eyebrow text-[0.63rem]">Langkah {index + 1}</p>
                  <p className="font-display text-foreground mt-2 text-lg font-semibold tracking-[-0.02em]">
                    {step.label}
                  </p>
                  <p className="text-muted-foreground mt-1 text-sm leading-6">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader className="space-y-3">
            <Badge variant="accent" className="w-fit">
              Data pembeli
            </Badge>
            <CardTitle className="text-2xl">
              Lengkapi data untuk tiket pickup
            </CardTitle>
            <CardDescription>
              Tiket QR dan kode pickup akan mengikuti data buyer ini.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-5">
            <div className="space-y-2">
              <Label htmlFor="customerName">Nama</Label>
              <Input
                id="customerName"
                placeholder="Nama penerima pesanan"
                aria-invalid={Boolean(form.formState.errors.customerName)}
                {...form.register("customerName")}
              />
              <p className="text-destructive text-sm">
                {form.formState.errors.customerName?.message}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="customerWhatsapp">WhatsApp</Label>
              <Input
                id="customerWhatsapp"
                inputMode="tel"
                placeholder="6281234567890"
                aria-invalid={Boolean(form.formState.errors.customerWhatsapp)}
                {...form.register("customerWhatsapp")}
              />
              <p className="text-destructive text-sm">
                {form.formState.errors.customerWhatsapp?.message}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Catatan</Label>
              <Textarea
                id="notes"
                placeholder="Contoh: sambal dipisah, tanpa bawang goreng, atau titip nama penerima."
                rows={4}
                aria-invalid={Boolean(form.formState.errors.notes)}
                {...form.register("notes")}
              />
              <p className="text-destructive text-sm">
                {form.formState.errors.notes?.message}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden">
          <CardContent className="p-5 md:p-6">
            <SlotPicker
              slots={validSlots}
              value={selectedSlotId}
              onChange={(slotId) =>
                form.setValue("slotId", slotId, { shouldValidate: true })
              }
              error={form.formState.errors.slotId?.message}
            />
          </CardContent>
        </Card>

        {serverError ? (
          <div
            className="border-destructive/20 bg-destructive/8 text-destructive rounded-[1.5rem] border px-4 py-3 text-sm"
            role="alert"
          >
            {serverError}
          </div>
        ) : null}
      </div>

      <div className="space-y-6">
        <Card variant="primary" className="overflow-hidden">
          <CardHeader className="space-y-3">
            <Badge
              variant="outline"
              className="w-fit border-white/15 bg-white/10 text-white"
            >
              Ringkasan order
            </Badge>
            <CardTitle className="text-3xl text-white">
              Pastikan semua detail sudah pas sebelum membuat order.
            </CardTitle>
            <CardDescription className="text-primary-foreground/80">
              Stok menu dan kapasitas slot akan diperiksa ulang di server saat
              order dibuat.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="glass-strip space-y-3 rounded-[1.5rem] p-4">
              {lineItems.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-start justify-between gap-3"
                >
                  <div className="space-y-1">
                    <p className="font-semibold text-white">{item.name}</p>
                    <p className="text-primary-foreground/75 text-sm">
                      {item.quantity} x {formatCurrency(item.priceCents)}
                    </p>
                  </div>
                  <p className="font-semibold text-white">
                    {formatCurrency(item.lineTotal)}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-[1.5rem] border border-white/12 bg-white/10 p-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-primary-foreground/75 text-sm">
                  Estimasi total
                </span>
                <span className="font-display text-3xl font-semibold tracking-[-0.03em] text-white">
                  {formatCurrency(subtotal)}
                </span>
              </div>
            </div>

            <div className="grid gap-3">
              <div className="rounded-[1.35rem] border border-white/12 bg-white/8 p-4">
                <p className="text-sm font-semibold text-white">
                  Slot terpilih
                </p>
                <p className="text-primary-foreground/80 mt-1 text-sm leading-6">
                  {selectedSlot
                    ? formatSlotLabel(
                        selectedSlot.date,
                        selectedSlot.startTime,
                        selectedSlot.endTime,
                      )
                    : "Pilih slot pickup agar order bisa diproses."}
                </p>
              </div>
              <div className="rounded-[1.35rem] border border-white/12 bg-white/8 p-4">
                <p className="text-sm font-semibold text-white">
                  Instruksi pengambilan
                </p>
                <p className="text-primary-foreground/80 mt-1 text-sm leading-6">
                  {store.pickupInstructions}
                </p>
              </div>
            </div>

            <div className="grid gap-3 text-sm">
              <div className="flex items-start gap-3 rounded-[1.25rem] border border-white/10 bg-white/8 p-3">
                <ShieldCheck
                  className="mt-0.5 size-4 shrink-0 text-white"
                  aria-hidden="true"
                />
                <p className="text-primary-foreground/80">
                  Pembayaran diproses aman dan status order akan diperbarui
                  otomatis.
                </p>
              </div>
              <div className="flex items-start gap-3 rounded-[1.25rem] border border-white/10 bg-white/8 p-3">
                <TimerReset
                  className="mt-0.5 size-4 shrink-0 text-white"
                  aria-hidden="true"
                />
                <p className="text-primary-foreground/80">
                  Slot pickup membantu antrean tetap rapi saat jam ramai.
                </p>
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              className="text-primary w-full bg-white hover:bg-white/92"
              disabled={isPending}
            >
              {isPending ? (
                <LoaderCircle
                  className="size-4 animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <CheckCircle2 className="size-4" aria-hidden="true" />
              )}
              Buat order
            </Button>
          </CardContent>
        </Card>

        <Card variant="muted">
          <CardContent className="space-y-3 p-5">
            <div className="flex items-start gap-3">
              <AlertCircle
                className="text-accent-foreground mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <p className="text-foreground font-semibold">
                  Setelah klik Buat order
                </p>
                <p className="text-muted-foreground text-sm leading-6">
                  Anda akan diarahkan ke halaman status order untuk melanjutkan
                  pembayaran.
                </p>
              </div>
            </div>
            <Button asChild variant="ghost" className="justify-start px-0">
              <Link href={`/s/${store.slug}`}>
                <ArrowLeft className="size-4" aria-hidden="true" />
                Kembali ke halaman menu
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </form>
  );
}
