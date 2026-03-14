"use client";

import { useState, useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle, Pencil, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { productFormSchema } from "@/lib/validation/admin";
import type { Product } from "@/services/db/types";

const productEditorSchema = productFormSchema
  .omit({ priceCents: true })
  .extend({
    priceRupiah: z.coerce
      .number()
      .int("Harga harus bilangan bulat.")
      .min(10, "Harga minimal Rp10.")
      .max(500_000, "Harga terlalu besar."),
  });

type ProductEditorValues = z.input<typeof productEditorSchema>;

type ProductFormDialogProps = {
  storeId: string;
  product?: Product;
};

export function ProductFormDialog({
  storeId,
  product,
}: ProductFormDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);
  const form = useForm<ProductEditorValues>({
    resolver: zodResolver(productEditorSchema),
    defaultValues: {
      storeId,
      name: product?.name ?? "",
      description: product?.description ?? "",
      priceRupiah: product ? product.priceCents / 100 : 25_000,
      dailyQuota: product?.dailyQuota ?? 20,
      imageUrl: product?.imageUrl ?? "",
      isActive: product?.isActive ?? true,
    },
  });
  const isActive = useWatch({
    control: form.control,
    name: "isActive",
  });

  const handleSubmit = form.handleSubmit((values) => {
    const normalizedValues = productEditorSchema.parse(values);
    setServerError(null);

    startTransition(async () => {
      const response = await fetch(
        product ? `/api/admin/products/${product.id}` : "/api/admin/products",
        {
          method: product ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            storeId: normalizedValues.storeId,
            name: normalizedValues.name,
            description: normalizedValues.description,
            priceCents: normalizedValues.priceRupiah * 100,
            dailyQuota: normalizedValues.dailyQuota,
            imageUrl: normalizedValues.imageUrl || "",
            isActive: normalizedValues.isActive,
          }),
        },
      );
      const payload = (await response.json().catch(() => null)) as {
        message?: string;
      } | null;

      if (!response.ok) {
        const nextError = payload?.message || "Menu belum berhasil disimpan.";
        setServerError(nextError);
        toast.error(nextError);
        return;
      }

      toast.success(
        payload?.message ||
          (product ? "Menu berhasil diperbarui." : "Menu baru ditambahkan."),
      );
      router.refresh();
      setOpen(false);
      form.reset({
        storeId,
        name: "",
        description: "",
        priceRupiah: 25_000,
        dailyQuota: 20,
        imageUrl: "",
        isActive: true,
      });
    });
  });

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        setServerError(null);
      }}
    >
      <DialogTrigger asChild>
        {product ? (
          <Button type="button" variant="outline" size="sm">
            <Pencil className="size-4" aria-hidden="true" />
            Edit
          </Button>
        ) : (
          <Button type="button">
            <Plus className="size-4" aria-hidden="true" />
            Tambah menu
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {product ? "Perbarui menu" : "Tambah menu baru"}
          </DialogTitle>
          <DialogDescription>
            Lengkapi nama, harga, kuota harian, dan status tampil menu.
          </DialogDescription>
        </DialogHeader>

        <form className="grid gap-4" onSubmit={handleSubmit}>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor={`product-name-${product?.id ?? "new"}`}>
                Nama menu
              </Label>
              <Input
                id={`product-name-${product?.id ?? "new"}`}
                {...form.register("name")}
              />
              <p className="text-destructive text-sm">
                {form.formState.errors.name?.message}
              </p>
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor={`product-description-${product?.id ?? "new"}`}>
                Deskripsi
              </Label>
              <Textarea
                id={`product-description-${product?.id ?? "new"}`}
                rows={4}
                {...form.register("description")}
              />
              <p className="text-destructive text-sm">
                {form.formState.errors.description?.message}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor={`product-price-${product?.id ?? "new"}`}>
                Harga (rupiah)
              </Label>
              <Input
                id={`product-price-${product?.id ?? "new"}`}
                type="number"
                min={10}
                step={1}
                {...form.register("priceRupiah")}
              />
              <p className="text-destructive text-sm">
                {form.formState.errors.priceRupiah?.message}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor={`product-quota-${product?.id ?? "new"}`}>
                Kuota harian
              </Label>
              <Input
                id={`product-quota-${product?.id ?? "new"}`}
                type="number"
                min={0}
                step={1}
                {...form.register("dailyQuota")}
              />
              <p className="text-destructive text-sm">
                {form.formState.errors.dailyQuota?.message}
              </p>
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor={`product-image-${product?.id ?? "new"}`}>
                URL gambar (opsional)
              </Label>
              <Input
                id={`product-image-${product?.id ?? "new"}`}
                placeholder="https://..."
                {...form.register("imageUrl")}
              />
              <p className="text-destructive text-sm">
                {form.formState.errors.imageUrl?.message}
              </p>
            </div>

            <label className="border-border/70 bg-secondary/35 flex items-center gap-3 rounded-[1.25rem] border px-4 py-3 md:col-span-2">
              <input
                type="checkbox"
                className="size-4 accent-[var(--color-primary)]"
                checked={Boolean(isActive)}
                onChange={(event) =>
                  form.setValue("isActive", event.target.checked)
                }
              />
              <span className="text-sm leading-6">
                Tampilkan menu ini di microsite buyer
              </span>
            </label>
          </div>

          {serverError ? (
            <div
              className="border-destructive/20 bg-destructive/5 text-destructive rounded-[1.25rem] border px-4 py-3 text-sm"
              role="alert"
            >
              {serverError}
            </div>
          ) : null}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isPending}
            >
              Batal
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? (
                <LoaderCircle
                  className="size-4 animate-spin"
                  aria-hidden="true"
                />
              ) : null}
              {product ? "Simpan perubahan" : "Tambah menu"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
