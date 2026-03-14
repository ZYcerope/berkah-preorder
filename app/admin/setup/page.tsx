import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  Package,
  Sparkles,
  Store,
  Wallet,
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
import { getAdminContext } from "@/features/admin/lib/get-admin-context";
import {
  type SetupChecklistItem,
  buildSetupChecklist,
} from "@/features/admin/lib/setup-checklist";

const iconMap: Record<SetupChecklistItem["id"], typeof Store> = {
  profile: Store,
  branding: Sparkles,
  catalog: Package,
  slots: CalendarDays,
  payments: Wallet,
  launch: BadgeCheck,
};

export default async function AdminSetupPage() {
  const context = await getAdminContext();

  if (!context) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Belum ada store</CardTitle>
          <CardDescription>
            Seed data belum tersedia. Jalankan `npm run seed:demo`.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const setup = buildSetupChecklist(context);

  return (
    <div className="space-y-6">
      <Card variant="primary" className="overflow-hidden">
        <CardHeader className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <Badge
              variant="outline"
              className="w-fit border-white/15 bg-white/10 text-white"
            >
              Seller onboarding
            </Badge>
            <Badge
              variant="outline"
              className="w-fit border-white/15 bg-white/10 text-white"
            >
              {setup.completedCount}/{setup.totalCount} langkah selesai
            </Badge>
          </div>
          <div className="space-y-2">
            <CardTitle className="text-4xl text-white">
              Setup guide untuk seller baru
            </CardTitle>
            <p className="text-primary-foreground/80 max-w-3xl text-sm leading-7">
              Dashboard yang bagus tetap perlu onboarding yang jelas. Halaman
              ini memandu seller dari profil toko sampai validasi flow payment
              dan QR pickup.
            </p>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3 text-sm text-white/80">
              <span>Kesiapan operasional</span>
              <span>{setup.progress}%</span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-white/90 transition-all"
                style={{ width: `${setup.progress}%` }}
              />
            </div>
          </div>
          <div className="surface-card rounded-[1.5rem] p-4">
            <p className="text-sm font-semibold text-white/80">
              Langkah berikutnya
            </p>
            <p className="mt-2 text-lg font-semibold text-white">
              {setup.nextAction.title}
            </p>
            <p className="mt-2 text-sm leading-7 text-white/78">
              {setup.nextAction.description}
            </p>
            <Button asChild variant="accent" className="mt-4">
              <Link href={setup.nextAction.href}>
                {setup.nextAction.actionLabel}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 xl:grid-cols-[1.08fr_0.92fr]">
        <Card className="overflow-hidden">
          <CardHeader className="space-y-2">
            <CardTitle>Checklist setup toko</CardTitle>
            <CardDescription>
              Setiap langkah bisa dibuka langsung dari sini tanpa menebak menu
              dashboard yang harus dipakai lebih dulu.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            {setup.items.map((item, index) => {
              const Icon = iconMap[item.id];

              return (
                <div
                  key={item.id}
                  className="surface-muted flex flex-col gap-4 rounded-[1.35rem] p-4 md:flex-row md:items-center md:justify-between"
                >
                  <div className="flex gap-4">
                    <div className="bg-primary/10 text-primary inline-flex size-11 shrink-0 items-center justify-center rounded-2xl">
                      <Icon className="size-5" aria-hidden="true" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant={item.completed ? "success" : "outline"}>
                          Step {String(index + 1).padStart(2, "0")}
                        </Badge>
                        <Badge variant={item.completed ? "success" : "warning"}>
                          {item.statusLabel}
                        </Badge>
                      </div>
                      <p className="text-foreground font-semibold">
                        {item.title}
                      </p>
                      <p className="text-muted-foreground text-sm leading-6">
                        {item.description}
                      </p>
                    </div>
                  </div>
                  <Button
                    asChild
                    variant={item.completed ? "outline" : "default"}
                  >
                    <Link href={item.href}>
                      {item.actionLabel}
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <div className="grid gap-4">
          <Card variant="muted">
            <CardHeader className="space-y-2">
              <CardTitle>Urutan yang disarankan</CardTitle>
              <CardDescription>
                Seller baru biasanya paling cepat paham bila setup dibagi jadi
                tiga fase sederhana.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3">
              {[
                "Rapikan identitas dan branding toko agar microsite tampak kredibel saat dibagikan.",
                "Aktifkan minimal tiga menu dan buka slot pickup supaya buyer bisa menyelesaikan checkout.",
                "Jalankan satu flow payment sampai tiket QR muncul untuk memvalidasi operasional end-to-end.",
              ].map((item, index) => (
                <div key={item} className="surface-card rounded-[1.25rem] p-4">
                  <p className="text-primary text-sm font-semibold">
                    Fase {index + 1}
                  </p>
                  <p className="text-muted-foreground mt-2 text-sm leading-7">
                    {item}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="space-y-2">
              <CardTitle>Resource cepat</CardTitle>
              <CardDescription>
                Jalur bantuan tambahan untuk seller yang baru pertama kali
                mengatur toko.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3">
              <Button asChild className="w-full justify-between">
                <Link href={`/s/${context.store.slug}`}>
                  Preview microsite
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="w-full justify-between"
              >
                <Link href="/faq">
                  Baca FAQ operasional
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="w-full justify-between"
              >
                <Link href="/support">
                  Buka pusat bantuan
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
