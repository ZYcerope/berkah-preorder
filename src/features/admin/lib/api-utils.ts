import { NextResponse } from "next/server";
import { ZodError } from "zod";

import { getAdminSession } from "@/services/auth/session";
import { logAuditEvent } from "@/services/security/audit-log";
import { checkRateLimit } from "@/services/security/rate-limit";
import {
  applySecurityResponseHeaders,
  getClientIp,
  getRequestId,
  isSameOriginRequest,
} from "@/services/security/request-context";
import { RepositoryError } from "@/services/db/errors";

type RequireAdminApiSessionOptions = {
  action: string;
  limit?: number;
  windowMs?: number;
};

export async function requireAdminApiSession(
  request: Request,
  options: RequireAdminApiSessionOptions,
) {
  const requestId = getRequestId(request);
  const clientIp = getClientIp(request);
  const session = await getAdminSession();

  if (!session) {
    logAuditEvent({
      level: "warn",
      event: options.action,
      outcome: "denied",
      requestId,
      ip: clientIp,
      path: new URL(request.url).pathname,
      details: {
        reason: "missing_session",
      },
    });

    return {
      session: null,
      requestId,
      clientIp,
      response: applySecurityResponseHeaders(
        NextResponse.json(
          { message: "Sesi admin berakhir. Silakan login lagi." },
          { status: 401 },
        ),
        requestId,
        { noStore: true },
      ),
    };
  }

  if (!isSameOriginRequest(request)) {
    logAuditEvent({
      level: "warn",
      event: options.action,
      outcome: "denied",
      requestId,
      actorId: session.userId,
      ip: clientIp,
      path: new URL(request.url).pathname,
      details: {
        reason: "invalid_origin",
        origin: request.headers.get("origin"),
      },
    });

    return {
      session: null,
      requestId,
      clientIp,
      response: applySecurityResponseHeaders(
        NextResponse.json(
          { message: "Origin request tidak diizinkan." },
          { status: 403 },
        ),
        requestId,
        { noStore: true },
      ),
    };
  }

  const rateLimit = checkRateLimit(
    `admin:${options.action}:${session.userId}:${clientIp}`,
    {
      limit: options.limit ?? 25,
      windowMs: options.windowMs ?? 60_000,
    },
  );

  if (!rateLimit.allowed) {
    logAuditEvent({
      level: "warn",
      event: options.action,
      outcome: "denied",
      requestId,
      actorId: session.userId,
      ip: clientIp,
      path: new URL(request.url).pathname,
      details: {
        reason: "rate_limited",
      },
    });

    return {
      session: null,
      requestId,
      clientIp,
      response: applySecurityResponseHeaders(
        NextResponse.json(
          { message: "Terlalu banyak permintaan. Coba lagi sebentar." },
          { status: 429 },
        ),
        requestId,
        {
          noStore: true,
          rateLimitRemaining: rateLimit.remaining,
          rateLimitResetAt: rateLimit.resetAt,
        },
      ),
    };
  }

  return {
    session,
    requestId,
    clientIp,
    response: null,
    rateLimit,
  };
}

export function createAdminApiResponse(
  payload: unknown,
  requestId: string,
  init?: ResponseInit,
  rateLimit?: ReturnType<typeof checkRateLimit> | null,
) {
  return applySecurityResponseHeaders(
    NextResponse.json(payload, init),
    requestId,
    {
      noStore: true,
      rateLimitRemaining: rateLimit?.remaining,
      rateLimitResetAt: rateLimit?.resetAt,
    },
  );
}

export function handleAdminApiError(error: unknown, requestId?: string) {
  if (error instanceof RepositoryError) {
    return applySecurityResponseHeaders(
      NextResponse.json(
        {
          code: error.code,
          message: error.message,
        },
        { status: error.status },
      ),
      requestId ?? crypto.randomUUID(),
      { noStore: true },
    );
  }

  if (error instanceof ZodError) {
    return applySecurityResponseHeaders(
      NextResponse.json(
        {
          message: error.issues[0]?.message || "Data yang dikirim belum valid.",
        },
        { status: 400 },
      ),
      requestId ?? crypto.randomUUID(),
      { noStore: true },
    );
  }

  logAuditEvent({
    level: "error",
    event: "admin_api_unhandled_error",
    outcome: "failed",
    requestId,
    details: {
      message: error instanceof Error ? error.message : "unknown_error",
    },
  });

  return applySecurityResponseHeaders(
    NextResponse.json(
      { message: "Terjadi gangguan server. Coba lagi beberapa saat." },
      { status: 500 },
    ),
    requestId ?? crypto.randomUUID(),
    { noStore: true },
  );
}
