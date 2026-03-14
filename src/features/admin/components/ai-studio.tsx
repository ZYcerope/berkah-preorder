"use client";

import Image from "next/image";
import { useEffect, useMemo, useState, useTransition } from "react";
import {
  ImagePlus,
  LoaderCircle,
  Search,
  Sparkles,
  WandSparkles,
} from "lucide-react";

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { OrderAggregate } from "@/services/db/contracts";
import type { Product } from "@/services/db/types";

type ImageSearchResult = {
  id: string;
  title: string;
  thumbUrl: string;
  pageUrl: string;
  sourceLabel: string;
  usageNote: string;
};

function buildCopyPack(productName: string, storeName: string) {
  return {
    headline: `${productName} yang siap membuat momen berbuka terasa lebih hangat.`,
    tagline: `Racikan ${storeName} untuk momen berbuka yang lebih tertata dan berkesan.`,
    description: `${productName} disiapkan dengan ritme preorder yang rapi, sehingga buyer bisa menikmati menu favorit tanpa antre panjang saat jam ramai.`,
    cta: `Pesan ${productName} untuk slot pickup berikutnya`,
    promo: `Bundling ${productName} + minuman favorit untuk buka puasa yang lebih praktis.`,
  };
}

function buildBundleSuggestions(products: Product[], orders: OrderAggregate[]) {
  const pairMap = new Map<string, { label: string; count: number }>();

  for (const order of orders) {
    const names = order.items.map((item) => item.nameSnapshot).sort();
    for (let index = 0; index < names.length; index += 1) {
      for (let inner = index + 1; inner < names.length; inner += 1) {
        const key = `${names[index]}|||${names[inner]}`;
        const current = pairMap.get(key) ?? {
          label: `${names[index]} + ${names[inner]}`,
          count: 0,
        };
        pairMap.set(key, {
          label: current.label,
          count: current.count + 1,
        });
      }
    }
  }

  const topPairs = [...pairMap.values()]
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);

  if (topPairs.length > 0) {
    return topPairs.map((pair, index) => ({
      title: pair.label,
      rationale:
        index === 0
          ? "Pasangan menu ini paling sering muncul di order berbayar."
          : "Layak dijadikan bundling hemat atau rekomendasi add-on otomatis.",
      score: `${Math.min(95, 62 + pair.count * 9)}% match`,
    }));
  }

  const fallback = products.slice(0, 3);
  return fallback.map((product, index) => ({
    title:
      index < fallback.length - 1
        ? `${product.name} + ${fallback[(index + 1) % fallback.length]?.name ?? product.name}`
        : `${product.name} + Minuman favorit`,
    rationale:
      "Bundle awal berbasis menu aktif untuk menaikkan nilai checkout.",
    score: `${78 - index * 6}% match`,
  }));
}

