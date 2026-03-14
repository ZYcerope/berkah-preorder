import { z } from "zod";

import {
  isoDateSchema,
  timeOfDaySchema,
  type OrderStatus,
} from "@/services/db/types";

const optionalUrlSchema = z
  .string()
  .trim()
  .url("URL gambar belum valid.")
  .or(z.literal(""))
  .optional();

export const storeSettingsSchema = z.object({
  storeId: z.string().uuid(),
  name: z.string().trim().min(2, "Nama toko minimal 2 karakter."),
  slug: z
    .string()
    .trim()
    .min(3, "Slug minimal 3 karakter.")
    .max(60, "Slug terlalu panjang.")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug hanya boleh huruf kecil, angka, dan tanda hubung.",
    ),
  description: z
    .string()
    .trim()
    .min(20, "Deskripsi minimal 20 karakter.")
    .max(240, "Deskripsi maksimal 240 karakter."),
  address: z.string().trim().min(8, "Alamat pickup wajib diisi."),
  pickupInstructions: z
    .string()
    .trim()
    .min(12, "Instruksi pickup minimal 12 karakter.")
    .max(240, "Instruksi pickup maksimal 240 karakter."),
  whatsapp: z.string().trim().min(8, "Nomor WhatsApp belum valid."),
  bannerUrl: optionalUrlSchema,
  isActive: z.boolean(),
});

export const productFormSchema = z.object({
  storeId: z.string().uuid(),
  name: z.string().trim().min(2, "Nama menu minimal 2 karakter."),
  description: z
    .string()
    .trim()
    .min(12, "Deskripsi minimal 12 karakter.")
    .max(240, "Deskripsi maksimal 240 karakter."),
  priceCents: z.coerce
    .number()
    .int("Harga harus bilangan bulat.")
    .min(1_000, "Harga minimal Rp10.")
    .max(50_000_000, "Harga terlalu besar."),
  dailyQuota: z.coerce
    .number()
    .int("Kuota harus bilangan bulat.")
    .min(0, "Kuota tidak boleh negatif.")
    .max(9_999, "Kuota terlalu besar."),
  imageUrl: optionalUrlSchema,
  isActive: z.boolean(),
});

export const createProductSchema = productFormSchema;

export const updateProductSchema = productFormSchema.extend({
  productId: z.string().uuid(),
});

export const slotGeneratorSchema = z
  .object({
    storeId: z.string().uuid(),
    startDate: isoDateSchema,
    endDate: isoDateSchema,
    startTime: timeOfDaySchema,
    endTime: timeOfDaySchema,
    intervalMinutes: z.coerce
      .number()
      .int("Interval harus bilangan bulat.")
      .min(5, "Interval minimal 5 menit.")
      .max(180, "Interval maksimal 180 menit."),
    capacity: z.coerce
      .number()
      .int("Kapasitas harus bilangan bulat.")
      .min(1, "Kapasitas minimal 1.")
      .max(500, "Kapasitas terlalu besar."),
  })
  .superRefine((value, context) => {
    if (value.endDate < value.startDate) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["endDate"],
        message: "Tanggal akhir tidak boleh sebelum tanggal mulai.",
      });
    }

    if (value.endTime <= value.startTime) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["endTime"],
        message: "Jam selesai harus setelah jam mulai.",
      });
    }
  });

export const adminOrderStatusSchema = z.object({
  status: z.enum(["READY", "PICKED_UP", "CANCELED"]),
});

export const pickupVerificationSchema = z
  .object({
    code: z.string().trim().optional(),
    qrPayload: z.string().trim().optional(),
  })
  .superRefine((value, context) => {
    if (!value.code && !value.qrPayload) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["code"],
        message: "Masukkan kode pickup atau hasil scan QR.",
      });
    }
  });

export const adminStatusLabels: Record<OrderStatus, string> = {
  UNPAID: "Belum bayar",
  PAID: "Sudah dibayar",
  READY: "Siap diambil",
  PICKED_UP: "Sudah diambil",
  CANCELED: "Dibatalkan",
};

export type StoreSettingsInput = z.infer<typeof storeSettingsSchema>;
export type ProductFormInput = z.infer<typeof productFormSchema>;
export type CreateProductFormInput = z.infer<typeof createProductSchema>;
export type UpdateProductFormInput = z.infer<typeof updateProductSchema>;
export type SlotGeneratorInput = z.infer<typeof slotGeneratorSchema>;
export type AdminOrderStatusInput = z.infer<typeof adminOrderStatusSchema>;
export type PickupVerificationInput = z.infer<typeof pickupVerificationSchema>;
