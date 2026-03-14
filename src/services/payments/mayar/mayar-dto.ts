import { z } from "zod";

import type { OrderAggregate } from "@/services/db/contracts";
import type { PaymentStatus } from "@/services/db/types";

const mayarCreateInvoiceResponseSchema = z.object({
  status: z.number(),
  message: z.string(),
  data: z.object({
    id: z.string(),
    transactionId: z.string().optional(),
    link: z.string().url(),
  }),
});

const mayarWebhookPayloadSchema = z
  .object({
    event: z.string().optional(),
    data: z.record(z.string(), z.unknown()).optional(),
  })
  .passthrough();

function mapMayarStatus(value?: string | null): PaymentStatus {
  switch (value?.toLowerCase()) {
    case "paid":
      return "PAID";
    case "failed":
      return "FAILED";
    case "expired":
      return "EXPIRED";
    case "created":
      return "CREATED";
    case "unpaid":
    default:
      return "PENDING";
  }
}

export function mapOrderToMayarInvoiceRequest(
  order: OrderAggregate,
  redirectUrl: string,
) {
  return {
    name: order.customerName,
    // TODO(mayar): confirm the preferred fallback strategy if buyer email is not collected.
    email: `buyer-${order.id}@berkahpreorder.local`,
    mobile: order.customerWhatsapp,
    redirectUrl,
    description: `BerkahPreorder order ${order.id}`,
    expiredAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
    items: order.items.map((item) => ({
      name: item.nameSnapshot,
      qty: item.quantity,
      price: Math.round(item.priceCentsSnapshot / 100),
    })),
    extraData: {
      // TODO(mayar): docs only show `noCustomer` and `idProd`. Revisit if richer metadata is officially supported.
      noCustomer: order.id,
      idProd: order.storeId,
    },
  };
}

export function parseMayarCreateInvoiceResponse(payload: unknown) {
  const parsed = mayarCreateInvoiceResponseSchema.parse(payload);

  return {
    providerPaymentId: parsed.data.id,
    paymentUrl: parsed.data.link,
  };
}

export function parseMayarWebhookPayload(rawBody: string) {
  const parsed = mayarWebhookPayloadSchema.parse(JSON.parse(rawBody));
  const data = parsed.data ?? {};

  // TODO(mayar): official webhook docs mention `data.id`, `data.status`, `data.amount`,
  // and `productId`, but do not clearly document which field maps to the invoice id
  // or whether `extraData` is echoed back. Update these fallbacks once Mayar's docs
  // provide an authoritative webhook payload example.
  const providerPaymentId =
    (typeof data.invoiceId === "string" && data.invoiceId) ||
    (typeof data.invoice_id === "string" && data.invoice_id) ||
    (typeof data.id === "string" && data.id) ||
    null;
  const rawStatus =
    (typeof data.status === "string" && data.status) ||
    (typeof parsed.event === "string" && parsed.event) ||
    null;
  const amount =
    typeof data.amount === "number" ? Math.round(data.amount * 100) : null;
  const orderId =
    (typeof data.noCustomer === "string" && data.noCustomer) ||
    (typeof data.orderId === "string" && data.orderId) ||
    null;

  return {
    providerPaymentId,
    status: mapMayarStatus(rawStatus),
    amount,
    metadata: {
      orderId,
    },
  };
}
