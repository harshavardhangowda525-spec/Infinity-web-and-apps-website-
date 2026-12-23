import { z } from "zod";
import { facts } from "@/content/facts";

const blank = (value: unknown) => (typeof value === "string" && value.trim() === "" ? undefined : value);
const optional = <T extends z.ZodType>(type: T) => z.preprocess(blank, type.optional());

const schema = z.object({
  DATABASE_URL: z.preprocess(blank, z.string().regex(/^postgres(ql)?:\/\//, "must be a postgres:// address")),
  BETTER_AUTH_SECRET: z.preprocess(blank, z.string().min(32, "must be at least 32 characters")),
  CRON_SECRET: z.preprocess(blank, z.string().min(16, "must be at least 16 characters")),
  NEXT_PUBLIC_SITE_URL: z.preprocess(blank, z.url()),
  RESEND_API_KEY: optional(z.string()),
  EMAIL_FROM: optional(z.string()),
  OWNER_EMAIL: optional(z.email()),
  CRM_WEBHOOK_URL: optional(z.url()),
  CRM_WEBHOOK_SECRET: optional(z.string().min(16, "must be at least 16 characters")),
  /** Tests point this at a stand-in for Resend. */
  RESEND_API_URL: optional(z.url()),
});

const pairs = [
  ["RESEND_API_KEY", "EMAIL_FROM"],
  ["CRM_WEBHOOK_URL", "CRM_WEBHOOK_SECRET"],
] as const;

export type Env = ReturnType<typeof read>;

function read(source: Record<string, string | undefined>) {
  const result = schema.safeParse(source);
  // Checked apart from the schema, so that every problem is named at once.
  const alone = pairs.flatMap(([a, b]) => {
    const [hasA, hasB] = [blank(source[a]), blank(source[b])].map(Boolean);
    return hasA === hasB ? [] : [`  ${hasA ? b : a} is needed together with ${hasA ? a : b}`];
  });
  if (!result.success || alone.length) {
    // Names and reasons only: a value could be a secret.
    const lines = (result.error?.issues ?? []).map((issue) => `  ${issue.path.join(".")} ${issue.input === undefined && issue.code === "invalid_type" ? "is missing" : issue.message}`);
    throw new Error(`The environment is not complete:\n${[...lines, ...alone].join("\n")}`);
  }
  const e = result.data;
  return {
    databaseUrl: e.DATABASE_URL,
    secret: e.BETTER_AUTH_SECRET,
    cronSecret: e.CRON_SECRET,
    siteUrl: e.NEXT_PUBLIC_SITE_URL.replace(/\/$/, ""),
    ownerEmail: e.OWNER_EMAIL ?? facts.email.value,
    email: e.RESEND_API_KEY ? { key: e.RESEND_API_KEY, from: e.EMAIL_FROM!, url: e.RESEND_API_URL ?? "https://api.resend.com" } : null,
    crm: e.CRM_WEBHOOK_URL ? { url: e.CRM_WEBHOOK_URL, secret: e.CRM_WEBHOOK_SECRET! } : null,
  };
}

let known: Env | undefined;

/**
 * Whether the database is connected at all. Without DATABASE_URL the site
 * still runs: forms hand the message to the visitor's own email app and the
 * admin is closed. With it, everything else must be right as well.
 */
export function backendOn(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

export function env(): Env {
  return (known ??= read(process.env));
}

export { read as readEnv };
