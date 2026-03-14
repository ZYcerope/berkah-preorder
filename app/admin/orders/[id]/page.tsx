import { notFound } from "next/navigation";
import { Clock3, ReceiptText, Ticket } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AdminOrderActions } from "@/features/admin/components/admin-order-actions";
import { OrderStatusBadge } from "@/features/admin/components/order-status-badge";
import { StatusTimeline } from "@/features/orders/components/status-timeline";
import { formatCurrency, formatDateTime, formatSlotLabel } from "@/lib/utils";
import { db } from "@/services/db";

type AdminOrderDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function AdminOrderDetailPage({
  params,
}: AdminOrderDetailPageProps) {
  const { id } = await params;
  const order = await db.getOrderById(id);

  if (!order) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <section className="hero-shell overflow-hidden p-6 md:p-8">
        <div className="grid gap-6 xl:grid-cols-[1.08fr_0.92fr]">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant="accent">Detail order</Badge>
              <OrderStatusBadge status={order.status} />
            </div>
            <div className="space-y-3">
              <h1 className="font-display text-foreground text-4xl font-semibold tracking-[-0.05em] text-balance">
                Satu halaman untuk memahami buyer, slot, pembayaran, dan aksi
                operasional.
              </h1>
              <p className="text-foreground/72 max-w-2xl text-base leading-8">
                Gunakan halaman ini saat order membutuhkan keputusan cepat:
                tandai siap diambil, verifikasi pickup, atau batalkan bila
                diperlukan.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="metric-card">
                <p className="eyebrow text-[0.62rem]">Buyer</p>
                <p className="text-foreground mt-2 text-sm font-semibold">
                  {order.customerName}
                </p>
              </div>
              <div className="metric-card">
                <p className="eyebrow text-[0.62rem]">Dibuat</p>
                <p className="text-foreground mt-2 text-sm font-semibold">
                  {formatDateTime(order.createdAt)}
                </p>
              </div>
              <div className="metric-card">
                <p className="eyebrow text-[0.62rem]">Total</p>
                <p className="font-display mt-2 text-2xl font-semibold tracking-[-0.03em]">
                  {formatCurrency(order.totalCents)}
                </p>
              </div>
            </div>
          </div>

          <Card variant="primary" className="overflow-hidden">
            <CardHeader className="space-y-3">
              <CardTitle className="text-3xl text-white">
                Aksi operasional
              </CardTitle>
              <p className="text-primary-foreground/80 text-sm leading-7">
                Gunakan aksi di bawah dengan disiplin supaya buyer, slot pickup,
                dan tiket tetap sinkron.
              </p>
            </CardHeader>
            <CardContent>
              <AdminOrderActions orderId={order.id} status={order.status} />
            </CardContent>
          </Card>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[0.92fr_1.08fr]">
        <div className="space-y-6">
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
                <p className="text-muted-foreground">Catatan buyer</p>
                <p className="text-foreground mt-2 font-semibold">
                  {order.notes || "Tidak ada catatan."}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="overflow-hidden">
            <CardHeader>
              <CardTitle>Timeline status</CardTitle>
            </CardHeader>
            <CardContent>
              <StatusTimeline status={order.status} />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="overflow-hidden">
            <CardHeader>
              <CardTitle>Item order</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="surface-muted flex items-start justify-between gap-4 rounded-[1.35rem] p-4"
                >
                  <div>
                    <p className="text-foreground font-medium">
                      {item.nameSnapshot}
                    </p>
                    <p className="text-muted-foreground text-sm">
                      {item.quantity} x{" "}
                      {formatCurrency(item.priceCentsSnapshot)}
                    </p>
                  </div>
                  <p className="text-foreground font-semibold">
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
            <CardHeader>
              <CardTitle>Pembayaran & tiket</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              <div className="surface-card rounded-[1.35rem] p-4 text-sm">
                <div className="flex items-start gap-3">
                  <ReceiptText className="text-primary mt-0.5 size-4 shrink-0" />
                  <div className="space-y-1">
                    <p className="text-foreground font-semibold">
                      Status pembayaran
                    </p>
                    <p className="text-muted-foreground">
                      {order.payment?.status || "Belum dibuat"}
                    </p>
                    <p className="text-muted-foreground text-xs">
                      Provider: {order.payment?.provider || "-"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="surface-card rounded-[1.35rem] p-4 text-sm">
                <div className="flex items-start gap-3">
                  <Ticket className="text-primary mt-0.5 size-4 shrink-0" />
                  <div className="space-y-1">
                    <p className="text-foreground font-semibold">Kode pickup</p>
                    <p className="text-muted-foreground">
                      {order.ticket?.code || "-"}
                    </p>
                    <p className="text-muted-foreground text-xs">
                      Sudah dipakai:{" "}
                      {order.ticket?.usedAt
                        ? formatDateTime(order.ticket.usedAt)
                        : "Belum"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="surface-card rounded-[1.35rem] p-4 text-sm">
                <div className="flex items-start gap-3">
                  <Clock3 className="text-primary mt-0.5 size-4 shrink-0" />
                  <div className="space-y-1">
                    <p className="text-foreground font-semibold">
                      Provider payment ID
                    </p>
                    <p className="text-muted-foreground break-all">
                      {order.payment?.providerPaymentId || "-"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="surface-card rounded-[1.35rem] p-4 text-sm">
                <p className="text-foreground font-semibold">Tindakan aman</p>
                <p className="text-muted-foreground mt-2">
                  Pastikan status pembayaran dan tiket konsisten sebelum pickup
                  diverifikasi.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
