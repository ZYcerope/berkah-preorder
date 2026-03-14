import {
  createAdminApiResponse,
  requireAdminApiSession,
  handleAdminApiError,
} from "@/features/admin/lib/api-utils";
import { storeSettingsSchema } from "@/lib/validation/admin";
import { db } from "@/services/db";
import { logAuditEvent } from "@/services/security/audit-log";

export async function POST(request: Request) {
  const auth = await requireAdminApiSession(request, {
    action: "admin_store_update",
    limit: 20,
  });

  if (auth.response) {
    return auth.response;
  }

  try {
    const body = await request.json().catch(() => null);
    const parsed = storeSettingsSchema.parse(body);
    const store = await db.updateStore(parsed);

    logAuditEvent({
      event: "admin_store_update",
      outcome: "allowed",
      requestId: auth.requestId,
      actorId: auth.session.userId,
      ip: auth.clientIp,
      path: new URL(request.url).pathname,
      details: {
        storeId: store.id,
        slug: store.slug,
      },
    });

    return createAdminApiResponse(
      {
        message: "Pengaturan toko berhasil diperbarui.",
        store,
      },
      auth.requestId,
      undefined,
      auth.rateLimit,
    );
  } catch (error) {
    return handleAdminApiError(error, auth.requestId);
  }
}
