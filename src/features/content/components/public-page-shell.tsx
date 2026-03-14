import type { ReactNode } from "react";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { Badge } from "@/components/ui/badge";

type PublicPageShellProps = {
  badge: string;
  title: string;
  description: string;
  eyebrow?: string;
  actions?: ReactNode;
  children: ReactNode;
};

export function PublicPageShell({
  badge,
  title,
  description,
  eyebrow,
  actions,
  children,
}: PublicPageShellProps) {
  return (
    <div className="bg-warm-gradient">
      <SiteHeader />
      <main className="site-container py-8 md:py-10">
        <section className="hero-shell overflow-hidden p-6 md:p-8">
          <div className="grid gap-6 xl:grid-cols-[1.04fr_0.96fr] xl:items-end">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <Badge variant="accent">{badge}</Badge>
                {eyebrow ? <Badge variant="outline">{eyebrow}</Badge> : null}
              </div>
              <div className="space-y-3">
                <h1 className="font-display text-foreground text-4xl font-semibold tracking-[-0.05em] text-balance md:text-5xl">
                  {title}
                </h1>
                <p className="text-foreground/72 max-w-3xl text-base leading-8">
                  {description}
                </p>
              </div>
            </div>
            {actions ? <div className="xl:justify-self-end">{actions}</div> : null}
          </div>
        </section>

        <div className="mt-8 space-y-6">{children}</div>
      </main>
      <SiteFooter />
    </div>
  );
}
