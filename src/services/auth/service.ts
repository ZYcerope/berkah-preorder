import "server-only";

import { timingSafeEqual } from "node:crypto";

import type { LoginInput, SignupInput } from "@/features/auth/schemas";
import { serverEnv } from "@/lib/env/server";
import { demoIds } from "@/services/db/demo/seed-data";
import {
  authenticateRegisteredAdminAccount,
  registerAdminAccount,
} from "@/services/auth/account-registry";
import type { AdminSession } from "@/services/auth/token";

type AuthResult =
  | {
      ok: true;
      session: AdminSession;
    }
  | {
      ok: false;
      message: string;
      status: number;
    };

export async function authenticateAdmin(
  input: LoginInput,
): Promise<AuthResult> {
  if (serverEnv.APP_MODE !== "demo") {
    return {
      ok: false,
      status: 503,
      message:
        "Mode Supabase belum diaktifkan penuh di environment ini. Gunakan APP_MODE=demo untuk alur lokal.",
    };
  }

  const normalizedEmail = input.email.trim().toLowerCase();
  const expectedEmail = serverEnv.ADMIN_EMAIL.trim().toLowerCase();
  const passwordBuffer = Buffer.from(input.password);
  const expectedPasswordBuffer = Buffer.from(serverEnv.ADMIN_PASSWORD);
  const isPasswordMatch =
    passwordBuffer.length === expectedPasswordBuffer.length &&
    timingSafeEqual(passwordBuffer, expectedPasswordBuffer);

  if (normalizedEmail === expectedEmail && isPasswordMatch) {
    return {
      ok: true,
      session: {
        userId: demoIds.adminProfileId,
        email: serverEnv.ADMIN_EMAIL,
        fullName: "Admin Berkah",
        role: "ADMIN",
      },
    };
  }

  const registeredSession = await authenticateRegisteredAdminAccount({
    email: normalizedEmail,
    password: input.password,
  });

  if (!registeredSession) {
    return {
      ok: false,
      status: 401,
      message: "Email atau password belum sesuai.",
    };
  }

  return {
    ok: true,
    session: registeredSession,
  };
}

export async function registerAdmin(input: SignupInput): Promise<AuthResult> {
  if (serverEnv.APP_MODE !== "demo") {
    return {
      ok: false,
      status: 503,
      message:
        "Mode Supabase belum diaktifkan penuh di environment ini. Gunakan APP_MODE=demo untuk alur lokal.",
    };
  }

  const normalizedEmail = input.email.trim().toLowerCase();
  const expectedEmail = serverEnv.ADMIN_EMAIL.trim().toLowerCase();

  if (normalizedEmail === expectedEmail) {
    return {
      ok: false,
      status: 409,
      message: "Email ini sudah dipakai. Gunakan Sign in untuk masuk.",
    };
  }

  const result = await registerAdminAccount({
    email: normalizedEmail,
    fullName: input.fullName,
    password: input.password,
  });

  if (!result.ok) {
    return {
      ok: false,
      status: 409,
      message: result.message,
    };
  }

  return {
    ok: true,
    session: result.session,
  };
}
