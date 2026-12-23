import { z } from "zod";
import { checkEnquiry, consent, limits, type EnquiryErrors } from "@/lib/enquiry";

const line = (max: number) => z.string().max(max).transform((text) => text.replace(/[\p{Cc}\s]+/gu, " ").trim());
const short = (max: number) => z.string().transform((text) => text.replace(/[\p{Cc}\s]+/gu, " ").trim().slice(0, max) || undefined).optional();

/** What a public form may send. Everything else is dropped. */
const formSchema = z.object({
  submissionId: z.uuid(),
  name: line(limits.name),
  phone: line(limits.phone),
  business: line(limits.business),
  need: line(40),
  message: z.string().max(limits.message).transform((text) => text.replace(/\r\n/g, "\n").replace(/[^\P{Cc}\n\t]/gu, "").trim()),
  email: line(limits.email).default(""),
  consent: z.boolean(),
  consentVersion: z.string().max(40),
  /** Hidden from people. Only something filling in every box writes here. */
  website: z.string().max(500),
  /** How long the form was open, in milliseconds. */
  took: z.number().nonnegative(),
  arrival: z
    .object({
      ref: short(80),
      utm: z.object({ source: short(80), medium: short(80), campaign: short(80), term: short(80), content: short(80) }).partial().optional(),
      landingPath: short(200),
      referrer: short(300),
    })
    .default({}),
  designChoices: z.record(z.string().max(40), z.string().max(200)).refine((all) => Object.keys(all).length <= 12).optional(),
});

export type FormInput = z.infer<typeof formSchema>;
export type FormRefusal = { ok: false; errors?: EnquiryErrors; problem?: string };

export const problems = {
  unreadable: "Something in the form could not be read. Please check it and send again.",
  quick: "That was very quick. Please wait a few seconds and press the button again.",
  robot: "We could not accept that. Please write to us by email instead.",
  often: "You have sent this form several times in the last hour. Please try later, or write to us by email.",
  oldConsent: "This page has changed since you opened it. Please reload it and send again.",
  down: "We could not save your message just now. Nothing was sent. Please use the button below instead.",
} as const;

export const FASTEST_PERSON = 3000;

/** Checks a submission as if the browser had checked nothing. */
export function readForm(raw: unknown): { ok: true; form: FormInput } | FormRefusal {
  const parsed = formSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, problem: problems.unreadable };
  const form = parsed.data;
  if (form.website) return { ok: false, problem: problems.robot };
  const errors = checkEnquiry(form);
  if (Object.keys(errors).length > 0) return { ok: false, errors };
  if (form.consentVersion !== consent.version) return { ok: false, problem: problems.oldConsent };
  if (form.took < FASTEST_PERSON) return { ok: false, problem: problems.quick };
  return { ok: true, form };
}
