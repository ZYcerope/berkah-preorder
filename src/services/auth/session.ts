import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import {
  AUTH_COOKIE_NAME,
  sanitizeRedirectTarget,
  verifyAdminSessionToken,
} from "@/services/auth/token";
import {
  touchAdminSessionRecord,
  validateAdminSessionRecord,
} from "@/services/auth/session-registry";

export async function getAdminSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;

  if (!token) {
    return null;
  }

  const session = await verifyAdminSessionToken(token);

  if (!session) {
    return null;
  }

  const record = await validateAdminSessionRecord(session.sessionId);

  if (!record) {
    return null;
  }

  await touchAdminSessionRecord(session.sessionId);

  return {
    userId: session.userId,
    email: session.email,
    fullName: session.fullName,
    role: session.role,
    sessionId: session.sessionId,
  };
}

export async function requireAdminSession(redirectTo = "/admin") {
  const session = await getAdminSession();

  if (!session) {
    redirect(
      `/login?redirectTo=${encodeURIComponent(sanitizeRedirectTarget(redirectTo))}`,
    );
  }

  return session;
}
