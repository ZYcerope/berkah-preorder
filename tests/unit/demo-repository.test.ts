import { beforeEach, describe, expect, it } from "vitest";

import { demoIds } from "@/services/db/demo/seed-data";
import { demoRepository } from "@/services/db/demo/repository";

const baseDate = new Date("2026-03-06T00:00:00.000Z");

describe("demoRepository", () => {
  beforeEach(async () => {
    await demoRepository.resetDemoData(baseDate);
  });

  it("creates a pickup ticket only once for repeated paid webhook updates", async () => {
    await demoRepository.applyPaymentUpdate({
      orderId: demoIds.orders.unpaid,
      status: "PAID",
      rawPayload: { attempt: 1 },
    });
    const firstOrder = await demoRepository.getOrderById(demoIds.orders.unpaid);

    await demoRepository.applyPaymentUpdate({
      orderId: demoIds.orders.unpaid,
      status: "PAID",
      rawPayload: { attempt: 2 },
    });
    const secondOrder = await demoRepository.getOrderById(
      demoIds.orders.unpaid,
    );

    expect(firstOrder?.ticket?.code).toBeDefined();
    expect(secondOrder?.ticket?.code).toBe(firstOrder?.ticket?.code);
    expect(secondOrder?.status).toBe("PAID");
  });

  it("rejects checkout when the selected slot is already full", async () => {
    await expect(
      demoRepository.createOrder({
        storeId: demoIds.storeId,
        slotId: demoIds.slots.dayOne1630,
        customerName: "Smoke Buyer",
        customerWhatsapp: "6281200000000",
        notes: null,
        items: [
          {
            productId: demoIds.products.takjil,
            quantity: 1,
          },
        ],
      }),
    ).rejects.toMatchObject({
      code: "SLOT_FULL",
    });
  });

  it("generates slots across a date range for admin scheduling", async () => {
    const slots = await demoRepository.generatePickupSlots({
      storeId: demoIds.storeId,
      startDate: "2026-03-09",
      endDate: "2026-03-10",
      startTime: "18:00",
      endTime: "19:00",
      intervalMinutes: 30,
      capacity: 7,
    });

    expect(slots).toHaveLength(4);
    expect(slots[0]?.startTime).toBe("18:00");

    const store = await demoRepository.getStoreById(demoIds.storeId);

    expect(
      store?.pickupSlots.some(
        (slot) =>
          slot.date === "2026-03-10" &&
          slot.startTime === "18:30" &&
          slot.capacity === 7,
      ),
    ).toBe(true);
  });

  it("marks pickup as used and stays idempotent on repeated scans", async () => {
    const firstAttempt = await demoRepository.verifyPickup({
      code: "BP-24002",
    });
    const secondAttempt = await demoRepository.verifyPickup({
      qrPayload: "bp:ticket:BP-24002",
    });

    expect(firstAttempt.alreadyUsed).toBe(false);
    expect(firstAttempt.order.status).toBe("PICKED_UP");
    expect(firstAttempt.order.ticket?.usedAt).toBeTruthy();
    expect(secondAttempt.alreadyUsed).toBe(true);
    expect(secondAttempt.order.status).toBe("PICKED_UP");
  });
});
