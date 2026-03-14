import { Gift, Megaphone, Star, Users2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { CommerceInsights } from "@/features/admin/lib/insights";

export function GrowthCenter({ insights }: { insights: CommerceInsights }) {
  return (
    <div className="space-y-6">
      <section className="hero-shell overflow-hidden p-6 md:p-8">
        <div className="grid gap-6 xl:grid-cols-[1.02fr_0.98fr]">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant="accent">Growth engine</Badge>
              <Badge variant="outline">Promo + loyalty + CRM</Badge>
            </div>
            <div className="space-y-3">
              <h1 className="font-display text-foreground text-4xl font-semibold tracking-[-0.05em] text-balance">
                Bawa buyer kembali lagi lewat campaign, loyalty, dan segmentasi
                yang lebih rapi.
              </h1>
              <p className="text-foreground/72 max-w-2xl text-base leading-8">
                Halaman ini merangkum promo, reward, campaign, dan referral yang
                paling realistis untuk UMKM makanan Ramadhan yang ingin tumbuh.
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="metric-card">
              <Megaphone className="text-primary size-5" aria-hidden="true" />
              <p className="text-foreground mt-4 text-sm font-semibold">
                Campaign ideas
              </p>
              <p className="font-display text-foreground mt-2 text-3xl font-semibold tracking-[-0.03em]">
                {insights.campaignIdeas.length}
              </p>
            </div>
            <div className="metric-card">
              <Star className="text-primary size-5" aria-hidden="true" />
              <p className="text-foreground mt-4 text-sm font-semibold">
                Loyalty hooks
              </p>
              <p className="font-display text-foreground mt-2 text-3xl font-semibold tracking-[-0.03em]">
                {insights.loyaltyInsights.length}
              </p>
            </div>
            <div className="metric-card">
              <Users2 className="text-primary size-5" aria-hidden="true" />
              <p className="text-foreground mt-4 text-sm font-semibold">
                CRM segments
              </p>
              <p className="font-display text-foreground mt-2 text-3xl font-semibold tracking-[-0.03em]">
                {insights.buyerSegments.length}
              </p>
            </div>
            <div className="metric-card">
              <Gift className="text-primary size-5" aria-hidden="true" />
              <p className="text-foreground mt-4 text-sm font-semibold">
                Referral signals
              </p>
              <p className="font-display text-foreground mt-2 text-3xl font-semibold tracking-[-0.03em]">
                {insights.referralInsights.length}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <Card className="overflow-hidden">
          <CardHeader className="space-y-2">
            <CardTitle>Campaign center</CardTitle>
            <CardDescription>
              Ide campaign yang paling relevan untuk buyer Ramadhan.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            {insights.campaignIdeas.map((campaign) => (
              <div
                key={campaign.name}
                className="surface-muted rounded-[1.35rem] p-4"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-foreground font-semibold">
                    {campaign.name}
                  </p>
                  <Badge variant="outline">{campaign.channel}</Badge>
                </div>
                <p className="text-muted-foreground mt-2 text-sm">
                  Target: {campaign.target}
                </p>
                <p className="text-primary mt-2 text-sm font-semibold">
                  Estimasi lift: {campaign.expectedLift}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card variant="muted">
          <CardHeader className="space-y-2">
            <CardTitle>Loyalty & rewards</CardTitle>
            <CardDescription>
              Fondasi membership dan repeat order yang paling realistis.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            {insights.loyaltyInsights.map((item) => (
              <div
                key={item.label}
                className="surface-card rounded-[1.35rem] p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-foreground font-semibold">{item.label}</p>
                  <Badge variant="accent">{item.value}</Badge>
                </div>
                <p className="text-muted-foreground mt-2 text-sm leading-6">
                  {item.description}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.98fr_1.02fr]">
        <Card className="overflow-hidden">
          <CardHeader className="space-y-2">
            <CardTitle>Referral & ambassador</CardTitle>
            <CardDescription>
              Signal awal untuk program referral dan affiliate ringan.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            {insights.referralInsights.map((item) => (
              <div
                key={item.label}
                className="surface-muted rounded-[1.35rem] p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-foreground font-semibold">{item.label}</p>
                  <Badge variant="outline">{item.value}</Badge>
                </div>
                <p className="text-muted-foreground mt-2 text-sm leading-6">
                  {item.description}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader className="space-y-2">
            <CardTitle>Review & social proof</CardTitle>
            <CardDescription>
              Highlight review yang bisa dinaikkan ke microsite, checkout, dan
              campaign.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            {insights.reviewHighlights.map((review) => (
              <div
                key={review.name}
                className="surface-muted rounded-[1.35rem] p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-foreground font-semibold">
                      {review.name}
                    </p>
                    <p className="text-muted-foreground text-sm">
                      {review.role}
                    </p>
                  </div>
                  <Badge variant="success">Verified</Badge>
                </div>
                <p className="text-foreground/78 mt-3 text-sm leading-7">
                  &ldquo;{review.quote}&rdquo;
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
