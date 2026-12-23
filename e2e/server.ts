/** Prepares an empty database, a stand-in for Resend and a server that uses both. */
import { spawn } from "node:child_process";
import { rmSync } from "node:fs";
import { createServer } from "node:http";
import { Client } from "pg";
import { cronSecret, full, ownerLogin, post } from "./addresses";

const url = process.env.E2E_DATABASE_URL ?? "postgres://postgres@127.0.0.1:54329/infinity_e2e";
if (!/test|e2e/.test(new URL(url).pathname)) throw new Error("This database is wiped: its name must contain “e2e”.");

Object.assign(process.env, {
  DATABASE_URL: url,
  BETTER_AUTH_SECRET: "only-for-tests-only-for-tests-only-for-tests",
  CRON_SECRET: cronSecret,
  NEXT_PUBLIC_SITE_URL: full,
  RESEND_API_KEY: "test-key",
  RESEND_API_URL: post,
  EMAIL_FROM: "Infinity <hello@example.com>",
  OWNER_EMAIL: ownerLogin.email,
  CRM_WEBHOOK_URL: "",
  CRM_WEBHOOK_SECRET: "",
});

const client = new Client({ connectionString: url });
await client.connect();
await client.query("drop schema if exists public cascade; drop schema if exists drizzle cascade; create schema public");
const { migrateDatabase } = await import("../db/migrate");
await migrateDatabase(url);
await client.query("insert into availability (weekday, start_time, end_time) select d, '10:00', '19:00' from generate_series(0, 6) d");
await client.end();
const { setOwner } = await import("../lib/server/ownerAccount");
await setOwner(ownerLogin.email, ownerLogin.password, "Test Owner");
// What an earlier run remembered about the content of the old database.
rmSync(".next/cache/fetch-cache", { recursive: true, force: true });

const sent: unknown[] = [];
let down = false;
createServer((request, response) => {
  let body = "";
  request.on("data", (part) => (body += part));
  request.on("end", () => {
    if (request.url === "/down" || request.url === "/up") down = request.url === "/down";
    else if (request.method === "POST") {
      if (down) response.statusCode = 503;
      else sent.push(JSON.parse(body));
    }
    response.setHeader("content-type", "application/json");
    response.end(JSON.stringify(request.method === "GET" ? sent : {}));
  });
}).listen(new URL(post).port);

const next = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", new URL(full).port], { stdio: "inherit" });
next.on("exit", (code) => process.exit(code ?? 0));
for (const signal of ["SIGTERM", "SIGINT"] as const) process.on(signal, () => next.kill(signal));
