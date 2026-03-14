import { addDays, format } from "date-fns";

import { resetRegisteredAdminAccounts } from "@/services/auth/account-registry";
import { resetCaptchaChallenges } from "@/services/auth/captcha";
import {
  adminOrderStatusSchema,
  createProductSchema,
  pickupVerificationSchema,
  slotGeneratorSchema,
  storeSettingsSchema,
  updateProductSchema,
} from "@/lib/validation/admin";
import type {
  ApplyPaymentUpdateInput,
  CreateProductInput,
  DatabaseRepository,
  GeneratePickupSlotsInput,
  ListOrdersOptions,
  OrderAggregate,
  StoreAggregate,
  UpdateOrderStatusInput,
  UpdateProductInput,
  UpdateStoreInput,
  UpsertPaymentInput,
  VerifyPickupInput,
  VerifyPickupResult,
} from "@/services/db/contracts";
import {
  readDemoDatabase,
  resetDemoDatabase,
  withDemoDatabaseWrite,
} from "@/services/db/demo/database";
import { RepositoryError } from "@/services/db/errors";
import {
  createOrderInputSchema,
  type DemoDatabase,
  type PaymentStatus,
  type PickupSlot,
  type Product,
  type Store,
} from "@/services/db/types";

function nowIso() {
  return new Date().toISOString();
}

function compareSlots(
  a: { date: string; startTime: string },
  b: { date: string; startTime: string },
) {
  return `${a.date}T${a.startTime}`.localeCompare(`${b.date}T${b.startTime}`);
}

function compareProducts(a: Product, b: Product) {
  if (a.isActive !== b.isActive) {
    return a.isActive ? -1 : 1;
  }

  return a.name.localeCompare(b.name);
}

function compareOrders(a: OrderAggregate, b: OrderAggregate) {
  if (a.slot && b.slot) {
    const slotCompare = compareSlots(a.slot, b.slot);

    if (slotCompare !== 0) {
      return slotCompare;
    }
  }

  return a.createdAt.localeCompare(b.createdAt);
}

function hydrateOrder(db: DemoDatabase, orderId: string) {
  const order = db.orders.find((item) => item.id === orderId);

  if (!order) {
    return null;
  }

  return {
    ...order,
    items: db.orderItems.filter((item) => item.orderId === order.id),
    payment:
      db.payments.find((payment) => payment.orderId === order.id) ?? null,
    ticket:
      db.pickupTickets.find((ticket) => ticket.orderId === order.id) ?? null,
    slot: db.pickupSlots.find((slot) => slot.id === order.slotId) ?? null,
    store: db.stores.find((store) => store.id === order.storeId) ?? null,
  };
}

function hydrateStore(
  db: DemoDatabase,
  store: Store,
  options?: {
    publicView?: boolean;
  },
) {
  const publicView = options?.publicView ?? false;

  if (publicView && !store.isActive) {
    return null;
  }

  const aggregate: StoreAggregate = {
    ...store,
    products: db.products
      .filter(
        (product) =>
          product.storeId === store.id && (!publicView || product.isActive),
      )
      .sort(compareProducts),
    pickupSlots: db.pickupSlots
      .filter((slot) => slot.storeId === store.id)
      .sort(compareSlots),
  };

  return aggregate;
}

function calculateReservedQuantityForProduct(
  db: DemoDatabase,
  productId: string,
  slotDate: string,
) {
  const slotIdsOnDate = new Set(
    db.pickupSlots
      .filter((slot) => slot.date === slotDate)
      .map((slot) => slot.id),
  );

  const activeOrderIds = new Set(
    db.orders
      .filter(
        (order) =>
          order.status !== "CANCELED" && slotIdsOnDate.has(order.slotId),
      )
      .map((order) => order.id),
  );

  return db.orderItems
    .filter(
      (item) =>
        item.productId === productId && activeOrderIds.has(item.orderId),
    )
    .reduce((total, item) => total + item.quantity, 0);
}

