import { describe, expect, it } from "vitest";

import { createDemoDatabase, demoIds } from "@/services/db/demo/seed-data";

describe("createDemoDatabase", () => {
  it("creates consistent seeded data for the demo store", () => {
    const db = createDemoDatabase(new Date("2026-03-06T00:00:00.000Z"));

    expect(db.stores[0]?.slug).toBe("demo-ramadan");
    expect(db.products).toHaveLength(3);
    expect(db.orders).toHaveLength(3);
    expect(
      db.pickupSlots.find((slot) => slot.id === demoIds.slots.dayOne1630)
        ?.status,
    ).toBe("FULL");
  });
});
