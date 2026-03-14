"use client";

import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { useCartHydrated } from "@/features/cart/hooks/use-cart-hydrated";
import { formatCurrency } from "@/lib/utils";
import { useCartStore } from "@/features/cart/store/cart-store";

type CartDrawerProps = {
  storeSlug: string;
};

export function CartDrawer({ storeSlug }: CartDrawerProps) {
  const items = useCartStore((state) => state.items);
  const incrementItem = useCartStore((state) => state.incrementItem);
  const decrementItem = useCartStore((state) => state.decrementItem);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clearCart);
  const hydrated = useCartHydrated();

  const visibleItems = hydrated ? items : [];
  const totalItems = visibleItems.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = visibleItems.reduce(
    (sum, item) => sum + item.quantity * item.priceCents,
    0,
  );

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="h-12 rounded-full px-4">
          <ShoppingBag className="size-4" aria-hidden="true" />
          Keranjang
          {totalItems > 0 ? (
            <span className="bg-primary/10 text-primary inline-flex min-w-6 items-center justify-center rounded-full px-1.5 py-0.5 text-xs font-semibold">
              {totalItems}
            </span>
          ) : null}
        </Button>
      </DialogTrigger>
      <DialogContent className="w-[min(100%-1rem,42rem)] gap-0 overflow-hidden rounded-[1.75rem] border-white/70 p-0">
        <div className="bg-[radial-gradient(circle_at_top_left,rgba(184,138,67,0.18),transparent_42%),linear-gradient(180deg,rgba(255,255,255,0.98),rgba(251,248,241,0.98))]">
          <DialogHeader className="space-y-3 px-6 pt-6 pb-5">
            <div className="flex items-center gap-3">
              <span className="bg-primary/10 text-primary inline-flex size-12 items-center justify-center rounded-[1.2rem]">
                <ShoppingBag className="size-5" aria-hidden="true" />
              </span>
              <div className="space-y-1">
                <DialogTitle className="font-display text-2xl">
                  Ringkasan keranjang
                </DialogTitle>
                <DialogDescription>
                  Periksa menu yang sudah dipilih sebelum lanjut ke checkout.
                </DialogDescription>
              </div>
            </div>
            <div className="glass-strip flex flex-wrap items-center gap-2 rounded-[1.2rem] p-3">
              <Badge variant="outline">{totalItems} item</Badge>
              <Badge variant="accent">
                Subtotal {formatCurrency(subtotal)}
              </Badge>
              <Badge variant="secondary">Pickup terjadwal</Badge>
            </div>
          </DialogHeader>

          <div className="max-h-[55vh] overflow-y-auto px-6 pb-6">
            {visibleItems.length === 0 ? (
              <div className="surface-muted flex flex-col items-start gap-4 rounded-[1.5rem] p-5">
                <p className="text-foreground font-semibold">
                  Keranjang Anda masih kosong.
                </p>
                <p className="text-muted-foreground text-sm leading-6">
                  Pilih menu lebih dulu untuk melanjutkan ke slot dan
                  pembayaran.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {visibleItems.map((item) => (
                  <div
                    key={item.productId}
                    className="surface-card rounded-[1.5rem] p-4"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <p className="text-foreground font-semibold">
                          {item.name}
                        </p>
                        <p className="text-muted-foreground text-sm">
                          {formatCurrency(item.priceCents)} per porsi
                        </p>
                      </div>
                      <button
                        type="button"
                        className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive focus-visible:ring-ring inline-flex size-10 items-center justify-center rounded-2xl transition focus-visible:ring-2 focus-visible:outline-none"
                        onClick={() => removeItem(item.productId)}
                        aria-label={`Hapus ${item.name}`}
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-3">
                      <div className="surface-muted inline-flex items-center gap-2 rounded-full px-2 py-2">
                        <button
                          type="button"
                          className="text-foreground hover:text-primary focus-visible:ring-ring inline-flex size-9 items-center justify-center rounded-full bg-white transition focus-visible:ring-2 focus-visible:outline-none"
                          onClick={() => decrementItem(item.productId)}
                          aria-label={`Kurangi ${item.name}`}
                        >
                          <Minus className="size-4" aria-hidden="true" />
                        </button>
                        <span className="min-w-8 text-center text-sm font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          className="text-foreground hover:text-primary focus-visible:ring-ring inline-flex size-9 items-center justify-center rounded-full bg-white transition focus-visible:ring-2 focus-visible:outline-none"
                          onClick={() => incrementItem(item.productId)}
                          aria-label={`Tambah ${item.name}`}
                        >
                          <Plus className="size-4" aria-hidden="true" />
                        </button>
                      </div>
                      <p className="font-display text-foreground text-lg font-semibold tracking-[-0.02em]">
                        {formatCurrency(item.quantity * item.priceCents)}
                      </p>
                    </div>
                  </div>
                ))}

                <Separator className="bg-border/70" />

                <div className="surface-primary text-primary-foreground rounded-[1.5rem] p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-primary-foreground/75 text-sm">
                        Estimasi total
                      </p>
                      <p className="font-display text-2xl font-semibold tracking-[-0.02em]">
                        {formatCurrency(subtotal)}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      className="border-white/15 bg-white/10 text-white hover:bg-white/15"
                      onClick={clearCart}
                    >
                      Kosongkan
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="border-border/70 bg-background/95 px-6 py-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <p className="text-foreground text-sm font-semibold">
                  Lanjutkan ke slot pickup
                </p>
                <p className="text-muted-foreground text-sm">
                  Buyer akan memilih jam pengambilan pada langkah berikutnya.
                </p>
              </div>
              {visibleItems.length > 0 ? (
                <Button asChild size="lg" className="w-full sm:w-auto">
                  <Link href={`/checkout?store=${storeSlug}`}>
                    Lanjut ke checkout
                  </Link>
                </Button>
              ) : (
                <Button size="lg" className="w-full sm:w-auto" disabled>
                  Lanjut ke checkout
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