export function AiStudio({
  storeName,
  products,
  orders,
}: {
  storeName: string;
  products: Product[];
  orders: OrderAggregate[];
}) {
  const [selectedProductId, setSelectedProductId] = useState<string>(
    products[0]?.id ?? "",
  );
  const [searchQuery, setSearchQuery] = useState(
    products[0]?.name ?? "kolak pisang",
  );
  const [submittedQuery, setSubmittedQuery] = useState(
    products[0]?.name ?? "kolak pisang",
  );
  const [results, setResults] = useState<ImageSearchResult[]>([]);
  const [searchMessage, setSearchMessage] = useState<string | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const selectedProduct =
    products.find((product) => product.id === selectedProductId) ?? products[0];
  const copyPack = useMemo(
    () => buildCopyPack(selectedProduct?.name ?? "Menu Ramadan", storeName),
    [selectedProduct?.name, storeName],
  );
  const bundleSuggestions = useMemo(
    () => buildBundleSuggestions(products, orders),
    [orders, products],
  );

  useEffect(() => {
    if (!submittedQuery) {
      return;
    }

    startTransition(async () => {
      setSearchError(null);

      const response = await fetch(
        `/api/admin/image-search?q=${encodeURIComponent(submittedQuery)}`,
      );

      const payload = (await response.json().catch(() => null)) as {
        results?: ImageSearchResult[];
        message?: string;
      } | null;

      if (!response.ok) {
        setResults([]);
        setSearchMessage(null);
        setSearchError(
          payload?.message || "Pencarian referensi gambar belum berhasil.",
        );
        return;
      }

      setResults(payload?.results ?? []);
      setSearchMessage(payload?.message || null);
    });
  }, [submittedQuery]);

  return (
    <div className="space-y-6">
      <section className="hero-shell overflow-hidden p-6 md:p-8">
        <div className="grid gap-6 xl:grid-cols-[1.02fr_0.98fr]">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant="accent">Studio AI</Badge>
              <Badge variant="outline">Copy + image + bundle</Badge>
            </div>
            <div className="space-y-3">
              <h1 className="font-display text-foreground text-4xl font-semibold tracking-[-0.05em] text-balance">
                Bantu seller membuat copy, mencari referensi visual, dan
                menyusun bundling tanpa keluar dari dashboard.
              </h1>
              <p className="text-foreground/72 max-w-2xl text-base leading-8">
                Mode demo ini memosisikan AI sebagai asisten kerja: untuk copy
                promo, ide visual produk, dan rekomendasi bundling yang terasa
                relevan.
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="metric-card">
              <WandSparkles
                className="text-primary size-5"
                aria-hidden="true"
              />
              <p className="text-foreground mt-4 text-sm font-semibold">
                Copy assistant
              </p>
              <p className="text-muted-foreground mt-2 text-sm leading-6">
                Nama, deskripsi, CTA, dan promo hook untuk menu terpilih.
              </p>
            </div>
            <div className="metric-card">
              <ImagePlus className="text-primary size-5" aria-hidden="true" />
              <p className="text-foreground mt-4 text-sm font-semibold">
                Image studio
              </p>
              <p className="text-muted-foreground mt-2 text-sm leading-6">
                Cari referensi visual publik dan siapkan arahan pemotretan.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Tabs defaultValue="copy" className="space-y-4">
        <TabsList>
          <TabsTrigger value="copy">AI Copy</TabsTrigger>
          <TabsTrigger value="image">Image Studio</TabsTrigger>
          <TabsTrigger value="bundle">Bundle Recommender</TabsTrigger>
        </TabsList>

        <TabsContent value="copy">
          <Card className="overflow-hidden">
            <CardHeader className="space-y-3">
              <CardTitle>AI Product Copy Generator</CardTitle>
              <CardDescription>
                Pilih menu aktif untuk mendapatkan beberapa aset copy yang siap
                diadaptasi ke hero, card, dan campaign.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="max-w-sm space-y-2">
                <Label htmlFor="selected-product">Pilih menu</Label>
                <Select
                  value={selectedProductId}
                  onValueChange={setSelectedProductId}
                >
                  <SelectTrigger id="selected-product">
                    <SelectValue placeholder="Pilih menu aktif" />
                  </SelectTrigger>
                  <SelectContent>
                    {products.map((product) => (
                      <SelectItem key={product.id} value={product.id}>
                        {product.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {[
                  { label: "Headline", value: copyPack.headline },
                  { label: "Tagline", value: copyPack.tagline },
                  { label: "Deskripsi", value: copyPack.description },
                  { label: "CTA", value: copyPack.cta },
                  { label: "Promo hook", value: copyPack.promo },
                  {
                    label: "Prompt foto",
                    value: `Foto produk ${selectedProduct?.name ?? "menu Ramadan"} dengan pencahayaan natural, plating modern Islami, background ivory-sand, dan aksen hijau emerald yang hangat.`,
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="surface-muted rounded-[1.35rem] p-4"
                  >
                    <div className="flex items-center gap-2">
                      <Sparkles
                        className="text-primary size-4"
                        aria-hidden="true"
                      />
                      <p className="text-foreground text-sm font-semibold">
                        {item.label}
                      </p>
                    </div>
                    <p className="text-foreground/80 mt-3 text-sm leading-7">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="image">
          <Card className="overflow-hidden">
            <CardHeader className="space-y-3">
              <CardTitle>Smart Product Image Studio</CardTitle>
              <CardDescription>
                Cari referensi visual dari internet untuk inspirasi plating dan
                arah visual. Hasil di bawah diposisikan sebagai referensi, bukan
                aset komersial otomatis.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <form
                className="flex flex-col gap-3 md:flex-row"
                onSubmit={(event) => {
                  event.preventDefault();
                  setSubmittedQuery(searchQuery.trim());
                }}
              >
                <div className="relative flex-1">
                  <Search
                    className="text-muted-foreground pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <Input
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Contoh: kolak pisang, ayam bakar madu, es timun suri"
                    className="pl-10"
                  />
                </div>
                <Button type="submit" disabled={isPending}>
                  {isPending ? (
                    <LoaderCircle
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <ImagePlus className="size-4" aria-hidden="true" />
                  )}
                  Cari referensi
                </Button>
              </form>

              <div className="grid gap-3 md:grid-cols-3">
                <div className="surface-card text-muted-foreground rounded-[1.35rem] p-4 text-sm leading-7">
                  Label sumber dibuat jelas agar seller tahu mana referensi dan
                  mana yang perlu dicek lisensinya.
                </div>
                <div className="surface-card text-muted-foreground rounded-[1.35rem] p-4 text-sm leading-7">
                  Gunakan referensi untuk moodboard, prompt AI, dan arahan
                  pemotretan produk sendiri.
                </div>
                <div className="surface-card text-muted-foreground rounded-[1.35rem] p-4 text-sm leading-7">
                  Rekomendasi gaya: daylight food photo, ceramic plating, linen
                  netral, aksen emerald-sand yang hangat.
                </div>
              </div>

              {searchError ? (
                <div
                  className="border-destructive/20 bg-destructive/6 text-destructive rounded-[1.35rem] border px-4 py-3 text-sm"
                  role="alert"
                >
                  {searchError}
                </div>
              ) : null}

              {searchMessage ? (
                <div className="surface-muted text-muted-foreground rounded-[1.35rem] px-4 py-3 text-sm">
                  {searchMessage}
                </div>
              ) : null}

              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {results.map((result) => (
                  <div
                    key={result.id}
                    className="surface-muted overflow-hidden rounded-[1.5rem]"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <Image
                        src={result.thumbUrl}
                        alt={result.title}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    </div>
                    <div className="space-y-3 p-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="outline">{result.sourceLabel}</Badge>
                        <Badge variant="accent">Referensi</Badge>
                      </div>
                      <p className="text-foreground font-semibold">
                        {result.title}
                      </p>
                      <p className="text-muted-foreground text-sm leading-6">
                        {result.usageNote}
                      </p>
                      <Button asChild variant="outline" className="w-full">
                        <a
                          href={result.pageUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Buka sumber
                        </a>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="bundle">
          <Card className="overflow-hidden">
            <CardHeader className="space-y-3">
              <CardTitle>AI Bundle Recommender</CardTitle>
              <CardDescription>
                Rekomendasi paket hemat dan upsell sederhana berbasis pola order
                yang sudah ada di demo data.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-3">
              {bundleSuggestions.map((bundle) => (
                <div
                  key={bundle.title}
                  className="surface-muted rounded-[1.35rem] p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-foreground font-semibold">
                      {bundle.title}
                    </p>
                    <Badge variant="success">{bundle.score}</Badge>
                  </div>
                  <p className="text-muted-foreground mt-3 text-sm leading-7">
                    {bundle.rationale}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
