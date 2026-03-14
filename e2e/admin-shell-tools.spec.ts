import { expect, test } from "@playwright/test";

import { signInAsDemoAdmin } from "./helpers/auth";

test("admin shell tools open quick search and notification center", async ({
  page,
}) => {
  await page.goto("/login?redirectTo=/admin");

  await signInAsDemoAdmin(page);

  await expect(page).toHaveURL(/\/admin$/);

  await page.getByRole("button", { name: /quick search/i }).click();
  await expect(
    page.getByPlaceholder(/cari halaman admin, pickup, analytics/i),
  ).toBeVisible();

  await page
    .getByPlaceholder(/cari halaman admin, pickup, analytics/i)
    .fill("themes");
  await page
    .getByRole("button", { name: /themes/i })
    .first()
    .click();

  await expect(page).toHaveURL(/\/admin\/themes$/);

  await page.getByRole("button", { name: /buka notification center/i }).click();
  await expect(page.getByText(/buka semua notifikasi/i)).toBeVisible();
  await page.getByText(/buka semua notifikasi/i).click();

  await expect(page).toHaveURL(/\/admin\/notifications$/);
});
