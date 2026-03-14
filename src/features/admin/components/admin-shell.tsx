"use client";

import Link from "next/link";
import { useState } from "react";
import {
  CalendarClock,
  PanelLeft,
  ShieldCheck,
  TimerReset,
} from "lucide-react";
import { usePathname } from "next/navigation";

import { BrandMark } from "@/components/layout/brand-mark";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { cn } from "@/lib/utils";
import { AdminCommandPalette } from "@/features/admin/components/admin-command-palette";
import { AdminNotificationMenu } from "@/features/admin/components/admin-notification-menu";
import { adminNavigation } from "@/features/admin/config/navigation";
import { LogoutButton } from "@/features/admin/components/logout-button";
import type { AdminNotification } from "@/features/admin/lib/notifications";
import type { AdminSession } from "@/services/auth/token";

function NavigationList({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <nav className="grid gap-2">
      {adminNavigation.map((item) => {
        const isActive =
          pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "rounded-[1.35rem] border px-4 py-3 transition-all",
              isActive
                ? "border-primary/18 bg-primary text-primary-foreground shadow-[0_18px_34px_rgba(11,59,51,0.12)]"
                : "text-foreground hover:border-border border-transparent bg-white/70 hover:bg-white",
            )}
          >
            <div className="flex items-center gap-3">
              <span
                className={cn(
                  "inline-flex size-10 items-center justify-center rounded-2xl",
                  isActive
                    ? "bg-white/15"
                    : "bg-secondary text-secondary-foreground",
                )}
              >
                <item.icon className="size-5" aria-hidden="true" />
              </span>
              <span className="space-y-1">
                <span className="block text-sm font-semibold">
                  {item.label}
                </span>
                <span
                  className={cn(
                    "block text-xs leading-5",
                    isActive
                      ? "text-primary-foreground/80"
                      : "text-muted-foreground",
                  )}
                >
                  {item.description}
                </span>
              </span>
            </div>
          </Link>
        );
      })}
    </nav>
  );
}

export function AdminShell({
  session,
  notifications,
  children,
}: {
  session: AdminSession;
  notifications: AdminNotification[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const activeItem =
    adminNavigation.find(
      (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
    ) ?? adminNavigation[0];

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,rgba(251,248,241,0.95),rgba(244,238,227,0.92))]">
      <aside className="border-border/70 fixed inset-y-0 left-0 hidden w-80 border-r bg-white/78 px-5 py-6 backdrop-blur-xl lg:block">
        <div className="flex h-full flex-col gap-8">
          <BrandMark />

          <div className="surface-primary text-primary-foreground overflow-hidden p-5">
            <p className="eyebrow text-white/75">Seller workspace</p>
            <p className="font-display mt-3 text-2xl font-semibold tracking-[-0.03em] text-white">
              Operasional hari ini
            </p>
            <p className="text-primary-foreground/80 mt-2 text-sm leading-7">
              Fokus pada order aktif, bottleneck slot pickup, dan validasi tiket
              tanpa pindah konteks berulang.
            </p>
          </div>

          <NavigationList pathname={pathname} />

          <div className="grid gap-3">
            <div className="surface-muted rounded-[1.45rem] p-4">
              <div className="flex items-start gap-3">
                <ShieldCheck className="text-primary mt-0.5 size-4 shrink-0" />
                <div className="space-y-1">
                  <p className="text-foreground text-sm font-semibold">
                    Admin aktif
                  </p>
                  <p className="text-muted-foreground text-sm">
                    {session.fullName}
                  </p>
                  <p className="text-muted-foreground text-xs">
                    {session.email}
                  </p>
                </div>
              </div>
            </div>

            <div className="surface-muted text-muted-foreground rounded-[1.45rem] p-4 text-sm leading-6">
              Gunakan Rush Mode saat antrean pickup mulai padat agar seller bisa
              membaca order per slot secara cepat.
            </div>
          </div>
        </div>
      </aside>

      <div className="lg:pl-80">
        <header className="border-border/60 bg-background/84 sticky top-0 z-30 border-b backdrop-blur-xl">
          <div className="site-container flex min-h-18 items-center gap-4 py-4">
            <Drawer open={open} onOpenChange={setOpen}>
              <DrawerTrigger asChild className="lg:hidden">
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Buka navigasi admin"
                >
                  <PanelLeft className="size-4" aria-hidden="true" />
                </Button>
              </DrawerTrigger>
              <DrawerContent className="max-h-[88vh]">
                <DrawerHeader className="text-left">
                  <DrawerTitle>Navigasi Admin</DrawerTitle>
                </DrawerHeader>
                <div className="px-6 pb-6">
                  <NavigationList
                    pathname={pathname}
                    onNavigate={() => setOpen(false)}
                  />
                </div>
              </DrawerContent>
            </Drawer>

            <div className="min-w-0">
              <p className="text-primary text-sm font-medium tracking-[0.24em] uppercase">
                Seller dashboard
              </p>
              <h1 className="font-display truncate text-2xl font-semibold tracking-[-0.03em]">
                {activeItem.label}
              </h1>
              <p className="text-muted-foreground hidden text-sm md:block">
                {activeItem.description}
              </p>
            </div>

            <div className="ml-auto flex items-center gap-3">
              <div className="glass-strip hidden items-center gap-3 rounded-full px-3 py-2 lg:flex">
                <CalendarClock
                  className="text-primary size-4"
                  aria-hidden="true"
                />
                <span className="text-foreground/80 text-sm">
                  Dashboard seller aktif
                </span>
              </div>
              <AdminCommandPalette triggerClassName="hidden xl:inline-flex" />
              <AdminNotificationMenu notifications={notifications} />
              <Badge className="hidden sm:inline-flex">{session.role}</Badge>
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold">{session.fullName}</p>
                <p className="text-muted-foreground text-xs">{session.email}</p>
              </div>
              <LogoutButton />
            </div>
          </div>
        </header>

        <main className="site-container py-6">
          <div className="mb-6 grid gap-3 md:grid-cols-3">
            <div className="surface-card rounded-[1.35rem] p-4">
              <div className="flex items-start gap-3">
                <TimerReset className="text-primary mt-0.5 size-4 shrink-0" />
                <div className="space-y-1">
                  <p className="text-foreground text-sm font-semibold">
                    Alur real-time
                  </p>
                  <p className="text-muted-foreground text-sm leading-6">
                    Produk, slot, pembayaran, dan pickup berada dalam satu ritme
                    operasional.
                  </p>
                </div>
              </div>
            </div>
            <div className="surface-card rounded-[1.35rem] p-4">
              <div className="flex items-start gap-3">
                <ShieldCheck className="text-primary mt-0.5 size-4 shrink-0" />
                <div className="space-y-1">
                  <p className="text-foreground text-sm font-semibold">
                    Aksi aman
                  </p>
                  <p className="text-muted-foreground text-sm leading-6">
                    Validasi status dan pickup dibuat jelas untuk meminimalkan
                    kesalahan saat jam sibuk.
                  </p>
                </div>
              </div>
            </div>
            <div className="surface-card rounded-[1.35rem] p-4">
              <div className="flex items-start gap-3">
                <CalendarClock className="text-primary mt-0.5 size-4 shrink-0" />
                <div className="space-y-1">
                  <p className="text-foreground text-sm font-semibold">
                    Fokus per slot
                  </p>
                  <p className="text-muted-foreground text-sm leading-6">
                    Navigasi dibuat untuk membantu seller melihat volume pickup
                    secara lebih cepat.
                  </p>
                </div>
              </div>
            </div>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
