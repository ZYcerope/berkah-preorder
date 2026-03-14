import { expect, test } from "@playwright/test";

test("gateway page renders and links to the main website", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", {
      name: /masuk ke berkahpreorder dengan arah yang jelas/i,
    }),
  ).toBeVisible();

  await expect(
    page.getByRole("link", { name: /buka website utama/i }).first(),
  ).toBeVisible();
});
