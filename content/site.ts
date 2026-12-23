import { confirmed, facts } from "./facts";

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://infinity-web-and-apps.vercel.app";
export const clientPortalUrl = process.env.NEXT_PUBLIC_CLIENT_PORTAL_URL || null;

export const navigation = [
  { href: "/websites", label: "Websites" },
  { href: "/apps", label: "Apps" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
] as const;

export const footerPages = [
  { href: "/websites", label: "Websites" },
  { href: "/apps", label: "Mobile apps" },
  { href: "/web-apps", label: "Web apps and dashboards" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
  { href: "/book", label: "Book a call" },
] as const;

const email = confirmed(facts.email);
const instagram = confirmed(facts.instagram);

export function mailto(subject: string, body?: string) {
  const query = [`subject=${encodeURIComponent(subject)}`];
  if (body) query.push(`body=${encodeURIComponent(body)}`);
  return `mailto:${email}?${query.join("&")}`;
}

export function whatsappLink(message = "Hello, I'd like to talk about a website for my business.") {
  const number = confirmed(facts.whatsapp);
  return number ? `https://wa.me/${number}?text=${encodeURIComponent(message)}` : null;
}

export const instagramLink = `https://www.instagram.com/${instagram}/`;
