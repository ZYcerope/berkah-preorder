import { z } from "zod";

import { db } from "@/services/db";
import { MayarPaymentAdapter } from "@/services/payments/mayar";
import { logAuditEvent } from "@/services/security/audit-log";
import {
  createPublicApiResponse,
  handlePublicApiError,
  requirePublicApiRequest,
} from "@/services/security/public-api";

const createPaymentSchema = z.object({
  orderId: z.string().uuid(),
});

export async function POST(request: Request) {
  const security = requirePublicApiRequest(request, {
    action: "payment_create",
    limit: 15,
  });

  if (security.response) {
    return security.response;
  }

  try {
    const body = await request.json().catch(() => null);
    const parsed = createPaymentSchema.parse(body);
    const order = await db.getOrderById(parsed.orderId);

    if (!order) {
      return createPublicApiResponse(
        {
          message: "Order tidak ditemukan.",
        },
        security.requestId,
        { status: 404 },
        security.rateLimit,
      );
    }

    if (order.status === "CANCELED") {
      return createPublicApiResponse(
        {
          message: "Order ini sudah dibatalkan dan tidak bisa dibayar lagi.",
        },
        security.requestId,
        { status: 409 },
        security.rateLimit,
      );
    }

    if (["PAID", "READY", "PICKED_UP"].includes(order.status)) {
      return createPublicApiResponse(
        {
          paymentUrl: `/order/${order.id}/success`,
          redirectTo: `/order/${order.id}/success`,
        },
        security.requestId,
        undefined,
        security.rateLimit,
      );
    }

    if (
      order.payment?.paymentUrl &&
      ["CREATED", "PENDING"].includes(order.payment.status)
    ) {
      return createPublicApiResponse(
        {
          paymentUrl: order.payment.paymentUrl,
          redirectTo: order.payment.paymentUrl,
        },
        security.requestId,
        undefined,
        security.rateLimit,
      );
    }

    const createdPayment = await MayarPaymentAdapter.createPayment({ order });

    await db.upsertPayment({
      orderId: order.id,
      provider: "MAYAR",
      providerPaymentId: createdPayment.providerPaymentId,
      paymentUrl: createdPayment.paymentUrl,
      status: "PENDING",
      rawPayload: null,
    });

    logAuditEvent({
      event: "payment_create",
      outcome: "allowed",
      requestId: security.requestId,
      ip: security.clientIp,
      path: security.path,
      details: {
        orderId: order.id,
        providerPaymentId: createdPayment.providerPaymentId,
      },
    });

    return createPublicApiResponse(
      {
        paymentUrl: createdPayment.paymentUrl,
        redirectTo: createdPayment.paymentUrl,
      },
      security.requestId,
      undefined,
      security.rateLimit,
    );
  } catch (error) {
    return handlePublicApiError(error, security.requestId);
  }
}
