import { beforeEach, describe, expect, it } from "vitest";

import { buildAdminNotifications } from "@/features/admin/lib/notifications";
import {
  getStoreThemeById,
  storeThemePresets,
} from "@/features/admin/lib/store-theme-presets";
import { demoIds } from "@/services/db/demo/seed-data";
import { demoRepository } from "@/services/db/demo/repository";

const baseDate = new Date("2026-03-06T00:00:00.000Z");

describe("admin experience helpers", () => {
  beforeEach(async () => {
    await demoRepository.resetDemoData(baseDate);
  });

  it("builds seller notifications from store and order state", async () => {
    const store = await demoRepository.getStoreById(demoIds.storeId);
    const orders = await demoRepository.listOrdersByStoreId({
      storeId: demoIds.storeId,
    });

    expect(store).toBeTruthy();

    const notifications = buildAdminNotifications(store!, orders);

    expect(notifications).toHaveLength(5);
    expect(notifications.some((item) => item.href === "/admin/pickup")).toBe(
      true,
    );
    expect(notifications.some((item) => item.href === "/admin/themes")).toBe(
      true,
    );
  });

  it("falls back to the default storefront theme when the theme id is unknown", () => {
    const fallbackTheme = getStoreThemeById("unknown-theme");

    expect(fallbackTheme.id).toBe(storeThemePresets[0]?.id);
    expect(getStoreThemeById("night-market").id).toBe("night-market");
  });
});
