"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import type { ActionResult } from "@/components/admin/ActionForm";
import { pgCode } from "@/db";
import { checkEnquiry, limits, needs } from "@/lib/enquiry";
import { weekOrder, weekdayNames, type WeeklyHours } from "@/lib/slots";
import { enquiryStatuses } from "@/lib/statuses";
import { isDay } from "@/lib/time";
import * as admin from "@/lib/server/admin";
import { CONTENT_TAG } from "@/lib/server/content";
import { deliverDue } from "@/lib/server/outbox";
import { requireOwner } from "@/lib/server/owner";
import { settingsSchema } from "@/lib/server/settings";

/*
 * Each action checks who is asking before it reads its input, and the admin
 * functions it calls check again.
 */

const no = (message: string): ActionResult => ({ ok: false, message });
const text = (form: FormData, name: string) => String(form.get(name) ?? "").trim();
const idOf = (value: unknown) => z.uuid().parse(value);
const firstProblem = (error: z.ZodError) => error.issues[0]?.message ?? "Please check the form.";

const deliver = () => after(() => deliverDue().catch(() => console.error("Delivery stopped")));

/* Enquiries */

export async function setStatusAction(id: string, form: FormData): Promise<ActionResult> {
  await requireOwner();
  const status = z.enum(enquiryStatuses).safeParse(form.get("status"));
  if (!status.success) return no("Choose a status.");
  await admin.changeStatus(idOf(id), status.data);
  refresh();
  return { ok: true };
}

export async function saveNotesAction(id: string, form: FormData): Promise<ActionResult> {
  await requireOwner();
  const notes = text(form, "notes");
  if (notes.length > 10_000) return no("That is too long. 10,000 characters fit.");
  await admin.saveNotes(idOf(id), notes);
  refresh();
  return { ok: true };
}

export async function setFollowUpAction(id: string, form: FormData): Promise<ActionResult> {
  await requireOwner();
  const day = text(form, "day");
  if (day && !isDay(day)) return no("Choose a date.");
  await admin.setFollowUp(idOf(id), day || null);
  refresh();
  return { ok: true, message: day ? "Saved" : "No follow-up set" };
}

export async function addEnquiryAction(form: FormData): Promise<ActionResult> {
  await requireOwner();
  const values = {
    name: text(form, "name").slice(0, limits.name),
    phone: text(form, "phone").slice(0, limits.phone),
    email: text(form, "email").slice(0, limits.email),
    business: text(form, "business").slice(0, limits.business),
    need: text(form, "need") || needs[3],
    message: text(form, "message"),
    source: text(form, "source").toLowerCase().slice(0, 40) || "call",
  };
  const problem = Object.values(checkEnquiry(values))[0];
  if (problem) return no(problem);
  const id = await admin.addEnquiry(values);
  redirect(`/admin/enquiries/${id}`);
}

export async function deleteEnquiryAction(id: string): Promise<ActionResult> {
  await requireOwner();
  await admin.deleteEnquiry(idOf(id));
  redirect("/admin/enquiries");
}

export async function retryDeliveriesAction(): Promise<ActionResult> {
  await requireOwner();
  await admin.retryDeliveries();
  const { sent, waiting, failed } = await deliverDue({ budget: 15_000 });
  refresh();
  return waiting + failed > 0 ? no(`${sent} sent, ${waiting + failed} still not going out.`) : { ok: true, message: `${sent} sent` };
}

/* Calendar */

export async function cancelCallAction(id: string): Promise<ActionResult> {
  await requireOwner();
  if (!(await admin.ownerCancels(idOf(id)))) return no("This call has started or was already cancelled.");
  deliver();
  refresh();
  return { ok: true, message: "Cancelled" };
}

export async function markCallAction(id: string, form: FormData): Promise<ActionResult> {
  await requireOwner();
  const status = z.enum(["done", "missed"]).safeParse(form.get("status"));
  if (!status.success) return no("Choose what happened.");
  await admin.markCall(idOf(id), status.data);
  refresh();
  return { ok: true };
}

export async function saveHoursAction(form: FormData): Promise<ActionResult> {
  await requireOwner();
  const hours: WeeklyHours[] = [];
  for (const weekday of weekOrder) {
    const day = weekdayNames[weekday]!;
    let end = "";
    for (const part of [1, 2]) {
      const startTime = text(form, `start-${weekday}-${part}`);
      const endTime = text(form, `end-${weekday}-${part}`);
      if (!startTime && !endTime) continue;
      const valid = [startTime, endTime].every((time) => /^([01]\d|2[0-3]):[0-5]\d$/.test(time));
      if (!valid) return no(`${day}: give both a start and an end.`);
      if (endTime <= startTime) return no(`${day}: the end must be after the start.`);
      if (end && startTime < end) return no(`${day}: the second set of hours must start after the first ends.`);
      end = endTime;
      hours.push({ weekday, startTime, endTime });
    }
  }
  await admin.saveHours(hours);
  refresh();
  return { ok: true, message: hours.length ? "Saved. Visitors see these times now." : "Saved. Online booking is off." };
}

