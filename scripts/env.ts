import { existsSync } from "node:fs";

/** Scripts read the same .env.local that `next dev` does. What is already set wins. */
if (existsSync(".env.local")) process.loadEnvFile(".env.local");
