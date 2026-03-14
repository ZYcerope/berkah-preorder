import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { KitchenBoard } from "@/features/admin/components/kitchen-board";
import { getAdminContext } from "@/features/admin/lib/get-admin-context";
import { buildCommerceInsights } from "@/features/admin/lib/insights";

export default async function AdminKitchenPage() {
  const context = await getAdminContext();

  if (!context) {
    return (
      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>Store belum tersedia</CardTitle>
        </CardHeader>
        <CardContent className="text-muted-foreground text-sm">
          Seed data belum tersedia untuk halaman kitchen.
        </CardContent>
      </Card>
    );
  }

  const insights = buildCommerceInsights(context.store, context.orders);

  return <KitchenBoard insights={insights} />;
}
