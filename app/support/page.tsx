import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supportCategories } from "@/content/site-content";
import { PublicPageShell } from "@/features/content/components/public-page-shell";

export default function SupportPage() {
  return (
    <PublicPageShell
      badge="Pusat bantuan"
      eyebrow="Support operations"
      title="Semua jalur bantuan utama tersedia dalam satu pusat bantuan."
      description="Buyer, seller, dan operator bisa memilih jalur bantuan yang sesuai: FAQ, kontak, status sistem, atau onboarding setup dashboard."
      actions={
        <div className="grid gap-3 sm:grid-cols-2">
          <Button asChild size="lg">
            <Link href="/contact">Hubungi support</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/system-status">Lihat status sistem</Link>
          </Button>
        </div>
      }
    >
      <div className="grid gap-4 lg:grid-cols-3">
        {supportCategories.map((item) => (
          <Card key={item.title} className="overflow-hidden">
            <CardHeader className="space-y-3">
              <Badge variant="outline" className="w-fit">
                Support lane
              </Badge>
              <CardTitle>{item.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground text-sm leading-7">
                {item.description}
              </p>
              <Button asChild className="w-full">
                <Link href={item.href}>
                  Buka halaman
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </PublicPageShell>
  );
}
