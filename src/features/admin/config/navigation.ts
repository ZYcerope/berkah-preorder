import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  BadgeCheck,
  Bell,
  CalendarDays,
  ChefHat,
  LayoutGrid,
  Palette,
  Package,
  Sparkles,
  TrendingUp,
  QrCode,
  ReceiptText,
  Store,
} from "lucide-react";

export type AdminNavigationItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  description: string;
};

export const adminNavigation: AdminNavigationItem[] = [
  {
    href: "/admin",
    label: "Overview",
    icon: LayoutGrid,
    description: "Ringkasan operasional hari ini",
  },
  {
    href: "/admin/setup",
    label: "Setup",
    icon: BadgeCheck,
    description: "Checklist seller onboarding dan kesiapan go-live",
  },
  {
    href: "/admin/store",
    label: "Store",
    icon: Store,
    description: "Pengaturan identitas dan pickup",
  },
  {
    href: "/admin/themes",
    label: "Themes",
    icon: Palette,
    description: "Preview tone visual storefront dan brand atmosphere",
  },
  {
    href: "/admin/products",
    label: "Produk",
    icon: Package,
    description: "Kelola menu dan kuota harian",
  },
  {
    href: "/admin/slots",
    label: "Slot",
    icon: CalendarDays,
    description: "Jadwal pickup dan kapasitas",
  },
  {
    href: "/admin/orders",
    label: "Order",
    icon: ReceiptText,
    description: "Status pembayaran dan kesiapan pickup",
  },
  {
    href: "/admin/analytics",
    label: "Analytics",
    icon: BarChart3,
    description: "GMV, conversion, repeat buyer, dan utilitas slot",
  },
  {
    href: "/admin/growth",
    label: "Growth",
    icon: TrendingUp,
    description: "Promo, loyalty, CRM, dan campaign center",
  },
  {
    href: "/admin/notifications",
    label: "Alerts",
    icon: Bell,
    description: "Notification center untuk sinyal operasional penting",
  },
  {
    href: "/admin/kitchen",
    label: "Kitchen",
    icon: ChefHat,
    description: "Kitchen board, packaging, dan ritme operasional",
  },
  {
    href: "/admin/studio",
    label: "Studio AI",
    icon: Sparkles,
    description: "Copy assistant, image reference, dan bundle ideas",
  },
  {
    href: "/admin/pickup",
    label: "Pickup",
    icon: QrCode,
    description: "Scanner tiket dan fallback manual",
  },
];
