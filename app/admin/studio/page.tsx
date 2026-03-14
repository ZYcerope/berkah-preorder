import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AiStudio } from "@/features/admin/components/ai-studio";
import { getAdminContext } from "@/features/admin/lib/get-admin-context";

export default async function AdminStudioPage() {
  const context = await getAdminContext();

  if (!context) {
    return (
      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>Store belum tersedia</CardTitle>
        </CardHeader>
        <CardContent className="text-muted-foreground text-sm">
          Seed data belum tersedia untuk halaman studio AI.
        </CardContent>
      </Card>
    );
  }

  return (
    <AiStudio
      storeName={context.store.name}
      products={context.store.products}
      orders={context.orders}
    />
  );
}
