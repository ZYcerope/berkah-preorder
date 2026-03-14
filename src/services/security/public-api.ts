import { NextResponse } from "next/server";
import { ZodError } from "zod";

import { RepositoryError } from "@/services/db/errors";
import { logAuditEvent } from "@/services/security/audit-log";
import { checkRateLimit } from "@/services/security/rate-limit";
import {
  applySecurityResponseHeaders,
  getClientIp,
  getRequestId,
  isSameOriginRequest,
} from "@/services/security/request-context";

type RequirePublicApiRequestOptions = {
  action: string;
  limit?: number;
  windowMs?: number;
  enforceSameOrigin?: boolean;
  scopeKey?: string;
};

type RateLimitResult = ReturnType<typeof checkRateLimit>;

export function requirePublicApiRequest(
  request: Request,
  options: RequirePublicApiRequestOptions,
) {
  const requestId = getRequestId(request);
  const clientIp = getClientIp(request);
  const path = new URL(request.url).pathname;

  if (options.enforceSameOrigin !== false && !isSameOriginRequest(request)) {
    logAuditEvent({
      level: "warn",
      event: options.action,
      outcome: "denied",
      requestId,
      ip: clientIp,
      path,
      details: {
        reason: "invalid_origin",
        origin: request.headers.get("origin"),
      },
    });

    return {
      requestId,
      clientIp,
      path,
      response: applySecurityResponseHeaders(
        NextResponse.json(
          { message: "Origin request tidak diizinkan." },
          { status: 403 },
        ),
        requestId,
        { noStore: true },
      ),
      rateLimit: null,
    };
  }

  const scopeKey = options.scopeKey?.trim() || clientIp;
  const rateLimit = checkRateLimit(`public:${options.action}:${scopeKey}`, {
    limit: options.limit ?? 30,
    windowMs: options.windowMs ?? 60_000,
  });

  if (!rateLimit.allowed) {
    logAuditEvent({
      level: "warn",
      event: options.action,
      outcome: "denied",
      requestId,
      ip: clientIp,
      path,
      details: {
        reason: "rate_limited",
      },
    });

    return {
      requestId,
      clientIp,
      path,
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
      rateLimit,
    };
  }

  return {
    requestId,
    clientIp,
    path,
    response: null,
    rateLimit,
  };
}

export function createPublicApiResponse(
  payload: unknown,
  requestId: string,
  init?: ResponseInit,
  rateLimit?: RateLimitResult | null,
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

export function handlePublicApiError(error: unknown, requestId?: string) {
  if (error instanceof RepositoryError) {
    return createPublicApiResponse(
      {
        code: error.code,
        message: error.message,
      },
      requestId ?? crypto.randomUUID(),
      { status: error.status },
    );
  }

  if (error instanceof ZodError) {
    return createPublicApiResponse(
      {
        message: error.issues[0]?.message || "Data yang dikirim belum valid.",
      },
      requestId ?? crypto.randomUUID(),
      { status: 400 },
    );
  }

  if (error instanceof SyntaxError) {
    return createPublicApiResponse(
      { message: "Payload request tidak valid." },
      requestId ?? crypto.randomUUID(),
      { status: 400 },
    );
  }

  logAuditEvent({
    level: "error",
    event: "public_api_unhandled_error",
    outcome: "failed",
    requestId,
    details: {
      message: error instanceof Error ? error.message : "unknown_error",
    },
  });

  return createPublicApiResponse(
    { message: "Terjadi gangguan server. Coba lagi beberapa saat." },
    requestId ?? crypto.randomUUID(),
    { status: 500 },
  );
}
