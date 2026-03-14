import { Activity, ChartColumn, Clock3, Repeat2, Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { InteractiveDemandChart } from "@/features/admin/components/interactive-demand-chart";
import { InteractiveSlotUtilizationBoard } from "@/features/admin/components/interactive-slot-utilization-board";
import type { CommerceInsights } from "@/features/admin/lib/insights";
import { formatCurrency } from "@/lib/utils";

type AnalyticsDashboardProps = {
  insights: CommerceInsights;
};

export function AnalyticsDashboard({ insights }: AnalyticsDashboardProps) {
  return (
    <div className="space-y-6">
      <section className="hero-shell overflow-hidden p-6 md:p-8">
        <div className="grid gap-6 xl:grid-cols-[1.04fr_0.96fr]">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant="accent">Investor-grade analytics</Badge>
              <Badge variant="outline">Commerce + operations</Badge>
            </div>
            <div className="space-y-3">
              <h1 className="font-display text-foreground text-4xl font-semibold tracking-[-0.05em] text-balance">
                Lihat performa bisnis, utilitas slot, dan ritme buyer dalam satu
                dashboard.
              </h1>
              <p className="text-foreground/72 max-w-2xl text-base leading-8">
                Halaman ini menggabungkan metrik GMV, conversion, repeat buyer,
                pickup completion, dan permintaan per jam agar owner bisa
                mengambil keputusan lebih cepat.
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {[
              {
                label: "GMV",
                value: formatCurrency(insights.gmvCents),
                icon: ChartColumn,
              },
              {
                label: "AOV",
                value: formatCurrency(insights.aovCents),
                icon: Activity,
              },
              {
                label: "Conversion",
                value: `${insights.conversionRate}%`,
                icon: Repeat2,
              },
              {
                label: "Repeat buyer",
                value: `${insights.repeatBuyerRate}%`,
                icon: Users,
              },
            ].map((item) => (
              <div key={item.label} className="metric-card">
                <span className="bg-primary/10 text-primary inline-flex size-11 items-center justify-center rounded-2xl">
                  <item.icon className="size-5" aria-hidden="true" />
                </span>
                <p className="text-foreground mt-4 text-sm font-semibold">
                  {item.label}
                </p>
                <p className="font-display text-foreground mt-2 text-3xl font-semibold tracking-[-0.04em]">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <Card className="overflow-hidden">
          <CardHeader className="space-y-2">
            <CardTitle>Demand by hour</CardTitle>
            <CardDescription>
              Heatmap sederhana untuk membaca jam pickup tersibuk.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <InteractiveDemandChart data={insights.demandHeatmap} />
          </CardContent>
        </Card>

        <Card variant="muted">
          <CardHeader className="space-y-2">
            <CardTitle>Customer segments</CardTitle>
            <CardDescription>
              Segmentasi awal untuk CRM, loyalty, dan campaign.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            {insights.buyerSegments.map((segment) => (
              <div
                key={segment.label}
                className="surface-card rounded-[1.35rem] p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-foreground font-semibold">
                      {segment.label}
                    </p>
                    <p className="text-muted-foreground mt-1 text-sm leading-6">
                      {segment.description}
                    </p>
                  </div>
                  <Badge variant="outline">{segment.count}</Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.96fr_1.04fr]">
        <Card className="overflow-hidden">
          <CardHeader className="space-y-2">
            <CardTitle>Top products</CardTitle>
            <CardDescription>
              Produk paling kuat untuk didorong di promo dan bundling.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            {insights.topProducts.map((product) => (
              <div
                key={product.name}
                className="surface-muted flex items-center justify-between gap-4 rounded-[1.35rem] p-4"
              >
                <div>
                  <p className="text-foreground font-semibold">
                    {product.name}
                  </p>
                  <p className="text-muted-foreground text-sm">
                    {product.quantity} porsi terjual
                  </p>
                </div>
                <p className="text-foreground font-semibold">
                  {formatCurrency(product.revenueCents)}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader className="space-y-2">
            <CardTitle>Slot utilization</CardTitle>
            <CardDescription>
              Utilitas slot pickup untuk membaca kepadatan operasional.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <InteractiveSlotUtilizationBoard data={insights.slotUtilization} />
          </CardContent>
        </Card>
      </div>

      <Card variant="muted">
        <CardHeader className="space-y-2">
          <CardTitle>Operational health</CardTitle>
          <CardDescription>
            Rasio pickup completion dan buyer aktif untuk membaca kualitas
            layanan.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-3">
          <div className="surface-card rounded-[1.35rem] p-4">
            <div className="flex items-start gap-3">
              <Clock3 className="text-primary mt-0.5 size-4 shrink-0" />
              <div>
                <p className="text-foreground text-sm font-semibold">
                  Pickup completion rate
                </p>
                <p className="font-display text-foreground mt-2 text-3xl font-semibold tracking-[-0.03em]">
                  {insights.pickupCompletionRate}%
                </p>
              </div>
            </div>
          </div>
          <div className="surface-card rounded-[1.35rem] p-4">
            <div className="flex items-start gap-3">
              <Users className="text-primary mt-0.5 size-4 shrink-0" />
              <div>
                <p className="text-foreground text-sm font-semibold">
                  Unique buyers
                </p>
                <p className="font-display text-foreground mt-2 text-3xl font-semibold tracking-[-0.03em]">
                  {insights.uniqueBuyers}
                </p>
              </div>
            </div>
          </div>
          <div className="surface-card rounded-[1.35rem] p-4">
            <div className="flex items-start gap-3">
              <Activity className="text-primary mt-0.5 size-4 shrink-0" />
              <div>
                <p className="text-foreground text-sm font-semibold">
                  Repeat buyer rate
                </p>
                <p className="font-display text-foreground mt-2 text-3xl font-semibold tracking-[-0.03em]">
                  {insights.repeatBuyerRate}%
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
