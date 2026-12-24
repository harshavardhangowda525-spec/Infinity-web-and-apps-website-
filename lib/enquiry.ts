import { digitsOf } from "./phone";

export const needs = ["Website", "App", "Web app or dashboard", "AI automation", "Not sure yet"] as const;

export type Enquiry = { name: string; phone: string; business: string; need: string; message: string };
export type EnquiryErrors = Partial<Record<keyof Enquiry | "email" | "consent" | "slot", string>>;

/**
 * The words beside the un-ticked box. Change the version whenever the words
 * change: both are stored with every enquiry.
 */
export const consent = {
  version: "2026-12-1",
  text: "You may store these details and use them to reply to me about this enquiry. I can ask for them to be deleted at any time.",
} as const;

export const limits = { name: 100, phone: 30, business: 150, message: 4000, email: 200 } as const;

/** Plain-word problems, or an empty object when the enquiry can go. */
export function checkEnquiry(e: Enquiry & { email?: string; consent?: boolean }): EnquiryErrors {
  const errors: EnquiryErrors = {};
  if (e.name.trim().length < 2) errors.name = "Please tell us your name.";
  const digits = digitsOf(e.phone).length;
  if (digits < 10 || digits > 15) errors.phone = "Please enter a phone number with at least 10 digits.";
  if (e.business.trim().length < 2) errors.business = "Please tell us the name of your business.";
  if (e.email?.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.email.trim())) errors.email = "Please check the email address, or leave it empty.";
  if (!(needs as readonly string[]).includes(e.need)) errors.need = "Please choose one. “Not sure yet” is fine.";
  if (e.message.length > limits.message) errors.message = "Please shorten this a little. The rest can wait for the call.";
  if (e.consent === false) errors.consent = "Please tick this box so we may reply to you.";
  return errors;
}

export function enquiryText(e: Enquiry, extra: Record<string, string> = {}): string {
  return [
    `Name: ${e.name.trim()}`,
    `Phone or WhatsApp: ${e.phone.trim()}`,
    `Business: ${e.business.trim()}`,
    `What I need: ${e.need}`,
    ...Object.entries(extra).map(([label, value]) => `${label}: ${value}`),
    ...(e.message.trim() ? ["", e.message.trim()] : []),
  ].join("\n");
}
