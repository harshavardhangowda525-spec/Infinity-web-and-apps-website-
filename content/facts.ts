/**
 * Every business fact the site depends on.
 *
 * A fact with `confirmed: false` never reaches a visitor: in production the
 * component that needs it renders its fallback or nothing at all; in
 * development it is outlined in red. `npm run facts` lists what is waiting.
 *
 * To confirm one: fill in `value`, set `confirmed: true`. The phone number,
 * WhatsApp, prices, what is included, call hours, projects and testimonials
 * can also be entered in the admin, under Content and Calendar; what is saved
 * there counts as confirmed and wins over this file.
 */
export type Fact<T> =
  | { label: string; confirmed: true; value: T }
  | { label: string; confirmed: false; value: T | null; note?: string };

const yes = <T,>(label: string, value: T) => ({ label, confirmed: true, value }) as const satisfies Fact<T>;
const waiting = <T,>(label: string, note?: string, value: T | null = null): Fact<T> => ({
  label,
  confirmed: false,
  value,
  note,
});

export const facts = {
  companyName: yes("Company name", "Infinity Web and Apps"),
  founder: yes("Founder", "Harshavardhan Gowda"),
  city: yes("City", "Bengaluru"),
  websitePrice: yes("Price of a standard business website", "₹10,000"),
  email: yes("Email", "infinitywebnapps@gmail.com"),
  instagram: yes("Instagram", "infinity.webandapps"),
  replyTime: yes("Reply time", "within one working day"),

  phone: waiting<string>("Phone number", "International format, for example +91XXXXXXXXXX"),
  whatsapp: waiting<string>("WhatsApp number", "Digits only with country code, for example 91XXXXXXXXXX"),
  domain: waiting<string>("Domain name"),
  orbitUrl: waiting<string>("Address of the Orbit website", "For the one footer link"),
  websiteIncludes: waiting<string[]>("What ₹10,000 includes", "Proposed list from the brief, needs your approval", [
    "Design made for your business",
    "Works on every phone",
    "Call, WhatsApp and directions buttons",
    "Enquiry form that reaches your phone",
    "Basic Google setup",
    "Your photos and text placed for you",
  ]),
  gst: waiting<string>("GST: added to ₹10,000 or not, and GSTIN"),
  paymentTerms: waiting<string>("Payment terms", "For example 50% to start"),
  yearlyCost: waiting<string>("Yearly cost after the first year"),
  otherPrices: waiting<string>("Starting prices for e-commerce, apps and dashboards", "Or keep “fixed quote”"),
  outsideBengaluru: waiting<boolean>(
    "Do you take clients outside Bengaluru?",
    "The hero line you supplied says “in Bengaluru and beyond”, so it is already on the page",
  ),
  callHours: waiting<string>("Call hours", "For example Mon–Sat, 10:00–19:00"),
  legalIdentity: waiting<string>("Registered business name and address"),
  founderStory: waiting<string>("Founder photo and story"),
  projects: waiting<true>("Permission from each client in content/projects.ts to be shown", "Until then they appear on previews only"),
  testimonials: waiting<string[]>("Real testimonials, with name, business and permission"),
} satisfies Record<string, Fact<unknown>>;

export type FactKey = keyof typeof facts;

/** The value if it may be shown to the public, otherwise null. */
export function confirmed<T>(fact: Fact<T>): T | null {
  return fact.confirmed ? fact.value : null;
}

export function pendingFacts() {
  return (Object.entries(facts) as [FactKey, Fact<unknown>][])
    .filter(([, fact]) => !fact.confirmed)
    .map(([key, fact]) => ({ key, label: fact.label, note: fact.confirmed ? undefined : fact.note }));
}
