import Link from "next/link";
import {
  ArrowRight,
  Clock3,
  Package,
  ReceiptText,
  Store,
  Ticket,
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { OrderStatusBadge } from "@/features/admin/components/order-status-badge";
import { getAdminContext } from "@/features/admin/lib/get-admin-context";
import { buildSetupChecklist } from "@/features/admin/lib/setup-checklist";
import { formatCurrency, formatSlotLabel } from "@/lib/utils";

export default async function AdminDashboardPage() {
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

  const { store, orders } = context;
  const openSlots = store.pickupSlots.filter(
    (slot) => slot.status === "OPEN",
  ).length;
  const paidOrders = orders.filter((order) =>
    ["PAID", "READY", "PICKED_UP"].includes(order.status),
  ).length;
  const readyOrders = orders.filter((order) => order.status === "READY").length;
  const grossValue = orders.reduce(
    (total, order) => total + order.totalCents,
    0,
  );
  const setup = buildSetupChecklist({ store, orders });
  const nextSlots = [...store.pickupSlots]
    .sort((a, b) =>
      `${a.date}-${a.startTime}`.localeCompare(`${b.date}-${b.startTime}`),
    )
    .slice(0, 3);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <Card variant="primary" className="overflow-hidden">
          <CardHeader className="space-y-4">
            <Badge
              variant="outline"
              className="w-fit border-white/15 bg-white/10 text-white"
            >
              Overview
            </Badge>
            <div className="space-y-2">
              <CardTitle className="text-4xl text-white">
                {store.name}
              </CardTitle>
              <p className="text-primary-foreground/80 text-sm leading-7">
                Pantau performa toko, tekanan slot pickup, dan order yang perlu
                ditindak hari ini dari satu workspace operasional.
              </p>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-[1.35rem] border border-white/10 bg-white/10 p-4">
                <p className="text-primary-foreground/72 text-sm">
                  Order siap proses
                </p>
                <p className="font-display mt-2 text-3xl font-semibold tracking-[-0.03em] text-white">
                  {paidOrders}
                </p>
              </div>
              <div className="rounded-[1.35rem] border border-white/10 bg-white/10 p-4">
                <p className="text-primary-foreground/72 text-sm">
                  Siap pickup
                </p>
                <p className="font-display mt-2 text-3xl font-semibold tracking-[-0.03em] text-white">
                  {readyOrders}
                </p>
              </div>
              <div className="rounded-[1.35rem] border border-white/10 bg-white/10 p-4">
                <p className="text-primary-foreground/72 text-sm">
                  Slot terbuka
                </p>
                <p className="font-display mt-2 text-3xl font-semibold tracking-[-0.03em] text-white">
                  {openSlots}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Button asChild variant="accent">
                <Link href="/admin/orders">
                  Lihat order hari ini
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="border-white/15 bg-white/10 text-white hover:bg-white/15"
              >
                <Link href="/admin/pickup">Buka halaman pickup</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-4 sm:grid-cols-2">
          <Card className="overflow-hidden sm:col-span-2">
            <CardHeader className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <CardTitle>Seller onboarding</CardTitle>
                  <CardDescription>
                    Checklist awal agar seller baru tidak bingung saat pertama
                    kali masuk dashboard.
                  </CardDescription>
                </div>
                <Badge variant={setup.progress === 100 ? "success" : "warning"}>
                  {setup.completedCount}/{setup.totalCount} langkah selesai
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-secondary/80 h-3 overflow-hidden rounded-full">
                <div
                  className="bg-primary h-full rounded-full transition-all"
                  style={{ width: `${setup.progress}%` }}
                />
              </div>
              <div className="grid gap-3 md:grid-cols-3">
                {setup.items.slice(0, 3).map((item) => (
                  <div
                    key={item.id}
                    className="surface-muted rounded-[1.25rem] p-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-foreground text-sm font-semibold">
                        {item.title}
                      </p>
                      <Badge variant={item.completed ? "success" : "outline"}>
                        {item.completed ? "Siap" : "Perlu aksi"}
                      </Badge>
                    </div>
                    <p className="text-muted-foreground mt-2 text-sm leading-6">
                      {item.statusLabel}
                    </p>
                  </div>
                ))}
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button asChild>
                  <Link href="/admin/setup">
                    Buka setup guide
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href={setup.nextAction.href}>
                    {setup.nextAction.actionLabel}
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          {[
            {
              label: "Produk aktif",
              value: `${store.products.filter((product) => product.isActive).length}`,
              icon: Package,
            },
            {
              label: "Slot terbuka",
              value: `${openSlots}`,
              icon: Clock3,
            },
            {
              label: "Order berbayar",
              value: `${paidOrders}`,
              icon: ReceiptText,
            },
            {
              label: "Gross seeded",
              value: formatCurrency(grossValue),
              icon: Store,
            },
          ].map((item) => (
            <Card key={item.label} className="overflow-hidden">
              <CardHeader className="space-y-3 pb-3">
                <span className="bg-primary/10 text-primary inline-flex size-11 items-center justify-center rounded-2xl">
                  <item.icon className="size-5" aria-hidden="true" />
                </span>
                <CardDescription>{item.label}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="font-display text-foreground text-3xl font-semibold tracking-[-0.03em]">
                  {item.value}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.92fr_1.08fr]">
        <Card className="overflow-hidden">
          <CardHeader className="space-y-2">
            <CardTitle>Kesiapan slot pickup</CardTitle>
            <CardDescription>
              Snapshot awal untuk melihat ritme pickup berikutnya.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            {nextSlots.map((slot) => (
              <div
                key={slot.id}
                className="surface-muted rounded-[1.35rem] p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-foreground font-semibold">
                      {formatSlotLabel(slot.date, slot.startTime, slot.endTime)}
                    </p>
                    <p className="text-muted-foreground text-sm">
                      Reservasi {slot.reservedCount}/{slot.capacity}
                    </p>
                  </div>
                  <Badge
                    variant={slot.status === "OPEN" ? "success" : "secondary"}
                  >
                    {slot.status}
                  </Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card variant="muted">
          <CardHeader className="space-y-2">
            <CardTitle>Fokus operasional</CardTitle>
            <CardDescription>
              Tiga area utama yang paling sering dipakai seller saat jam sibuk.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-3">
            <div className="surface-card rounded-[1.35rem] p-4">
              <p className="text-foreground text-sm font-semibold">Orders</p>
              <p className="text-muted-foreground mt-2 text-sm leading-6">
                Filter status, cari buyer, dan masuk ke Rush Mode per slot.
              </p>
            </div>
            <div className="surface-card rounded-[1.35rem] p-4">
              <p className="text-foreground text-sm font-semibold">Pickup</p>
              <p className="text-muted-foreground mt-2 text-sm leading-6">
                Scan QR atau gunakan kode manual saat scanner sedang tidak
                ideal.
              </p>
            </div>
            <div className="surface-card rounded-[1.35rem] p-4">
              <p className="text-foreground text-sm font-semibold">Katalog</p>
              <p className="text-muted-foreground mt-2 text-sm leading-6">
                Atur menu dan kuota harian tanpa membuat dashboard terasa padat.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardHeader>
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div className="space-y-1">
              <CardTitle>Order terbaru</CardTitle>
              <CardDescription>
                Snapshot data demo untuk memvalidasi shell admin dan proteksi
                route.
              </CardDescription>
            </div>
            <Badge variant="outline">
              <Ticket className="mr-1 size-3.5" aria-hidden="true" />
              {orders.length} order seeded
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Pelanggan</TableHead>
                <TableHead>Slot</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{order.customerName}</p>
                      <p className="text-muted-foreground text-xs">
                        {order.customerWhatsapp}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    {order.slot
                      ? formatSlotLabel(
                          order.slot.date,
                          order.slot.startTime,
                          order.slot.endTime,
                        )
                      : "-"}
                  </TableCell>
                  <TableCell>
                    <OrderStatusBadge status={order.status} />
                  </TableCell>
                  <TableCell>{formatCurrency(order.totalCents)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