function generateTicketCode(db: DemoDatabase, orderId: string) {
  let candidate = `BP-${orderId.replace(/-/g, "").slice(0, 6).toUpperCase()}`;

  if (!db.pickupTickets.some((ticket) => ticket.code === candidate)) {
    return candidate;
  }

  candidate = `BP-${crypto.randomUUID().replace(/-/g, "").slice(0, 6).toUpperCase()}`;
  return candidate;
}

function shouldReleaseReservation(status: PaymentStatus) {
  return status === "FAILED" || status === "EXPIRED";
}

function normalizeOptionalText(value?: string | null) {
  const normalized = value?.trim() ?? "";
  return normalized.length ? normalized : null;
}

function normalizeSlug(value: string) {
  return value.trim().toLowerCase();
}

function ensureStore(db: DemoDatabase, storeId: string) {
  const store = db.stores.find((item) => item.id === storeId);

  if (!store) {
    throw new RepositoryError(
      "Toko admin tidak ditemukan.",
      "STORE_NOT_FOUND",
      404,
    );
  }

  return store;
}

function ensureProduct(db: DemoDatabase, productId: string) {
  const product = db.products.find((item) => item.id === productId);

  if (!product) {
    throw new RepositoryError(
      "Menu tidak ditemukan.",
      "PRODUCT_NOT_FOUND",
      404,
    );
  }

  return product;
}

function syncSlotStatus(slot: PickupSlot) {
  if (slot.status === "CLOSED") {
    return;
  }

  slot.status = slot.reservedCount >= slot.capacity ? "FULL" : "OPEN";
}

function releaseSlotReservation(slot: PickupSlot, updatedAt: string) {
  if (slot.reservedCount > 0) {
    slot.reservedCount -= 1;
  }

  slot.updatedAt = updatedAt;
  syncSlotStatus(slot);
}

function toMinutes(value: string) {
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
}

function toTimeLabel(totalMinutes: number) {
  const hours = Math.floor(totalMinutes / 60)
    .toString()
    .padStart(2, "0");
  const minutes = (totalMinutes % 60).toString().padStart(2, "0");
  return `${hours}:${minutes}`;
}

function findTicket(
  db: DemoDatabase,
  input: VerifyPickupInput,
): {
  ticket: DemoDatabase["pickupTickets"][number];
  matchedBy: "code" | "qrPayload";
} | null {
  const code = input.code?.trim();
  const qrPayload = input.qrPayload?.trim();
  const derivedCode =
    qrPayload && qrPayload.startsWith("bp:ticket:")
      ? qrPayload.slice("bp:ticket:".length)
      : undefined;

  if (code) {
    const ticket = db.pickupTickets.find((item) => item.code === code);

    if (ticket) {
      return {
        ticket,
        matchedBy: "code",
      };
    }
  }

  if (qrPayload) {
    const ticket = db.pickupTickets.find(
      (item) => item.qrPayload === qrPayload || item.code === derivedCode,
    );

    if (ticket) {
      return {
        ticket,
        matchedBy: "qrPayload",
      };
    }
  }

  return null;
}

