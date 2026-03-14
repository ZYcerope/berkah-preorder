import type { LucideIcon } from "lucide-react";
import {
  BadgeCheck,
  Clock3,
  LayoutDashboard,
  QrCode,
  ShieldCheck,
  Sparkles,
  Store,
  Wallet,
} from "lucide-react";

export const appConfig = {
  name: "BerkahPreorder",
  description:
    "Microsite preorder Ramadan untuk UMKM: slot pickup rapi, pembayaran Mayar, dan dashboard operasional yang siap dipakai.",
  shortDescription:
    "Preorder takjil yang terlihat premium, terasa rapi, dan tetap simpel dioperasikan.",
  navigation: [
    { label: "Website", href: "/home" },
    { label: "Jelajahi", href: "/discover" },
    { label: "Keunggulan", href: "/home#keunggulan" },
    { label: "FAQ", href: "/faq" },
    { label: "Bantuan", href: "/support" },
    { label: "Masuk Admin", href: "/login" },
  ],
} as const;

export type IconFeature = {
  title: string;
  description: string;
  icon: LucideIcon;
};

export const trustBadges: IconFeature[] = [
  {
    title: "Pembayaran aman",
    description:
      "Pembayaran terintegrasi dan siap dikonfirmasi otomatis lewat webhook.",
    icon: ShieldCheck,
  },
  {
    title: "Slot pickup terjadwal",
    description:
      "Pilih jam ambil yang masih tersedia, tanpa rebutan slot di akhir.",
    icon: Clock3,
  },
  {
    title: "QR pickup tanpa antre",
    description:
      "Tiket pickup bisa dipindai cepat dari halaman sukses pembayaran.",
    icon: QrCode,
  },
];

export const featureCards: IconFeature[] = [
  {
    title: "Microsite siap jual",
    description:
      "Halaman toko publik yang fokus konversi, mobile-first, dan terasa seperti SaaS premium.",
    icon: Store,
  },
  {
    title: "Operasional lebih tenang",
    description:
      "Dashboard admin merangkum produk, slot, pembayaran, dan pickup dalam satu alur kerja.",
    icon: LayoutDashboard,
  },
  {
    title: "Checkout lebih yakin",
    description:
      "Stepper checkout memandu buyer dari keranjang, pemilihan slot, sampai menuju pembayaran.",
    icon: Sparkles,
  },
  {
    title: "Mayar adapter terpisah",
    description:
      "Integrasi pembayaran diisolasi ke service layer agar idempotent, aman, dan mudah diganti.",
    icon: Wallet,
  },
  {
    title: "Validasi ketat",
    description:
      "Form dan API berbasis Zod untuk menjaga stock, slot, dan input user tetap konsisten.",
    icon: BadgeCheck,
  },
  {
    title: "Siap untuk rush mode",
    description:
      "Order admin akan bisa dikelompokkan berdasarkan slot agar jam sibuk tetap terkontrol.",
    icon: Clock3,
  },
];

export const previewStats = [
  {
    label: "UMKM onboard",
    value: "48+",
    hint: "Seller bisa mengatur store, menu, dan slot pickup tanpa ribet.",
  },
  {
    label: "Pickup tepat waktu",
    value: "96%",
    hint: "Order dibagi rapi per slot dengan ticket QR yang mudah diverifikasi.",
  },
  {
    label: "Waktu admin hemat",
    value: "3x",
    hint: "Dari rekap manual ke dashboard yang fokus operasional harian.",
  },
];

export const workflowSteps = [
  {
    step: "01",
    title: "Buyer pilih menu",
    description:
      "Pelanggan membuka microsite toko, melihat menu, lalu menyusun keranjang.",
  },
  {
    step: "02",
    title: "Tentukan slot pickup",
    description:
      "Sistem menampilkan kapasitas tersisa per slot agar tidak terjadi overbooking.",
  },
  {
    step: "03",
    title: "Bayar lewat Mayar",
    description:
      "Order dibuat sebagai UNPAID, lalu buyer diarahkan ke halaman pembayaran provider.",
  },
  {
    step: "04",
    title: "Pickup dengan tiket QR",
    description:
      "Setelah pembayaran tervalidasi, buyer menerima tiket pickup yang siap dipindai.",
  },
];

export const mockQueue = [
  {
    slot: "16:30",
    orderCount: 12,
    status: "Rush Mode",
  },
  {
    slot: "17:00",
    orderCount: 8,
    status: "Siap diproses",
  },
  {
    slot: "17:30",
    orderCount: 4,
    status: "Masih longgar",
  },
];
