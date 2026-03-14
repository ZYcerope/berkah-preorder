import "server-only";

import { serverEnv } from "@/lib/env/server";
import type { DatabaseRepository } from "@/services/db/contracts";
import { demoRepository } from "@/services/db/demo/repository";
import { supabaseRepository } from "@/services/db/supabase/repository";

export const db: DatabaseRepository =
  serverEnv.APP_MODE === "supabase" ? supabaseRepository : demoRepository;
