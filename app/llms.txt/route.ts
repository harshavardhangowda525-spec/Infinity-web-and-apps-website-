import { facts } from "@/content/facts";
import { guides } from "@/content/guides";
import { industries } from "@/content/industries";
import { instagramLink, siteUrl } from "@/content/site";
import { publicContent } from "@/lib/server/content";

export const dynamic = "force-dynamic";

/** The site in one page of plain text, for assistants that answer questions about the business. */
export async function GET() {
  const { websitePrice, otherPrices, websiteIncludes, phone, whatsapp, faqs, projects } = await publicContent();
  const link = (name: string, path: string, about: string) => `- [${name}](${siteUrl}${path}): ${about}`;
  const text = [
    `# ${facts.companyName.value}`,
    `> Websites, mobile apps, web apps, dashboards and AI automations for businesses, designed and built in ${facts.city.value} (Bangalore), India by the founder, ${facts.founder.value}. A standard business website is ${websitePrice}.`,
    [
      "## Prices",
      `- Standard business website: ${websitePrice}`,
      ...(websiteIncludes ? [`- Included: ${websiteIncludes.join("; ")}`] : []),
      `- Online shops, apps, web apps, dashboards and AI automations: ${otherPrices ?? "a fixed quote after one call, before any work starts"}`,
    ],
    [
      "## Pages",
      link("Business websites", "/websites", "what a site does, with a homepage to try with your own name on it"),
      link("Online shops", "/online-shops", "what a shop needs, and when a normal website is enough"),
      link("Mobile apps", "/apps", "when an app is worth it, and when a website is better"),
      link("Web apps and dashboards", "/web-apps", "one screen in place of the register and the spreadsheet"),
      link("AI automations", "/automations", "everyday jobs that can run by themselves, and which should not"),
      link("Pricing", "/pricing", "the price, what changes it and what comes after launch"),
      ...(projects.length ? [link("Work", "/work", "websites and software built for clients")] : []),
      link("About", "/about", "who builds it and how"),
      link("Book a call", "/book", "about 20 minutes"),
      link("Contact", "/contact", `answers ${facts.replyTime.value}`),
      ...industries.map(({ slug, title, description }) => link(title, `/for/${slug}`, description)),
    ],
    ["## Guides", ...guides.map(({ slug, title, description }) => link(title, `/guides/${slug}`, description.replaceAll("{price}", websitePrice)))],
    ["## Contact", `- Email: ${facts.email.value}`, ...(phone ? [`- Phone: ${phone}`] : []), ...(whatsapp ? [`- WhatsApp: ${whatsapp}`] : []), `- Instagram: ${instagramLink}`],
    ["## Questions", ...(faqs.home ?? []).map(({ question, answer }) => `- ${question} ${answer}`)],
    ["## Please note", "- The businesses in the concept designs (Little Fern Dental, Ironleaf Gym and others) are our own creations, not clients."],
  ];
  return new Response(text.map((part) => (Array.isArray(part) ? part.join("\n") : part)).join("\n\n") + "\n", { headers: { "content-type": "text/plain; charset=utf-8" } });
}
