import { PackageCheck, Soup, Ticket } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { CommerceInsights } from "@/features/admin/lib/insights";

export function KitchenBoard({ insights }: { insights: CommerceInsights }) {
  return (
    <div className="space-y-6">
      <section className="hero-shell overflow-hidden p-6 md:p-8">
        <div className="grid gap-6 xl:grid-cols-[1.02fr_0.98fr]">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant="accent">Kitchen ops</Badge>
              <Badge variant="outline">Prep + pack + pickup</Badge>
            </div>
            <div className="space-y-3">
              <h1 className="font-display text-foreground text-4xl font-semibold tracking-[-0.05em] text-balance">
                Gerakkan dapur dan packaging board berdasarkan slot pickup yang
                benar-benar aktif.
              </h1>
              <p className="text-foreground/72 max-w-2xl text-base leading-8">
                Ini adalah layer operasional yang membantu tim seller menjaga
                ritme menyiapkan pesanan saat volume order meningkat.
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="metric-card">
              <Soup className="text-primary size-5" aria-hidden="true" />
              <p className="text-foreground mt-4 text-sm font-semibold">
                Kitchen tasks
              </p>
              <p className="font-display text-foreground mt-2 text-3xl font-semibold tracking-[-0.03em]">
                {insights.kitchenTasks.length}
              </p>
            </div>
            <div className="metric-card">
              <PackageCheck
                className="text-primary size-5"
                aria-hidden="true"
              />
              <p className="text-foreground mt-4 text-sm font-semibold">
                Packaging tasks
              </p>
              <p className="font-display text-foreground mt-2 text-3xl font-semibold tracking-[-0.03em]">
                {insights.packagingTasks.length}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.02fr_0.98fr]">
        <Card className="overflow-hidden">
          <CardHeader className="space-y-2">
            <CardTitle>Kitchen queue board</CardTitle>
            <CardDescription>
              Urutkan pesanan berdasarkan status dan kepadatan slot pickup.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            {insights.kitchenTasks.map((task) => (
              <div
                key={task.id}
                className="surface-muted rounded-[1.35rem] p-4"
              >
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-foreground font-semibold">
                        {task.customerName}
                      </p>
                      <Badge
                        variant={
                          task.priority === "High" ? "warning" : "outline"
                        }
                      >
                        {task.priority}
                      </Badge>
                      <Badge variant="accent">{task.stage}</Badge>
                    </div>
                    <p className="text-muted-foreground text-sm">
                      {task.slotLabel}
                    </p>
                  </div>
                  <div className="text-muted-foreground text-sm">
                    {task.items.join(", ")}
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card variant="muted">
          <CardHeader className="space-y-2">
            <CardTitle>Packaging board</CardTitle>
            <CardDescription>
              Checklist singkat untuk memastikan paket siap masuk pickup.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            {insights.packagingTasks.map((task) => (
              <div key={task.id} className="surface-card rounded-[1.35rem] p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-foreground font-semibold">
                      {task.customerName}
                    </p>
                    <p className="text-muted-foreground text-sm">
                      {task.ticketCode}
                    </p>
                  </div>
                  <Ticket className="text-primary size-4" aria-hidden="true" />
                </div>
                <div className="mt-3 grid gap-2">
                  {task.checklist.map((item) => (
                    <div
                      key={item}
                      className="border-border/70 text-foreground/80 rounded-2xl border bg-white/80 px-3 py-2 text-sm"
                    >
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
