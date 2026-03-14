"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Eye, Sparkles } from "lucide-react";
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
import {
  getStoreThemeStyle,
  storeThemePresets,
} from "@/features/admin/lib/store-theme-presets";

export function ThemeCustomizationPanel({ storeSlug }: { storeSlug: string }) {
  const [selectedThemeId, setSelectedThemeId] = useState(
    storeThemePresets[0]!.id,
  );

  const selectedTheme = useMemo(
    () =>
      storeThemePresets.find((theme) => theme.id === selectedThemeId) ??
      storeThemePresets[0]!,
    [selectedThemeId],
  );

  const previewHref = `/s/${storeSlug}?theme=${selectedTheme.id}`;

  const handleCopyPreviewLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin + previewHref);
      toast.success("Link preview berhasil disalin.");
    } catch {
      toast.error("Link preview belum bisa disalin. Coba lagi.");
    }
  };

  return (
    <div className="space-y-6">
      <Card variant="primary" className="overflow-hidden">
        <CardHeader className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <Badge
              variant="outline"
              className="border-white/15 bg-white/10 text-white"
            >
              Theme customization
            </Badge>
            <Badge
              variant="outline"
              className="border-white/15 bg-white/10 text-white"
            >
              Preview-ready
            </Badge>
          </div>
          <div className="space-y-2">
            <CardTitle className="text-4xl text-white">
              Pilih tone visual storefront
            </CardTitle>
            <p className="text-primary-foreground/82 max-w-3xl text-sm leading-7">
              Seller bisa membandingkan beberapa preset visual yang berbeda
              tanpa mengorbankan keterbacaan atau performa storefront.
            </p>
          </div>
        </CardHeader>
        <CardContent className="text-primary-foreground/82 grid gap-3 text-sm md:grid-cols-3">
          {[
            "Theme hanya mengubah atmosfer visual, bukan struktur checkout.",
            "Preview storefront tetap mobile-first dan aman untuk buyer flow.",
            "Preset disusun agar tetap selaras dengan identitas Islami yang modern.",
          ].map((item) => (
            <div
              key={item}
              className="rounded-[1.25rem] border border-white/10 bg-white/10 p-4"
            >
              {item}
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[0.92fr_1.08fr]">
        <Card className="overflow-hidden">
          <CardHeader className="space-y-2">
            <CardTitle>Pilih preset</CardTitle>
            <CardDescription>
              Semua preset tetap menjaga kontras, spacing, dan trust hierarchy.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            {storeThemePresets.map((theme) => (
              <button
                key={theme.id}
                type="button"
                onClick={() => setSelectedThemeId(theme.id)}
                className={`rounded-[1.35rem] border p-4 text-left transition-all ${
                  selectedTheme.id === theme.id
                    ? "border-primary/20 bg-primary/[0.08] shadow-[0_16px_30px_rgba(11,59,51,0.08)]"
                    : "surface-muted hover:border-primary/14"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-foreground font-semibold">
                      {theme.name}
                    </p>
                    <p className="text-muted-foreground mt-1 text-sm leading-6">
                      {theme.description}
                    </p>
                  </div>
                  <Badge
                    variant={
                      selectedTheme.id === theme.id ? "success" : "outline"
                    }
                  >
                    {theme.eyebrow}
                  </Badge>
                </div>
                <div className="mt-4 flex gap-2">
                  {[theme.primary, theme.primaryStrong, theme.accent].map(
                    (color) => (
                      <span
                        key={color}
                        className="inline-flex size-8 rounded-full border border-white/50"
                        style={{ backgroundColor: color }}
                      />
                    ),
                  )}
                </div>
              </button>
            ))}
          </CardContent>
        </Card>

        <div className="grid gap-4">
          <Card className="overflow-hidden">
            <CardHeader className="space-y-2">
              <CardTitle>Preview storefront</CardTitle>
              <CardDescription>
                Preview ini menunjukkan tone hero, trust cards, dan surface
                utama saat preset dipakai ke toko.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div
                className="store-theme-shell rounded-[1.8rem] border p-5"
                style={getStoreThemeStyle(selectedTheme)}
              >
                <div className="store-theme-hero rounded-[1.65rem] p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge className="store-theme-badge border-none">
                      {selectedTheme.eyebrow}
                    </Badge>
                    <Badge variant="outline">Pickup terjadwal</Badge>
                  </div>
                  <div className="mt-4 space-y-2">
                    <p className="font-display text-2xl font-semibold tracking-[-0.03em] text-white">
                      {selectedTheme.name}
                    </p>
                    <p className="max-w-xl text-sm leading-7 text-white/78">
                      Storefront tetap menjaga kejelasan CTA, kepercayaan buyer,
                      dan ritme visual yang lebih branded.
                    </p>
                  </div>
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-[1.25rem] border border-white/10 bg-white/10 p-4">
                      <p className="text-sm font-semibold text-white">
                        Hero store lebih terasa hidup
                      </p>
                    </div>
                    <div className="rounded-[1.25rem] border border-white/10 bg-white/10 p-4">
                      <p className="text-sm font-semibold text-white">
                        Trust cards tetap rapi dan terang
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card variant="muted">
            <CardContent className="flex flex-col gap-3 p-5 md:flex-row">
              <Button asChild className="w-full md:w-auto">
                <Link href={previewHref}>
                  <Eye className="size-4" aria-hidden="true" />
                  Buka preview storefront
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full md:w-auto">
                <Link href="/admin/studio">
                  <Sparkles className="size-4" aria-hidden="true" />
                  Buka Studio AI
                </Link>
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full md:w-auto"
                onClick={() => void handleCopyPreviewLink()}
              >
                Salin link preview
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
