import { NextResponse } from "next/server";

import { signupInputSchema } from "@/features/auth/schemas";
import {
  AUTH_COOKIE_NAME,
  getSessionCookieOptions,
  sanitizeRedirectTarget,
  signAdminSession,
} from "@/services/auth/token";
import { createAdminSessionRecord } from "@/services/auth/session-registry";
import { registerAdmin } from "@/services/auth/service";
import { logAuditEvent } from "@/services/security/audit-log";
import { checkRateLimit } from "@/services/security/rate-limit";
import {
  applySecurityResponseHeaders,
  getClientIp,
  getRequestId,
  isSameOriginRequest,
} from "@/services/security/request-context";

export async function POST(request: Request) {
  const requestId = getRequestId(request);
  const clientIp = getClientIp(request);

  if (!isSameOriginRequest(request)) {
    return applySecurityResponseHeaders(
      NextResponse.json(
        { message: "Origin request tidak diizinkan." },
        { status: 403 },
      ),
      requestId,
      { noStore: true },
    );
  }

  const rateLimit = checkRateLimit(`auth:signup:${clientIp}`, {
    limit: 5,
    windowMs: 10 * 60_000,
  });

  if (!rateLimit.allowed) {
    logAuditEvent({
      level: "warn",
      event: "auth_signup",
      outcome: "denied",
      requestId,
      ip: clientIp,
      path: new URL(request.url).pathname,
      details: {
        reason: "rate_limited",
      },
    });

    return applySecurityResponseHeaders(
      NextResponse.json(
        {
          message:
            "Terlalu banyak percobaan pendaftaran. Tunggu sebentar sebelum mencoba lagi.",
        },
        { status: 429 },
      ),
      requestId,
      {
        noStore: true,
        rateLimitRemaining: rateLimit.remaining,
        rateLimitResetAt: rateLimit.resetAt,
      },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = signupInputSchema.safeParse(body);

  if (!parsed.success) {
    return applySecurityResponseHeaders(
      NextResponse.json(
        {
          message:
            parsed.error.issues[0]?.message || "Data pendaftaran tidak valid.",
        },
        { status: 400 },
      ),
      requestId,
      {
        noStore: true,
        rateLimitRemaining: rateLimit.remaining,
        rateLimitResetAt: rateLimit.resetAt,
      },
    );
  }

  const result = await registerAdmin(parsed.data);

  if (!result.ok) {
    logAuditEvent({
      level: "warn",
      event: "auth_signup",
      outcome: "failed",
      requestId,
      ip: clientIp,
      path: new URL(request.url).pathname,
      details: {
        email: parsed.data.email.trim().toLowerCase(),
      },
    });

    return applySecurityResponseHeaders(
      NextResponse.json({ message: result.message }, { status: result.status }),
      requestId,
      {
        noStore: true,
        rateLimitRemaining: rateLimit.remaining,
        rateLimitResetAt: rateLimit.resetAt,
      },
    );
  }

  const sessionId = await createAdminSessionRecord(result.session);
  const token = await signAdminSession(result.session, sessionId);
  const response = NextResponse.json({
    redirectTo: sanitizeRedirectTarget(
      parsed.data.redirectTo || "/admin/setup",
    ),
  });

  response.cookies.set(
    AUTH_COOKIE_NAME,
    token,
    getSessionCookieOptions({
      rememberMe: parsed.data.rememberMe,
    }),
  );

  logAuditEvent({
    event: "auth_signup",
    outcome: "allowed",
    requestId,
    actorId: result.session.userId,
    ip: clientIp,
    path: new URL(request.url).pathname,
  });

  return applySecurityResponseHeaders(response, requestId, {
    noStore: true,
    rateLimitRemaining: rateLimit.remaining,
    rateLimitResetAt: rateLimit.resetAt,
  });
}
