import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Projects } from "@/components/home/Work";
import { Closing, Opening } from "@/components/InnerPage";
import { publicContent } from "@/lib/server/content";
import { pageMetadata } from "@/lib/seo";
import { Trail } from "@/components/StructuredData";

export const metadata: Metadata = pageMetadata({
  path: "/work",
  title: "Our work: websites and software in Bangalore",
  description: "Websites and software we built for a gym, physiotherapy clinics and a dental clinic in Bangalore. Scroll through each website right on the page.",
});

/** Real projects only. There is no such page until one may be shown. */
export default async function Work() {
  const { projects } = await publicContent();
  if (projects.length === 0) notFound();
  return (
    <>
      <Trail to={[["Work", "/work"]]} />
      <Opening title="Work" lead="Real websites and software, for real businesses in Bengaluru. Scroll inside a window to go through that website." />
      <section data-ground-section="ink" className="ground-ink pb-16">
        <Projects projects={projects} level="h2" />
      </section>
      <Closing title="Yours could be next" />
    </>
  );
}
