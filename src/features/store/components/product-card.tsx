"use client";

import { Minus, Plus, ShoppingBag, Sparkles, Tag } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn, createInitials, formatCurrency } from "@/lib/utils";
import { useCartStore } from "@/features/cart/store/cart-store";
import type { Product } from "@/services/db/types";

type ProductCardProps = {
  product: Product;
  storeId: string;
  storeSlug: string;
};

export function ProductCard({ product, storeId, storeSlug }: ProductCardProps) {
  const quantity = useCartStore(
    (state) =>
      state.items.find((item) => item.productId === product.id)?.quantity ?? 0,
  );
  const addItem = useCartStore((state) => state.addItem);
  const incrementItem = useCartStore((state) => state.incrementItem);
  const decrementItem = useCartStore((state) => state.decrementItem);

  const quotaLeftTone =
    product.dailyQuota <= 8
      ? "warning"
      : product.dailyQuota <= 15
        ? "accent"
        : "success";

  return (
    <Card
      variant="elevated"
      className="group relative overflow-hidden border-white/80"
    >
      <div className="absolute inset-x-0 top-0 h-24 bg-[radial-gradient(circle_at_top_left,rgba(184,138,67,0.22),transparent_58%),linear-gradient(135deg,rgba(11,59,51,0.06),rgba(255,255,255,0))]" />

      <CardContent className="relative flex h-full flex-col gap-5 p-5 md:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline">Preorder harian</Badge>
              <Badge variant={quotaLeftTone}>Kuota {product.dailyQuota}</Badge>
            </div>
            <div className="space-y-2">
              <h3 className="font-display text-xl font-semibold tracking-[-0.03em] text-balance">
                {product.name}
              </h3>
              <p className="body-text text-foreground/70 text-sm text-pretty">
                {product.description}
              </p>
            </div>
          </div>

          <div className="architectural-frame text-primary flex size-16 shrink-0 items-center justify-center bg-[linear-gradient(135deg,rgba(15,83,70,0.12),rgba(184,138,67,0.16))] text-lg font-semibold tracking-[0.16em]">
            {createInitials(product.name)}
          </div>
        </div>

        <div className="premium-divider" />

        <div className="flex items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="eyebrow text-[0.65rem]">Harga preorder</p>
            <p className="font-display text-foreground text-2xl font-semibold tracking-[-0.03em]">
              {formatCurrency(product.priceCents)}
            </p>
          </div>
          <div className="text-muted-foreground flex items-center gap-2 text-xs">
            <Tag className="size-3.5" aria-hidden="true" />
            <span>Pickup terjadwal</span>
          </div>
        </div>

        {quantity > 0 ? (
          <div className="surface-muted flex items-center justify-between gap-3 rounded-[1.35rem] p-3">
            <div className="space-y-1">
              <p className="text-foreground text-sm font-semibold">
                Sudah di keranjang
              </p>
              <p className="text-muted-foreground text-xs">
                Atur jumlah tanpa keluar dari halaman.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="border-border/80 text-foreground hover:border-primary/25 hover:text-primary focus-visible:ring-ring inline-flex size-10 items-center justify-center rounded-2xl border bg-white transition focus-visible:ring-2 focus-visible:outline-none"
                onClick={() => decrementItem(product.id)}
                aria-label={`Kurangi ${product.name}`}
              >
                <Minus className="size-4" aria-hidden="true" />
              </button>
              <span className="min-w-8 text-center text-sm font-semibold tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                className="border-border/80 text-foreground hover:border-primary/25 hover:text-primary focus-visible:ring-ring inline-flex size-10 items-center justify-center rounded-2xl border bg-white transition focus-visible:ring-2 focus-visible:outline-none"
                onClick={() => incrementItem(product.id)}
                aria-label={`Tambah ${product.name}`}
              >
                <Plus className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : (
          <Button
            type="button"
            size="lg"
            className={cn(
              "mt-auto w-full justify-center",
              "shadow-[0_16px_30px_rgba(11,59,51,0.12)]",
            )}
            onClick={() => {
              addItem({
                storeId,
                storeSlug,
                productId: product.id,
                name: product.name,
                priceCents: product.priceCents,
              });
              toast.success(`${product.name} ditambahkan ke keranjang.`);
            }}
          >
            <ShoppingBag className="size-4" aria-hidden="true" />
            Tambah ke keranjang
          </Button>
        )}

        <div className="text-muted-foreground flex items-center gap-2 text-xs">
          <Sparkles className="text-accent size-3.5" aria-hidden="true" />
          <span>Menu diproses sesuai slot pickup yang Anda pilih.</span>
        </div>
      </CardContent>
    </Card>
  );
}
