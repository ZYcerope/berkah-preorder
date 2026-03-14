import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { roadmapSections } from "@/content/site-content";
import { PublicPageShell } from "@/features/content/components/public-page-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function RoadmapPage() {
  return (
    <PublicPageShell
      badge="Roadmap produk"
      eyebrow="Focus over feature bloat"
      title="Roadmap dibuat agar BerkahPreorder tumbuh terarah, bukan sekadar menumpuk fitur."
      description="Halaman ini menjelaskan prioritas realistis antara fondasi yang wajib stabil, fitur pertumbuhan yang penting, dan layer scale-up yang baru masuk setelah produk benar-benar matang."
      actions={
        <div className="grid gap-3 sm:grid-cols-2">
          <Button asChild size="lg">
            <Link href="/home">
              Lihat website utama
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/admin/setup">Buka seller setup</Link>
          </Button>
        </div>
      }
    >
      <div className="grid gap-4 xl:grid-cols-3">
        {roadmapSections.map((section) => (
          <Card key={section.title} className="overflow-hidden">
            <CardHeader className="space-y-3">
              <CardTitle>{section.title}</CardTitle>
              <p className="text-muted-foreground text-sm leading-7">
                {section.description}
              </p>
            </CardHeader>
            <CardContent>
              <ul className="grid gap-3 text-sm leading-7 text-slate-700">
                {section.items.map((item) => (
                  <li
                    key={item}
                    className="surface-muted rounded-[1.15rem] px-4 py-3"
                  >
                    {item}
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
