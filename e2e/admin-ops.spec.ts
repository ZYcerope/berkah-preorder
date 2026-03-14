import { expect, test } from "@playwright/test";

import { signInAsDemoAdmin } from "./helpers/auth";

test("admin can manage products, generate slots, and verify pickup", async ({
  page,
}) => {
  await page.goto("/login");
  await signInAsDemoAdmin(page);
  await expect(page).toHaveURL(/\/admin$/);

  await page.goto("/admin/products");
  await page.getByRole("button", { name: /tambah menu/i }).click();
  await page.getByLabel("Nama menu").fill("Es Timun Suri Smoke");
  await page
    .getByLabel("Deskripsi")
    .fill("Minuman segar untuk pengujian smoke admin operasional.");
  await page.getByLabel("Harga (rupiah)").fill("18000");
  await page.getByLabel("Kuota harian").fill("18");
  await page
    .getByRole("button", { name: /tambah menu/i })
    .last()
    .click();
  await expect(page.getByText("Es Timun Suri Smoke")).toBeVisible();

  await page.goto("/admin/slots");
  await page.getByLabel("Tanggal mulai").fill("2026-03-09");
  await page.getByLabel("Tanggal akhir").fill("2026-03-09");
  await page.getByLabel("Jam mulai").fill("18:00");
  await page.getByLabel("Jam selesai").fill("19:00");
  await page.getByLabel("Interval (menit)").fill("30");
  await page.getByLabel("Kapasitas per slot").fill("7");
  await page.getByRole("button", { name: /generate slot/i }).click();
  await expect(page.getByText(/18\.00 - 18\.30/i).first()).toBeVisible();

  await page.goto("/admin/pickup");
  await page.getByLabel("Kode pickup").fill("BP-24001");
  await page.getByRole("button", { name: /verifikasi pickup/i }).click();
  await expect(
    page.getByText(/pickup berhasil diverifikasi/i).first(),
  ).toBeVisible();
  await expect(page.getByText("Alya Pratama").first()).toBeVisible();

  await page.getByRole("link", { name: /buka detail order/i }).click();
  await expect(page).toHaveURL(/\/admin\/orders\/.+/);
  await expect(page.getByText(/sudah diambil/i).first()).toBeVisible();
});
