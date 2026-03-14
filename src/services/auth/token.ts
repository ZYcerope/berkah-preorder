import { SignJWT, jwtVerify } from "jose";
import { z } from "zod";

export const AUTH_COOKIE_NAME = "bp-admin-session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

const adminSessionSchema = z.object({
  userId: z.string().uuid(),
  email: z.string().email(),
  fullName: z.string().min(1),
  role: z.literal("ADMIN"),
});

export type AdminSession = z.infer<typeof adminSessionSchema>;
const adminSessionTokenSchema = adminSessionSchema.extend({
  sessionId: z.string().uuid(),
});

export type VerifiedAdminSession = z.infer<typeof adminSessionTokenSchema>;

function getAuthSecret() {
  return new TextEncoder().encode(
    process.env.AUTH_SECRET || "dev-berkahpreorder-auth-secret",
  );
}

export function sanitizeRedirectTarget(value?: string | null) {
  if (!value) {
    return "/admin";
  }

  if (
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\") ||
    value.includes("\n") ||
    value.includes("\r")
  ) {
    return "/admin";
  }

  return value;
}

export async function signAdminSession(
  session: AdminSession,
  sessionId: string,
) {
  return new SignJWT({
    ...session,
    sessionId,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(getAuthSecret());
}

export async function verifyAdminSessionToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, getAuthSecret());

    return adminSessionTokenSchema.parse(payload);
  } catch {
    return null;
  }
}

export function getSessionCookieOptions(options?: { rememberMe?: boolean }) {
  const rememberMe = options?.rememberMe ?? true;

  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    ...(rememberMe ? { maxAge: SESSION_MAX_AGE_SECONDS } : {}),
    priority: "high" as const,
  };
}
