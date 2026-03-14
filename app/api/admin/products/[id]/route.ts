import {
  createAdminApiResponse,
  handleAdminApiError,
  requireAdminApiSession,
} from "@/features/admin/lib/api-utils";
import { updateProductSchema } from "@/lib/validation/admin";
import { db } from "@/services/db";
import { logAuditEvent } from "@/services/security/audit-log";

type ProductRouteProps = {
  params: Promise<{
    id: string;
  }>;
};

export async function PATCH(request: Request, { params }: ProductRouteProps) {
  const auth = await requireAdminApiSession(request, {
    action: "admin_product_update",
    limit: 25,
  });

  if (auth.response) {
    return auth.response;
  }

  try {
    const { id } = await params;
    const body = await request.json().catch(() => null);
    const parsed = updateProductSchema.parse({
      ...body,
      productId: id,
    });
    const product = await db.updateProduct(parsed);

    logAuditEvent({
      event: "admin_product_update",
      outcome: "allowed",
      requestId: auth.requestId,
      actorId: auth.session.userId,
      ip: auth.clientIp,
      path: new URL(request.url).pathname,
      details: {
        productId: product.id,
        storeId: product.storeId,
      },
    });

    return createAdminApiResponse(
      {
        message: "Menu berhasil diperbarui.",
        product,
      },
      auth.requestId,
      undefined,
      auth.rateLimit,
    );
  } catch (error) {
    return handleAdminApiError(error, auth.requestId);
  }
}

export async function DELETE(request: Request, { params }: ProductRouteProps) {
  const auth = await requireAdminApiSession(request, {
    action: "admin_product_delete",
    limit: 10,
  });

  if (auth.response) {
    return auth.response;
  }

  try {
    const { id } = await params;
    const product = await db.deleteProduct(id);

    logAuditEvent({
      event: "admin_product_delete",
      outcome: "allowed",
      requestId: auth.requestId,
      actorId: auth.session.userId,
      ip: auth.clientIp,
      path: new URL(request.url).pathname,
      details: {
        productId: product.id,
        storeId: product.storeId,
        isActive: product.isActive,
      },
    });

    return createAdminApiResponse(
      {
        message:
          product.isActive === false
            ? "Menu dipindahkan ke status nonaktif."
            : "Menu berhasil dihapus.",
        product,
      },
      auth.requestId,
      undefined,
      auth.rateLimit,
    );
  } catch (error) {
    return handleAdminApiError(error, auth.requestId);
  }
}
