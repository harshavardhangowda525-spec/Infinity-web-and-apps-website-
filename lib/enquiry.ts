export const needs = ["Website", "App", "Web app or dashboard", "Not sure yet"] as const;

export type Enquiry = { name: string; phone: string; business: string; need: string; message: string };
export type EnquiryErrors = Partial<Record<keyof Enquiry, string>>;

/** Plain-word problems, or an empty object when the enquiry can go. */
export function checkEnquiry(e: Enquiry): EnquiryErrors {
  const errors: EnquiryErrors = {};
  if (e.name.trim().length < 2) errors.name = "Please tell us your name.";
  const digits = e.phone.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15) errors.phone = "Please enter a phone number with at least 10 digits.";
  if (e.business.trim().length < 2) errors.business = "Please tell us the name of your business.";
  if (!(needs as readonly string[]).includes(e.need)) errors.need = "Please choose one. “Not sure yet” is fine.";
  return errors;
}

export function enquiryText(e: Enquiry): string {
  return [
    `Name: ${e.name.trim()}`,
    `Phone or WhatsApp: ${e.phone.trim()}`,
    `Business: ${e.business.trim()}`,
    `What I need: ${e.need}`,
    ...(e.message.trim() ? ["", e.message.trim()] : []),
  ].join("\n");
}
