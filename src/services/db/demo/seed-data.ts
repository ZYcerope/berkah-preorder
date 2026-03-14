import { addDays, format } from "date-fns";

import {
  demoDatabaseSchema,
  type DemoDatabase,
  type OrderItem,
  type PickupSlot,
} from "@/services/db/types";

const demoIds = {
  adminProfileId: "11111111-1111-4111-8111-111111111111",
  storeId: "22222222-2222-4222-8222-222222222222",
  products: {
    takjil: "33333333-3333-4333-8333-333333333331",
    kebuli: "33333333-3333-4333-8333-333333333332",
    soup: "33333333-3333-4333-8333-333333333333",
  },
  slots: {
    dayOne1630: "44444444-4444-4444-8444-444444444431",
    dayOne1700: "44444444-4444-4444-8444-444444444432",
    dayOne1730: "44444444-4444-4444-8444-444444444433",
    dayTwo1630: "44444444-4444-4444-8444-444444444434",
    dayTwo1700: "44444444-4444-4444-8444-444444444435",
    dayTwo1730: "44444444-4444-4444-8444-444444444436",
  },
  orders: {
    paid: "55555555-5555-4555-8555-555555555551",
    unpaid: "55555555-5555-4555-8555-555555555552",
    ready: "55555555-5555-4555-8555-555555555553",
  },
  orderItems: {
    paidA: "66666666-6666-4666-8666-666666666661",
    paidB: "66666666-6666-4666-8666-666666666662",
    unpaidA: "66666666-6666-4666-8666-666666666663",
    readyA: "66666666-6666-4666-8666-666666666664",
    readyB: "66666666-6666-4666-8666-666666666665",
  },
  payments: {
    paid: "77777777-7777-4777-8777-777777777771",
    unpaid: "77777777-7777-4777-8777-777777777772",
    ready: "77777777-7777-4777-8777-777777777773",
  },
  tickets: {
    paid: "88888888-8888-4888-8888-888888888881",
    ready: "88888888-8888-4888-8888-888888888882",
  },
} as const;

function isoNow(baseDate: Date, minuteOffset = 0) {
  return new Date(baseDate.getTime() + minuteOffset * 60_000).toISOString();
}

function asDate(value: Date) {
  return format(value, "yyyy-MM-dd");
}

function asTime(hour: number, minute: number) {
  return `${hour.toString().padStart(2, "0")}:${minute
    .toString()
    .padStart(2, "0")}`;
}

function buildSlot(
  id: string,
  storeId: string,
  date: Date,
  startHour: number,
  startMinute: number,
  endHour: number,
  endMinute: number,
  capacity: number,
  reservedCount: number,
  baseDate: Date,
): PickupSlot {
  return {
    id,
    storeId,
    date: asDate(date),
    startTime: asTime(startHour, startMinute),
    endTime: asTime(endHour, endMinute),
    capacity,
    reservedCount,
    status: reservedCount >= capacity ? "FULL" : "OPEN",
    createdAt: isoNow(baseDate, 3),
    updatedAt: isoNow(baseDate, 3),
  };
}

function sumOrderItems(items: OrderItem[]) {
  return items.reduce(
    (total, item) => total + item.priceCentsSnapshot * item.quantity,
    0,
  );
}

