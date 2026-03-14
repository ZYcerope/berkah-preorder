import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GrowthCenter } from "@/features/admin/components/growth-center";
import { getAdminContext } from "@/features/admin/lib/get-admin-context";
import { buildCommerceInsights } from "@/features/admin/lib/insights";

export default async function AdminGrowthPage() {
  const context = await getAdminContext();

  if (!context) {
    return (
      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>Store belum tersedia</CardTitle>
        </CardHeader>
        <CardContent className="text-muted-foreground text-sm">
          Seed data belum tersedia untuk halaman growth.
        </CardContent>
      </Card>
    );
  }

  const insights = buildCommerceInsights(context.store, context.orders);

  return <GrowthCenter insights={insights} />;
}
