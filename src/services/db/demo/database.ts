import path from "node:path";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { Mutex } from "async-mutex";

import { createDemoDatabase } from "@/services/db/demo/seed-data";
import { demoDatabaseSchema, type DemoDatabase } from "@/services/db/types";

const demoDatabaseMutex = new Mutex();
export const demoDatabasePath = path.join(
  process.cwd(),
  "data",
  "demo-db.json",
);

async function writeDemoDatabase(data: DemoDatabase) {
  await mkdir(path.dirname(demoDatabasePath), { recursive: true });
  await writeFile(demoDatabasePath, JSON.stringify(data, null, 2), "utf8");
}

export async function ensureDemoDatabase() {
  try {
    const raw = await readFile(demoDatabasePath, "utf8");
    return demoDatabaseSchema.parse(JSON.parse(raw));
  } catch {
    const seed = createDemoDatabase();
    await writeDemoDatabase(seed);
    return seed;
  }
}

export async function readDemoDatabase() {
  return ensureDemoDatabase();
}

export async function resetDemoDatabase(baseDate?: Date) {
  const nextState = createDemoDatabase(baseDate);
  await writeDemoDatabase(nextState);
  return nextState;
}

export async function withDemoDatabaseWrite<T>(
  mutator: (draft: DemoDatabase) => Promise<T> | T,
) {
  return demoDatabaseMutex.runExclusive(async () => {
    const currentState = await ensureDemoDatabase();
    const draft = structuredClone(currentState);
    const result = await mutator(draft);
    const validated = demoDatabaseSchema.parse(draft);
    await writeDemoDatabase(validated);
    return result;
  });
}
