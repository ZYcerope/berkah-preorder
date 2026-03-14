"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { adminNavigation } from "@/features/admin/config/navigation";

const quickActions = [
  {
    label: "Buka pickup scanner",
    description: "Masuk ke scanner QR dan kode manual untuk jam pickup sibuk.",
    href: "/admin/pickup",
  },
  {
    label: "Buka store preview",
    description: "Lihat storefront publik yang akan dilihat buyer.",
    href: "/s/demo-ramadan",
  },
  {
    label: "Buka system status",
    description: "Cek status layanan dan trust layer publik.",
    href: "/system-status",
  },
] as const;

type AdminCommandPaletteProps = {
  triggerClassName?: string;
};

export function AdminCommandPalette({
  triggerClassName,
}: AdminCommandPaletteProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const isK = event.key.toLowerCase() === "k";

      if ((event.metaKey || event.ctrlKey) && isK) {
        event.preventDefault();
        setOpen(true);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const items = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const merged = [
      ...adminNavigation.map((item) => ({
        label: item.label,
        description: item.description,
        href: item.href,
        source: "Navigasi",
      })),
      ...quickActions.map((item) => ({
        ...item,
        source: "Quick action",
      })),
    ];

    if (!normalized) {
      return merged;
    }

    return merged.filter((item) =>
      [item.label, item.description, item.href]
        .join(" ")
        .toLowerCase()
        .includes(normalized),
    );
  }, [query]);

  const handleSelect = (href: string) => {
    setOpen(false);
    setQuery("");
    router.push(href);
  };

  return (
    <>
      <Button
        type="button"
        variant="outline"
        className={triggerClassName}
        onClick={() => setOpen(true)}
      >
        <Search className="size-4" aria-hidden="true" />
        Quick search
        <span className="border-border bg-secondary/80 ml-1 rounded-full border px-2 py-0.5 text-[0.65rem] font-semibold tracking-[0.08em] uppercase">
          Ctrl K
        </span>
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="w-[min(100%-1.5rem,42rem)] rounded-[1.8rem] border-none bg-transparent p-0 shadow-none">
          <div className="surface-elevated overflow-hidden p-4 md:p-5">
            <DialogHeader className="sr-only">
              <DialogTitle>Command palette admin</DialogTitle>
            </DialogHeader>

            <div className="relative">
              <Search
                className="text-muted-foreground absolute top-1/2 left-4 size-4 -translate-y-1/2"
                aria-hidden="true"
              />
              <Input
                autoFocus
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari halaman admin, pickup, analytics, atau store preview"
                className="h-13 rounded-[1.35rem] pl-11"
              />
            </div>

            <div className="mt-4 max-h-[22rem] space-y-2 overflow-y-auto pr-1">
              {items.length > 0 ? (
                items.map((item) => (
                  <button
                    key={`${item.source}-${item.href}`}
                    type="button"
                    onClick={() => handleSelect(item.href)}
                    className="surface-muted hover:border-primary/16 flex w-full items-center justify-between gap-4 rounded-[1.25rem] border border-transparent px-4 py-3 text-left transition-all hover:bg-white"
                  >
                    <div className="space-y-1">
                      <p className="text-foreground text-sm font-semibold">
                        {item.label}
                      </p>
                      <p className="text-muted-foreground text-sm leading-6">
                        {item.description}
                      </p>
                    </div>
                    <div className="space-y-1 text-right">
                      <p className="text-primary text-xs font-semibold tracking-[0.14em] uppercase">
                        {item.source}
                      </p>
                      <span className="text-muted-foreground inline-flex items-center gap-1 text-xs">
                        Buka
                        <ArrowRight className="size-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </button>
                ))
              ) : (
                <div className="surface-muted rounded-[1.25rem] px-4 py-5 text-sm">
                  <p className="text-foreground font-semibold">
                    Tidak ada hasil untuk pencarian ini.
                  </p>
                  <p className="text-muted-foreground mt-2 leading-6">
                    Coba kata kunci lain seperti order, pickup, analytics,
                    store, atau preview.
                  </p>
                </div>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
