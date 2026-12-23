import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { twoFactor } from "better-auth/plugins";
import { db } from "@/db";
import * as schema from "@/db/schema";
import { env } from "./env";

/**
 * Admin sign-in. There is one account, made by `npm run owner:create`, and no
 * way to sign up. Two-factor is not optional: see requireOwner.
 */
function make() {
  const { siteUrl, secret } = env();
  return betterAuth({
    appName: "Infinity Web and Apps",
    baseURL: siteUrl,
    secret,
    database: drizzleAdapter(db(), { provider: "pg", schema, transaction: true }),
    emailAndPassword: { enabled: true, disableSignUp: true, minPasswordLength: 12, maxPasswordLength: 128 },
    user: { additionalFields: { role: { type: "string", required: false, defaultValue: "none", input: false } } },
    session: { expiresIn: 60 * 60 * 24 * 14, updateAge: 60 * 60 * 24 },
    rateLimit: {
      enabled: true,
      storage: "database",
      window: 60,
      max: 60,
      customRules: {
        "/sign-in/email": { window: 300, max: 8 },
        "/two-factor/*": { window: 300, max: 10 },
        "/get-session": false,
      },
    },
    advanced: { ipAddress: { ipAddressHeaders: ["x-forwarded-for"] } },
    plugins: [twoFactor({ issuer: "Infinity Web and Apps" })],
    telemetry: { enabled: false },
  });
}

let made: ReturnType<typeof make> | undefined;
export const auth = () => (made ??= make());
