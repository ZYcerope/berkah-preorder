import { ArrowRight, Building2, HeartHandshake, ShieldCheck } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { aboutPillars } from "@/content/site-content";
import { PublicPageShell } from "@/features/content/components/public-page-shell";

export default function AboutPage() {
  return (
    <PublicPageShell
      badge="Tentang BerkahPreorder"
      eyebrow="Islamic commerce & operations platform"
      title="Dibangun untuk membuat bisnis kuliner Ramadhan terasa lebih tertata, kredibel, dan siap scale."
      description="BerkahPreorder dirancang untuk menjembatani buyer experience, seller operations, dan trust layer dalam satu sistem. Fokusnya bukan sekadar menerima order, tetapi membantu seller terlihat lebih profesional di depan pelanggan."
      actions={
        <div className="grid gap-3 sm:grid-cols-2">
          <Button asChild size="lg">
            <Link href="/home">
              Buka website utama
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/support">Pusat bantuan</Link>
          </Button>
        </div>
      }
    >
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {aboutPillars.map((pillar) => (
          <Card key={pillar.title} className="overflow-hidden">
            <CardHeader>
              <CardTitle>{pillar.title}</CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground text-sm leading-7">
              {pillar.description}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.96fr_1.04fr]">
        <Card variant="primary">
          <CardHeader className="space-y-3">
            <Badge
              variant="outline"
              className="w-fit border-white/15 bg-white/10 text-white"
            >
              Product stance
            </Badge>
            <CardTitle className="text-white">
              Produk ini tidak diarahkan sebagai landing demo kosong.
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm leading-7 text-primary-foreground/82">
            <p>
              Buyer butuh flow yang jelas, seller butuh dashboard yang tenang,
              dan owner butuh sinyal bisnis yang bisa ditindaklanjuti. Karena
              itu BerkahPreorder dirancang sebagai platform commerce,
              operations, growth, dan intelligence secara bertahap.
            </p>
            <p>
              Identitas visualnya sengaja dibuat modern dan hangat, agar tetap
              terasa Islami tanpa berubah menjadi halaman festival yang ramai.
            </p>
          </CardContent>
        </Card>

        <div className="grid gap-4">
          <Card variant="elevated">
            <CardContent className="grid gap-4 p-6 md:grid-cols-3">
              <div className="surface-muted rounded-[1.35rem] p-4">
                <Building2 className="text-primary size-5" aria-hidden="true" />
                <p className="mt-3 font-semibold">Untuk seller serius</p>
                <p className="text-muted-foreground mt-2 text-sm leading-6">
                  Toko bisa tampil branded tanpa membuat operasional makin rumit.
                </p>
              </div>
              <div className="surface-muted rounded-[1.35rem] p-4">
                <HeartHandshake
                  className="text-primary size-5"
                  aria-hidden="true"
                />
                <p className="mt-3 font-semibold">Untuk buyer yang ingin tenang</p>
                <p className="text-muted-foreground mt-2 text-sm leading-6">
                  Slot pickup, status payment, dan QR ticket dibuat lebih jelas.
                </p>
              </div>
              <div className="surface-muted rounded-[1.35rem] p-4">
                <ShieldCheck
                  className="text-primary size-5"
                  aria-hidden="true"
                />
                <p className="mt-3 font-semibold">Untuk bisnis yang kredibel</p>
                <p className="text-muted-foreground mt-2 text-sm leading-6">
                  Trust layer, support, dan legal pages tidak ditinggalkan.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </PublicPageShell>
  );
}
