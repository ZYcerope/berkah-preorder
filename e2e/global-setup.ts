import { execSync } from "node:child_process";

async function globalSetup() {
  execSync("npm run seed:demo", {
    stdio: "inherit",
  });
}

export default globalSetup;
