import "server-only";
import { asc, eq } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { cache } from "react";
import { homeFaqs } from "@/content/faqs";
import { confirmed, facts } from "@/content/facts";
import { projectsToShow } from "@/content/projects";
import { db } from "@/db";
import { faqs, projects, settings, testimonials } from "@/db/schema";
import { rupees, type PublicContent } from "@/lib/content";
import { sha256 } from "./crypto";
import { backendOn } from "./env";
import { settingsSchema } from "./settings";

export const CONTENT_TAG = "content";

type Faq = { page: string; question: string; answer: string; published: boolean };

/** What the page shows with nothing saved in the admin: the confirmed facts and the first questions. */
function builtIn(): PublicContent & { allFaqs: Faq[] } {
  return {
    phone: confirmed(facts.phone),
    whatsapp: confirmed(facts.whatsapp),
    websitePrice: facts.websitePrice.value,
    otherPrices: confirmed(facts.otherPrices),
    websiteIncludes: confirmed(facts.websiteIncludes),
    projects: projectsToShow().map(({ page, phone, more, note, ...project }) => ({ ...project, film: "", shots: { page, phone, more, note } })),
    testimonials: [],
    faqs: {},
    allFaqs: homeFaqs.map((faq) => ({ ...faq, page: "home" })),
  };
}

function finish({ allFaqs, ...content }: PublicContent & { allFaqs: Faq[] }): PublicContent {
  const byPage: PublicContent["faqs"] = {};
  for (const { page, question, answer, published } of allFaqs) {
    if (!published) continue;
    (byPage[page] ??= []).push({ question, answer: answer.replaceAll("{price}", content.websitePrice) });
  }
  return { ...content, faqs: byPage };
}

/** Projects from the admin come first; one with the same address replaces the built-in one but keeps its pictures. */
function withSaved(saved: PublicContent["projects"], base: PublicContent["projects"]): PublicContent["projects"] {
  const taken = new Set(saved.map(({ slug }) => slug));
  return [...saved.map((project) => ({ ...project, shots: project.film ? undefined : base.find(({ slug }) => slug === project.slug)?.shots })), ...base.filter(({ slug }) => !taken.has(slug))];
}

async function read(): Promise<PublicContent> {
  const base = builtIn();
  const [saved, shownProjects, shownTestimonials, allFaqs] = await Promise.all([
    db().select().from(settings),
    db().select().from(projects).where(eq(projects.published, true)).orderBy(asc(projects.sortOrder), asc(projects.clientName)),
    db().select().from(testimonials).where(eq(testimonials.published, true)).orderBy(asc(testimonials.person)),
    db().select().from(faqs).orderBy(asc(faqs.sortOrder)),
  ]);
  const values = settingsSchema.partial().parse(Object.fromEntries(saved.map(({ key, value }) => [key, value])));
  return finish({
    ...base,
    phone: values.phone || base.phone,
    whatsapp: values.whatsapp || base.whatsapp,
    websitePrice: values.websitePrice ? rupees(values.websitePrice) : base.websitePrice,
    otherPrices: values.otherPrices || base.otherPrices,
    websiteIncludes: values.websiteIncludes?.length ? values.websiteIncludes : base.websiteIncludes,
    projects: withSaved(
      shownProjects.map((p) => ({ slug: p.slug, client: p.clientName, built: p.summary, url: p.liveUrl, film: p.cover, title: p.title, body: p.body, services: p.services, year: p.year })),
      base.projects,
    ),
    testimonials: shownTestimonials.map(({ quote, person, business }) => ({ quote, person, business })),
    allFaqs,
  });
}

/** Kept until something is saved in the admin. A page never fails because the database is away. */
export const publicContent = cache(async (): Promise<PublicContent> => {
  if (!backendOn()) return finish(builtIn());
  try {
    return await unstable_cache(read, ["public-content", sha256(process.env.DATABASE_URL!).slice(0, 12)], { tags: [CONTENT_TAG], revalidate: 3600 })();
  } catch (error) {
    console.error("Content could not be read, showing the built-in version:", error instanceof Error ? error.message : error);
    return finish(builtIn());
  }
});
