import type { OrderAggregate, StoreAggregate } from "@/services/db/contracts";

export type AdminNotification = {
  id: string;
  title: string;
  description: string;
  severity: "info" | "warning" | "success";
  href: string;
  actionLabel: string;
  timeLabel: string;
};

export function buildAdminNotifications(
  store: StoreAggregate,
  orders: OrderAggregate[],
) {
  const unpaidOrders = orders.filter((order) => order.status === "UNPAID");
  const readyOrders = orders.filter((order) => order.status === "READY");
  const highValueOrders = orders.filter((order) => order.totalCents >= 150_000);
  const crowdedSlots = store.pickupSlots
    .filter((slot) => slot.capacity > 0)
    .map((slot) => ({
      ...slot,
      utilization: Math.round((slot.reservedCount / slot.capacity) * 100),
    }))
    .filter((slot) => slot.utilization >= 75)
    .sort((left, right) => right.utilization - left.utilization);

  const notifications: AdminNotification[] = [
    {
      id: "ready-pickup",
      title: `${readyOrders.length} order siap pickup`,
      description:
        readyOrders.length > 0
          ? "Tiket sudah bisa diverifikasi. Buka scanner pickup sebelum slot terdekat mulai ramai."
          : "Belum ada order READY saat ini, tetapi lane pickup tetap dipantau.",
      severity: readyOrders.length > 0 ? "success" : "info",
      href: "/admin/pickup",
      actionLabel: "Buka pickup",
      timeLabel: "Sekarang",
    },
    {
      id: "slot-pressure",
      title:
        crowdedSlots.length > 0
          ? `${crowdedSlots[0]?.utilization}% utilitas di slot terpadat`
          : "Slot masih longgar",
      description:
        crowdedSlots.length > 0
          ? "Pertimbangkan Rush Mode dan packaging prep lebih awal untuk slot dengan tekanan tertinggi."
          : "Belum ada slot yang melewati ambang kepadatan 75%.",
      severity: crowdedSlots.length > 0 ? "warning" : "info",
      href: "/admin/orders",
      actionLabel: "Lihat Rush Mode",
      timeLabel: "Hari ini",
    },
    {
      id: "payment-watch",
      title: `${unpaidOrders.length} order menunggu pembayaran`,
      description:
        unpaidOrders.length > 0
          ? "Pantau buyer yang belum menyelesaikan pembayaran agar slot tidak terblokir terlalu lama."
          : "Semua order aktif saat ini sudah masuk flow pembayaran atau pickup.",
      severity: unpaidOrders.length > 0 ? "warning" : "success",
      href: "/admin/orders",
      actionLabel: "Pantau order",
      timeLabel: "Auto-monitor",
    },
    {
      id: "brand-preview",
      title: "Storefront siap dipoles",
      description:
        "Gunakan theme preview dan image studio untuk membuat microsite lebih terasa branded sebelum dibagikan.",
      severity: "info",
      href: "/admin/themes",
      actionLabel: "Buka themes",
      timeLabel: "Update baru",
    },
    {
      id: "high-value",
      title: `${highValueOrders.length} order bernilai tinggi`,
      description:
        highValueOrders.length > 0
          ? "Buyer high-value cocok masuk follow-up loyalty, bundling keluarga, atau service prioritization."
          : "Belum ada order high-value yang perlu diprioritaskan saat ini.",
      severity: highValueOrders.length > 0 ? "success" : "info",
      href: "/admin/analytics",
      actionLabel: "Lihat analytics",
      timeLabel: "Insight",
    },
  ];

  return notifications;
}
