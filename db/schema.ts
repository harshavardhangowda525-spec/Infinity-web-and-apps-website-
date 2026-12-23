import { sql } from "drizzle-orm";
import {
  bigint, boolean, check, date, index, integer, jsonb, pgTable, smallint, text, time, timestamp, uniqueIndex, uuid,
} from "drizzle-orm/pg-core";
import type { Utm } from "@/lib/source";
import { bookingStatuses, enquiryStatuses } from "@/lib/statuses";

const at = (name: string) => timestamp(name, { withTimezone: true });
const id = () => uuid("id").primaryKey().defaultRandom();
const createdAt = () => at("created_at").notNull().defaultNow();
const oneOf = (values: readonly string[]) => sql.raw(values.map((value) => `'${value}'`).join(", "));

export const enquiries = pgTable(
  "enquiries",
  {
    id: id(),
    /** Made by the browser, so a message sent twice by a shaky connection is stored once. */
    submissionId: uuid("submission_id").unique(),
    name: text("name").notNull(),
    phone: text("phone").notNull(),
    /** The last ten digits: finds the same person however the number was typed. */
    phoneKey: text("phone_key").notNull(),
    email: text("email"),
    businessName: text("business_name").notNull(),
    need: text("need").notNull(),
    message: text("message").notNull().default(""),
    designChoices: jsonb("design_choices").$type<Record<string, string>>(),
    source: text("source").notNull(),
    ref: text("ref"),
    utm: jsonb("utm").$type<Utm>(),
    landingPath: text("landing_path"),
    referrer: text("referrer"),
    status: text("status", { enum: enquiryStatuses }).notNull().default("new"),
    notes: text("notes").notNull().default(""),
    followUpAt: at("follow_up_at"),
    consentVersion: text("consent_version"),
    consentAt: at("consent_at"),
    /** Whether the owner has been told by email. "none" when the owner typed it in. */
    notifyStatus: text("notify_status", { enum: ["pending", "sent", "notify_failed", "none"] }).notNull().default("pending"),
    createdAt: createdAt(),
  },
  (t) => [
    index("enquiries_created").on(t.createdAt),
    index("enquiries_status").on(t.status),
    index("enquiries_phone").on(t.phoneKey),
    check("enquiries_status_known", sql`${t.status} in (${oneOf(enquiryStatuses)})`),
  ],
);

export const enquiryEvents = pgTable(
  "enquiry_events",
  {
    id: id(),
    enquiryId: uuid("enquiry_id").notNull().references(() => enquiries.id, { onDelete: "cascade" }),
    type: text("type", { enum: ["created", "status_changed", "note", "call", "email"] }).notNull(),
    data: jsonb("data").$type<Record<string, string>>().notNull().default({}),
    createdAt: createdAt(),
  },
  (t) => [index("events_enquiry").on(t.enquiryId, t.createdAt)],
);

export const bookings = pgTable(
  "bookings",
  {
    id: id(),
    enquiryId: uuid("enquiry_id").notNull().references(() => enquiries.id, { onDelete: "cascade" }),
    startsAt: at("starts_at").notNull(),
    endsAt: at("ends_at").notNull(),
    status: text("status", { enum: bookingStatuses }).notNull().default("booked"),
    manageTokenHash: text("manage_token_hash").notNull().unique(),
    /** Goes up on every change, so calendar apps update the event instead of adding another. */
    sequence: integer("sequence").notNull().default(0),
    reminderSentAt: at("reminder_sent_at"),
    createdAt: createdAt(),
  },
  (t) => [
    // The promise that a slot is given out once. A second constraint, bookings_no_overlap,
    // written by hand in the migration, also refuses calls that only partly overlap.
    uniqueIndex("bookings_one_per_slot").on(t.startsAt).where(sql`${t.status} <> 'cancelled'`),
    index("bookings_enquiry").on(t.enquiryId),
    check("bookings_status_known", sql`${t.status} in (${oneOf(bookingStatuses)})`),
    check("bookings_order", sql`${t.endsAt} > ${t.startsAt}`),
  ],
);

/** Weekly call hours in Indian time. Weekday 0 is Sunday. */
export const availability = pgTable(
  "availability",
  {
    id: id(),
    weekday: smallint("weekday").notNull(),
    startTime: time("start_time").notNull(),
    endTime: time("end_time").notNull(),
  },
  (t) => [
    check("availability_weekday", sql`${t.weekday} between 0 and 6`),
    check("availability_order", sql`${t.endTime} > ${t.startTime}`),
  ],
);

