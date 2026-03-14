import "server-only";

import { z } from "zod";

// Preprocess helper: treat empty strings as undefined so `.optional()` works
const emptyToUndefined = (val: unknown) =>
  typeof val === "string" && val.trim() === "" ? undefined : val;

const serverEnvSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  APP_MODE: z.enum(["demo", "supabase"]).default("demo"),
  AUTH_SECRET: z.string().min(16).default("dev-berkahpreorder-auth-secret"),
  ADMIN_EMAIL: z.string().email().default("admin@berkahpreorder.local"),
  ADMIN_PASSWORD: z.string().min(8).default("Berkah123"),
  MAYAR_API_KEY: z.preprocess(emptyToUndefined, z.string().optional()),
  MAYAR_BASE_URL: z.string().url().default("https://api.mayar.id/hl/v1"),
  MAYAR_WEBHOOK_SECRET: z.string().min(8).default("dev-mayar-secret"),
  SUPABASE_URL: z.preprocess(emptyToUndefined, z.string().url().optional()),
  SUPABASE_ANON_KEY: z.preprocess(emptyToUndefined, z.string().optional()),
  SUPABASE_SERVICE_ROLE_KEY: z.preprocess(
    emptyToUndefined,
    z.string().optional(),
  ),
});

export const serverEnv = serverEnvSchema.parse({
  NODE_ENV: process.env.NODE_ENV,
  APP_MODE: process.env.APP_MODE,
  AUTH_SECRET: process.env.AUTH_SECRET,
  ADMIN_EMAIL: process.env.ADMIN_EMAIL,
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
  MAYAR_API_KEY: process.env.MAYAR_API_KEY,
  MAYAR_BASE_URL: process.env.MAYAR_BASE_URL,
  MAYAR_WEBHOOK_SECRET: process.env.MAYAR_WEBHOOK_SECRET,
  SUPABASE_URL: process.env.SUPABASE_URL,
  SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY,
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
});
