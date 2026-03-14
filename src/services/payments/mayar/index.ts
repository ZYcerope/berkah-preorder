import { timingSafeEqual } from "node:crypto";

import { publicEnv } from "@/lib/env/client";
import { serverEnv } from "@/lib/env/server";
import type { OrderAggregate } from "@/services/db/contracts";
import {
  mapOrderToMayarInvoiceRequest,
  parseMayarCreateInvoiceResponse,
  parseMayarWebhookPayload,
} from "@/services/payments/mayar/mayar-dto";

type CreatePaymentInput = {
  order: OrderAggregate;
};

export const MayarPaymentAdapter = {
  async createPayment({ order }: CreatePaymentInput) {
    if (serverEnv.APP_MODE === "demo" || !serverEnv.MAYAR_API_KEY) {
      return {
        providerPaymentId: `demo-mayar-${crypto.randomUUID()}`,
        paymentUrl: `${publicEnv.NEXT_PUBLIC_APP_URL}/pay/demo/${order.id}`,
      };
    }

    const response = await fetch(`${serverEnv.MAYAR_BASE_URL}/invoice/create`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${serverEnv.MAYAR_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(
        mapOrderToMayarInvoiceRequest(
          order,
          `${publicEnv.NEXT_PUBLIC_APP_URL}/order/${order.id}/success`,
        ),
      ),
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error("Gagal membuat invoice Mayar.");
    }

    const payload = await response.json();
    return parseMayarCreateInvoiceResponse(payload);
  },

  verifyWebhook(headers: Headers, rawBody: string) {
    // TODO(mayar): replace shared-secret verification below once Mayar publishes
    // an authoritative signature scheme for webhook requests.
    void rawBody;
    const secret =
      headers.get("x-mayar-webhook-secret") ||
      headers.get("x-webhook-secret") ||
      headers.get("authorization")?.replace(/^Bearer\s+/i, "") ||
      "";
    const expected = serverEnv.MAYAR_WEBHOOK_SECRET;

    if (!secret || secret.length !== expected.length) {
      return false;
    }

    return timingSafeEqual(Buffer.from(secret), Buffer.from(expected));
  },

  parseWebhook(rawBody: string) {
    return parseMayarWebhookPayload(rawBody);
  },
};
