import type { MetadataRoute } from "next";
import { siteUrl } from "@/content/site";

// The address is read when the site runs, not when it is built.
export const dynamic = "force-dynamic";

/** Pages that must stay out of search say so themselves; a page that may not be opened could not. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: "/api/" }, sitemap: `${siteUrl}/sitemap.xml` };
}
