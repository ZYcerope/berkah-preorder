import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { systemStatusItems } from "@/content/site-content";
import { PublicPageShell } from "@/features/content/components/public-page-shell";

export default function SystemStatusPage() {
  return (
    <PublicPageShell
      badge="Status sistem"
      eyebrow="Operational readiness"
      title="Status layanan utama dipublikasikan agar pengguna tahu apa yang sedang berjalan normal."
      description="Halaman ini membantu support dan pengguna memisahkan gangguan sistem dari kesalahan input atau isu operasional lokal."
    >
      <div className="grid gap-4 lg:grid-cols-2">
        {systemStatusItems.map((item) => (
          <Card key={item.title} className="overflow-hidden">
            <CardHeader className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <CardTitle>{item.title}</CardTitle>
                <Badge
                  variant={
                    item.status === "Operational" ? "success" : "warning"
                  }
                >
                  {item.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="text-muted-foreground text-sm leading-7">
              {item.description}
            </CardContent>
          </Card>
        ))}
      </div>
    </PublicPageShell>
  );
}
