import "./env";
import { migrateDatabase } from "../db/migrate";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("Set DATABASE_URL first, in .env.local or in the command.");
await migrateDatabase(url);
console.log(`The database is up to date (${new URL(url).hostname}).`);
