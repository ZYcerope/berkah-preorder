import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { HeroExperienceStage } from "@/features/landing/components/hero-experience-stage";
import {
  appConfig,
  featureCards,
  trustBadges,
  workflowSteps,
} from "@/lib/constants";

function HeroSection() {
  return (
    <section className="pt-8 pb-12 md:pt-12 md:pb-16 lg:pt-14 lg:pb-18">
      <div className="site-container grid gap-8 xl:gap-10 lg:grid-cols-[minmax(0,1.08fr)_minmax(29rem,0.92fr)] lg:items-start">
        <div className="space-y-7 lg:max-w-[45rem] lg:pt-3">
          <Badge variant="accent" className="w-fit">
            Ramadan-ready preorder platform
          </Badge>

          <div className="space-y-5">
            <h1 className="headline-text max-w-[13ch] font-display text-[2.3rem] leading-[1] font-semibold tracking-[-0.055em] text-balance sm:text-[3.15rem] lg:text-[4rem] lg:leading-[0.97] xl:text-[4.35rem]">
              <span className="md:block">Jualan takjil lebih tertata </span>
              <span className="md:block">
                dengan{" "}
                <span className="gradient-text">
                  storefront, checkout, dan ops
                </span>
              </span>
              <span className="md:block"> yang terasa serius.</span>
            </h1>
            <p className="body-text text-muted-foreground max-w-[41rem] text-base leading-8 sm:text-lg">
              {appConfig.description} BerkahPreorder menggabungkan rasa premium
              di sisi buyer dengan dashboard operasional yang siap dipakai saat
              pickup mulai padat.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/s/demo-ramadan">
                Coba Toko Demo
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/login">Masuk Admin</Link>
            </Button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {trustBadges.map((item) => (
              <div
                key={item.title}
                className="surface-muted flex h-full items-start gap-3 p-4"
              >
                <span className="bg-primary/10 text-primary inline-flex size-10 shrink-0 items-center justify-center rounded-2xl">
                  <item.icon className="size-4" aria-hidden="true" />
                </span>
                <div className="space-y-1">
                  <p className="text-sm font-semibold">{item.title}</p>
                  <p className="text-muted-foreground text-xs leading-5">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <HeroExperienceStage />
      </div>
    </section>
  );
}

function FeatureSection() {
  return (
    <section id="keunggulan" className="py-18 md:py-22">
      <div className="site-container space-y-8">
        <div className="max-w-3xl space-y-4">
          <p className="eyebrow">Designed for Ramadan hospitality</p>
          <h2 className="headline-text font-display text-3xl font-semibold tracking-[-0.04em] sm:text-[2.6rem] sm:leading-[1.06]">
            Bukan sekadar microsite jualan, tapi sistem yang menjaga brand dan
            operasi tetap rapi.
          </h2>
          <p className="body-text text-muted-foreground max-w-2xl text-base leading-8">
            Buyer membutuhkan flow yang menenangkan. Seller membutuhkan control
            room yang efisien. BerkahPreorder dirancang untuk menjembatani dua
            kebutuhan itu tanpa visual yang terasa murahan.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {featureCards.map((item) => (
            <Card key={item.title} variant="elevated" className="h-full">
              <CardHeader className="space-y-4">
                <span className="bg-primary/10 text-primary inline-flex size-12 items-center justify-center rounded-[1.1rem]">
                  <item.icon className="size-5" aria-hidden="true" />
                </span>
                <div className="space-y-2">
                  <CardTitle>{item.title}</CardTitle>
                  <p className="text-muted-foreground text-sm leading-7">
                    {item.description}
                  </p>
                </div>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

function PreviewSection() {
  return (
    <section id="preview" className="py-18 md:py-22">
      <div className="site-container grid gap-6 lg:grid-cols-[0.92fr_1.08fr]">
        <Card variant="primary" className="architectural-frame">
          <CardHeader className="space-y-4">
            <Badge
              variant="outline"
              className="w-fit border-white/12 bg-white/10 text-white"
            >
              Public storefront
            </Badge>
            <CardTitle className="text-[2rem] leading-tight">
              Buyer langsung paham apa yang dijual, kapan bisa diambil, dan
              bagaimana prosesnya.
            </CardTitle>
          </CardHeader>
          <CardContent className="text-primary-foreground/84 space-y-3 text-sm leading-7">
            <p>
              Hero toko, trust badges, keranjang sticky di mobile, slot pickup,
              payment status, dan ticket QR disusun sebagai satu pengalaman yang
              saling mendukung.
            </p>
            <p>
              Hasilnya bukan toko template. Yang terasa justru pelayanan yang
              tertata dan brand yang lebih kredibel.
            </p>
          </CardContent>
        </Card>

        <div className="grid gap-4">
          <Card variant="elevated">
            <CardHeader className="space-y-4">
              <p className="eyebrow">Visual order</p>
              <CardTitle className="text-[1.55rem]">
                Hierarki layar dibangun untuk keputusan yang cepat.
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-3">
              {[
                "Hero store dan bukti kepercayaan lebih dulu.",
                "Produk dan slot terasa konkret, bukan abstrak.",
                "CTA penting tidak tenggelam di antara panel lain.",
              ].map((item) => (
                <div key={item} className="surface-muted p-4 text-sm leading-6">
                  {item}
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-3">
            {[
              {
                title: "Trust",
                copy: "Pembayaran, pickup, dan kuota stok dijelaskan dengan bahasa yang menenangkan.",
              },
              {
                title: "Clarity",
                copy: "Setiap halaman punya satu tujuan utama, bukan kumpulan widget.",
              },
              {
                title: "Ops speed",
                copy: "Admin bisa beralih dari Rush Mode ke scanner pickup dalam hitungan detik.",
              },
            ].map((item) => (
              <Card key={item.title}>
                <CardHeader>
                  <CardTitle>{item.title}</CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground text-sm leading-7">
                  {item.copy}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function WorkflowSection() {
  return (
    <section id="alur" className="py-18 md:py-22">
      <div className="site-container grid gap-8 lg:grid-cols-[0.88fr_1.12fr]">
        <div className="space-y-4 lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow">Operationally simple</p>
          <h2 className="headline-text font-display text-3xl font-semibold tracking-[-0.04em] sm:text-[2.5rem] sm:leading-[1.08]">
            Dari menu dipilih sampai QR dipindai, setiap langkah terasa terarah.
          </h2>
          <p className="body-text text-muted-foreground max-w-xl text-base leading-8">
            Alur buyer dan seller dibentuk agar waktu sibuk tetap terasa
            teratur, bukan improvisasi manual yang melelahkan.
          </p>
        </div>

        <div className="grid gap-4">
          {workflowSteps.map((step) => (
            <Card key={step.step} variant="elevated">
              <CardContent className="flex gap-4 p-5 md:gap-5 md:p-6">
                <span className="border-primary/12 bg-primary/10 text-primary inline-flex size-11 shrink-0 items-center justify-center rounded-[1.1rem] border font-mono text-sm font-semibold">
                  {step.step}
                </span>
                <div className="space-y-2">
                  <h3 className="font-display text-xl font-semibold tracking-[-0.02em]">
                    {step.title}
                  </h3>
                  <p className="text-muted-foreground text-sm leading-7">
                    {step.description}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinalCTA() {
  return (
    <section className="pt-8 pb-18 md:pb-24">
      <div className="site-container">
        <Card variant="primary" className="architectural-frame ornament-stars">
          <CardContent className="flex flex-col items-center gap-5 p-8 text-center md:p-12">
            <Badge
              variant="outline"
              className="border-white/12 bg-white/10 text-white"
            >
              Ready to explore
            </Badge>
            <h2 className="headline-text font-display text-3xl font-semibold tracking-[-0.04em] sm:text-[2.7rem] sm:leading-[1.06]">
              Lihat bagaimana BerkahPreorder terasa sebagai produk yang siap
              dipresentasikan ke buyer dan investor.
            </h2>
            <p className="text-primary-foreground/84 max-w-2xl text-base leading-8">
              Buka toko demo untuk melihat buyer flow, lalu masuk ke dashboard
              admin untuk mengecek pengelolaan produk, slot, order, dan scanner
              pickup.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" variant="accent">
                <Link href="/s/demo-ramadan">
                  Buka Toko Demo
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-white/16 bg-white/10 text-white hover:bg-white/16 hover:text-white"
              >
                <Link href="/login">Masuk Admin</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

export function LandingPage() {
  return (
    <div className="bg-warm-gradient">
      <SiteHeader />
      <main>
        <HeroSection />
        <div className="site-container">
          <div className="premium-divider" />
        </div>
        <FeatureSection />
        <PreviewSection />
        <WorkflowSection />
        <FinalCTA />
      </main>
      <SiteFooter />
    </div>
  );
}
