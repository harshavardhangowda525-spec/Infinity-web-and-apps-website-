import { describe, expect, it } from "vitest";
import { csv } from "@/lib/csv";
import { consent } from "@/lib/enquiry";
import { internationalDigits, phoneKey, waLink } from "@/lib/phone";
import { readEnv } from "@/lib/server/env";
import { calendarFile } from "@/lib/server/ics";
import { readForm } from "@/lib/server/input";
import { describeHours, openSlots, type WeeklyHours } from "@/lib/slots";
import { sourceOf } from "@/lib/source";
import { addDays, fromIst, isDay, istDate, istDay, istTime } from "@/lib/time";

const ist = (day: string, time: string) => new Date(`${day}T${time}:00+05:30`);
const raw = {
  submissionId: "6a3f3b0e-7c57-4f0e-9d9f-3b1c0a2f7e11", name: "Asha", phone: "98765 43210", business: "Clinic", need: "Website", message: "",
  consent: true, consentVersion: consent.version, website: "", took: 9000,
};

describe("Indian time", () => {
  it("turns days and clocks into moments and back, across midnight UTC", () => {
    expect(fromIst("2027-01-04", "03:00").toISOString()).toBe("2027-01-03T21:30:00.000Z");
    expect(istDate(new Date("2027-01-03T18:30:00Z"))).toBe("2027-01-04");
    expect(istDate(new Date("2027-01-03T18:29:59Z"))).toBe("2027-01-03");
    expect(istDay(ist("2027-01-04", "00:10"))).toBe("Monday 4 January");
    expect([istTime(ist("2027-01-04", "12:00")), istTime(ist("2027-01-04", "00:20")), istTime(ist("2027-01-04", "15:20"))]).toEqual(["12:00 pm", "12:20 am", "3:20 pm"]);
    expect(addDays("2027-02-28", 1)).toBe("2027-03-01");
    expect([isDay("2027-02-30"), isDay("2027-02-28"), isDay("tomorrow")]).toEqual([false, true, false]);
  });
});

describe("free times", () => {
  const mondays: WeeklyHours[] = [{ weekday: 1, startTime: "10:00:00", endTime: "11:10:00" }];
  const now = ist("2027-01-03", "20:00");
  const list = (options: Partial<Parameters<typeof openSlots>[0]> = {}) => openSlots({ hours: mondays, blocked: [], busy: [], now, ...options });

  it("offers whole 20-minute calls inside the hours, for 21 days", () => {
    const times = list();
    expect(times.slice(0, 4).map((t) => t.toISOString())).toEqual(["10:00", "10:20", "10:40"].map((t) => ist("2027-01-04", t).toISOString()).concat(ist("2027-01-11", "10:00").toISOString()));
    expect(times).toHaveLength(9);
  });
  it("keeps four hours' notice, to the minute", () => {
    expect(list({ now: ist("2027-01-04", "06:20") })[0]).toEqual(ist("2027-01-04", "10:20"));
    expect(list({ now: ist("2027-01-04", "06:21") })[0]).toEqual(ist("2027-01-04", "10:40"));
  });
  it("leaves out blocked days and everything a booked call touches", () => {
    expect(list({ blocked: ["2027-01-04"] })[0]).toEqual(ist("2027-01-11", "10:00"));
    const busy = [{ startsAt: ist("2027-01-04", "10:10"), endsAt: ist("2027-01-04", "10:30") }];
    expect(list({ busy })[0]).toEqual(ist("2027-01-04", "10:40"));
  });
  it("describes the hours in words", () => {
    const week = (days: number[], startTime: string, endTime: string) => days.map((weekday) => ({ weekday, startTime, endTime }));
    expect(describeHours([...week([1, 2, 3, 4, 5], "10:00", "13:00"), ...week([1, 2, 3, 4, 5], "14:30", "19:00"), ...week([6], "10:00", "12:00")])).toEqual([
      "Monday to Friday, 10 am to 1 pm and 2:30 pm to 7 pm",
      "Saturday, 10 am to 12 pm",
    ]);
  });
});