export function createDemoDatabase(baseDate = new Date()): DemoDatabase {
  const dayOne = addDays(baseDate, 1);
  const dayTwo = addDays(baseDate, 2);

  const paidItems: OrderItem[] = [
    {
      id: demoIds.orderItems.paidA,
      orderId: demoIds.orders.paid,
      productId: demoIds.products.takjil,
      nameSnapshot: "Paket Takjil Harmoni",
      priceCentsSnapshot: 2_800_000,
      quantity: 1,
    },
    {
      id: demoIds.orderItems.paidB,
      orderId: demoIds.orders.paid,
      productId: demoIds.products.soup,
      nameSnapshot: "Kurma & Soup Bundle",
      priceCentsSnapshot: 2_100_000,
      quantity: 1,
    },
  ];

  const unpaidItems: OrderItem[] = [
    {
      id: demoIds.orderItems.unpaidA,
      orderId: demoIds.orders.unpaid,
      productId: demoIds.products.kebuli,
      nameSnapshot: "Rice Bowl Kebuli Premium",
      priceCentsSnapshot: 3_500_000,
      quantity: 2,
    },
  ];

  const readyItems: OrderItem[] = [
    {
      id: demoIds.orderItems.readyA,
      orderId: demoIds.orders.ready,
      productId: demoIds.products.takjil,
      nameSnapshot: "Paket Takjil Harmoni",
      priceCentsSnapshot: 2_800_000,
      quantity: 1,
    },
    {
      id: demoIds.orderItems.readyB,
      orderId: demoIds.orders.ready,
      productId: demoIds.products.kebuli,
      nameSnapshot: "Rice Bowl Kebuli Premium",
      priceCentsSnapshot: 3_500_000,
      quantity: 1,
    },
  ];

  return demoDatabaseSchema.parse({
    profiles: [
      {
        id: demoIds.adminProfileId,
        email: "admin@berkahpreorder.local",
        fullName: "Admin Berkah",
        role: "ADMIN",
        createdAt: isoNow(baseDate, 0),
        updatedAt: isoNow(baseDate, 0),
      },
    ],
    stores: [
      {
        id: demoIds.storeId,
        ownerUserId: demoIds.adminProfileId,
        name: "Takjil Berkah Senja",
        slug: "demo-ramadan",
        description:
          "Preorder takjil dan menu berbuka untuk pickup terjadwal dengan alur yang rapi.",
        address: "Jl. Cempaka No. 18, Jakarta Selatan",
        pickupInstructions:
          "Tunjukkan QR ticket ke admin pickup. Harap datang 5 menit sebelum slot berakhir.",
        whatsapp: "6281234567890",
        bannerUrl: null,
        isActive: true,
        createdAt: isoNow(baseDate, 1),
        updatedAt: isoNow(baseDate, 1),
      },
    ],
    products: [
      {
        id: demoIds.products.takjil,
        storeId: demoIds.storeId,
        name: "Paket Takjil Harmoni",
        priceCents: 2_800_000,
        description:
          "Kolak, kurma, air mineral, dan snack gurih untuk 1 orang.",
        imageUrl: null,
        dailyQuota: 40,
        isActive: true,
        createdAt: isoNow(baseDate, 2),
        updatedAt: isoNow(baseDate, 2),
      },
      {
        id: demoIds.products.kebuli,
        storeId: demoIds.storeId,
        name: "Rice Bowl Kebuli Premium",
        priceCents: 3_500_000,
        description:
          "Porsi kenyang dengan nasi kebuli, ayam rempah, dan sambal kurma.",
        imageUrl: null,
        dailyQuota: 24,
        isActive: true,
        createdAt: isoNow(baseDate, 2),
        updatedAt: isoNow(baseDate, 2),
      },
      {
        id: demoIds.products.soup,
        storeId: demoIds.storeId,
        name: "Kurma & Soup Bundle",
        priceCents: 2_100_000,
        description: "Paket ringan untuk sahur atau tambahan takjil keluarga.",
        imageUrl: null,
        dailyQuota: 30,
        isActive: true,
        createdAt: isoNow(baseDate, 2),
        updatedAt: isoNow(baseDate, 2),
      },
    ],
    pickupSlots: [
      buildSlot(
        demoIds.slots.dayOne1630,
        demoIds.storeId,
        dayOne,
        16,
        30,
        16,
        45,
        2,
        2,
        baseDate,
      ),
      buildSlot(
        demoIds.slots.dayOne1700,
        demoIds.storeId,
        dayOne,
        17,
        0,
        17,
        15,
        6,
        1,
        baseDate,
      ),
      buildSlot(
        demoIds.slots.dayOne1730,
        demoIds.storeId,
        dayOne,
        17,
        30,
        17,
        45,
        8,
        0,
        baseDate,
      ),
      buildSlot(
        demoIds.slots.dayTwo1630,
        demoIds.storeId,
        dayTwo,
        16,
        30,
        16,
        45,
        5,
        0,
        baseDate,
      ),
      buildSlot(
        demoIds.slots.dayTwo1700,
        demoIds.storeId,
        dayTwo,
        17,
        0,
        17,
        15,
        5,
        0,
        baseDate,
      ),
      buildSlot(
        demoIds.slots.dayTwo1730,
        demoIds.storeId,
        dayTwo,
        17,
        30,
        17,
        45,
        5,
        0,
        baseDate,
      ),
    ],
    orders: [
      {
        id: demoIds.orders.paid,
        storeId: demoIds.storeId,
        slotId: demoIds.slots.dayOne1630,
        customerName: "Alya Pratama",
        customerWhatsapp: "6281234000001",
        notes: "Tolong siapkan tanpa sambal.",
        totalCents: sumOrderItems(paidItems),
        status: "PAID",
        createdAt: isoNow(baseDate, 10),
        updatedAt: isoNow(baseDate, 14),
      },
      {
        id: demoIds.orders.unpaid,
        storeId: demoIds.storeId,
        slotId: demoIds.slots.dayOne1630,
        customerName: "Fajar Hidayat",
        customerWhatsapp: "6281234000002",
        notes: "Pickup diwakilkan rekan kantor.",
        totalCents: sumOrderItems(unpaidItems),
        status: "UNPAID",
        createdAt: isoNow(baseDate, 20),
        updatedAt: isoNow(baseDate, 21),
      },
      {
        id: demoIds.orders.ready,
        storeId: demoIds.storeId,
        slotId: demoIds.slots.dayOne1700,
        customerName: "Nisa Putri",
        customerWhatsapp: "6281234000003",
        notes: null,
        totalCents: sumOrderItems(readyItems),
        status: "READY",
        createdAt: isoNow(baseDate, 30),
        updatedAt: isoNow(baseDate, 35),
      },
    ],
    orderItems: [...paidItems, ...unpaidItems, ...readyItems],
    payments: [
      {
        id: demoIds.payments.paid,
        orderId: demoIds.orders.paid,
        provider: "MAYAR",
        providerPaymentId: "mayar-demo-paid-0001",
        paymentUrl: "https://pay.mayar.example/demo-paid-0001",
        status: "PAID",
        rawPayload: { orderId: demoIds.orders.paid, status: "paid" },
        createdAt: isoNow(baseDate, 11),
        updatedAt: isoNow(baseDate, 14),
      },
      {
        id: demoIds.payments.unpaid,
        orderId: demoIds.orders.unpaid,
        provider: "MAYAR",
        providerPaymentId: "mayar-demo-pending-0002",
        paymentUrl: "https://pay.mayar.example/demo-pending-0002",
        status: "PENDING",
        rawPayload: { orderId: demoIds.orders.unpaid, status: "pending" },
        createdAt: isoNow(baseDate, 20),
        updatedAt: isoNow(baseDate, 21),
      },
      {
        id: demoIds.payments.ready,
        orderId: demoIds.orders.ready,
        provider: "MAYAR",
        providerPaymentId: "mayar-demo-paid-0003",
        paymentUrl: "https://pay.mayar.example/demo-paid-0003",
        status: "PAID",
        rawPayload: { orderId: demoIds.orders.ready, status: "paid" },
        createdAt: isoNow(baseDate, 31),
        updatedAt: isoNow(baseDate, 33),
      },
    ],
    pickupTickets: [
      {
        id: demoIds.tickets.paid,
        orderId: demoIds.orders.paid,
        code: "BP-24001",
        qrPayload: "bp:ticket:BP-24001",
        usedAt: null,
        createdAt: isoNow(baseDate, 15),
      },
      {
        id: demoIds.tickets.ready,
        orderId: demoIds.orders.ready,
        code: "BP-24002",
        qrPayload: "bp:ticket:BP-24002",
        usedAt: null,
        createdAt: isoNow(baseDate, 34),
      },
    ],
  });
}

export { demoIds };
