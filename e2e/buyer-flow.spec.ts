import { expect, test } from "@playwright/test";

test("buyer can create an order and complete demo payment", async ({
  page,
}) => {
  await page.goto("/s/demo-ramadan");
  await page.waitForLoadState("networkidle");

  await page
    .getByRole("button", { name: /tambah ke keranjang/i })
    .first()
    .click();
  await page.goto("/checkout?store=demo-ramadan");

  await page
    .getByRole("button")
    .filter({ hasText: /sisa kapasitas/i })
    .first()
    .click();
  await page.getByLabel("Nama").fill("Buyer Smoke");
  await page.getByLabel("WhatsApp").fill("6281234500000");
  await page.getByRole("button", { name: /buat order/i }).click();

  await expect(page).toHaveURL(/\/order\//);
  await page.getByRole("button", { name: /bayar sekarang/i }).click();

  await expect(page).toHaveURL(/\/pay\/demo\//);
  await page
    .getByRole("button", { name: /simulasikan pembayaran berhasil/i })
    .click();

  await expect(page).toHaveURL(/\/order\/.+\/success/);
  await expect(
    page.getByText(/pembayaran berhasil! tunjukkan qr ini saat pengambilan\./i),
  ).toBeVisible();
});