export async function blockDateAction(form: FormData): Promise<ActionResult> {
  await requireOwner();
  const day = text(form, "day");
  if (!isDay(day)) return no("Choose a date.");
  await admin.blockDate(day, text(form, "reason").slice(0, 200));
  refresh();
  return { ok: true, message: "No new calls on that day" };
}
export async function unblockDateAction(day: string): Promise<ActionResult> {
  await requireOwner();
  if (!isDay(day)) return no("Choose a date.");
  await admin.unblockDate(day);
  refresh();
  return { ok: true };
}

/* Content. updateTag makes the very next visitor see the change. */

const shown = (): ActionResult => {
  updateTag(CONTENT_TAG);
  return { ok: true, message: "Saved. The site shows it now." };
};

export async function saveSettingsAction(form: FormData): Promise<ActionResult> {
  await requireOwner();
  const values = settingsSchema.safeParse({
    phone: text(form, "phone"),
    whatsapp: text(form, "whatsapp"),
    websitePrice: Number(text(form, "websitePrice").replace(/[^\d]/g, "")),
    otherPrices: text(form, "otherPrices"),
    websiteIncludes: text(form, "websiteIncludes").split("\n").map((line) => line.trim()).filter(Boolean),
  });
  if (!values.success) return no(firstProblem(values.error));
  await admin.saveSettings(values.data);
  return shown();
}

const required = (what: string, max: number) => z.string().min(1, `${what} is missing.`).max(max, `${what} is too long.`);
const address = z.string().max(300).refine((url) => url === "" || (URL.canParse(url) && /^https?:$/.test(new URL(url).protocol)), "The web address must start with https://");
const publicFile = z.string().max(200).refine((path) => path === "" || /^\/(?!\/)[\w./-]+$/.test(path), "A file starts with a slash, like /work/name.webp");
const permission = "To publish this, write down who gave permission and when.";
const order = z.coerce.number().int().min(-1000).max(1000).catch(0);

const projectSchema = z
  .object({
    slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "The short name may use small letters, numbers and dashes."),
    clientName: required("The client's name", 120),
    title: z.string().max(200),
    summary: required("What was built", 600),
    body: z.string().max(10_000),
    services: z.string().max(200),
    year: z.preprocess((value) => (value === "" ? null : Number(value)), z.number("The year must be a number.").int().min(2000).max(2100).nullable()),
    liveUrl: address,
    cover: publicFile,
    filmPath: publicFile,
    permissionNote: z.string().max(500),
    published: z.boolean(),
    sortOrder: order,
  })
  .refine((p) => !p.published || p.permissionNote !== "", permission);

const testimonialSchema = z
  .object({ quote: required("The quote", 600), person: required("The person's name", 120), business: required("The business", 120), permissionNote: z.string().max(500), published: z.boolean() })
  .refine((t) => !t.published || t.permissionNote !== "", permission);

const faqSchema = z.object({ page: z.enum(["home", "pricing"]), question: required("The question", 200), answer: required("The answer", 2000), sortOrder: order, published: z.boolean() });

async function store<T extends z.ZodType>(schema: T, form: FormData, save: (values: z.infer<T>) => Promise<void>): Promise<ActionResult> {
  const raw = Object.fromEntries([...form.keys()].map((key) => [key, text(form, key)]));
  const values = schema.safeParse({ ...raw, published: form.get("published") === "on" });
  if (!values.success) return no(firstProblem(values.error));
  try {
    await save(values.data);
  } catch (error) {
    const code = pgCode(error);
    if (code === "23505") return no("Another project already uses this short name.");
    if (code === "23514") return no(permission);
    throw error;
  }
  return shown();
}

const idOrNew = (id: string | null) => (id === null ? null : idOf(id));

export async function saveProjectAction(id: string | null, form: FormData): Promise<ActionResult> {
  await requireOwner();
  return store(projectSchema, form, (values) => admin.saveProject(idOrNew(id), values));
}
export async function saveTestimonialAction(id: string | null, form: FormData): Promise<ActionResult> {
  await requireOwner();
  return store(testimonialSchema, form, (values) => admin.saveTestimonial(idOrNew(id), values));
}
export async function saveFaqAction(id: string | null, form: FormData): Promise<ActionResult> {
  await requireOwner();
  return store(faqSchema, form, (values) => admin.saveFaq(idOrNew(id), values));
}
export async function deleteContentAction(kind: admin.ContentKind, id: string): Promise<ActionResult> {
  await requireOwner();
  await admin.deleteContent(z.enum(["projects", "testimonials", "faqs"]).parse(kind), idOf(id));
  return shown();
}
