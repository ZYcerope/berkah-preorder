import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { faqItems } from "@/content/site-content";
import { PublicPageShell } from "@/features/content/components/public-page-shell";

export default function FaqPage() {
  return (
    <PublicPageShell
      badge="FAQ"
      eyebrow="Buyer + seller support"
      title="Pertanyaan yang paling sering muncul dijawab dengan bahasa yang jelas."
      description="Halaman ini membantu buyer dan seller memahami alur order, payment, pickup, refund, hingga penggunaan image reference tanpa harus menebak sendiri."
      actions={
        <div className="grid gap-3 sm:grid-cols-2">
          <Button asChild size="lg">
            <Link href="/support">Buka pusat bantuan</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/contact">Hubungi tim support</Link>
          </Button>
        </div>
      }
    >
      <div className="grid gap-4 lg:grid-cols-2">
        {faqItems.map((item, index) => (
          <Card key={item.question} className="overflow-hidden">
            <CardHeader className="space-y-3">
              <Badge variant="outline" className="w-fit">
                FAQ {String(index + 1).padStart(2, "0")}
              </Badge>
              <CardTitle className="text-[1.2rem]">{item.question}</CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground text-sm leading-7">
              {item.answer}
            </CardContent>
          </Card>
        ))}
      </div>
    </PublicPageShell>
  );
}