export const demoRepository: DatabaseRepository = {
  async listStores() {
    const db = await readDemoDatabase();

    return [...db.stores].sort((left, right) =>
      left.name.localeCompare(right.name),
    );
  },

  async getStoreBySlug(slug) {
    const db = await readDemoDatabase();
    const store = db.stores.find((item) => item.slug === slug);

    if (!store) {
      return null;
    }

    return hydrateStore(db, store, { publicView: true });
  },

  async getStoreById(storeId) {
    const db = await readDemoDatabase();
    const store = db.stores.find((item) => item.id === storeId);

    if (!store) {
      return null;
    }

    return hydrateStore(db, store);
  },

  async listProductsByStoreId(storeId) {
    const db = await readDemoDatabase();

    return db.products
      .filter((product) => product.storeId === storeId)
      .sort(compareProducts);
  },

  async listPickupSlotsByStoreId(storeId, date) {
    const db = await readDemoDatabase();

    return db.pickupSlots
      .filter(
        (slot) => slot.storeId === storeId && (!date || slot.date === date),
      )
      .sort(compareSlots);
  },

  async listOrdersByStoreId({ storeId, status }: ListOrdersOptions) {
    const db = await readDemoDatabase();

    return db.orders
      .filter(
        (order) =>
          order.storeId === storeId && (!status || order.status === status),
      )
      .map<OrderAggregate>((order) => hydrateOrder(db, order.id)!)
      .sort(compareOrders);
  },

  async getOrderById(orderId) {
    const db = await readDemoDatabase();
    return hydrateOrder(db, orderId);
  },

  async createOrder(input) {
    const parsed = createOrderInputSchema.parse(input);
    const mergedItems = Array.from(
      parsed.items.reduce<Map<string, number>>((map, item) => {
        map.set(item.productId, (map.get(item.productId) ?? 0) + item.quantity);
        return map;
      }, new Map()),
    ).map(([productId, quantity]) => ({
      productId,
      quantity,
    }));

    if (!mergedItems.length) {
      throw new RepositoryError(
        "Keranjang masih kosong. Tambahkan menu dulu ya.",
        "EMPTY_CART",
        400,
      );
    }

    return withDemoDatabaseWrite(async (db) => {
      const store = db.stores.find(
        (item) => item.id === parsed.storeId && item.isActive,
      );

      if (!store) {
        throw new RepositoryError(
          "Store tidak ditemukan atau sedang tidak aktif.",
          "STORE_NOT_FOUND",
          404,
        );
      }

      const slot = db.pickupSlots.find(
        (item) => item.id === parsed.slotId && item.storeId === store.id,
      );

      if (!slot) {
        throw new RepositoryError(
          "Slot pickup tidak ditemukan.",
          "SLOT_NOT_FOUND",
          404,
        );
      }

      if (slot.status === "CLOSED") {
        throw new RepositoryError(
          "Slot pickup ini sudah ditutup.",
          "SLOT_CLOSED",
          409,
        );
      }

      if (slot.reservedCount >= slot.capacity) {
        throw new RepositoryError(
          "Slot ini sudah penuh. Pilih jam lain.",
          "SLOT_FULL",
          409,
        );
      }

      const normalizedItems = mergedItems.map((item) => {
        const product = db.products.find(
          (candidate) =>
            candidate.id === item.productId &&
            candidate.storeId === store.id &&
            candidate.isActive,
        );

        if (!product) {
          throw new RepositoryError(
            "Salah satu produk tidak tersedia.",
            "PRODUCT_NOT_FOUND",
            404,
          );
        }

        const reservedQuantity = calculateReservedQuantityForProduct(
          db,
          product.id,
          slot.date,
        );
        const remainingQuota = product.dailyQuota - reservedQuantity;

        if (remainingQuota < item.quantity) {
          throw new RepositoryError(
            `Stok ${product.name} untuk tanggal ini tidak mencukupi.`,
            "PRODUCT_UNAVAILABLE",
            409,
          );
        }

        return {
          product,
          quantity: item.quantity,
        };
      });

      const createdAt = nowIso();
      const orderId = crypto.randomUUID();
      const orderItems = normalizedItems.map((entry) => ({
        id: crypto.randomUUID(),
        orderId,
        productId: entry.product.id,
        nameSnapshot: entry.product.name,
        priceCentsSnapshot: entry.product.priceCents,
        quantity: entry.quantity,
      }));
      const totalCents = orderItems.reduce(
        (total, item) => total + item.priceCentsSnapshot * item.quantity,
        0,
      );

      db.orders.push({
        id: orderId,
        storeId: store.id,
        slotId: slot.id,
        customerName: parsed.customerName,
        customerWhatsapp: parsed.customerWhatsapp,
        notes: parsed.notes ?? null,
        totalCents,
        status: "UNPAID",
        createdAt,
        updatedAt: createdAt,
      });
      db.orderItems.push(...orderItems);

      slot.reservedCount += 1;
      slot.updatedAt = createdAt;
      syncSlotStatus(slot);

      return hydrateOrder(db, orderId)!;
    });
  },

  async upsertPayment(input: UpsertPaymentInput) {
    return withDemoDatabaseWrite(async (db) => {
      const order = db.orders.find((item) => item.id === input.orderId);

      if (!order) {
        throw new RepositoryError(
          "Order tidak ditemukan untuk pembayaran ini.",
          "ORDER_NOT_FOUND",
          404,
        );
      }

      const updatedAt = nowIso();
      const payment = db.payments.find(
        (item) => item.orderId === input.orderId,
      );

      if (payment) {
        payment.provider = input.provider;
        payment.providerPaymentId = input.providerPaymentId;
        payment.paymentUrl = input.paymentUrl;
        payment.status = input.status;
        payment.rawPayload = input.rawPayload;
        payment.updatedAt = updatedAt;
      } else {
        db.payments.push({
          id: crypto.randomUUID(),
          orderId: input.orderId,
          provider: input.provider,
          providerPaymentId: input.providerPaymentId,
          paymentUrl: input.paymentUrl,
          status: input.status,
          rawPayload: input.rawPayload,
          createdAt: updatedAt,
          updatedAt,
        });
      }

      return hydrateOrder(db, input.orderId)!;
    });
  },

  async applyPaymentUpdate(input: ApplyPaymentUpdateInput) {
    return withDemoDatabaseWrite(async (db) => {
      const payment = db.payments.find(
        (item) =>
          item.providerPaymentId === input.providerPaymentId ||
          item.orderId === input.orderId,
      );

      if (!payment) {
        return null;
      }

      const order = db.orders.find((item) => item.id === payment.orderId);

      if (!order) {
        return null;
      }

      const updatedAt = nowIso();
      payment.status = input.status;
      payment.rawPayload = input.rawPayload;
      payment.updatedAt = updatedAt;

      if (shouldReleaseReservation(input.status) && order.status === "UNPAID") {
        const slot = db.pickupSlots.find((item) => item.id === order.slotId);

        if (slot) {
          releaseSlotReservation(slot, updatedAt);
        }

        order.status = "CANCELED";
        order.updatedAt = updatedAt;
      }

      if (
        input.status === "PAID" &&
        ["UNPAID", "PAID"].includes(order.status)
      ) {
        order.status = "PAID";
        order.updatedAt = updatedAt;

        const existingTicket = db.pickupTickets.find(
          (ticket) => ticket.orderId === order.id,
        );

        if (!existingTicket) {
          const code = generateTicketCode(db, order.id);
          db.pickupTickets.push({
            id: crypto.randomUUID(),
            orderId: order.id,
            code,
            qrPayload: `bp:ticket:${code}`,
            usedAt: null,
            createdAt: updatedAt,
          });
        }
      }

      return hydrateOrder(db, order.id);
    });
  },

  async updateStore(input: UpdateStoreInput) {
    const parsed = storeSettingsSchema.parse(input);

    return withDemoDatabaseWrite(async (db) => {
      const store = ensureStore(db, parsed.storeId);
      const normalizedSlug = normalizeSlug(parsed.slug);
      const conflictingStore = db.stores.find(
        (item) => item.slug === normalizedSlug && item.id !== store.id,
      );

      if (conflictingStore) {
        throw new RepositoryError(
          "Slug toko sudah dipakai. Gunakan slug lain.",
          "STORE_SLUG_CONFLICT",
          409,
        );
      }

      const updatedAt = nowIso();
      store.name = parsed.name;
      store.slug = normalizedSlug;
      store.description = parsed.description;
      store.address = parsed.address;
      store.pickupInstructions = parsed.pickupInstructions;
      store.whatsapp = parsed.whatsapp;
      store.bannerUrl = normalizeOptionalText(parsed.bannerUrl);
      store.isActive = parsed.isActive;
      store.updatedAt = updatedAt;

      return hydrateStore(db, store)!;
    });
  },

  async createProduct(input: CreateProductInput) {
    const parsed = createProductSchema.parse(input);

    return withDemoDatabaseWrite(async (db) => {
      const store = ensureStore(db, parsed.storeId);
      const createdAt = nowIso();
      const product: Product = {
        id: crypto.randomUUID(),
        storeId: store.id,
        name: parsed.name,
        description: parsed.description,
        priceCents: parsed.priceCents,
        imageUrl: normalizeOptionalText(parsed.imageUrl),
        dailyQuota: parsed.dailyQuota,
        isActive: parsed.isActive,
        createdAt,
        updatedAt: createdAt,
      };

      db.products.push(product);
      return product;
    });
  },

  async updateProduct(input: UpdateProductInput) {
    const parsed = updateProductSchema.parse(input);

    return withDemoDatabaseWrite(async (db) => {
      const store = ensureStore(db, parsed.storeId);
      const product = ensureProduct(db, parsed.productId);

      if (product.storeId !== store.id) {
        throw new RepositoryError(
          "Menu tidak terhubung ke toko aktif.",
          "PRODUCT_NOT_FOUND",
          404,
        );
      }

      product.name = parsed.name;
      product.description = parsed.description;
      product.priceCents = parsed.priceCents;
      product.imageUrl = normalizeOptionalText(parsed.imageUrl);
      product.dailyQuota = parsed.dailyQuota;
      product.isActive = parsed.isActive;
      product.updatedAt = nowIso();

      return { ...product };
    });
  },

  async deleteProduct(productId: string) {
    return withDemoDatabaseWrite(async (db) => {
      const productIndex = db.products.findIndex(
        (item) => item.id === productId,
      );

      if (productIndex === -1) {
        throw new RepositoryError(
          "Menu tidak ditemukan.",
          "PRODUCT_NOT_FOUND",
          404,
        );
      }

      const product = db.products[productIndex]!;
      const hasOrderHistory = db.orderItems.some(
        (item) => item.productId === product.id,
      );

      if (hasOrderHistory) {
        product.isActive = false;
        product.updatedAt = nowIso();
        return { ...product };
      }

      const [removedProduct] = db.products.splice(productIndex, 1);
      return removedProduct!;
    });
  },

  async generatePickupSlots(input: GeneratePickupSlotsInput) {
    const parsed = slotGeneratorSchema.parse(input);

    return withDemoDatabaseWrite(async (db) => {
      const store = ensureStore(db, parsed.storeId);
      const updatedAt = nowIso();
      const generatedSlots: PickupSlot[] = [];
      const startMinutes = toMinutes(parsed.startTime);
      const endMinutes = toMinutes(parsed.endTime);
      const totalDays =
        Math.floor(
          (new Date(`${parsed.endDate}T00:00:00`).getTime() -
            new Date(`${parsed.startDate}T00:00:00`).getTime()) /
            86_400_000,
        ) + 1;

      if (totalDays > 31) {
        throw new RepositoryError(
          "Generator slot dibatasi maksimal 31 hari agar tetap aman dikelola.",
          "SLOT_RANGE_TOO_LARGE",
          400,
        );
      }

      for (
        let cursor = new Date(`${parsed.startDate}T00:00:00`);
        cursor <= new Date(`${parsed.endDate}T00:00:00`);
        cursor = addDays(cursor, 1)
      ) {
        const dateLabel = format(cursor, "yyyy-MM-dd");

        for (
          let slotStartMinutes = startMinutes;
          slotStartMinutes + parsed.intervalMinutes <= endMinutes;
          slotStartMinutes += parsed.intervalMinutes
        ) {
          const slotStart = toTimeLabel(slotStartMinutes);
          const slotEnd = toTimeLabel(
            slotStartMinutes + parsed.intervalMinutes,
          );
          const existingSlot = db.pickupSlots.find(
            (item) =>
              item.storeId === store.id &&
              item.date === dateLabel &&
              item.startTime === slotStart,
          );

          if (existingSlot) {
            existingSlot.endTime = slotEnd;
            existingSlot.capacity = Math.max(
              existingSlot.reservedCount,
              parsed.capacity,
            );
            existingSlot.updatedAt = updatedAt;
            syncSlotStatus(existingSlot);
            generatedSlots.push({ ...existingSlot });
            continue;
          }

          const slot: PickupSlot = {
            id: crypto.randomUUID(),
            storeId: store.id,
            date: dateLabel,
            startTime: slotStart,
            endTime: slotEnd,
            capacity: parsed.capacity,
            reservedCount: 0,
            status: "OPEN",
            createdAt: updatedAt,
            updatedAt,
          };

          db.pickupSlots.push(slot);
          generatedSlots.push(slot);
        }
      }

      return generatedSlots.sort(compareSlots);
    });
  },

  async updateOrderStatus(input: UpdateOrderStatusInput) {
    const parsed = adminOrderStatusSchema
      .extend({
        orderId: createOrderInputSchema.shape.storeId,
      })
      .parse(input);

    return withDemoDatabaseWrite(async (db) => {
      const order = db.orders.find((item) => item.id === parsed.orderId);

      if (!order) {
        throw new RepositoryError(
          "Order tidak ditemukan.",
          "ORDER_NOT_FOUND",
          404,
        );
      }

      const updatedAt = nowIso();
      const ticket = db.pickupTickets.find((item) => item.orderId === order.id);

      if (parsed.status === "READY") {
        if (order.status === "READY") {
          return hydrateOrder(db, order.id)!;
        }

        if (order.status !== "PAID") {
          throw new RepositoryError(
            "Order hanya bisa ditandai siap setelah pembayaran valid.",
            "INVALID_ORDER_TRANSITION",
            409,
          );
        }

        order.status = "READY";
        order.updatedAt = updatedAt;
        return hydrateOrder(db, order.id)!;
      }

      if (parsed.status === "PICKED_UP") {
        if (order.status === "PICKED_UP") {
          return hydrateOrder(db, order.id)!;
        }

        if (!["PAID", "READY"].includes(order.status) || !ticket) {
          throw new RepositoryError(
            "Order belum siap diverifikasi untuk pickup.",
            "INVALID_ORDER_TRANSITION",
            409,
          );
        }

        ticket.usedAt = ticket.usedAt ?? updatedAt;
        order.status = "PICKED_UP";
        order.updatedAt = updatedAt;
        return hydrateOrder(db, order.id)!;
      }

      if (order.status === "PICKED_UP") {
        throw new RepositoryError(
          "Order yang sudah diambil tidak bisa dibatalkan.",
          "INVALID_ORDER_TRANSITION",
          409,
        );
      }

      if (order.status === "CANCELED") {
        return hydrateOrder(db, order.id)!;
      }

      const slot = db.pickupSlots.find((item) => item.id === order.slotId);

      if (slot) {
        releaseSlotReservation(slot, updatedAt);
      }

      order.status = "CANCELED";
      order.updatedAt = updatedAt;
      return hydrateOrder(db, order.id)!;
    });
  },

  async verifyPickup(input: VerifyPickupInput): Promise<VerifyPickupResult> {
    const parsed = pickupVerificationSchema.parse(input);

    return withDemoDatabaseWrite(async (db) => {
      const matchedTicket = findTicket(db, parsed);

      if (!matchedTicket) {
        throw new RepositoryError(
          "Tiket pickup tidak ditemukan. Cek lagi kode atau hasil scan QR.",
          "TICKET_NOT_FOUND",
          404,
        );
      }

      const order = db.orders.find(
        (item) => item.id === matchedTicket.ticket.orderId,
      );

      if (!order) {
        throw new RepositoryError(
          "Order untuk tiket ini tidak ditemukan.",
          "ORDER_NOT_FOUND",
          404,
        );
      }

      if (order.status === "CANCELED") {
        throw new RepositoryError(
          "Order ini sudah dibatalkan sehingga tiket tidak bisa dipakai.",
          "INVALID_ORDER_TRANSITION",
          409,
        );
      }

      if (order.status === "UNPAID") {
        throw new RepositoryError(
          "Pembayaran order ini belum tervalidasi.",
          "INVALID_ORDER_TRANSITION",
          409,
        );
      }

      if (order.status === "PICKED_UP" || matchedTicket.ticket.usedAt) {
        return {
          order: hydrateOrder(db, order.id)!,
          alreadyUsed: true,
          matchedBy: matchedTicket.matchedBy,
        };
      }

      matchedTicket.ticket.usedAt = nowIso();
      order.status = "PICKED_UP";
      order.updatedAt = matchedTicket.ticket.usedAt;

      return {
        order: hydrateOrder(db, order.id)!,
        alreadyUsed: false,
        matchedBy: matchedTicket.matchedBy,
      };
    });
  },

  async resetDemoData(baseDate) {
    await resetDemoDatabase(baseDate);
    await resetRegisteredAdminAccounts();
    await resetCaptchaChallenges();
  },
};
