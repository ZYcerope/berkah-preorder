import { z } from "zod";

import { serverEnv } from "@/lib/env/server";
import { db } from "@/services/db";
import { logAuditEvent } from "@/services/security/audit-log";
import {
  createPublicApiResponse,
  handlePublicApiError,
  requirePublicApiRequest,
} from "@/services/security/public-api";

const demoPaymentSchema = z.object({
  orderId: z.string().uuid(),
});

export async function POST(request: Request) {
  const security = requirePublicApiRequest(request, {
    action: "demo_payment_complete",
    limit: 10,
  });

  if (security.response) {
    return security.response;
  }

  if (serverEnv.APP_MODE !== "demo") {
    logAuditEvent({
      level: "warn",
      event: "demo_payment_complete",
      outcome: "denied",
      requestId: security.requestId,
      ip: security.clientIp,
      path: security.path,
      details: {
        reason: "disabled_outside_demo_mode",
      },
    });

    return createPublicApiResponse(
      { message: "Endpoint ini tidak tersedia." },
      security.requestId,
      { status: 404 },
      security.rateLimit,
    );
  }

  try {
    const body = await request.json().catch(() => null);
    const parsed = demoPaymentSchema.parse(body);
    const updatedOrder = await db.applyPaymentUpdate({
      orderId: parsed.orderId,
      status: "PAID",
      rawPayload: {
        mode: "demo",
        completedAt: new Date().toISOString(),
      },
    });

    if (!updatedOrder) {
      return createPublicApiResponse(
        {
          message: "Order pembayaran demo tidak ditemukan.",
        },
        security.requestId,
        { status: 404 },
        security.rateLimit,
      );
    }

    logAuditEvent({
      event: "demo_payment_complete",
      outcome: "allowed",
      requestId: security.requestId,
      ip: security.clientIp,
      path: security.path,
      details: {
        orderId: updatedOrder.id,
      },
    });

    return createPublicApiResponse(
      {
        redirectTo: `/order/${updatedOrder.id}/success`,
      },
      security.requestId,
      undefined,
      security.rateLimit,
    );
  } catch (error) {
    return handlePublicApiError(error, security.requestId);
  }
}
