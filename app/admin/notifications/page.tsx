import Link from "next/link";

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
import { buildAdminNotifications } from "@/features/admin/lib/notifications";

function severityToVariant(severity: "info" | "warning" | "success") {
  if (severity === "warning") {
    return "warning";
  }

  if (severity === "success") {
    return "success";
  }

  return "outline";
}

export default async function AdminNotificationsPage() {
  const context = await getAdminContext();

  if (!context) {
    return (
      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>Store belum tersedia</CardTitle>
        </CardHeader>
        <CardContent className="text-muted-foreground text-sm">
          Seed data belum tersedia untuk notification center.
        </CardContent>
      </Card>
    );
  }

  const notifications = buildAdminNotifications(context.store, context.orders);

  return (
    <div className="space-y-6">
      <section className="hero-shell overflow-hidden p-6 md:p-8">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="accent">Notification center</Badge>
            <Badge variant="outline">{notifications.length} active items</Badge>
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-foreground text-4xl font-semibold tracking-[-0.05em] text-balance">
              Semua sinyal operasional penting dikumpulkan dalam satu pusat
              notifikasi.
            </h1>
            <p className="text-foreground/72 max-w-3xl text-base leading-8">
              Gunakan halaman ini untuk memprioritaskan order, slot padat,
              payment watch, dan branding tasks tanpa berpindah-pindah konteks.
            </p>
          </div>
        </div>
      </section>

      <div className="grid gap-4">
        {notifications.map((notification) => (
          <Card key={notification.id} className="overflow-hidden">
            <CardHeader className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <CardTitle>{notification.title}</CardTitle>
                  <CardDescription>{notification.description}</CardDescription>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={severityToVariant(notification.severity)}>
                    {notification.timeLabel}
                  </Badge>
                  <Badge variant="outline">{notification.severity}</Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 sm:flex-row">
              <Button asChild>
                <Link href={notification.href}>{notification.actionLabel}</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/admin">Kembali ke overview</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
