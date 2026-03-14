import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { Mutex } from "async-mutex";
import { z } from "zod";

import type { AdminSession } from "@/services/auth/token";

const ACCOUNT_FILE_PATH = path.join(
  process.cwd(),
  "data",
  "admin-accounts.json",
);

const registeredAdminSchema = z.object({
  userId: z.string().uuid(),
  email: z.string().email(),
  fullName: z.string().min(1).max(80),
  role: z.literal("ADMIN"),
  passwordSalt: z.string().min(1),
  passwordHash: z.string().min(1),
  createdAt: z.number().int().nonnegative(),
  updatedAt: z.number().int().nonnegative(),
});

const registeredAdminListSchema = z.array(registeredAdminSchema);

type RegisteredAdminAccount = z.infer<typeof registeredAdminSchema>;
type RegisterAdminAccountResult =
  | {
      ok: true;
      session: AdminSession;
    }
  | {
      ok: false;
      message: string;
    };

const accountRegistryMutex = new Mutex();

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function derivePasswordHash(password: string, passwordSalt: string) {
  return scryptSync(password, passwordSalt, 64).toString("hex");
}

function verifyPassword(password: string, account: RegisteredAdminAccount) {
  const storedHash = Buffer.from(account.passwordHash, "hex");
  const derivedHash = Buffer.from(
    derivePasswordHash(password, account.passwordSalt),
    "hex",
  );

  return (
    storedHash.length === derivedHash.length &&
    timingSafeEqual(storedHash, derivedHash)
  );
}

async function ensureAccountFile() {
  await mkdir(path.dirname(ACCOUNT_FILE_PATH), { recursive: true });

  try {
    await readFile(ACCOUNT_FILE_PATH, "utf8");
  } catch {
    await writeFile(ACCOUNT_FILE_PATH, "[]", "utf8");
  }
}

async function readAccounts() {
  await ensureAccountFile();

  try {
    const raw = await readFile(ACCOUNT_FILE_PATH, "utf8");
    return registeredAdminListSchema.parse(JSON.parse(raw));
  } catch {
    return [];
  }
}

async function writeAccounts(accounts: RegisteredAdminAccount[]) {
  await ensureAccountFile();
  await writeFile(ACCOUNT_FILE_PATH, JSON.stringify(accounts, null, 2), "utf8");
}

async function withAccountRegistryLock<T>(
  callback: (accounts: RegisteredAdminAccount[]) => Promise<{
    accounts: RegisteredAdminAccount[];
    value: T;
  }>,
) {
  return accountRegistryMutex.runExclusive(async () => {
    const result = await callback(await readAccounts());
    await writeAccounts(result.accounts);
    return result.value;
  });
}

function toSession(account: RegisteredAdminAccount): AdminSession {
  return {
    userId: account.userId,
    email: account.email,
    fullName: account.fullName,
    role: account.role,
  };
}

export async function authenticateRegisteredAdminAccount(input: {
  email: string;
  password: string;
}) {
  return withAccountRegistryLock<AdminSession | null>(async (accounts) => {
    const account =
      accounts.find(
        (candidate) => candidate.email === normalizeEmail(input.email),
      ) ?? null;

    if (!account || !verifyPassword(input.password, account)) {
      return {
        accounts,
        value: null,
      };
    }

    return {
      accounts,
      value: toSession(account),
    };
  });
}

export async function registerAdminAccount(input: {
  email: string;
  fullName: string;
  password: string;
}) {
  return withAccountRegistryLock<RegisterAdminAccountResult>(
    async (accounts) => {
      const normalizedEmail = normalizeEmail(input.email);

      if (accounts.some((account) => account.email === normalizedEmail)) {
        return {
          accounts,
          value: {
            ok: false as const,
            message: "Email ini sudah terdaftar. Gunakan Sign in untuk masuk.",
          },
        };
      }

      const now = Date.now();
      const passwordSalt = randomBytes(16).toString("hex");
      const nextAccount: RegisteredAdminAccount = {
        userId: crypto.randomUUID(),
        email: normalizedEmail,
        fullName: input.fullName.trim(),
        role: "ADMIN",
        passwordSalt,
        passwordHash: derivePasswordHash(input.password, passwordSalt),
        createdAt: now,
        updatedAt: now,
      };

      accounts.push(nextAccount);

      return {
        accounts,
        value: {
          ok: true as const,
          session: toSession(nextAccount),
        },
      };
    },
  );
}

export async function resetRegisteredAdminAccounts() {
  return withAccountRegistryLock<void>(async () => ({
    accounts: [],
    value: undefined,
  }));
}
