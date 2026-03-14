import type { OrderAggregate, StoreAggregate } from "@/services/db/contracts";

type TopProductInsight = {
  name: string;
  quantity: number;
  revenueCents: number;
};

type SlotUtilizationInsight = {
  id: string;
  label: string;
  utilizationPercent: number;
  reservedCount: number;
  capacity: number;
  status: string;
};

type DemandHeatmapCell = {
  hour: string;
  orderCount: number;
};

type BuyerSegmentInsight = {
  label: string;
  count: number;
  description: string;
};

type CampaignIdeaInsight = {
  name: string;
  channel: string;
  target: string;
  expectedLift: string;
};

type KitchenTaskInsight = {
  id: string;
  customerName: string;
  slotLabel: string;
  stage: "PREP" | "PACK" | "READY";
  priority: "High" | "Medium";
  items: string[];
};

type PackagingTaskInsight = {
  id: string;
  customerName: string;
  ticketCode: string;
  checklist: string[];
};

type ReferralInsight = {
  label: string;
  value: string;
  description: string;
};

type LoyaltyInsight = {
  label: string;
  value: string;
  description: string;
};

type ReviewHighlight = {
  name: string;
  role: string;
  quote: string;
};

export type CommerceInsights = {
  gmvCents: number;
  aovCents: number;
  conversionRate: number;
  pickupCompletionRate: number;
  repeatBuyerRate: number;
  uniqueBuyers: number;
  topProducts: TopProductInsight[];
  slotUtilization: SlotUtilizationInsight[];
  demandHeatmap: DemandHeatmapCell[];
  buyerSegments: BuyerSegmentInsight[];
  campaignIdeas: CampaignIdeaInsight[];
  kitchenTasks: KitchenTaskInsight[];
  packagingTasks: PackagingTaskInsight[];
  referralInsights: ReferralInsight[];
  loyaltyInsights: LoyaltyInsight[];
  reviewHighlights: ReviewHighlight[];
};

function formatSlotLabel(
  date: string,
  startTime: string,
  endTime?: string | null,
) {
  const timeLabel = endTime ? `${startTime} - ${endTime}` : startTime;
  return `${date} | ${timeLabel}`;
}

