import { createHmac } from "node:crypto";
import { eq } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { db } from "@/db";
import { enquiries, enquiryEvents, formHits, outbox } from "@/db/schema";
import { saveEnquiry } from "@/lib/server/enquiries";
import { takeTurn } from "@/lib/server/limit";
import { deliverDue, retryFailed } from "@/lib/server/outbox";
import { form, monday, post, wipe, type Sent } from "./helpers";

const later = (minutes: number) => new Date(monday.getTime() + minutes * 60_000);
const isMail = ({ url }: Sent) => url.includes("resend");
const stored = async () => (await db().select().from(enquiries))[0]!;

beforeEach(wipe);
afterEach(() => vi.unstubAllGlobals());

describe("a failed email never loses an enquiry", () => {
  for (const [what, answer] of [["refuses", 500], ["never answers", "no answer"]] as const) {
    it(`keeps the enquiry when the email service ${what}, and delivers when it is back`, async () => {
      let working = false;
      const sent = post(() => (working ? 200 : answer));
      const { id } = await saveEnquiry(form(), monday);
      expect(await deliverDue({ now: monday, enquiryId: id })).toMatchObject({ sent: 0, waiting: 3 });
      expect(await stored()).toMatchObject({ id, name: "Asha Rao", phone: "+91 98765 43210", message: "Two branches.", notifyStatus: "notify_failed" });

      working = true;
      expect(await deliverDue({ now: monday })).toMatchObject({ sent: 0 });
      expect(await deliverDue({ now: later(1) })).toMatchObject({ sent: 3 });
      expect((await stored()).notifyStatus).toBe("sent");
      expect(sent.filter(isMail).map(({ body }) => body.to![0]).sort()).toEqual(["asha@example.com", "owner@example.com"]);
    });
  }

  it("keeps trying for two days, then waits for the owner to press Try again", async () => {
    let working = false;
    post(() => (working ? 200 : 503));
    await saveEnquiry(form({ email: "" }), monday);
    for (let minutes = 0; minutes < 60 * 72; minutes += 5) await deliverDue({ now: later(minutes) });
    const rows = await db().select().from(outbox);
    expect(rows.find(({ kind }) => kind === "enquiry_owner")).toMatchObject({ status: "failed", attempts: 9 });
    // The CRM: one try and three more.
    expect(rows.find(({ kind }) => kind === "crm")).toMatchObject({ status: "failed", attempts: 4 });
    expect((await stored()).name).toBe("Asha Rao");
    working = true;
    await retryFailed(later(5000));
    expect(await deliverDue({ now: later(5000) })).toMatchObject({ sent: 2 });
    expect((await stored()).notifyStatus).toBe("sent");
  }, 60_000);

  it("sends at once what is still waiting for its next attempt, when the owner asks", async () => {
    let working = false;
    post(() => (working ? 200 : 503));
    await saveEnquiry(form({ email: "" }), monday);
    await deliverDue({ now: monday });
    working = true;
    expect(await deliverDue({ now: later(0.5) })).toMatchObject({ sent: 0 });
    await retryFailed(later(0.5));
    expect(await deliverDue({ now: later(0.5) })).toMatchObject({ sent: 2 });
  });

  it("picks up a message whose sender died half way, and gives it the same key", async () => {
    const keys: string[] = [];
    post(({ headers }) => (headers["idempotency-key"] && keys.push(headers["idempotency-key"]), 200));
    await saveEnquiry(form({ email: "" }), monday);
    await db().update(outbox).set({ lockedUntil: later(2), attempts: 1 });
    expect(await deliverDue({ now: later(1) })).toMatchObject({ sent: 0 });
    expect(await deliverDue({ now: later(2) })).toMatchObject({ sent: 2 });
    const [owner] = await db().select().from(outbox).where(eq(outbox.kind, "enquiry_owner"));
    expect(keys).toEqual([owner!.id]);
  });
});

describe("enquiries", () => {
  it("stores one enquiry when the same form arrives several times", async () => {
    const same = form();
    const all = await Promise.all([1, 2, 3, 4].map(() => saveEnquiry(same, monday)));
    expect(new Set(all.map(({ id }) => id)).size).toBe(1);
    expect(await db().select().from(enquiries)).toHaveLength(1);
    expect(await db().select().from(enquiryEvents)).toHaveLength(1);
    expect(await db().select().from(outbox)).toHaveLength(3);
  });

  it("records where someone came from and what they agreed to", async () => {
    await saveEnquiry(form({ arrival: { utm: { source: "Instagram", campaign: "launch" }, landingPath: "/for/dental-clinics", referrer: "https://l.instagram.com/" } }), monday);
    expect(await stored()).toMatchObject({ source: "instagram", utm: { source: "Instagram", campaign: "launch" }, landingPath: "/for/dental-clinics", consentAt: monday });
    expect((await stored()).consentVersion).toBeTruthy();
  });

  it("sends the visitor nothing when they gave no address", async () => {
    const sent = post();
    await saveEnquiry(form({ email: "" }), monday);
    await deliverDue({ now: monday });
    expect(sent.filter(isMail).map(({ body }) => body.to![0])).toEqual(["owner@example.com"]);
  });

  it("escapes what people type, and keeps it out of the headers", async () => {
    const sent = post();
    await saveEnquiry(form({ business: "Clinic\r\nBcc: all@example.com", message: `<script>alert("x")</script><a href='http://bad'>` }), monday);
    await deliverDue({ now: monday });
    for (const { body } of sent.filter(isMail)) {
      expect(body.html).not.toMatch(/<script|<a href='/);
      expect(body.html).toContain("&lt;script&gt;");
      expect(body.subject).not.toMatch(/[\r\n]/);
    }
  });

  it("signs what it hands to the CRM", async () => {
    let raw = "";
    vi.stubGlobal("fetch", async (url: string, init: { headers: Record<string, string>; body: string }) => {
      if (url.includes("crm")) {
        const expected = createHmac("sha256", "only-for-tests-crm-secret").update(`${init.headers["x-infinity-timestamp"]}.${init.body}`).digest("hex");
        expect(init.headers["x-infinity-signature"]).toBe(expected);
        raw = init.body;
      }
      return new Response("{}");
    });
    await saveEnquiry(form(), monday);
    await deliverDue({ now: monday });
    expect(JSON.parse(raw)).toMatchObject({ event: "enquiry.created", enquiry: { businessName: "Test Clinic", ref: "clinic-12", source: "email" } });
  });
});

describe("limits", () => {
  it("allows five an hour for each address and each number, also when they arrive together", async () => {
    const together = await Promise.all(Array.from({ length: 12 }, (_, i) => takeTurn("enquiry", ["ip:1.2.3.4", `phone:${i}`], monday)));
    expect(together.filter(Boolean).length).toBeLessThanOrEqual(5);
    await db().delete(formHits);
    for (let i = 0; i < 5; i++) expect(await takeTurn("enquiry", [`ip:${i}`, "phone:9876543210"], monday)).not.toBeNull();
    expect(await takeTurn("enquiry", ["ip:9", "phone:9876543210"], monday)).toBeNull();
    expect(await takeTurn("booking", ["ip:9", "phone:9876543210"], monday)).not.toBeNull();
    expect(await takeTurn("enquiry", ["ip:9", "phone:9876543210"], later(61))).not.toBeNull();
  });
  it("stores no address or number", async () => {
    await takeTurn("enquiry", ["ip:1.2.3.4", "phone:9876543210"], monday);
    expect(JSON.stringify(await db().select().from(formHits))).not.toMatch(/1\.2\.3\.4|9876543210/);
  });
});
