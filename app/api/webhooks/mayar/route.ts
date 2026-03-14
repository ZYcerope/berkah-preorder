import { db } from "@/services/db";
import { MayarPaymentAdapter } from "@/services/payments/mayar";
import { logAuditEvent } from "@/services/security/audit-log";
import {
  createPublicApiResponse,
  handlePublicApiError,
  requirePublicApiRequest,
} from "@/services/security/public-api";

export async function POST(request: Request) {
  const security = requirePublicApiRequest(request, {
    action: "mayar_webhook",
    limit: 120,
    enforceSameOrigin: false,
  });

  if (security.response) {
    return security.response;
  }

  try {
    const rawBody = await request.text();
    const isValid = MayarPaymentAdapter.verifyWebhook(request.headers, rawBody);

    if (!isValid) {
      logAuditEvent({
        level: "warn",
        event: "mayar_webhook",
        outcome: "denied",
        requestId: security.requestId,
        ip: security.clientIp,
        path: security.path,
        details: {
          reason: "invalid_signature",
        },
      });

      return createPublicApiResponse(
        { message: "Webhook tidak valid." },
        security.requestId,
        { status: 401 },
        security.rateLimit,
      );
    }

    const parsed = MayarPaymentAdapter.parseWebhook(rawBody);

    if (!parsed.providerPaymentId && !parsed.metadata.orderId) {
      logAuditEvent({
        level: "warn",
        event: "mayar_webhook",
        outcome: "failed",
        requestId: security.requestId,
        ip: security.clientIp,
        path: security.path,
        details: {
          reason: "missing_payment_reference",
        },
      });

      return createPublicApiResponse(
        {
          message: "Webhook tidak memiliki referensi pembayaran.",
        },
        security.requestId,
        { status: 400 },
        security.rateLimit,
      );
    }

    if (parsed.providerPaymentId && parsed.metadata.orderId) {
      const referencedOrder = await db.getOrderById(parsed.metadata.orderId);

      if (
        referencedOrder?.payment?.providerPaymentId &&
        referencedOrder.payment.providerPaymentId !== parsed.providerPaymentId
      ) {
        logAuditEvent({
          level: "warn",
          event: "mayar_webhook",
          outcome: "denied",
          requestId: security.requestId,
          ip: security.clientIp,
          path: security.path,
          details: {
            reason: "payment_order_mismatch",
            orderId: referencedOrder.id,
            providerPaymentId: parsed.providerPaymentId,
          },
        });

        return createPublicApiResponse(
          {
            message: "Referensi pembayaran tidak cocok dengan order.",
          },
          security.requestId,
          { status: 409 },
          security.rateLimit,
        );
      }
    }

    const rawPayload = JSON.parse(rawBody) as Record<string, unknown>;
    const order = await db.applyPaymentUpdate({
      providerPaymentId: parsed.providerPaymentId ?? undefined,
      orderId: parsed.metadata.orderId ?? undefined,
      status: parsed.status,
      amountCents: parsed.amount,
      rawPayload,
    });

    logAuditEvent({
      event: "mayar_webhook",
      outcome: "allowed",
      requestId: security.requestId,
      ip: security.clientIp,
      path: security.path,
      details: {
        orderId: order?.id ?? parsed.metadata.orderId ?? null,
        providerPaymentId: parsed.providerPaymentId,
        status: parsed.status,
        ticketIssued: Boolean(order?.ticket),
      },
    });

    return createPublicApiResponse(
      { ok: true },
      security.requestId,
      undefined,
      security.rateLimit,
    );
  } catch (error) {
    return handlePublicApiError(error, security.requestId);
  }
}
