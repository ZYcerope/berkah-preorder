"use client";

import { useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Globe,
  LoaderCircle,
  MessageCircleMore,
  Store as StoreIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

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
import {
  storeSettingsSchema,
  type StoreSettingsInput,
} from "@/lib/validation/admin";
import type { StoreAggregate } from "@/services/db/contracts";

export function StoreSettingsForm({ store }: { store: StoreAggregate }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const form = useForm<StoreSettingsInput>({
    resolver: zodResolver(storeSettingsSchema),
    defaultValues: {
      storeId: store.id,
      name: store.name,
      slug: store.slug,
      description: store.description,
      address: store.address,
      pickupInstructions: store.pickupInstructions,
      whatsapp: store.whatsapp,
      bannerUrl: store.bannerUrl ?? "",
      isActive: store.isActive,
    },
  });
  const isActive = useWatch({
    control: form.control,
    name: "isActive",
  });
  const previewName = useWatch({
    control: form.control,
    name: "name",
  });
  const previewSlug = useWatch({
    control: form.control,
    name: "slug",
  });
  const previewDescription = useWatch({
    control: form.control,
    name: "description",
  });
  const previewAddress = useWatch({
    control: form.control,
    name: "address",
  });
  const previewInstructions = useWatch({
    control: form.control,
    name: "pickupInstructions",
  });
  const previewWhatsapp = useWatch({
    control: form.control,
    name: "whatsapp",
  });

  const handleSubmit = form.handleSubmit((values) => {
    startTransition(async () => {
      const response = await fetch("/api/admin/store", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(values),
      });
      const payload = (await response.json().catch(() => null)) as {
        message?: string;
      } | null;

      if (!response.ok) {
        toast.error(
          payload?.message || "Pengaturan toko belum berhasil disimpan.",
        );
        return;
      }

      toast.success(payload?.message || "Pengaturan toko diperbarui.");
      router.refresh();
    });
  });

  return (
    <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
      <div className="space-y-6">
        <Card variant="primary" className="overflow-hidden">
          <CardHeader className="space-y-3">
            <Badge
              variant="outline"
              className="w-fit border-white/15 bg-white/10 text-white"
            >
              Store identity
            </Badge>
            <CardTitle className="text-3xl text-white">
              Atur detail toko yang langsung memengaruhi buyer experience.
            </CardTitle>
            <CardDescription className="text-primary-foreground/80">
              Gunakan halaman ini untuk menjaga nama brand, pickup detail, dan
              status microsite tetap konsisten.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-3">
            <div className="text-primary-foreground/80 rounded-[1.35rem] border border-white/10 bg-white/10 p-4 text-sm">
              Nama dan deskripsi harus terasa meyakinkan.
            </div>
            <div className="text-primary-foreground/80 rounded-[1.35rem] border border-white/10 bg-white/10 p-4 text-sm">
              Instruksi pickup perlu ringkas dan jelas untuk buyer.
            </div>
            <div className="text-primary-foreground/80 rounded-[1.35rem] border border-white/10 bg-white/10 p-4 text-sm">
              Status aktif menentukan apakah microsite bisa menerima order.
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader className="space-y-2">
            <CardTitle>Pengaturan toko</CardTitle>
            <CardDescription>
              Periksa ulang sebelum menyimpan perubahan publik.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form className="grid gap-6" onSubmit={handleSubmit}>
              <section className="grid gap-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="store-name">Nama toko</Label>
                    <Input id="store-name" {...form.register("name")} />
                    <p className="text-destructive text-sm">
                      {form.formState.errors.name?.message}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="store-slug">Slug microsite</Label>
                    <Input
                      id="store-slug"
                      {...form.register("slug", {
                        onBlur: (event) => {
                          form.setValue(
                            "slug",
                            event.target.value
                              .trim()
                              .toLowerCase()
                              .replace(/[^a-z0-9]+/g, "-")
                              .replace(/^-+|-+$/g, ""),
                            { shouldValidate: true },
                          );
                        },
                      })}
                    />
                    <p className="text-destructive text-sm">
                      {form.formState.errors.slug?.message}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="store-description">Deskripsi</Label>
                  <Textarea
                    id="store-description"
                    rows={4}
                    {...form.register("description")}
                  />
                  <p className="text-destructive text-sm">
                    {form.formState.errors.description?.message}
                  </p>
                </div>
              </section>

              <section className="grid gap-4">
                <div className="space-y-2">
                  <Label htmlFor="store-address">Alamat pickup</Label>
                  <Textarea
                    id="store-address"
                    rows={3}
                    {...form.register("address")}
                  />
                  <p className="text-destructive text-sm">
                    {form.formState.errors.address?.message}
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="store-instructions">Instruksi pickup</Label>
                  <Textarea
                    id="store-instructions"
                    rows={3}
                    {...form.register("pickupInstructions")}
                  />
                  <p className="text-destructive text-sm">
                    {form.formState.errors.pickupInstructions?.message}
                  </p>
                </div>
              </section>

              <section className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="store-whatsapp">WhatsApp admin</Label>
                  <Input id="store-whatsapp" {...form.register("whatsapp")} />
                  <p className="text-destructive text-sm">
                    {form.formState.errors.whatsapp?.message}
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="store-banner">Banner URL (opsional)</Label>
                  <Input id="store-banner" {...form.register("bannerUrl")} />
                  <p className="text-destructive text-sm">
                    {form.formState.errors.bannerUrl?.message}
                  </p>
                </div>
              </section>

              <label className="surface-muted flex items-center gap-3 rounded-[1.35rem] p-4">
                <input
                  type="checkbox"
                  className="size-4 accent-[var(--color-primary)]"
                  checked={Boolean(isActive)}
                  onChange={(event) =>
                    form.setValue("isActive", event.target.checked)
                  }
                />
                <span className="text-sm leading-6">
                  Microsite buyer aktif dan bisa menerima order
                </span>
              </label>

              <Button
                type="submit"
                className="w-full sm:w-fit"
                disabled={isPending}
              >
                {isPending ? (
                  <LoaderCircle
                    className="size-4 animate-spin"
                    aria-hidden="true"
                  />
                ) : null}
                Simpan pengaturan
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        <Card className="overflow-hidden">
          <CardHeader className="space-y-2">
            <CardTitle>Preview microsite</CardTitle>
            <CardDescription>
              Buyer akan melihat struktur informasi ini secara garis besar.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="hero-shell p-5">
              <div className="flex items-center gap-3">
                <span className="architectural-frame bg-primary/10 text-primary inline-flex size-12 items-center justify-center">
                  <StoreIcon className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="eyebrow text-[0.62rem]">Nama toko</p>
                  <p className="font-display text-foreground mt-1 text-2xl font-semibold tracking-[-0.03em]">
                    {previewName}
                  </p>
                </div>
              </div>
              <p className="text-foreground/72 mt-4 text-sm leading-7">
                {previewDescription}
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="surface-muted rounded-[1.35rem] p-4">
                <div className="flex items-start gap-3">
                  <Globe className="text-primary mt-0.5 size-4 shrink-0" />
                  <div className="space-y-1">
                    <p className="text-foreground text-sm font-semibold">
                      Microsite
                    </p>
                    <p className="text-muted-foreground text-sm">
                      /s/{previewSlug}
                    </p>
                  </div>
                </div>
              </div>

              <div className="surface-muted rounded-[1.35rem] p-4">
                <div className="flex items-start gap-3">
                  <MessageCircleMore className="text-primary mt-0.5 size-4 shrink-0" />
                  <div className="space-y-1">
                    <p className="text-foreground text-sm font-semibold">
                      WhatsApp admin
                    </p>
                    <p className="text-muted-foreground text-sm">
                      {previewWhatsapp}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="surface-primary text-primary-foreground rounded-[1.5rem] p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold text-white">
                  Status microsite
                </p>
                <Badge className="border-white/10 bg-white/12 text-white hover:bg-white/12">
                  {isActive ? "Aktif" : "Nonaktif"}
                </Badge>
              </div>
              <div className="text-primary-foreground/82 mt-4 space-y-4 text-sm leading-7">
                <div>
                  <p className="font-semibold text-white">Alamat pickup</p>
                  <p className="mt-1">{previewAddress}</p>
                </div>
                <div>
                  <p className="font-semibold text-white">Instruksi</p>
                  <p className="mt-1">{previewInstructions}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
