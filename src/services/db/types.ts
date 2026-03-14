import { z } from "zod";

export const orderStatusSchema = z.enum([
  "UNPAID",
  "PAID",
  "READY",
  "PICKED_UP",
  "CANCELED",
]);

export const paymentStatusSchema = z.enum([
  "CREATED",
  "PENDING",
  "PAID",
  "FAILED",
  "EXPIRED",
]);

export const slotStatusSchema = z.enum(["OPEN", "FULL", "CLOSED"]);

export const isoDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
export const timeOfDaySchema = z.string().regex(/^\d{2}:\d{2}$/);
export const isoDateTimeSchema = z.string().datetime({ offset: true });

export const profileSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  fullName: z.string().min(1),
  role: z.literal("ADMIN"),
  createdAt: isoDateTimeSchema,
  updatedAt: isoDateTimeSchema,
});

export const storeSchema = z.object({
  id: z.string().uuid(),
  ownerUserId: z.string().uuid(),
  name: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().min(1),
  address: z.string().min(1),
  pickupInstructions: z.string().min(1),
  whatsapp: z.string().min(8),
  bannerUrl: z.string().nullable(),
  isActive: z.boolean(),
  createdAt: isoDateTimeSchema,
  updatedAt: isoDateTimeSchema,
});

export const productSchema = z.object({
  id: z.string().uuid(),
  storeId: z.string().uuid(),
  name: z.string().min(1),
  priceCents: z.number().int().nonnegative(),
  description: z.string().min(1),
  imageUrl: z.string().nullable(),
  dailyQuota: z.number().int().nonnegative(),
  isActive: z.boolean(),
  createdAt: isoDateTimeSchema,
  updatedAt: isoDateTimeSchema,
});

export const pickupSlotSchema = z.object({
  id: z.string().uuid(),
  storeId: z.string().uuid(),
  date: isoDateSchema,
  startTime: timeOfDaySchema,
  endTime: timeOfDaySchema,
  capacity: z.number().int().positive(),
  reservedCount: z.number().int().nonnegative(),
  status: slotStatusSchema,
  createdAt: isoDateTimeSchema,
  updatedAt: isoDateTimeSchema,
});

export const orderSchema = z.object({
  id: z.string().uuid(),
  storeId: z.string().uuid(),
  slotId: z.string().uuid(),
  customerName: z.string().min(1),
  customerWhatsapp: z.string().min(8),
  notes: z.string().nullable(),
  totalCents: z.number().int().nonnegative(),
  status: orderStatusSchema,
  createdAt: isoDateTimeSchema,
  updatedAt: isoDateTimeSchema,
});

export const orderItemSchema = z.object({
  id: z.string().uuid(),
  orderId: z.string().uuid(),
  productId: z.string().uuid(),
  nameSnapshot: z.string().min(1),
  priceCentsSnapshot: z.number().int().nonnegative(),
  quantity: z.number().int().positive(),
});

export const paymentSchema = z.object({
  id: z.string().uuid(),
  orderId: z.string().uuid(),
  provider: z.string().min(1),
  providerPaymentId: z.string().nullable(),
  paymentUrl: z.string().nullable(),
  status: paymentStatusSchema,
  rawPayload: z.record(z.string(), z.unknown()).nullable(),
  createdAt: isoDateTimeSchema,
  updatedAt: isoDateTimeSchema,
});

export const pickupTicketSchema = z.object({
  id: z.string().uuid(),
  orderId: z.string().uuid(),
  code: z.string().min(1),
  qrPayload: z.string().min(1),
  usedAt: isoDateTimeSchema.nullable(),
  createdAt: isoDateTimeSchema,
});

export const demoDatabaseSchema = z.object({
  profiles: z.array(profileSchema),
  stores: z.array(storeSchema),
  products: z.array(productSchema),
  pickupSlots: z.array(pickupSlotSchema),
  orders: z.array(orderSchema),
  orderItems: z.array(orderItemSchema),
  payments: z.array(paymentSchema),
  pickupTickets: z.array(pickupTicketSchema),
});

export const createOrderItemInputSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.number().int().positive().max(20),
});

export const createOrderInputSchema = z.object({
  storeId: z.string().uuid(),
  slotId: z.string().uuid(),
  customerName: z.string().trim().min(2).max(80),
  customerWhatsapp: z.string().trim().min(8).max(20),
  notes: z.string().trim().max(500).nullable().optional(),
  items: z.array(createOrderItemInputSchema).min(1).max(20),
});

export type OrderStatus = z.infer<typeof orderStatusSchema>;
export type PaymentStatus = z.infer<typeof paymentStatusSchema>;
export type SlotStatus = z.infer<typeof slotStatusSchema>;
export type Profile = z.infer<typeof profileSchema>;
export type Store = z.infer<typeof storeSchema>;
export type Product = z.infer<typeof productSchema>;
export type PickupSlot = z.infer<typeof pickupSlotSchema>;
export type Order = z.infer<typeof orderSchema>;
export type OrderItem = z.infer<typeof orderItemSchema>;
export type Payment = z.infer<typeof paymentSchema>;
export type PickupTicket = z.infer<typeof pickupTicketSchema>;
export type DemoDatabase = z.infer<typeof demoDatabaseSchema>;
export type CreateOrderInput = z.infer<typeof createOrderInputSchema>;
