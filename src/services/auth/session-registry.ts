import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { Mutex } from "async-mutex";
import { z } from "zod";

import type { AdminSession } from "@/services/auth/token";

const SESSION_ABSOLUTE_TIMEOUT_MS = 1000 * 60 * 60 * 24 * 7;
const SESSION_IDLE_TIMEOUT_MS = 1000 * 60 * 60 * 8;
const SESSION_FILE_PATH = path.join(
  process.cwd(),
  "data",
  "admin-sessions.json",
);

const sessionRegistrySchema = z.array(
  z.object({
    sessionId: z.string().uuid(),
    userId: z.string().uuid(),
    email: z.string().email(),
    role: z.literal("ADMIN"),
    createdAt: z.number().int().nonnegative(),
    lastSeenAt: z.number().int().nonnegative(),
    expiresAt: z.number().int().nonnegative(),
    revokedAt: z.number().int().nonnegative().nullable(),
  }),
);

type AdminSessionRecord = z.infer<typeof sessionRegistrySchema>[number];

const sessionFileMutex = new Mutex();

async function ensureSessionFile() {
  await mkdir(path.dirname(SESSION_FILE_PATH), { recursive: true });

  try {
    await readFile(SESSION_FILE_PATH, "utf8");
  } catch {
    await writeFile(SESSION_FILE_PATH, "[]", "utf8");
  }
}

async function readSessionRecords() {
  await ensureSessionFile();

  try {
    const raw = await readFile(SESSION_FILE_PATH, "utf8");
    const parsed = JSON.parse(raw) as unknown;
    return sessionRegistrySchema.parse(parsed);
  } catch {
    return [];
  }
}

async function writeSessionRecords(records: AdminSessionRecord[]) {
  await ensureSessionFile();
  await writeFile(SESSION_FILE_PATH, JSON.stringify(records, null, 2), "utf8");
}

function pruneExpiredRecords(records: AdminSessionRecord[], now: number) {
  return records.filter((record) => {
    if (record.revokedAt) {
      return false;
    }

    if (record.expiresAt <= now) {
      return false;
    }

    if (record.lastSeenAt + SESSION_IDLE_TIMEOUT_MS <= now) {
      return false;
    }

    return true;
  });
}

async function withSessionRegistryLock<T>(
  callback: (records: AdminSessionRecord[]) => Promise<{
    records: AdminSessionRecord[];
    value: T;
  }>,
) {
  return sessionFileMutex.runExclusive(async () => {
    const result = await callback(await readSessionRecords());
    await writeSessionRecords(result.records);
    return result.value;
  });
}

export async function createAdminSessionRecord(session: AdminSession) {
  return withSessionRegistryLock(async (records) => {
    const now = Date.now();
    const sessionId = crypto.randomUUID();
    const nextRecords = pruneExpiredRecords(records, now);

    nextRecords.push({
      sessionId,
      userId: session.userId,
      email: session.email,
      role: session.role,
      createdAt: now,
      lastSeenAt: now,
      expiresAt: now + SESSION_ABSOLUTE_TIMEOUT_MS,
      revokedAt: null,
    });

    return {
      records: nextRecords,
      value: sessionId,
    };
  });
}

export async function touchAdminSessionRecord(sessionId: string) {
  return withSessionRegistryLock(async (records) => {
    const now = Date.now();
    const nextRecords = pruneExpiredRecords(records, now);
    const recordIndex = nextRecords.findIndex(
      (record) => record.sessionId === sessionId,
    );

    if (recordIndex === -1) {
      return {
        records: nextRecords,
        value: null,
      };
    }

    const record = nextRecords[recordIndex];

    if (!record) {
      return {
        records: nextRecords,
        value: null,
      };
    }

    const nextRecord = {
      ...record,
      lastSeenAt: now,
    };
    nextRecords[recordIndex] = nextRecord;

    return {
      records: nextRecords,
      value: nextRecord,
    };
  });
}

export async function revokeAdminSessionRecord(sessionId: string) {
  return withSessionRegistryLock(async (records) => ({
    records: records.filter((record) => record.sessionId !== sessionId),
    value: undefined,
  }));
}

export async function revokeAllAdminSessionsForUser(userId: string) {
  return withSessionRegistryLock(async (records) => ({
    records: records.filter((record) => record.userId !== userId),
    value: undefined,
  }));
}

export async function resetAdminSessionRegistry() {
  return withSessionRegistryLock(async () => ({
    records: [],
    value: undefined,
  }));
}

export async function validateAdminSessionRecord(sessionId: string) {
  const now = Date.now();

  return withSessionRegistryLock(async (records) => {
    const nextRecords = pruneExpiredRecords(records, now);
    const record =
      nextRecords.find((candidate) => candidate.sessionId === sessionId) ??
      null;

    return {
      records: nextRecords,
      value: record,
    };
  });
}
