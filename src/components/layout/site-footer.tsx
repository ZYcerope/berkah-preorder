import Link from "next/link";

import { BrandMark } from "@/components/layout/brand-mark";
import { Badge } from "@/components/ui/badge";
import { footerLinkGroups, footerTrustPoints } from "@/content/site-content";
import { appConfig } from "@/lib/constants";

export function SiteFooter() {
  return (
    <footer className="pt-18 pb-10">
      <div className="site-container">
        <div className="surface-elevated ornament-stars grid gap-8 px-6 py-8 sm:px-8 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="space-y-4">
            <BrandMark />
            <Badge variant="outline" className="w-fit">
              Ramadan commerce infrastructure
            </Badge>
            <p className="body-text text-muted-foreground max-w-xl text-sm leading-7">
              {appConfig.shortDescription} Dibangun untuk seller yang ingin
              terlihat premium di depan buyer, tetapi tetap efisien saat jam
              pickup mulai padat.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-[1.15fr_0.85fr]">
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {footerLinkGroups.map((group) => (
                <div key={group.title} className="space-y-3">
                  <p className="eyebrow">{group.title}</p>
                  <div className="text-muted-foreground grid gap-2 text-sm">
                    {group.links.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="hover:text-foreground transition-colors"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              <p className="eyebrow">Trust layer</p>
              <div className="text-muted-foreground grid gap-2 text-sm leading-6">
                {footerTrustPoints.map((point) => (
                  <p key={point}>{point}</p>
                ))}
              </div>
            </div>
          </div>

          <div className="premium-divider lg:col-span-2" />

          <div className="text-muted-foreground flex flex-col gap-2 text-sm lg:col-span-2 lg:flex-row lg:items-center lg:justify-between">
            <p>
              © 2026 {appConfig.name}. Dibuat untuk pengalaman preorder yang
              lebih tenang, rapi, dan kredibel.
            </p>
            <p>
              Buyer flow, payment, pickup, dan seller ops dalam satu sistem.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
