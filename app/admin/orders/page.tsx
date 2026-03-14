import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AdminOrdersExperience } from "@/features/admin/components/admin-orders-experience";
import { getAdminContext } from "@/features/admin/lib/get-admin-context";

export default async function AdminOrdersPage() {
  const context = await getAdminContext();

  if (!context) {
    return (
      <Card className="border-border/70 bg-white/90">
        <CardHeader>
          <CardTitle>Store belum tersedia</CardTitle>
        </CardHeader>
        <CardContent className="text-muted-foreground text-sm">
          Seed data belum tersedia untuk halaman order.
        </CardContent>
      </Card>
    );
  }

  return <AdminOrdersExperience orders={context.orders} />;
}
