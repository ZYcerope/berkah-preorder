import type { OrderAggregate, StoreAggregate } from "@/services/db/contracts";

export type SetupChecklistItem = {
  id: "profile" | "branding" | "catalog" | "slots" | "payments" | "launch";
  title: string;
  description: string;
  completed: boolean;
  href: string;
  actionLabel: string;
  statusLabel: string;
};

export function buildSetupChecklist({
  store,
  orders,
}: {
  store: StoreAggregate;
  orders: OrderAggregate[];
}) {
  const activeProducts = store.products.filter((product) => product.isActive);
  const openSlots = store.pickupSlots.filter((slot) => slot.status === "OPEN");
  const paidOrders = orders.filter(
    (order) =>
      order.payment?.status === "PAID" ||
      ["PAID", "READY", "PICKED_UP"].includes(order.status),
  );
  const ticketedOrders = orders.filter((order) => order.ticket);

  const items: SetupChecklistItem[] = [
    {
      id: "profile",
      title: "Lengkapi profil toko",
      description:
        "Nama brand, deskripsi, alamat pickup, WhatsApp, dan instruksi pengambilan harus terisi rapi.",
      completed: [
        store.name,
        store.description,
        store.address,
        store.whatsapp,
        store.pickupInstructions,
      ].every((value) => value.trim().length > 0),
      href: "/admin/store",
      actionLabel: "Rapikan profil",
      statusLabel: "Identitas publik",
    },
    {
      id: "branding",
      title: "Pasang visual storefront",
      description:
        "Banner dan tone visual membantu microsite terlihat meyakinkan saat dibagikan ke buyer.",
      completed: Boolean(store.bannerUrl),
      href: "/admin/store",
      actionLabel: "Atur banner",
      statusLabel: "Branding",
    },
    {
      id: "catalog",
      title: "Siapkan katalog aktif",
      description:
        "Seller idealnya menyiapkan minimal tiga menu aktif agar buyer punya pilihan yang cukup.",
      completed: activeProducts.length >= 3,
      href: "/admin/products",
      actionLabel: "Kelola produk",
      statusLabel: `${activeProducts.length} menu aktif`,
    },
    {
      id: "slots",
      title: "Buka slot pickup",
      description:
        "Slot terbuka dibutuhkan agar checkout buyer tidak berhenti di tengah jalan.",
      completed: openSlots.length >= 3,
      href: "/admin/slots",
      actionLabel: "Atur slot",
      statusLabel: `${openSlots.length} slot terbuka`,
    },
    {
      id: "payments",
      title: "Validasi payment flow",
      description:
        "Pastikan setidaknya satu order berbayar masuk agar QR ticket dan webhook flow tervalidasi.",
      completed: paidOrders.length >= 1 && ticketedOrders.length >= 1,
      href: "/admin/orders",
      actionLabel: "Cek order berbayar",
      statusLabel: `${paidOrders.length} order tervalidasi`,
    },
    {
      id: "launch",
      title: "Aktifkan toko untuk buyer",
      description:
        "Microsite publik hanya terasa siap dipakai jika status toko aktif dan buyer bisa melihat menu.",
      completed: store.isActive,
      href: `/s/${store.slug}`,
      actionLabel: "Preview microsite",
      statusLabel: store.isActive ? "Store aktif" : "Belum aktif",
    },
  ];

  const completedCount = items.filter((item) => item.completed).length;
  const totalCount = items.length;
  const progress = Math.round((completedCount / totalCount) * 100);
  const nextAction =
    items.find((item) => !item.completed) ?? items[items.length - 1]!;

  return {
    items,
    completedCount,
    totalCount,
    progress,
    nextAction,
  };
}
