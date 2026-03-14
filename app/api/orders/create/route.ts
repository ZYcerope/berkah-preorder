import { db } from "@/services/db";
import { createOrderInputSchema } from "@/services/db/types";
import { logAuditEvent } from "@/services/security/audit-log";
import {
  createPublicApiResponse,
  handlePublicApiError,
  requirePublicApiRequest,
} from "@/services/security/public-api";

export async function POST(request: Request) {
  const security = requirePublicApiRequest(request, {
    action: "order_create",
    limit: 12,
  });

  if (security.response) {
    return security.response;
  }

  try {
    const body = await request.json().catch(() => null);
    const parsed = createOrderInputSchema.parse(body);
    const order = await db.createOrder(parsed);

    logAuditEvent({
      event: "order_create",
      outcome: "allowed",
      requestId: security.requestId,
      ip: security.clientIp,
      path: security.path,
      details: {
        orderId: order.id,
        storeId: order.storeId,
        slotId: order.slotId,
        itemCount: order.items.length,
      },
    });

    return createPublicApiResponse(
      {
        orderId: order.id,
        redirectTo: `/order/${order.id}`,
      },
      security.requestId,
      undefined,
      security.rateLimit,
    );
  } catch (error) {
    return handlePublicApiError(error, security.requestId);
  }
}
