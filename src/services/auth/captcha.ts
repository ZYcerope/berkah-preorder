import { mkdir, readFile, writeFile } from "node:fs/promises";
import { randomInt } from "node:crypto";
import path from "node:path";

import { Mutex } from "async-mutex";
import { z } from "zod";

const CAPTCHA_FILE_PATH = path.join(process.cwd(), "data", "auth-captcha.json");
const CAPTCHA_TTL_MS = 1000 * 60 * 10;

const captchaRecordSchema = z.object({
  token: z.string().uuid(),
  prompt: z.string().min(1),
  expectedAnswer: z.string().min(1),
  createdAt: z.number().int().nonnegative(),
  expiresAt: z.number().int().nonnegative(),
});

const captchaRecordListSchema = z.array(captchaRecordSchema);

type CaptchaRecord = z.infer<typeof captchaRecordSchema>;
type VerifyCaptchaResult =
  | {
      ok: true;
    }
  | {
      ok: false;
      reason: "expired" | "invalid";
    };

export type CaptchaChallenge = {
  prompt: string;
  captchaToken: string;
};

const captchaMutex = new Mutex();

async function ensureCaptchaFile() {
  await mkdir(path.dirname(CAPTCHA_FILE_PATH), { recursive: true });

  try {
    await readFile(CAPTCHA_FILE_PATH, "utf8");
  } catch {
    await writeFile(CAPTCHA_FILE_PATH, "[]", "utf8");
  }
}

async function readCaptchaRecords() {
  await ensureCaptchaFile();

  try {
    const raw = await readFile(CAPTCHA_FILE_PATH, "utf8");
    return captchaRecordListSchema.parse(JSON.parse(raw));
  } catch {
    return [];
  }
}

async function writeCaptchaRecords(records: CaptchaRecord[]) {
  await ensureCaptchaFile();
  await writeFile(CAPTCHA_FILE_PATH, JSON.stringify(records, null, 2), "utf8");
}

function pruneExpiredCaptchaRecords(records: CaptchaRecord[], now: number) {
  return records.filter((record) => record.expiresAt > now);
}

async function withCaptchaLock<T>(
  callback: (records: CaptchaRecord[]) => Promise<{
    records: CaptchaRecord[];
    value: T;
  }>,
) {
  return captchaMutex.runExclusive(async () => {
    const result = await callback(await readCaptchaRecords());
    await writeCaptchaRecords(result.records);
    return result.value;
  });
}

function buildPrompt() {
  const operator = randomInt(0, 2) === 0 ? "+" : "-";
  let left = randomInt(4, 13);
  let right = randomInt(2, 9);

  if (operator === "-" && right > left) {
    [left, right] = [right, left];
  }

  const answer = operator === "+" ? left + right : left - right;

  return {
    prompt: `Berapa hasil ${left} ${operator} ${right}?`,
    expectedAnswer: String(answer),
  };
}

export async function createCaptchaChallenge(): Promise<CaptchaChallenge> {
  return withCaptchaLock(async (records) => {
    const now = Date.now();
    const nextRecords = pruneExpiredCaptchaRecords(records, now);
    const challenge = buildPrompt();
    const token = crypto.randomUUID();

    nextRecords.push({
      token,
      prompt: challenge.prompt,
      expectedAnswer: challenge.expectedAnswer,
      createdAt: now,
      expiresAt: now + CAPTCHA_TTL_MS,
    });

    return {
      records: nextRecords,
      value: {
        prompt: challenge.prompt,
        captchaToken: token,
      },
    };
  });
}

export async function verifyCaptchaChallenge(input: {
  captchaToken: string;
  captchaAnswer: string;
}) {
  return withCaptchaLock<VerifyCaptchaResult>(async (records) => {
    const now = Date.now();
    const nextRecords = pruneExpiredCaptchaRecords(records, now);
    const recordIndex = nextRecords.findIndex(
      (record) => record.token === input.captchaToken,
    );

    if (recordIndex === -1) {
      return {
        records: nextRecords,
        value: {
          ok: false as const,
          reason: "expired" as const,
        },
      };
    }

    const [record] = nextRecords.splice(recordIndex, 1);

    if (!record || record.expectedAnswer !== input.captchaAnswer.trim()) {
      return {
        records: nextRecords,
        value: {
          ok: false as const,
          reason: "invalid" as const,
        },
      };
    }

    return {
      records: nextRecords,
      value: {
        ok: true as const,
      },
    };
  });
}

export async function resetCaptchaChallenges() {
  return withCaptchaLock<void>(async () => ({
    records: [],
    value: undefined,
  }));
}
