import { confirmed, facts } from "@/content/facts";
import { instagramLink, siteUrl } from "@/content/site";
import { publicContent } from "@/lib/server/content";

/*
 * What the page says, once more in the form search engines read. Only what a
 * visitor can also see, and no ratings or reviews.
 */

const businessId = `${siteUrl}/#business`;
const founderId = `${siteUrl}/about#founder`;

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
        address: { "@type": "PostalAddress", addressLocality: facts.city.value, addressCountry: "IN" },
        areaServed: { "@type": "City", name: facts.city.value },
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