export const blockedDates = pgTable("blocked_dates", {
  date: date("date").primaryKey(),
  reason: text("reason").notNull().default(""),
});

export const projects = pgTable(
  "projects",
  {
    id: id(),
    slug: text("slug").notNull().unique(),
    clientName: text("client_name").notNull(),
    title: text("title").notNull().default(""),
    summary: text("summary").notNull(),
    body: text("body").notNull().default(""),
    services: text("services").notNull().default(""),
    year: integer("year"),
    liveUrl: text("live_url").notNull().default(""),
    cover: text("cover").notNull().default(""),
    filmPath: text("film_path").notNull().default(""),
    permissionNote: text("permission_note").notNull().default(""),
    published: boolean("published").notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [check("projects_need_permission", sql`not ${t.published} or btrim(${t.permissionNote}) <> ''`)],
);

export const testimonials = pgTable(
  "testimonials",
  {
    id: id(),
    quote: text("quote").notNull(),
    person: text("person").notNull(),
    business: text("business").notNull(),
    permissionNote: text("permission_note").notNull().default(""),
    published: boolean("published").notNull().default(false),
  },
  (t) => [check("testimonials_need_permission", sql`not ${t.published} or btrim(${t.permissionNote}) <> ''`)],
);

export const faqs = pgTable("faqs", {
  id: id(),
  page: text("page").notNull(),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  published: boolean("published").notNull().default(false),
});

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
});

/**
 * Everything that has to leave the building: emails and the CRM hand-off.
 * Written in the same transaction as the enquiry or booking it is about, then
 * delivered and retried until it arrives.
 */
export const outbox = pgTable(
  "outbox",
  {
    id: id(),
    kind: text("kind").notNull(),
    /** One row per message that should exist, however often a job runs. */
    dedupeKey: text("dedupe_key").notNull().unique(),
    enquiryId: uuid("enquiry_id").references(() => enquiries.id, { onDelete: "cascade" }),
    bookingId: uuid("booking_id").references(() => bookings.id, { onDelete: "cascade" }),
    payload: jsonb("payload").$type<Record<string, string>>().notNull().default({}),
    status: text("status", { enum: ["pending", "sent", "failed", "skipped"] }).notNull().default("pending"),
    attempts: integer("attempts").notNull().default(0),
    nextAttemptAt: at("next_attempt_at").notNull().defaultNow(),
    lockedUntil: at("locked_until"),
    lastError: text("last_error"),
    sentAt: at("sent_at"),
    createdAt: createdAt(),
  },
  (t) => [index("outbox_due").on(t.nextAttemptAt).where(sql`${t.status} = 'pending'`)],
);

/** Keys are keyed hashes: no address or number can be read back from here. */
export const formHits = pgTable(
  "form_hits",
  { id: id(), key: text("key").notNull(), createdAt: createdAt() },
  (t) => [index("form_hits_key").on(t.key, t.createdAt)],
);

/* Better Auth ------------------------------------------------------------- */

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  role: text("role").notNull().default("none"),
  twoFactorEnabled: boolean("two_factor_enabled").default(false),
  createdAt: createdAt(),
  updatedAt: at("updated_at").notNull().defaultNow(),
});
export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: at("expires_at").notNull(),
    token: text("token").notNull().unique(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
    updatedAt: at("updated_at").notNull().defaultNow(),
  },
  (t) => [index("session_user").on(t.userId)],
);
export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: at("access_token_expires_at"),
    refreshTokenExpiresAt: at("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: createdAt(),
    updatedAt: at("updated_at").notNull().defaultNow(),
  },
  (t) => [index("account_user").on(t.userId)],
);
export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: at("expires_at").notNull(),
    createdAt: createdAt(),
    updatedAt: at("updated_at").notNull().defaultNow(),
  },
  (t) => [index("verification_identifier").on(t.identifier)],
);
export const twoFactor = pgTable(
  "two_factor",
  {
    id: text("id").primaryKey(),
    secret: text("secret").notNull(),
    backupCodes: text("backup_codes").notNull(),
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    verified: boolean("verified").default(true),
    failedVerificationCount: integer("failed_verification_count").default(0),
    lockedUntil: at("locked_until"),
  },
  (t) => [index("two_factor_secret").on(t.secret), index("two_factor_user").on(t.userId)],
);
export const rateLimit = pgTable("rate_limit", {
  id: text("id").primaryKey(),
  key: text("key").notNull().unique(),
  count: integer("count").notNull(),
  lastRequest: bigint("last_request", { mode: "number" }).notNull(),
});
