"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";

import { BrandMark } from "@/components/layout/brand-mark";
import { Button } from "@/components/ui/button";
import { appConfig } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="border-border/75 bg-background/72 sticky top-0 z-40 border-b backdrop-blur-xl">
      <div className="site-container flex h-18 items-center justify-between gap-4">
        <Link href="/home" aria-label={`${appConfig.name} home`}>
          <BrandMark />
        </Link>

        <nav className="glass-strip hidden items-center gap-1 rounded-full px-2 py-1.5 md:flex">
          {appConfig.navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-muted-foreground hover:text-foreground rounded-full px-4 py-2 text-sm font-semibold transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Button asChild variant="ghost" size="sm">
            <Link href="/login">Masuk Admin</Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/s/demo-ramadan">
              Coba Toko Demo
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>

        <Button
          type="button"
          variant="outline"
          size="icon"
          className="md:hidden"
          aria-label={mobileMenuOpen ? "Tutup menu" : "Buka menu"}
          onClick={() => setMobileMenuOpen((value) => !value)}
        >
          {mobileMenuOpen ? (
            <X className="size-5" aria-hidden="true" />
          ) : (
            <Menu className="size-5" aria-hidden="true" />
          )}
        </Button>
      </div>

      <div
        className={cn(
          "border-border/70 bg-background/86 overflow-hidden border-t backdrop-blur-xl transition-all duration-300 md:hidden",
          mobileMenuOpen ? "max-h-[28rem] opacity-100" : "max-h-0 opacity-0",
        )}
      >
        <div className="site-container py-4">
          <nav className="surface-card grid gap-1 p-3">
            {appConfig.navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="text-foreground hover:bg-secondary/58 rounded-[1.15rem] px-4 py-3 text-sm font-semibold transition-colors"
              >
                {item.label}
              </Link>
            ))}
            <div className="grid gap-2 px-1 pt-3">
              <Button asChild size="sm">
                <Link href="/s/demo-ramadan">
                  Coba Toko Demo
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link href="/login">Masuk Admin</Link>
              </Button>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}
