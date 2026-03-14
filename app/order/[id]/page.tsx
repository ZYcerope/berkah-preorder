import { notFound } from "next/navigation";
import { Clock3, Receipt, ShieldCheck, Ticket } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { OrderPaymentAction } from "@/features/orders/components/order-payment-action";
import { StatusTimeline } from "@/features/orders/components/status-timeline";
import { formatCurrency, formatDateTime, formatSlotLabel } from "@/lib/utils";
import { db } from "@/services/db";

type OrderPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function OrderStatusPage({ params }: OrderPageProps) {
  const { id } = await params;
  const order = await db.getOrderById(id);

  if (!order) {
    notFound();
  }

  return (
    <main className="site-container py-8">
      <section className="hero-shell overflow-hidden p-6 md:p-8">
        <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant="accent">Order tercatat</Badge>
              <Badge variant="outline">ID {order.id.slice(0, 8)}</Badge>
            </div>
            <div className="space-y-3">
              <h1 className="font-display text-foreground text-4xl font-semibold tracking-[-0.05em] text-balance">
                Status order Anda siap dipantau dari sini.
              </h1>
              <p className="text-foreground/72 max-w-2xl text-base leading-8">
                Halaman ini menyimpan langkah pembayaran, ringkasan buyer, dan
                progres pickup dalam satu alur yang jelas.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="metric-card">
                <p className="eyebrow text-[0.62rem]">Dibuat pada</p>
                <p className="text-foreground mt-2 text-sm font-semibold">
                  {formatDateTime(order.createdAt)}
                </p>
              </div>
              <div className="metric-card">
                <p className="eyebrow text-[0.62rem]">Total order</p>
                <p className="font-display mt-2 text-2xl font-semibold tracking-[-0.03em]">
                  {formatCurrency(order.totalCents)}
                </p>
              </div>
              <div className="metric-card">
                <p className="eyebrow text-[0.62rem]">Slot pickup</p>
                <p className="text-foreground mt-2 text-sm font-semibold">
                  {order.slot
                    ? formatSlotLabel(
                        order.slot.date,
                        order.slot.startTime,
                        order.slot.endTime,
                      )
                    : "-"}
                </p>
              </div>
            </div>
          </div>

          <Card variant="primary" className="overflow-hidden">
            <CardHeader className="space-y-3">
              <Badge
                variant="outline"
                className="w-fit border-white/15 bg-white/10 text-white"
              >
                Langkah berikutnya
              </Badge>
              <CardTitle className="text-3xl text-white">
                {order.status === "UNPAID"
                  ? "Order sudah dibuat. Lanjutkan ke pembayaran."
                  : "Order Anda sedang diproses sesuai status terbaru."}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-primary-foreground/82 space-y-3 text-sm">
              <div className="rounded-[1.35rem] border border-white/10 bg-white/10 p-4">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 size-4 shrink-0 text-white" />
                  <p>
                    Pembayaran diproses aman dan status order akan diperbarui
                    otomatis.
                  </p>
                </div>
              </div>
              <div className="rounded-[1.35rem] border border-white/10 bg-white/10 p-4">
                <div className="flex items-start gap-3">
                  <Clock3 className="mt-0.5 size-4 shrink-0 text-white" />
                  <p>Slot pickup membantu antrean tetap rapi saat jam ramai.</p>
                </div>
              </div>
              {order.status === "UNPAID" ? (
                <div className="rounded-[1.35rem] border border-white/10 bg-white/10 p-4">
                  <OrderPaymentAction orderId={order.id} />
                </div>
              ) : null}
            </CardContent>
          </Card>
        </div>
      </section>

      <div className="mt-8 grid gap-6 lg:grid-cols-[0.88fr_1.12fr]">
        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle>Timeline status</CardTitle>
          </CardHeader>
          <CardContent>
            <StatusTimeline status={order.status} />
          </CardContent>
        </Card>

        <div className="grid gap-6">
          <Card className="overflow-hidden">
            <CardHeader>
              <CardTitle>Ringkasan buyer</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              <div className="surface-muted rounded-[1.35rem] p-4 text-sm">
                <p className="text-muted-foreground">Nama buyer</p>
                <p className="text-foreground mt-2 font-semibold">
                  {order.customerName}
                </p>
              </div>
              <div className="surface-muted rounded-[1.35rem] p-4 text-sm">
                <p className="text-muted-foreground">WhatsApp</p>
                <p className="text-foreground mt-2 font-semibold">
                  {order.customerWhatsapp}
                </p>
              </div>
              <div className="surface-muted rounded-[1.35rem] p-4 text-sm">
                <p className="text-muted-foreground">Slot pickup</p>
                <p className="text-foreground mt-2 font-semibold">
                  {order.slot
                    ? formatSlotLabel(
                        order.slot.date,
                        order.slot.startTime,
                        order.slot.endTime,
                      )
                    : "-"}
                </p>
              </div>
              <div className="surface-muted rounded-[1.35rem] p-4 text-sm">
                <p className="text-muted-foreground">Catatan</p>
                <p className="text-foreground mt-2 font-semibold">
                  {order.notes || "Tidak ada catatan."}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="overflow-hidden">
            <CardHeader>
              <CardTitle>Item order</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="surface-muted flex items-start justify-between gap-3 rounded-[1.35rem] p-4"
                >
                  <div>
                    <p className="font-medium">{item.nameSnapshot}</p>
                    <p className="text-muted-foreground text-sm">
                      {item.quantity} x{" "}
                      {formatCurrency(item.priceCentsSnapshot)}
                    </p>
                  </div>
                  <p className="font-semibold">
                    {formatCurrency(item.quantity * item.priceCentsSnapshot)}
                  </p>
                </div>
              ))}

              <div className="border-primary/10 bg-primary/[0.06] rounded-[1.35rem] border px-4 py-3">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground text-sm">Total</span>
                  <span className="font-display text-xl font-semibold tracking-[-0.02em]">
                    {formatCurrency(order.totalCents)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card variant="muted">
            <CardContent className="grid gap-3 p-5 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <Receipt className="text-primary mt-0.5 size-4 shrink-0" />
                <div className="space-y-1">
                  <p className="text-foreground font-semibold">
                    Status pembayaran
                  </p>
                  <p className="text-muted-foreground text-sm leading-6">
                    {order.payment?.status || "Belum dibuat"}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Ticket className="text-primary mt-0.5 size-4 shrink-0" />
                <div className="space-y-1">
                  <p className="text-foreground font-semibold">Tiket pickup</p>
                  <p className="text-muted-foreground text-sm leading-6">
                    {order.ticket?.code ||
                      "Akan dibuat setelah pembayaran valid"}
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
