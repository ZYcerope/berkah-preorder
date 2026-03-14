import Link from "next/link";
import { CheckCircle2, Clock3, ShieldCheck, Ticket } from "lucide-react";
import { notFound } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { OrderSuccessPoll } from "@/features/orders/components/order-success-poll";
import { QRCodeCard } from "@/features/orders/components/qr-code";
import { StatusTimeline } from "@/features/orders/components/status-timeline";
import { formatCurrency, formatSlotLabel } from "@/lib/utils";
import { db } from "@/services/db";

type OrderSuccessPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function OrderSuccessPage({
  params,
}: OrderSuccessPageProps) {
  const { id } = await params;
  const order = await db.getOrderById(id);

  if (!order) {
    notFound();
  }

  const hasTicket =
    Boolean(order.ticket) &&
    ["PAID", "READY", "PICKED_UP"].includes(order.status);

  return (
    <main className="site-container py-8">
      {!hasTicket ? <OrderSuccessPoll orderId={order.id} /> : null}

      <section className="hero-shell overflow-hidden p-6 md:p-8">
        <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant={hasTicket ? "success" : "warning"}>
                {hasTicket ? "Pembayaran tervalidasi" : "Menunggu konfirmasi"}
              </Badge>
              <Badge variant="outline">Order {order.id.slice(0, 8)}</Badge>
            </div>
            <div className="space-y-3">
              <h1 className="font-display text-foreground text-4xl font-semibold tracking-[-0.05em] text-balance">
                {hasTicket
                  ? "Pembayaran berhasil dan tiket pickup Anda sudah siap."
                  : "Status pembayaran sedang dipantau secara otomatis."}
              </h1>
              <p className="text-foreground/72 max-w-2xl text-base leading-8">
                {hasTicket
                  ? "Simpan halaman ini atau tunjukkan QR saat pengambilan. Tim seller akan memverifikasi tiket secara langsung di titik pickup."
                  : "Jika pembayaran sudah selesai, tetap gunakan halaman ini sebagai acuan. Sistem akan mencoba memperbarui status secara berkala."}
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="metric-card">
                <p className="eyebrow text-[0.62rem]">Total</p>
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
              <div className="metric-card">
                <p className="eyebrow text-[0.62rem]">Tiket</p>
                <p className="text-foreground mt-2 text-sm font-semibold">
                  {order.ticket?.code || "Belum diterbitkan"}
                </p>
              </div>
            </div>
          </div>

          <Card
            variant={hasTicket ? "primary" : "elevated"}
            className="overflow-hidden"
          >
            <CardHeader className="space-y-4">
              <div
                className={`inline-flex size-12 items-center justify-center rounded-2xl ${
                  hasTicket
                    ? "bg-white/10 text-white"
                    : "bg-primary/10 text-primary"
                }`}
              >
                {hasTicket ? (
                  <CheckCircle2 className="size-5" aria-hidden="true" />
                ) : (
                  <Clock3 className="size-5" aria-hidden="true" />
                )}
              </div>
              <CardTitle
                className={hasTicket ? "text-3xl text-white" : "text-3xl"}
              >
                {hasTicket
                  ? "Pembayaran berhasil! Tunjukkan QR ini saat pengambilan."
                  : "Menunggu konfirmasi pembayaran... jangan tutup halaman ini."}
              </CardTitle>
              <p
                className={`text-sm leading-7 ${
                  hasTicket
                    ? "text-primary-foreground/80"
                    : "text-muted-foreground"
                }`}
              >
                {hasTicket
                  ? "Tiket pickup dibuat otomatis setelah status pembayaran tervalidasi."
                  : "Halaman ini akan mencoba memperbarui status secara berkala sampai pembayaran dikonfirmasi."}
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              {hasTicket && order.ticket ? (
                <>
                  <div className="ticket-frame rounded-[1.75rem] border border-white/12 bg-white/10 p-4">
                    <div className="grid gap-4 sm:grid-cols-[0.85fr_1.15fr] sm:items-center">
                      <QRCodeCard value={order.ticket.qrPayload} />
                      <div className="space-y-3">
                        <div className="rounded-[1.5rem] border border-white/10 bg-white/10 p-4">
                          <p className="text-primary-foreground/75 text-sm">
                            Kode pickup
                          </p>
                          <p className="mt-2 font-mono text-2xl font-semibold tracking-[0.18em] text-white">
                            {order.ticket.code}
                          </p>
                        </div>
                        <div className="text-primary-foreground/80 rounded-[1.5rem] border border-white/10 bg-white/10 p-4 text-sm">
                          Detail pickup tersimpan dan bisa ditunjukkan kembali
                          saat pengambilan.
                        </div>
                        <div className="rounded-[1.5rem] border border-white/10 bg-white/10 p-4 text-sm text-white/82">
                          Reward loyalty akan lebih mudah dipicu setelah pickup
                          selesai, jadi halaman ini juga berfungsi sebagai bukti
                          status order yang paling aman untuk buyer.
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="text-primary-foreground/80 rounded-[1.35rem] border border-white/10 bg-white/10 p-4 text-sm">
                      <div className="flex items-start gap-3">
                        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-white" />
                        <p>
                          Tunjukkan QR ini saat pengambilan ke petugas seller.
                        </p>
                      </div>
                    </div>
                    <div className="text-primary-foreground/80 rounded-[1.35rem] border border-white/10 bg-white/10 p-4 text-sm">
                      <div className="flex items-start gap-3">
                        <Ticket className="mt-0.5 size-4 shrink-0 text-white" />
                        <p>
                          Kode manual tetap bisa dipakai jika scanner sedang
                          sibuk.
                        </p>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <StatusTimeline status={order.status} />
              )}
            </CardContent>
          </Card>
        </div>
      </section>

      <div className="mt-8 grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <Card className="overflow-hidden">
          <CardHeader className="space-y-4">
            <CardTitle>Ringkasan order</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            <div className="surface-muted rounded-[1.35rem] p-4 text-sm">
              <p className="text-muted-foreground">Nama buyer</p>
              <p className="text-foreground mt-2 font-semibold">
                {order.customerName}
              </p>
            </div>
            <div className="surface-muted rounded-[1.35rem] p-4 text-sm">
              <p className="text-muted-foreground">Status pembayaran</p>
              <p className="text-foreground mt-2 font-semibold">
                {order.payment?.status || "Belum dibuat"}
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
              <p className="text-muted-foreground">Total</p>
              <p className="text-foreground mt-2 font-semibold">
                {formatCurrency(order.totalCents)}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card variant="muted">
          <CardHeader>
            <CardTitle>Tindakan selanjutnya</CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground space-y-4 text-sm leading-7">
            <div className="surface-card rounded-[1.35rem] p-4">
              {hasTicket
                ? "Pembayaran berhasil. Simpan QR atau kode pickup ini agar proses pengambilan lebih cepat."
                : "Menunggu konfirmasi pembayaran. Anda tidak perlu mengulangi pesanan."}
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button asChild className="w-full sm:w-auto">
                <Link href={`/order/${order.id}`}>Lihat status order</Link>
              </Button>
              {order.store ? (
                <Button asChild variant="outline" className="w-full sm:w-auto">
                  <Link href={`/s/${order.store.slug}`}>
                    Pesan lagi dari toko
                  </Link>
                </Button>
              ) : null}
              {order.payment?.paymentUrl && order.status === "UNPAID" ? (
                <Button asChild variant="outline" className="w-full sm:w-auto">
                  <Link href={order.payment.paymentUrl}>
                    Buka pembayaran lagi
                  </Link>
                </Button>
              ) : null}
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
