import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { termsSections } from "@/content/site-content";
import { PublicPageShell } from "@/features/content/components/public-page-shell";

export default function TermsPage() {
  return (
    <PublicPageShell
      badge="Syarat & ketentuan"
      eyebrow="Usage rules"
      title="Aturan penggunaan dibuat agar buyer, seller, dan platform bergerak dengan ekspektasi yang jelas."
      description="Halaman ini merangkum penggunaan akun, order, pembayaran, dan penggunaan aset gambar agar tidak ada asumsi yang merugikan buyer maupun seller."
    >
      <div className="grid gap-4 lg:grid-cols-3">
        {termsSections.map((section) => (
          <Card key={section.title} className="overflow-hidden">
            <CardHeader className="space-y-3">
              <Badge variant="outline" className="w-fit">
                Terms
              </Badge>
              <CardTitle>{section.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="text-muted-foreground grid gap-3 text-sm leading-7">
                {section.points.map((point) => (
                  <li key={point} className="surface-muted rounded-[1.2rem] p-3">
                    {point}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>
    </PublicPageShell>
  );
}
