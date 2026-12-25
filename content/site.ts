import { confirmed, facts } from "./facts";

/**
 * The site is open to search engines once its own address is set. Until then
 * every page asks not to be listed, so a preview never competes with the real site.
 */
export const launched = Boolean(process.env.NEXT_PUBLIC_SITE_URL?.trim());
const vercelAddress = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || (vercelAddress ? `https://${vercelAddress}` : "http://localhost:3000")).replace(/\/$/, "");

// Both are decided in next.config.ts while building, and stay as they were then.
export const hostName = process.env.HOST_NAME;
/** On Cloudflare without a database every page is made once, while building, so a visit costs almost no computing. */
export const madeOnce = process.env.MADE_ONCE === "yes";

export const clientPortalUrl = process.env.NEXT_PUBLIC_CLIENT_PORTAL_URL || null;

export const navigation = [
  { href: "/websites", label: "Websites" },
  { href: "/apps", label: "Apps" },
  { href: "/automations", label: "AI" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
] as const;

export const footerPages = [
  { href: "/websites", label: "Websites" },
  { href: "/online-shops", label: "Online shops" },
  { href: "/apps", label: "Mobile apps" },
  { href: "/web-apps", label: "Web apps and dashboards" },
  { href: "/automations", label: "AI automations" },
  { href: "/pricing", label: "Pricing" },
  { href: "/guides", label: "Guides" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/book", label: "Book a call" },
] as const;

export const legalPages = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
] as const;

const email = confirmed(facts.email);
const instagram = confirmed(facts.instagram);

export function mailto(subject: string, body?: string) {
  const query = [`subject=${encodeURIComponent(subject)}`];
  if (body) query.push(`body=${encodeURIComponent(body)}`);
  return `mailto:${email}?${query.join("&")}`;
}

export const instagramLink = `https://www.instagram.com/${instagram}/`;
