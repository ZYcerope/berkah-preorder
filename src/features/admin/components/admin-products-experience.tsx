"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ConfirmActionDialog } from "@/features/admin/components/confirm-action-dialog";
import { ProductFormDialog } from "@/features/admin/components/product-form-dialog";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import type { Product } from "@/services/db/types";

type AdminProductsExperienceProps = {
  storeId: string;
  products: Product[];
};

export function AdminProductsExperience({
  storeId,
  products,
}: AdminProductsExperienceProps) {
  const router = useRouter();

  const handleDelete = async (product: Product) => {
    const response = await fetch(`/api/admin/products/${product.id}`, {
      method: "DELETE",
    });
    const payload = (await response.json().catch(() => null)) as {
      message?: string;
    } | null;

    if (!response.ok) {
      throw new Error(payload?.message || "Menu belum berhasil diproses.");
    }

    toast.success(
      payload?.message ||
        (product.isActive
          ? "Menu dipindahkan ke nonaktif."
          : "Menu berhasil dihapus."),
    );
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold tracking-tight">
            Kelola katalog menu
          </h2>
          <p className="text-muted-foreground text-sm leading-6">
            Update menu aktif, kuota harian, dan arsipkan item lama tanpa
            mengganggu riwayat order.
          </p>
        </div>
        <ProductFormDialog storeId={storeId} />
      </div>

      {!products.length ? (
        <div className="border-border/70 rounded-[1.75rem] border bg-white/90 p-6">
          <p className="font-semibold">Belum ada menu</p>
          <p className="text-muted-foreground mt-2 text-sm leading-6">
            Tambahkan produk pertama supaya microsite buyer bisa mulai menerima
            preorder.
          </p>
        </div>
      ) : (
        <div className="border-border/70 overflow-hidden rounded-[1.75rem] border bg-white/90">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Menu</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Kuota</TableHead>
                <TableHead>Harga</TableHead>
                <TableHead>Update terakhir</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell>
                    <div className="space-y-1">
                      <p className="font-medium">{product.name}</p>
                      <p className="text-muted-foreground max-w-md text-sm leading-6">
                        {product.description}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      className={
                        product.isActive
                          ? "bg-primary/10 text-primary"
                          : "bg-secondary text-secondary-foreground"
                      }
                    >
                      {product.isActive ? "Aktif" : "Nonaktif"}
                    </Badge>
                  </TableCell>
                  <TableCell>{product.dailyQuota}</TableCell>
                  <TableCell>{formatCurrency(product.priceCents)}</TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {formatDateTime(product.updatedAt)}
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <ProductFormDialog storeId={storeId} product={product} />
                      <ConfirmActionDialog
                        title="Arsipkan menu ini?"
                        description="Menu lama akan disembunyikan dari buyer. Jika belum punya riwayat order, item akan dihapus permanen."
                        confirmLabel="Lanjutkan"
                        onConfirm={() => handleDelete(product)}
                        trigger={
                          <Button type="button" variant="ghost" size="sm">
                            Arsipkan
                          </Button>
                        }
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
