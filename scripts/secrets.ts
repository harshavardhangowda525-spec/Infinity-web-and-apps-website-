import { randomBytes } from "node:crypto";

/** Fresh values to paste into .env.local or the host's settings. Nothing is stored. */
for (const name of ["BETTER_AUTH_SECRET", "CRON_SECRET", "CRM_WEBHOOK_SECRET"]) {
  console.log(`${name}=${randomBytes(32).toString("base64url")}`);
}
