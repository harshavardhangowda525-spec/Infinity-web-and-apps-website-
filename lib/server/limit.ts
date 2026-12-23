import { and, gt, inArray, lt, sql } from "drizzle-orm";
import { db } from "@/db";
import { formHits } from "@/db/schema";
import { sign } from "./crypto";

const PER_HOUR = 5;
const HOUR = 3_600_000;

/**
 * Counts one use of a public form against each key (an address, a phone
 * number). Written first and counted after, so requests arriving together
 * cannot all slip under the limit. Returns null when over it, otherwise a way
 * to take the count back if nothing was sent after all.
 */
export async function takeTurn(form: string, keys: string[], now = new Date()): Promise<(() => Promise<void>) | null> {
  const hashed = keys.filter(Boolean).map((key) => sign("limit", `${form}:${key}`));
  if (hashed.length === 0) return async () => {};
  const rows = await db().insert(formHits).values(hashed.map((key) => ({ key, createdAt: now }))).returning({ id: formHits.id });
  const giveBack = async () => {
    await db().delete(formHits).where(inArray(formHits.id, rows.map(({ id }) => id)));
  };
  const counts = await db()
    .select({ key: formHits.key, used: sql<number>`count(*)::int` })
    .from(formHits)
    .where(and(inArray(formHits.key, hashed), gt(formHits.createdAt, new Date(now.getTime() - HOUR))))
    .groupBy(formHits.key);
  if (counts.some(({ used }) => used > PER_HOUR)) {
    await giveBack();
    return null;
  }
  return giveBack;
}

export async function forgetOldTurns(now = new Date()) {
  await db().delete(formHits).where(lt(formHits.createdAt, new Date(now.getTime() - 24 * HOUR)));
}

/** The visitor's address as the host reports it. Vercel overwrites this header, so it cannot be forged there. */
export function addressOf(headers: Headers): string {
  return headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "";
}

