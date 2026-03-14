import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PickupVerifier } from "@/features/admin/components/pickup-verifier";
import { getAdminContext } from "@/features/admin/lib/get-admin-context";

export default async function AdminPickupPage() {
  const context = await getAdminContext();

  if (!context) {
    return (
      <Card className="border-border/70 bg-white/90">
        <CardHeader>
          <CardTitle>Store belum tersedia</CardTitle>
        </CardHeader>
        <CardContent className="text-muted-foreground text-sm">
          Seed data belum tersedia untuk halaman pickup.
        </CardContent>
      </Card>
    );
  }

  const suggestedOrders = context.orders.filter(
    (order) =>
      order.ticket &&
      ["PAID", "READY"].includes(order.status) &&
      !order.ticket.usedAt,
  );

  return <PickupVerifier suggestedOrders={suggestedOrders} />;
}
