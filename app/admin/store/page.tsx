import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StoreSettingsForm } from "@/features/admin/components/store-settings-form";
import { getAdminContext } from "@/features/admin/lib/get-admin-context";

export default async function AdminStorePage() {
  const context = await getAdminContext();

  if (!context) {
    return (
      <Card className="border-border/70 bg-white/90">
        <CardHeader>
          <CardTitle>Store belum tersedia</CardTitle>
        </CardHeader>
        <CardContent className="text-muted-foreground text-sm">
          Jalankan `npm run seed:demo` untuk membuat data demo toko admin.
        </CardContent>
      </Card>
    );
  }

  return <StoreSettingsForm store={context.store} />;
}