describe("what a public form may send", () => {
  it("accepts a good one and cleans the text", () => {
    const read = readForm({ ...raw, name: "  Asha\n Rao ", arrival: { ref: "x".repeat(500) }, price: 1 });
    if (!read.ok) throw new Error("refused");
    expect(read.form.name).toBe("Asha Rao");
    expect(read.form.arrival.ref).toHaveLength(80);
    expect(read.form).not.toHaveProperty("price");
  });
  it("refuses nonsense, robots, missing consent, and forms filled faster than a person can", () => {
    for (const bad of [null, "text", [], {}, { ...raw, name: 5 }, { ...raw, message: "x".repeat(5000) }]) expect(readForm(bad).ok).toBe(false);
    expect(readForm({ ...raw, website: "http://spam" })).toMatchObject({ ok: false, problem: expect.stringContaining("email") });
    expect(readForm({ ...raw, consent: false })).toMatchObject({ ok: false, errors: { consent: expect.any(String) } });
    expect(readForm({ ...raw, took: 900 })).toMatchObject({ ok: false, problem: expect.stringContaining("quick") });
    expect(readForm({ ...raw, email: "not an address" })).toMatchObject({ ok: false, errors: { email: expect.any(String) } });
  });
});

describe("where someone came from", () => {
  it.each([
    [{}, "direct"],
    [{ ref: "clinic-12" }, "email"],
    [{ ref: "Instagram" }, "instagram"],
    [{ utm: { source: "IG" } }, "instagram"],
    [{ utm: { source: "Newsletter Jan" }, ref: "x" }, "newsletter-jan"],
    [{ referrer: "https://l.instagram.com" }, "instagram"],
    [{ referrer: "https://www.google.co.in" }, "google"],
    [{ referrer: "https://www.justdial.com" }, "justdial-com"],
    [{ referrer: "nonsense" }, "direct"],
  ])("%o is %s", (arrival, source) => expect(sourceOf(arrival)).toBe(source));
});

describe("phone numbers", () => {
  it("knows one person however the number is typed", () => {
    expect(new Set(["98765 43210", "+91 98765-43210", "098765 43210", "0091 9876543210"].map(phoneKey)).size).toBe(1);
    expect(["98765 43210", "+91 98765-43210", "098765 43210", "0091 9876543210"].map(internationalDigits)).toEqual(Array(4).fill("919876543210"));
    expect(internationalDigits("+44 20 7946 0958")).toBe("442079460958");
    expect(waLink("9876543210", "a b")).toBe("https://wa.me/919876543210?text=a%20b");
  });
});

describe("files", () => {
  it("writes a CSV that opens correctly and runs nothing", () => {
    expect(csv(["A", "B"], [['say "hi", all', "=1+1"], ["two\nlines", null], ["+91 98", "@x"]])).toBe(
      '\uFEFFA,B\r\n"say ""hi"", all",\'=1+1\r\n"two\nlines",\r\n\'+91 98,\'@x\r\n',
    );
  });
  it("writes a calendar file with short lines and safe text", () => {
    const file = calendarFile(
      { id: "1", startsAt: ist("2027-01-05", "10:20"), endsAt: ist("2027-01-05", "10:40"), sequence: 2, status: "booked" },
      { title: "Call; with, commas", details: `ಬೆಂಗಳೂರು ${"long ".repeat(40)}\nEND:VEVENT`, now: ist("2027-01-04", "09:00") },
    );
    for (const line of file.split("\r\n")) expect(Buffer.byteLength(line)).toBeLessThanOrEqual(75);
    expect(file.match(/^END:VEVENT/gm)).toHaveLength(1);
    expect(file).toContain("SUMMARY:Call\\; with\\, commas");
    expect(file).toContain("SEQUENCE:2");
  });
});

describe("the environment", () => {
  const good = { DATABASE_URL: "postgres://u:p@host/db", BETTER_AUTH_SECRET: "s".repeat(32), CRON_SECRET: "c".repeat(16), NEXT_PUBLIC_SITE_URL: "https://example.com/" };
  it("accepts the minimum, with empty lines for the rest", () => {
    expect(readEnv({ ...good, RESEND_API_KEY: "", CRM_WEBHOOK_URL: "" })).toMatchObject({ siteUrl: "https://example.com", email: null, crm: null });
  });
  it("names what is missing without repeating any value", () => {
    const read = () => readEnv({ ...good, CRON_SECRET: "", BETTER_AUTH_SECRET: "tooshort", RESEND_API_KEY: "re_secret" });
    expect(read).toThrow(/CRON_SECRET/);
    expect(read).toThrow(/BETTER_AUTH_SECRET/);
    expect(read).toThrow(/EMAIL_FROM/);
    expect(read).not.toThrow(/tooshort|re_secret/);
  });
});
