import path from "node:path";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Client } from "pg";
import { homeFaqs } from "@/content/faqs";
import { faqs, settings } from "./schema";

/** Brings a database up to date, and copies the first questions in once. Safe to run again. */
export async function migrateDatabase(url: string) {
  const client = new Client({ connectionString: url });
  await client.connect();
  try {
    const db = drizzle(client);
    await migrate(db, { migrationsFolder: path.resolve(import.meta.dirname, "migrations") });
    await db.transaction(async (tx) => {
      const first = await tx.insert(settings).values({ key: "faqsCopied", value: true }).onConflictDoNothing().returning();
      if (first.length === 0) return;
      const [existing] = await tx.select({ id: faqs.id }).from(faqs).where(eq(faqs.page, "home")).limit(1);
      if (!existing) await tx.insert(faqs).values(homeFaqs.map((faq, i) => ({ ...faq, page: "home", sortOrder: i })));
    });
  } finally {
    await client.end();
  }
}
