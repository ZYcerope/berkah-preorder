import {
  createAdminApiResponse,
  handleAdminApiError,
  requireAdminApiSession,
} from "@/features/admin/lib/api-utils";
import { adminOrderStatusSchema } from "@/lib/validation/admin";
import { db } from "@/services/db";
import { logAuditEvent } from "@/services/security/audit-log";

type OrderStatusRouteProps = {
  params: Promise<{
    id: string;
  }>;
};

export async function POST(
  request: Request,
  { params }: OrderStatusRouteProps,
) {
  const auth = await requireAdminApiSession(request, {
    action: "admin_order_status_update",
    limit: 30,
  });

  if (auth.response) {
    return auth.response;
  }

  try {
    const { id } = await params;
    const body = await request.json().catch(() => null);
    const parsed = adminOrderStatusSchema.parse(body);
    const order = await db.updateOrderStatus({
      orderId: id,
      status: parsed.status,
    });

    logAuditEvent({
      event: "admin_order_status_update",
      outcome: "allowed",
      requestId: auth.requestId,
      actorId: auth.session.userId,
      ip: auth.clientIp,
      path: new URL(request.url).pathname,
      details: {
        orderId: order.id,
        status: order.status,
      },
    });

    return createAdminApiResponse(
      {
        message: "Status order berhasil diperbarui.",
        order,
      },
      auth.requestId,
      undefined,
      auth.rateLimit,
    );
  } catch (error) {
    return handleAdminApiError(error, auth.requestId);
  }
}
