import path from "node:path";
import { defineConfig } from "vitest/config";

const root = import.meta.dirname;
const alias = {
  "@": root,
  // The real package refuses to load outside a React server build.
  "server-only": path.resolve(root, "tests/db/server-only.ts"),
};

export default defineConfig({
  test: {
    projects: [
      { resolve: { alias }, test: { name: "unit", include: ["tests/*.test.ts"] } },
      {
        resolve: { alias },
        test: {
          name: "db",
          include: ["tests/db/*.test.ts"],
          globalSetup: "tests/db/setup.ts",
          // They share one database.
          fileParallelism: false,
          env: {
            DATABASE_URL: process.env.TEST_DATABASE_URL ?? "postgres://postgres@127.0.0.1:54329/infinity_test",
            BETTER_AUTH_SECRET: "only-for-tests-only-for-tests-only-for-tests",
            CRON_SECRET: "only-for-tests-cron",
            NEXT_PUBLIC_SITE_URL: "http://localhost:3100",
            RESEND_API_KEY: "test-key",
            EMAIL_FROM: "Infinity <hello@example.com>",
            OWNER_EMAIL: "owner@example.com",
            CRM_WEBHOOK_URL: "https://crm.example.com/hook",
            CRM_WEBHOOK_SECRET: "only-for-tests-crm-secret",
          },
        },
      },
    ],
  },
});
