import { NextResponse } from "next/server";

import {
  AUTH_COOKIE_NAME,
  getSessionCookieOptions,
  verifyAdminSessionToken,
} from "@/services/auth/token";
import { revokeAdminSessionRecord } from "@/services/auth/session-registry";
import { logAuditEvent } from "@/services/security/audit-log";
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

  const token = request.headers
    .get("cookie")
    ?.split(";")
    .map((item) => item.trim())
    .find((item) => item.startsWith(`${AUTH_COOKIE_NAME}=`))
    ?.slice(`${AUTH_COOKIE_NAME}=`.length);
  const verified = token ? await verifyAdminSessionToken(token) : null;

  if (verified?.sessionId) {
    await revokeAdminSessionRecord(verified.sessionId);
    logAuditEvent({
      event: "auth_logout",
      outcome: "allowed",
      requestId,
      actorId: verified.userId,
      ip: clientIp,
      path: new URL(request.url).pathname,
    });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(AUTH_COOKIE_NAME, "", {
    ...getSessionCookieOptions(),
    maxAge: 0,
  });

  return applySecurityResponseHeaders(response, requestId, { noStore: true });
}
