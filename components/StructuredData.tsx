import { confirmed, facts } from "@/content/facts";
import { instagramLink, siteUrl } from "@/content/site";
import { publicContent } from "@/lib/server/content";

/*
 * What the page says, once more in the form search engines read. Only what a
 * visitor can also see, and no ratings or reviews.
 */

const businessId = `${siteUrl}/#business`;
const founderId = `${siteUrl}/about#founder`;
const city = { "@type": "City", name: facts.city.value, alternateName: "Bangalore" };

function Data({ data }: { data: Record<string, unknown> }) {
  // Answers and prices come from the admin, so nothing in them may close the tag.
  const json = JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

export async function BusinessData() {
  const { websitePrice, phone } = await publicContent();
  return (
    <Data
      data={{
        "@type": "ProfessionalService",
        "@id": businessId,
        name: facts.companyName.value,
        url: siteUrl,
        logo: `${siteUrl}/apple-icon.png`,
        image: `${siteUrl}/og/home.jpg`,
        description: "Websites, mobile apps, web apps, dashboards and AI automations for businesses.",
        email: confirmed(facts.email) ?? undefined,
        telephone: phone ?? undefined,
        founder: { "@type": "Person", "@id": founderId, name: facts.founder.value },
        alternateName: "Infinity Web & Apps",
        address: { "@type": "PostalAddress", addressLocality: facts.city.value, addressCountry: "IN" },
        areaServed: city,
        sameAs: [instagramLink],
        makesOffer: {
          "@type": "Offer",
          url: `${siteUrl}/pricing`,
          price: websitePrice.replace(/[^\d.]/g, ""),
          priceCurrency: "INR",
          itemOffered: { "@type": "Service", name: "Standard business website" },
        },
      }}
    />
  );
}

export function FounderData() {
  return (
    <Data
      data={{
        "@type": "Person",
        "@id": founderId,
        name: facts.founder.value,
        jobTitle: "Founder and developer",
        url: `${siteUrl}/about`,
        worksFor: { "@type": "ProfessionalService", "@id": businessId, name: facts.companyName.value, url: siteUrl },
      }}
    />
  );
}

export function FaqData({ questions }: { questions: { question: string; answer: string }[] }) {
  if (questions.length === 0) return null;
  return (
    <Data
      data={{
        "@type": "FAQPage",
        mainEntity: questions.map(({ question, answer }) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })),
      }}
    />
  );
}

/** One thing we make. The price is there only if the page shows it too. */
export function ServiceData({ name, path, description, price }: { name: string; path: string; description: string; price?: string }) {
  return (
    <Data
      data={{
        "@type": "Service",
        name,
        serviceType: name,
        description,
        url: siteUrl + path,
        areaServed: city,
        provider: { "@type": "ProfessionalService", "@id": businessId, name: facts.companyName.value, url: siteUrl },
        offers: price ? { "@type": "Offer", price: price.replace(/[^\d.]/g, ""), priceCurrency: "INR", url: `${siteUrl}/pricing` } : undefined,
      }}
    />
  );
}

export function SiteData() {
  return <Data data={{ "@type": "WebSite", "@id": `${siteUrl}/#website`, name: facts.companyName.value, url: siteUrl, inLanguage: "en-IN", publisher: { "@id": businessId } }} />;
}

export function ArticleData({ title, path, updated }: { title: string; path: string; updated: string }) {
  return (
    <Data
      data={{
        "@type": "Article",
        headline: title,
        mainEntityOfPage: siteUrl + path,
        image: `${siteUrl}/og/guides.jpg`,
        dateModified: updated,
        author: { "@type": "Person", "@id": founderId, name: facts.founder.value, url: `${siteUrl}/about` },
        publisher: { "@type": "Organization", "@id": businessId, name: facts.companyName.value, url: siteUrl },
      }}
    />
  );
}

/** The way from the home page to this one. */
export function Trail({ to }: { to: [name: string, path: string][] }) {
  return (
    <Data
      data={{
        "@type": "BreadcrumbList",
        itemListElement: [["Home", "/"] as const, ...to].map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${siteUrl}${path === "/" ? "" : path}` })),
      }}
    />
  );
}
