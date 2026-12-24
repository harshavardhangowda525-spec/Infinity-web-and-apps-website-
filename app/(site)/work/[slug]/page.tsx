import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Closing, Daylight, Opening } from "@/components/InnerPage";
import { publicContent } from "@/lib/server/content";
import { pageMetadata } from "@/lib/seo";
import { Trail } from "@/components/StructuredData";

type Props = { params: Promise<{ slug: string }> };

const find = async ({ params }: Props) => {
  const { slug } = await params;
  return (await publicContent()).projects.find((project) => project.slug === slug);
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const project = await find(props);
  return project ? pageMetadata({ path: `/work/${project.slug}`, title: project.client, description: project.built, picture: "work" }) : {};
}

export default async function Project(props: Props) {
  const project = await find(props);
  if (!project) notFound();
  const { client, title, built, body, services, year, url, film } = project;
  const details = [
    ["Client", client],
    ["What we did", services],
    ["Year", year && String(year)],
  ].filter(([, value]) => value);
  return (
    <>
      <Trail to={[["Work", "/work"], [client, `/work/${project.slug}`]]} />
      <Opening
        title={title || client}
        lead={built}
        actions={
          <>
            {url && (
              <a href={url} className="button">
                Visit the site
              </a>
            )}
            <Link href="/work" className="button button-quiet">
              All work
            </Link>
          </>
        }
      />
      <Daylight>
        {film && (
          // eslint-disable-next-line @next/next/no-img-element -- supplied at its final size
          <img src={film} alt={`The ${client} website`} width={1600} height={1000} className="mb-14 w-full border-[6px] border-graphite md:mb-24" />
        )}
        <div className="grid gap-x-10 gap-y-10 md:grid-cols-12">
          <dl className="md:col-span-4">
            {details.map(([name, value]) => (
              <div key={name} className="border-t-2 border-ink py-4">
                <dt className="text-ink-soft">{name}</dt>
                <dd className="font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
          {body && (
            <div className="max-w-[40rem] space-y-5 text-lg md:col-span-7 md:col-start-6">
              {body.split(/\n\s*\n/).map((paragraph, i) => (
                <p key={i} className="whitespace-pre-line">
                  {paragraph}
                </p>
              ))}
            </div>
          )}
        </div>
      </Daylight>
      <Closing title="Tell us about yours" />
    </>
  );
}
