import { notFound } from "next/navigation";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DemoPaymentButton } from "@/features/payments/components/demo-payment-button";
import { formatCurrency } from "@/lib/utils";
import { db } from "@/services/db";

type DemoPaymentPageProps = {
  params: Promise<{
    orderId: string;
  }>;
};

export default async function DemoPaymentPage({
  params,
}: DemoPaymentPageProps) {
  const { orderId } = await params;
  const order = await db.getOrderById(orderId);

  if (!order) {
    notFound();
  }

  return (
    <main className="site-container flex min-h-screen items-center justify-center py-10">
      <Card className="border-border/70 w-full max-w-2xl bg-white/90">
        <CardHeader className="space-y-3">
          <CardTitle>Mayar Demo Checkout</CardTitle>
          <p className="text-muted-foreground text-sm leading-7">
            Environment lokal ini belum memakai API key Mayar. Tombol di bawah
            mensimulasikan pembayaran berhasil agar flow end-to-end tetap bisa
            diuji.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="border-border/70 bg-secondary/30 rounded-[1.5rem] border p-4">
            <p className="font-semibold">{order.customerName}</p>
            <p className="text-muted-foreground mt-2 text-sm">
              Total pembayaran: {formatCurrency(order.totalCents)}
            </p>
          </div>
          <DemoPaymentButton orderId={order.id} />
        </CardContent>
      </Card>
    </main>
  );
}
