import Link from "next/link";
import { ArrowLeft, Compass, LifeBuoy, LockKeyhole, Store } from "lucide-react";

import { BrandMark } from "@/components/layout/brand-mark";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function AccessHelpPage() {
  return (
    <main className="bg-warm-gradient flex min-h-screen items-center px-6 py-12">
      <div className="site-container grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="hero-shell flex flex-col justify-between gap-8 p-6 md:p-8">
          <div className="space-y-6">
            <BrandMark />
            <Badge variant="accent" className="w-fit">
              Access help
            </Badge>
            <div className="space-y-4">
              <h1 className="font-display text-foreground text-4xl font-semibold tracking-[-0.05em] text-balance md:text-5xl">
                Perlu bantuan untuk masuk?
              </h1>
              <p className="text-muted-foreground text-base leading-8">
                Halaman ini memberi jalur cepat yang benar-benar bisa dipakai:
                kembali ke portal masuk, buka website utama, lanjut ke
                marketplace, atau coba toko demo buyer flow.
              </p>
            </div>
          </div>

          <div className="grid gap-3">
            <Button asChild size="lg">
              <Link href="/">
                <ArrowLeft className="size-4" aria-hidden="true" />
                Kembali ke portal masuk
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/home">Buka website utama</Link>
            </Button>
          </div>
        </section>

        <div className="grid gap-4">
          <Card variant="elevated">
            <CardHeader className="space-y-3">
              <Badge className="w-fit">What you can do</Badge>
              <CardTitle className="text-2xl">
                Jalur cepat yang aman dan aktif
              </CardTitle>
              <CardDescription>
                Semua opsi di bawah ini benar-benar terhubung ke route aplikasi,
                bukan placeholder.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3">
              <Link href="/login" className="surface-muted flex gap-4 p-4">
                <span className="bg-primary/10 text-primary inline-flex size-11 shrink-0 items-center justify-center rounded-2xl">
                  <LockKeyhole className="size-5" aria-hidden="true" />
                </span>
                <span className="space-y-1">
                  <span className="block font-semibold">Open sign in page</span>
                  <span className="text-muted-foreground block text-sm leading-6">
                    Buka halaman login admin untuk masuk ke dashboard seller.
                  </span>
                </span>
              </Link>

              <Link href="/discover" className="surface-muted flex gap-4 p-4">
                <span className="bg-primary/10 text-primary inline-flex size-11 shrink-0 items-center justify-center rounded-2xl">
                  <Compass className="size-5" aria-hidden="true" />
                </span>
                <span className="space-y-1">
                  <span className="block font-semibold">
                    Explore marketplace
                  </span>
                  <span className="text-muted-foreground block text-sm leading-6">
                    Lihat discovery feed, toko populer, dan presentasi publik.
                  </span>
                </span>
              </Link>

              <Link
                href="/s/demo-ramadan"
                className="surface-muted flex gap-4 p-4"
              >
                <span className="bg-primary/10 text-primary inline-flex size-11 shrink-0 items-center justify-center rounded-2xl">
                  <Store className="size-5" aria-hidden="true" />
                </span>
                <span className="space-y-1">
                  <span className="block font-semibold">Open demo store</span>
                  <span className="text-muted-foreground block text-sm leading-6">
                    Coba langsung buyer flow dari product browsing sampai
                    checkout dan payment.
                  </span>
                </span>
              </Link>
            </CardContent>
          </Card>

          <Card variant="primary">
            <CardContent className="space-y-3 p-6">
              <div className="flex items-start gap-3">
                <LifeBuoy className="mt-0.5 size-4 shrink-0 text-white" />
                <div className="space-y-1">
                  <p className="font-semibold text-white">Catatan akses</p>
                  <p className="text-primary-foreground/82 text-sm leading-7">
                    Untuk environment demo lokal, jalur login dan buyer flow
                    sudah aktif. Jika sesi berakhir, cukup kembali ke portal
                    masuk lalu sign in ulang.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
