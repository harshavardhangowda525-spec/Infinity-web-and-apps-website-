import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Closing, Daylight, Opening, QuestionList } from "@/components/InnerPage";
import { Still } from "@/components/Still";
import { industries, industryBySlug } from "@/content/industries";
import { madeOnce } from "@/content/site";
import { publicContent } from "@/lib/server/content";
import { pageMetadata } from "@/lib/seo";
import { ServiceData, Trail } from "@/components/StructuredData";

type Props = { params: Promise<{ industry: string }> };

// Its presence alone makes these pages fixed, so it is there only when they are made once.
export const generateStaticParams = madeOnce ? () => industries.map(({ slug }) => ({ industry: slug })) : undefined;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const industry = industryBySlug((await params).industry);
  return industry ? pageMetadata({ path: `/for/${industry.slug}`, title: `${industry.service} in Bangalore`, description: industry.description }) : {};
}

/** One template. Everything it says comes from content/industries.ts. */
export default async function Industry({ params }: Props) {
  const industry = industryBySlug((await params).industry);
  if (!industry) notFound();
  const { websitePrice } = await publicContent();
  const { title, service, lead, picture, pictureAlt, problem, problemMore, features, questions, kind } = industry;
  return (
    <>
      <Trail to={[["Business websites", "/websites"], [title, `/for/${industry.slug}`]]} />
      <ServiceData name={service} path={`/for/${industry.slug}`} description={industry.description} price={websitePrice} />
      <Opening
        title={title}
        lead={lead}
        picture={<Still name={picture} width={960} height={1440} alt={pictureAlt} priority className="mx-auto h-auto w-[min(17rem,70vw)] lg:h-[74svh] lg:w-auto" />}
        note="Concept design"
      />
      <Daylight>
        <div className="grid gap-x-10 gap-y-8 md:grid-cols-12">
          <h2 className="display text-[clamp(2rem,5.4vw,4.5rem)] leading-[1.02] md:col-span-12 md:max-w-[17ch]">{problem}</h2>
          <p className="text-xl leading-normal md:col-span-7 md:col-start-6">{problemMore}</p>
        </div>
        <h2 className="mb-6 mt-20 text-2xl font-bold leading-tight md:mb-8 md:mt-32">What your site would have</h2>
        <ul className="border-b-2 border-ink">
          {features.map(([name, text]) => (
            <li key={name} className="grid gap-x-10 gap-y-2 border-t-2 border-ink py-6 md:grid-cols-12 md:py-8">
              <h3 className="text-xl font-bold leading-snug md:col-span-5">{name}</h3>
              <p className="max-w-[38rem] md:col-span-7">{text}</p>
            </li>
          ))}
        </ul>
        <div className="mt-14 flex flex-wrap items-center gap-x-8 gap-y-3 md:mt-20">
          <p className="text-2xl font-bold leading-tight">
            {service} in Bangalore: a complete website for <span className="whitespace-nowrap border-b-[0.12em] border-marigold tabular-nums">{websitePrice}</span>
          </p>
          <Link href={`/websites?type=${kind}#try`} className="link">
            See one with your name on it
          </Link>
          <Link href="/pricing" className="link">
            See full pricing
          </Link>
        </div>
      </Daylight>
      <QuestionList questions={questions.map(([question, answer]) => ({ question, answer }))} />
      <Closing title="Tell us how people find you today" />
      <nav aria-label="Other businesses" data-ground-section="ink" className="ground-ink">
        <ul className="shell flex flex-wrap gap-x-8 border-t-2 border-graphite pt-6">
          {industries
            .filter(({ slug }) => slug !== industry.slug)
            .map(({ slug, title: other }) => (
              <li key={slug}>
                <Link href={`/for/${slug}`} className="link">
                  {other}
                </Link>
              </li>
            ))}
        </ul>
      </nav>
    </>
  );
}