export function buildCommerceInsights(
  store: StoreAggregate,
  orders: OrderAggregate[],
): CommerceInsights {
  const paidLikeOrders = orders.filter((order) =>
    ["PAID", "READY", "PICKED_UP"].includes(order.status),
  );
  const uniqueBuyerMap = new Map<
    string,
    { orderCount: number; totalCents: number; lastStatus: string }
  >();

  for (const order of orders) {
    const key = order.customerWhatsapp;
    const current = uniqueBuyerMap.get(key) ?? {
      orderCount: 0,
      totalCents: 0,
      lastStatus: order.status,
    };
    uniqueBuyerMap.set(key, {
      orderCount: current.orderCount + 1,
      totalCents: current.totalCents + order.totalCents,
      lastStatus: order.status,
    });
  }

  const uniqueBuyers = uniqueBuyerMap.size;
  const repeatBuyers = [...uniqueBuyerMap.values()].filter(
    (buyer) => buyer.orderCount > 1,
  ).length;
  const highSpenderThreshold =
    uniqueBuyers > 0
      ? [...uniqueBuyerMap.values()].reduce(
          (sum, buyer) => sum + buyer.totalCents,
          0,
        ) / uniqueBuyers
      : 0;

  const productMap = new Map<string, TopProductInsight>();
  for (const order of paidLikeOrders) {
    for (const item of order.items) {
      const current = productMap.get(item.productId) ?? {
        name: item.nameSnapshot,
        quantity: 0,
        revenueCents: 0,
      };
      productMap.set(item.productId, {
        name: item.nameSnapshot,
        quantity: current.quantity + item.quantity,
        revenueCents:
          current.revenueCents + item.quantity * item.priceCentsSnapshot,
      });
    }
  }

  const demandByHour = new Map<string, number>();
  for (const order of orders) {
    const hour = order.slot?.startTime.slice(0, 2) ?? "00";
    demandByHour.set(hour, (demandByHour.get(hour) ?? 0) + 1);
  }

  const demandHeatmap = Array.from({ length: 8 }, (_, index) => {
    const hour = String(index + 14).padStart(2, "0");
    return {
      hour: `${hour}.00`,
      orderCount: demandByHour.get(hour) ?? 0,
    };
  });

  const slotUtilization = [...store.pickupSlots]
    .sort((a, b) =>
      `${a.date}-${a.startTime}`.localeCompare(`${b.date}-${b.startTime}`),
    )
    .slice(0, 8)
    .map((slot) => ({
      id: slot.id,
      label: formatSlotLabel(slot.date, slot.startTime, slot.endTime),
      utilizationPercent:
        slot.capacity > 0
          ? Math.round((slot.reservedCount / slot.capacity) * 100)
          : 0,
      reservedCount: slot.reservedCount,
      capacity: slot.capacity,
      status: slot.status,
    }));

  const kitchenTasks: KitchenTaskInsight[] = paidLikeOrders
    .slice(0, 6)
    .map((order) => ({
      id: order.id,
      customerName: order.customerName,
      slotLabel: order.slot
        ? formatSlotLabel(
            order.slot.date,
            order.slot.startTime,
            order.slot.endTime,
          )
        : "Tanpa slot",
      stage:
        order.status === "PAID"
          ? ("PREP" as const)
          : order.status === "READY"
            ? ("READY" as const)
            : ("PACK" as const),
      priority:
        order.status === "READY" || order.totalCents > 150_000
          ? ("High" as const)
          : ("Medium" as const),
      items: order.items.map(
        (item) => `${item.quantity}x ${item.nameSnapshot}`,
      ),
    }));

  const packagingTasks = paidLikeOrders.slice(0, 5).map((order) => ({
    id: order.id,
    customerName: order.customerName,
    ticketCode: order.ticket?.code ?? "Akan dibuat",
    checklist: [
      "Cek item lengkap",
      "Tempel label buyer",
      "Pastikan slot pickup sesuai",
    ],
  }));

  return {
    gmvCents: paidLikeOrders.reduce((sum, order) => sum + order.totalCents, 0),
    aovCents:
      paidLikeOrders.length > 0
        ? Math.round(
            paidLikeOrders.reduce((sum, order) => sum + order.totalCents, 0) /
              paidLikeOrders.length,
          )
        : 0,
    conversionRate:
      orders.length > 0
        ? Math.round((paidLikeOrders.length / orders.length) * 100)
        : 0,
    pickupCompletionRate:
      paidLikeOrders.length > 0
        ? Math.round(
            (orders.filter((order) => order.status === "PICKED_UP").length /
              paidLikeOrders.length) *
              100,
          )
        : 0,
    repeatBuyerRate:
      uniqueBuyers > 0 ? Math.round((repeatBuyers / uniqueBuyers) * 100) : 0,
    uniqueBuyers,
    topProducts: [...productMap.values()]
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5),
    slotUtilization,
    demandHeatmap,
    buyerSegments: [
      {
        label: "Buyer baru",
        count: [...uniqueBuyerMap.values()].filter(
          (buyer) => buyer.orderCount === 1,
        ).length,
        description: "Pertama kali order dan butuh trigger repeat purchase.",
      },
      {
        label: "Repeat buyer",
        count: repeatBuyers,
        description:
          "Sudah lebih dari satu kali order dan cocok masuk loyalty tier.",
      },
      {
        label: "High spender",
        count: [...uniqueBuyerMap.values()].filter(
          (buyer) =>
            buyer.totalCents >= highSpenderThreshold && buyer.totalCents > 0,
        ).length,
        description: "Buyer dengan nilai belanja di atas rerata toko.",
      },
      {
        label: "At risk",
        count: [...uniqueBuyerMap.values()].filter((buyer) =>
          ["UNPAID", "CANCELED"].includes(buyer.lastStatus),
        ).length,
        description: "Perlu disentuh dengan reminder atau penawaran ringan.",
      },
    ],
    campaignIdeas: [
      {
        name: "Happy Hour Menjelang Magrib",
        channel: "WhatsApp",
        target: "Buyer baru & cart abandoner",
        expectedLift: "+8% checkout rate",
      },
      {
        name: "Bundle Keluarga Ramadan",
        channel: "Microsite hero",
        target: "High spender",
        expectedLift: "+14% AOV",
      },
      {
        name: "Voucher Repeat Pickup",
        channel: "Push / banner order success",
        target: "Repeat buyer",
        expectedLift: "+11% repeat rate",
      },
    ],
    kitchenTasks,
    packagingTasks,
    referralInsights: [
      {
        label: "Referral share rate",
        value: `${Math.max(6, Math.round((repeatBuyers / Math.max(uniqueBuyers, 1)) * 22))}%`,
        description:
          "Persentase buyer yang berpotensi membagikan kode referral.",
      },
      {
        label: "Ambassador potensial",
        value: `${Math.max(2, repeatBuyers)}`,
        description: "Buyer loyal yang layak ditawari reward referral.",
      },
      {
        label: "Order dari komunitas",
        value: `${Math.max(1, Math.round(paidLikeOrders.length * 0.18))}`,
        description:
          "Estimasi kontribusi order dari jaringan komunitas Ramadhan.",
      },
    ],
    loyaltyInsights: [
      {
        label: "Poin aktif",
        value: `${Math.round(
          paidLikeOrders.reduce((sum, order) => sum + order.totalCents, 0) /
            10_000,
        )}`,
        description: "Simulasi poin loyalti yang beredar di buyer aktif.",
      },
      {
        label: "Buyer tier gold",
        value: `${Math.max(1, repeatBuyers)}`,
        description:
          "Buyer yang sudah cukup dekat untuk masuk tier loyalty tinggi.",
      },
      {
        label: "Reward pickup",
        value: `${Math.max(3, paidLikeOrders.length)}`,
        description:
          "Jumlah potensi reward yang bisa dipicu dari order tervalidasi.",
      },
    ],
    reviewHighlights: [
      {
        name: "Alya Pratama",
        role: "Verified buyer",
        quote:
          "Flow pickup rapi, makanannya datang hangat, dan QR membuat proses ambil cepat.",
      },
      {
        name: "Fajar Hidayat",
        role: "Repeat buyer",
        quote:
          "Saya lebih percaya preorder di sini karena slot pickup-nya jelas dan admin responsif.",
      },
      {
        name: "Nisa Putri",
        role: "Family order",
        quote:
          "Paket keluarga dan reminder pickup sangat membantu saat buka puasa bersama.",
      },
    ],
  };
}
