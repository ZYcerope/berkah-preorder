import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AnalyticsDashboard } from "@/features/admin/components/analytics-dashboard";
import { getAdminContext } from "@/features/admin/lib/get-admin-context";
import { buildCommerceInsights } from "@/features/admin/lib/insights";

export default async function AdminAnalyticsPage() {
  const context = await getAdminContext();

  if (!context) {
    return (
      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>Store belum tersedia</CardTitle>
        </CardHeader>
        <CardContent className="text-muted-foreground text-sm">
          Seed data belum tersedia untuk halaman analytics.
        </CardContent>
      </Card>
    );
  }

  const insights = buildCommerceInsights(context.store, context.orders);

  return <AnalyticsDashboard insights={insights} />;
}
