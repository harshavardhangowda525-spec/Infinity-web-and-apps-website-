import { Client } from "pg";
import { migrateDatabase } from "../../db/migrate";

const url = process.env.TEST_DATABASE_URL ?? "postgres://postgres@127.0.0.1:54329/infinity_test";

/** Starts from nothing every time, so the migrations are tested as well. */
export default async function setup() {
  if (!/test|e2e/.test(new URL(url).pathname)) throw new Error("The test database is wiped: its name must contain “test”.");
  const client = new Client({ connectionString: url });
  await client.connect().catch(() => {
    throw new Error("No test database. Run `npm run db:local` first, or set TEST_DATABASE_URL.");
  });
  await client.query("drop schema if exists public cascade; drop schema if exists drizzle cascade; create schema public");
  await client.end();
  await migrateDatabase(url);
  await migrateDatabase(url);
}
