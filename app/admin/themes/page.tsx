import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ThemeCustomizationPanel } from "@/features/admin/components/theme-customization-panel";
import { getAdminContext } from "@/features/admin/lib/get-admin-context";

export default async function AdminThemesPage() {
  const context = await getAdminContext();

  if (!context) {
    return (
      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>Store belum tersedia</CardTitle>
        </CardHeader>
        <CardContent className="text-muted-foreground text-sm">
          Seed data belum tersedia untuk theme customization.
        </CardContent>
      </Card>
    );
  }

  return <ThemeCustomizationPanel storeSlug={context.store.slug} />;
}
