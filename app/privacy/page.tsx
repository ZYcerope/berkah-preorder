import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { privacySections } from "@/content/site-content";
import { PublicPageShell } from "@/features/content/components/public-page-shell";

export default function PrivacyPage() {
  return (
    <PublicPageShell
      badge="Kebijakan privasi"
      eyebrow="Data handling"
      title="Pengelolaan data buyer, seller, dan log operasional dijelaskan secara terbuka."
      description="Kebijakan privasi ini menjelaskan jenis data yang dikumpulkan, tujuan penggunaannya, dan bagaimana sistem berusaha membatasi paparan data sensitif."
    >
      <div className="grid gap-4 lg:grid-cols-3">
        {privacySections.map((section) => (
          <Card key={section.title} className="overflow-hidden">
            <CardHeader className="space-y-3">
              <Badge variant="outline" className="w-fit">
                Privacy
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
