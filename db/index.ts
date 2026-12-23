import { attachDatabasePool } from "@vercel/functions";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { env } from "@/lib/server/env";
import * as schema from "./schema";

function connect(url: string) {
  const pool = new Pool({ connectionString: url, max: 5, idleTimeoutMillis: 5_000, connectionTimeoutMillis: 5_000 });
  // A dropped idle connection is replaced on the next query; unhandled, it would end the process.
  pool.on("error", (error) => console.error("Database connection lost:", error.message));
  attachDatabasePool(pool);
  return drizzle(pool, { schema });
}

export type Database = ReturnType<typeof connect>;
export type Transaction = Parameters<Parameters<Database["transaction"]>[0]>[0];
/** Either: most queries can run alone or as part of a larger change. */
export type Queryable = Database | Transaction;

// One pool, also across the reloads of `next dev`.
const kept = globalThis as unknown as { infinityDb?: Database };

export function db(): Database {
  return (kept.infinityDb ??= connect(env().databaseUrl));
}

/** The Postgres error code, wherever the driver or Drizzle wrapped it. */
export function pgCode(error: unknown): string | undefined {
  for (let e = error as { code?: unknown; cause?: unknown } | undefined; e; e = e.cause as typeof e) {
    if (typeof e.code === "string" && /^[0-9A-Z]{5}$/.test(e.code)) return e.code;
  }
}
