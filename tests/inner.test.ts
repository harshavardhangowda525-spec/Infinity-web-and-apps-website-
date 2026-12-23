import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { arrivalScript, readArrival } from "@/lib/arrival";
import { industries } from "@/content/industries";
import { designChoices, kinds, type Kind } from "@/lib/designKinds";
import { APPS, DESK } from "@/lib/films";
import { days, readClinic, TODAY, treatments, type View } from "@/lib/sampleClinic";

describe("the sample clinic", () => {
  it("adds up: every view, treatment by treatment and bar by bar", () => {
    for (const view of ["day", "month"] as View[]) {
      const all = readClinic(view, "All");
      const parts = treatments.map((t) => readClinic(view, t));
      for (const key of ["total", "missed", "fees"] as const) expect(parts.reduce((n, p) => n + p[key], 0), `${view} ${key}`).toBe(all[key]);
      for (const one of [all, ...parts]) expect(one.bars.reduce((n, { value }) => n + value, 0)).toBe(one.total);
    }
  });
  it("tells the same story by day and by month", () => {
    expect(readClinic("month", "All").bars[TODAY - 1]!.value).toBe(readClinic("day", "All").total);
    expect(days).toHaveLength(31);
    expect(days.filter(({ closed }) => closed).every(({ weekday }) => weekday === "Sun")).toBe(true);
    for (const { counts, missed, date } of days) for (const t of treatments) {
      expect(missed[t]).toBeLessThanOrEqual(counts[t]);
      if (date > TODAY) expect(missed[t]).toBe(0);
    }
  });
});

describe("the trade pages", () => {
  it("say something different for each trade", () => {
    const said = industries.flatMap(({ title, lead, description, problem, problemMore, features, questions }) => [title, lead, description, problem, problemMore, ...features.flat(), ...questions.flat()]);
    expect(new Set(said).size).toBe(said.length);
    expect(industries.map(({ slug }) => slug)).toEqual(["dental-clinics", "physiotherapy", "gyms", "salons"]);
  });
  it("have a picture that says what it shows", () => {
    for (const { picture, pictureAlt } of industries) {
      for (const type of ["avif", "webp"]) expect(existsSync(`public/stills/${picture}.${type}`), picture).toBe(true);
      expect(pictureAlt.length).toBeGreaterThan(60);
    }
  });
  it("promise no cure, no result and no place on Google", () => {
    const words = readFileSync("content/industries.ts", "utf8");
    expect(words).not.toMatch(/guarantee|pain.free|100%|\bbest (dentist|clinic|physio)|testimonial|patients? (say|love)|first place/i);
  });
});

describe("the films' captions", () => {
  it.each([["apps", APPS.captions], ["web-apps", DESK.captions]] as const)("%s: from the first frame to the last, never two at once, each with a still", (film, captions) => {
    expect(captions[0]![0]).toBe(0);
    expect(captions.at(-1)![1]).toBeGreaterThan(1);
    captions.slice(1).forEach(([from], i) => expect(from).toBeGreaterThan(captions[i]![1]));
    captions.forEach((_, i) => expect(existsSync(`public/stills/${film}-${i}.avif`)).toBe(true));
  });
});

it("a design reads plainly in the owner's email, with or without a name", () => {
  for (const kind of Object.keys(kinds) as Kind[]) expect(designChoices({ business: "", kind })).toEqual({ "Sample design": `${kinds[kind]} homepage` });
  expect(designChoices({ business: "Rao Clinic", kind: "clinic" })).toEqual({ "Sample design": "Clinic homepage", "Name on it": "Rao Clinic" });
});

describe("how a visit began", () => {
  const visit = (href: string, referrer = "", kept: string | null = null) => {
    let saved = kept;
    const storage = { getItem: () => saved, setItem: (_: string, value: string) => void (saved = value) };
    new Function("sessionStorage", "location", "document", arrivalScript)(storage, new URL(href), { referrer });
    return saved;
  };
  it("keeps the label of an outreach email, the first page and only the name of the site before", () => {
    const first = visit("https://x.in/for/gyms?ref=gym-4&utm_campaign=dec", "https://mail.example.com/inbox/private?id=1");
    expect(readArrival(first)).toEqual({ ref: "gym-4", utm: { campaign: "dec" }, landingPath: "/for/gyms", referrer: "https://mail.example.com" });
    expect(visit("https://x.in/pricing", "https://x.in/for/gyms", first)).toBe(first);
    expect(readArrival(visit("https://x.in/?ref=gym-5", "", first)).ref).toBe("gym-5");
  });
  it("copes with storage that is switched off or empty", () => {
    expect(() => new Function("sessionStorage", "location", "document", arrivalScript)(undefined, new URL("https://x.in/"), { referrer: "" })).not.toThrow();
    expect(readArrival(null).ref).toBeUndefined();
  });
});
