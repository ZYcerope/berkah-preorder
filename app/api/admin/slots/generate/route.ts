import {
  createAdminApiResponse,
  handleAdminApiError,
  requireAdminApiSession,
} from "@/features/admin/lib/api-utils";
import { slotGeneratorSchema } from "@/lib/validation/admin";
import { db } from "@/services/db";
import { logAuditEvent } from "@/services/security/audit-log";

export async function POST(request: Request) {
  const auth = await requireAdminApiSession(request, {
    action: "admin_slots_generate",
    limit: 12,
  });

  if (auth.response) {
    return auth.response;
  }

  try {
    const body = await request.json().catch(() => null);
    const parsed = slotGeneratorSchema.parse(body);
    const slots = await db.generatePickupSlots(parsed);

    logAuditEvent({
      event: "admin_slots_generate",
      outcome: "allowed",
      requestId: auth.requestId,
      actorId: auth.session.userId,
      ip: auth.clientIp,
      path: new URL(request.url).pathname,
      details: {
        storeId: parsed.storeId,
        generatedCount: slots.length,
      },
    });

    return createAdminApiResponse(
      {
        message: `${slots.length} slot berhasil disiapkan.`,
        slots,
      },
      auth.requestId,
      undefined,
      auth.rateLimit,
    );
  } catch (error) {
    return handleAdminApiError(error, auth.requestId);
  }
}
