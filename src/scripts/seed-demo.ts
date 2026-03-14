import { resetRegisteredAdminAccounts } from "@/services/auth/account-registry";
import { resetCaptchaChallenges } from "@/services/auth/captcha";
import { resetAdminSessionRegistry } from "@/services/auth/session-registry";
import {
  demoDatabasePath,
  resetDemoDatabase,
} from "@/services/db/demo/database";

async function main() {
  await resetDemoDatabase();
  await resetRegisteredAdminAccounts();
  await resetCaptchaChallenges();
  await resetAdminSessionRegistry();
  console.log(`Demo data seeded at ${demoDatabasePath}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
