import { expect, test } from "@playwright/test";

import { signInAsDemoAdmin } from "./helpers/auth";

test("admin routes require login and allow demo sign-in", async ({ page }) => {
  await page.goto("/admin");

  await expect(page).toHaveURL(/\/login/);
  await expect(
    page.getByRole("heading", { name: /masuk ke akun/i }),
  ).toBeVisible();
  await expect(page.getByRole("tab", { name: /^masuk$/i })).toBeVisible();

  await signInAsDemoAdmin(page);

  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByRole("heading", { name: /overview/i })).toBeVisible();
});

test("new user can sign up from the login page and enter the dashboard", async ({
  page,
}) => {
  await page.goto("/login");

  await page.getByRole("tab", { name: /^daftar$/i }).click();
  await page.locator("#signup-full-name").fill("Seller Signup");
  await page
    .locator("#signup-email")
    .fill("seller.signup@berkahpreorder.local");
  await page.locator("#signup-password").fill("Berkah2026");
  await page.locator("#signup-confirm-password").fill("Berkah2026");
  await page.getByRole("button", { name: /buat akun/i }).click();

  await expect(page).toHaveURL(/\/admin\/setup$/);
  await expect(
    page.getByRole("banner").getByText("Seller Signup"),
  ).toBeVisible();
  await expect(
    page.getByRole("banner").getByText("seller.signup@berkahpreorder.local"),
  ).toBeVisible();
});
