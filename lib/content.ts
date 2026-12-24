import type { BuiltProject } from "@/content/projects";

/** Everything on the public pages that the owner can change in the admin. */
export type PublicContent = {
  /** As written on a page: "+91 98765 43210". */
  phone: string | null;
  whatsapp: string | null;
  websitePrice: string;
  otherPrices: string | null;
  websiteIncludes: string[] | null;
  projects: { slug: string; client: string; built: string; url: string; film: string; title: string; body: string; services: string; year: number | null; shots?: Pick<BuiltProject, "page" | "phone" | "more" | "note"> }[];
  testimonials: { quote: string; person: string; business: string }[];
  faqs: Record<string, { question: string; answer: string }[]>;
};

export const rupees = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;
