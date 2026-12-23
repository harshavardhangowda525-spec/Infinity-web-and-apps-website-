import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { createOTP } from "@better-auth/utils/otp";
import { beforeAll, describe, expect, it, vi } from "vitest";

/** What the "browser" sends with the next call. */
let sent = new Headers();
vi.mock("next/headers", () => ({ headers: async () => sent, cookies: async () => ({ set() {} }) }));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`redirect:${to}`);
  },
}));
vi.mock("next/cache", () => ({ refresh() {}, updateTag() {}, unstable_cache: (work: unknown) => work }));
vi.mock("next/server", () => ({ after() {} }));

import * as actions from "@/app/(admin)/admin/actions";
import { db } from "@/db";
import { enquiries, projects, session, testimonials, user } from "@/db/schema";
import * as admin from "@/lib/server/admin";
import { auth } from "@/lib/server/auth";
import { saveEnquiry } from "@/lib/server/enquiries";
import { setOwner } from "@/lib/server/ownerAccount";
import { form, wipe } from "./helpers";

const password = "a long test password";
const email = "owner@example.com";
let person: string;

const request = async (path: string, body: object, cookie = "") => {
  const response = await auth().handler(
    new Request(`http://localhost:3100/api/auth/${path}`, {
      method: "POST",
      headers: { "content-type": "application/json", origin: "http://localhost:3100", cookie, "x-forwarded-for": randomUUID() },
      body: JSON.stringify(body),
    }),
  );
  const cookies = response.headers.getSetCookie().map((one) => one.split(";")[0]!).join("; ");
  return { status: response.status, data: (await response.json()) as Record<string, unknown>, cookies };
};
const as = (cookie: string) => {
  sent = new Headers(cookie ? { cookie } : {});
};

const adminFunctions = Object.entries(admin).filter(([, value]) => typeof value === "function") as [string, (...args: unknown[]) => Promise<unknown>][];
const adminActions = Object.entries(actions) as [string, (...args: unknown[]) => Promise<unknown>][];

/** Calls everything the admin can do, with arguments that would work for the owner. */
async function tryEverything(expected: string) {
  const file = new FormData();
  file.set("status", "won");
  const args: Record<string, unknown[]> = { numbers: [], today: [], calendar: [], saveSettings: [{ websitePrice: 1 }], saveHours: [[]], listEnquiries: [{}], exportEnquiries: [{}] };
  for (const [name, call] of adminFunctions) await expect(call(...(args[name] ?? [person, "won"])), name).rejects.toThrow(expected);
  for (const [name, call] of adminActions) await expect(call(...(call.length > 1 ? [person, file] : [call.length ? file : undefined])), name).rejects.toThrow(expected);
}

beforeAll(async () => {
  await wipe();
  person = (await saveEnquiry(form())).id;
  await setOwner(email, password, "Test Owner");
});

describe("who can reach admin data", () => {
  it("nobody who is signed out, or who sends a made-up cookie, through any function or action", async () => {
    expect(adminFunctions.length).toBeGreaterThan(20);
    expect(adminActions.length).toBeGreaterThan(12);
    for (const cookie of ["", `better-auth.session_token=${randomUUID()}.${"a".repeat(43)}%3D`]) {
      as(cookie);
      await tryEverything("redirect:/admin/sign-in");
    }
    expect((await db().select().from(enquiries))[0]!.status).toBe("new");
  });

  it("no exported admin function is missing its lock", () => {
    const source = readFileSync("lib/server/admin.ts", "utf8");
    for (const [, name, start] of source.matchAll(/^export const (\w+) = (\w+)/gm)) {
      if (!["PAGE", "WEEKS"].includes(name!)) expect(start, name).toBe("ownerOnly");
    }
    expect(source).not.toMatch(/^export (async )?function/m);
  });

  it("every admin page and route asks for the owner itself, or only through locked functions", () => {
    const root = "app/(admin)/admin/(panel)";
    const files = readdirSync(root, { recursive: true, encoding: "utf8" }).filter((name) => /(page|route)\.tsx?$/.test(name));
    expect(files.length).toBeGreaterThan(6);
    for (const name of files) {
      const source = readFileSync(path.join(root, name), "utf8");
      expect(source, name).toMatch(/requireOwner\(\)|await owner\(\)|from "@\/lib\/server\/admin"/);
      expect(source, name).not.toMatch(/from "@\/db"/);
    }
  });

  it("a password alone opens nothing: not before two-factor is set up, and not after", async () => {
    const first = await request("sign-in/email", { email, password });
    expect(first.status).toBe(200);
    as(first.cookies);
    await tryEverything("redirect:/admin/two-factor");

    const started = await request("two-factor/enable", { password }, first.cookies);
    const secret = new URL(String(started.data.totpURI)).searchParams.get("secret")!;
    const { base32 } = await import("@better-auth/utils/base32");
    const code = () => createOTP(new TextDecoder().decode(base32.decode(secret))).totp();
    const verified = await request("two-factor/verify-totp", { code: await code() }, first.cookies);
    expect(verified.status).toBe(200);

    const again = await request("sign-in/email", { email, password });
    expect(again.data.twoFactorRedirect).toBe(true);
    as(again.cookies);
    await tryEverything("redirect:/admin/sign-in");

    const wrong = await request("two-factor/verify-totp", { code: "000000" }, again.cookies);
    expect(wrong.status).not.toBe(200);
    const right = await request("two-factor/verify-totp", { code: await code() }, again.cookies);
    expect(right.status).toBe(200);
    // And the owner does get in, or the refusals above would prove nothing.
    as(right.cookies);
    expect((await admin.listEnquiries({})).rows.map(({ id }) => id)).toEqual([person]);
    const change = new FormData();
    change.set("status", "contacted");
    expect(await actions.setStatusAction(person, change)).toEqual({ ok: true });
    expect((await admin.readEnquiry(person))!.enquiry.status).toBe("contacted");
  });

  it("someone signed in who is not the owner stays outside", async () => {
    const [cookies] = [sent.get("cookie")!];
    await db().update(user).set({ role: "none" });
    as(cookies);
    await tryEverything("redirect:/admin/sign-in");
    await db().update(user).set({ role: "owner" });
  });

  it("nobody can sign up, and there is only ever one owner", async () => {
    expect((await request("sign-up/email", { email: "me@example.com", password, name: "Me" })).status).toBe(400);
    await expect(setOwner("other@example.com", password, "Other")).rejects.toThrow("only be one");
    await expect(setOwner(email, "short", "Test Owner")).rejects.toThrow("12");
    expect(await db().select().from(user)).toHaveLength(1);
  });

  it("a new password signs every device out", async () => {
    expect((await db().select().from(session)).length).toBeGreaterThan(0);
    expect(await setOwner(email, `${password} 2`, "Test Owner")).toBe("reset");
    expect(await db().select().from(session)).toHaveLength(0);
    await tryEverything("redirect:/admin/sign-in");
  });
});

describe("permission before publishing", () => {
  it("is refused by the database, also when the permission note is only spaces", async () => {
    const project = { slug: "a", clientName: "A", summary: "A site", published: true };
    await expect(db().insert(projects).values({ ...project, permissionNote: "  " })).rejects.toThrow();
    await expect(db().insert(testimonials).values({ quote: "Good", person: "P", business: "B", published: true })).rejects.toThrow();
    await db().insert(projects).values({ ...project, permissionNote: "By email, 3 January" });
    await expect(db().update(projects).set({ permissionNote: "" }).where(eq(projects.slug, "a"))).rejects.toThrow();
  });
});
