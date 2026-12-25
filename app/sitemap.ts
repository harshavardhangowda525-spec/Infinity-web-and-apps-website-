import type { MetadataRoute } from "next";
import { guides } from "@/content/guides";
import { industries } from "@/content/industries";
import { footerPages, legalPages, siteUrl } from "@/content/site";
import { publicContent } from "@/lib/server/content";

// Asked anew each time: a published project belongs in it at once.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { projects } = await publicContent();
  return [
    "",
    ...footerPages.map(({ href }) => href),
    ...industries.map(({ slug }) => `/for/${slug}`),
    ...guides.map(({ slug }) => `/guides/${slug}`),
    ...(projects.length ? ["/work", ...projects.map(({ slug }) => `/work/${slug}`)] : []),
    ...legalPages.map(({ href }) => href),
  ].map((path) => ({ url: siteUrl + path }));
}
