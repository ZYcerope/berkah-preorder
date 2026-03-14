import {
  createAdminApiResponse,
  handleAdminApiError,
  requireAdminApiSession,
} from "@/features/admin/lib/api-utils";
import { pickupVerificationSchema } from "@/lib/validation/admin";
import { db } from "@/services/db";
import { logAuditEvent } from "@/services/security/audit-log";

export async function POST(request: Request) {
  const auth = await requireAdminApiSession(request, {
    action: "admin_pickup_verify",
    limit: 40,
  });

  if (auth.response) {
    return auth.response;
  }

  try {
    const body = await request.json().catch(() => null);
    const parsed = pickupVerificationSchema.parse(body);
    const result = await db.verifyPickup(parsed);

    logAuditEvent({
      event: "admin_pickup_verify",
      outcome: "allowed",
      requestId: auth.requestId,
      actorId: auth.session.userId,
      ip: auth.clientIp,
      path: new URL(request.url).pathname,
      details: {
        orderId: result.order.id,
        alreadyUsed: result.alreadyUsed,
        matchedBy: result.matchedBy,
      },
    });

    return createAdminApiResponse(
      {
        message: result.alreadyUsed
          ? "Tiket ini sudah pernah diverifikasi sebelumnya."
          : "Pickup berhasil diverifikasi.",
        result,
      },
      auth.requestId,
      undefined,
      auth.rateLimit,
    );
  } catch (error) {
    return handleAdminApiError(error, auth.requestId);
  }
}
