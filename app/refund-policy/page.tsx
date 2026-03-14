import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { refundPolicySections } from "@/content/site-content";
import { PublicPageShell } from "@/features/content/components/public-page-shell";

export default function RefundPolicyPage() {
  return (
    <PublicPageShell
      badge="Kebijakan refund"
      eyebrow="Trust & operations"
      title="Refund dan pembatalan dijelaskan dengan aturan yang mudah dipahami."
      description="Kebijakan ini membantu buyer dan seller memahami apa yang terjadi saat order dibatalkan, pembayaran sudah masuk, atau operasional seller mengalami gangguan."
    >
      <div className="grid gap-4 lg:grid-cols-3">
        {refundPolicySections.map((section) => (
          <Card key={section.title} className="overflow-hidden">
            <CardHeader className="space-y-3">
              <Badge variant="outline" className="w-fit">
                Refund policy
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
