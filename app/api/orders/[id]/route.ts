import { z } from "zod";

import { db } from "@/services/db";
import {
  createPublicApiResponse,
  requirePublicApiRequest,
} from "@/services/security/public-api";

type OrderRouteProps = {
  params: Promise<{
    id: string;
  }>;
};

const orderIdSchema = z.string().uuid();

export async function GET(request: Request, { params }: OrderRouteProps) {
  const security = requirePublicApiRequest(request, {
    action: "order_status_read",
    limit: 60,
    enforceSameOrigin: false,
  });

  if (security.response) {
    return security.response;
  }

  const { id } = await params;
  const parsedId = orderIdSchema.safeParse(id);

  if (!parsedId.success) {
    return createPublicApiResponse(
      { message: "ID order tidak valid." },
      security.requestId,
      { status: 400 },
      security.rateLimit,
    );
  }

  const order = await db.getOrderById(parsedId.data);

  if (!order) {
    return createPublicApiResponse(
      { message: "Order tidak ditemukan." },
      security.requestId,
      { status: 404 },
      security.rateLimit,
    );
  }

  return createPublicApiResponse(
    {
      id: order.id,
      status: order.status,
      paymentStatus: order.payment?.status ?? null,
      hasTicket: Boolean(order.ticket),
    },
    security.requestId,
    undefined,
    security.rateLimit,
  );
}
