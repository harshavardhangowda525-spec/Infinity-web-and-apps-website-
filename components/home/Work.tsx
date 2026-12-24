import Link from "next/link";
import { SiteWindow } from "@/components/inner/SiteWindow";
import type { PublicContent } from "@/lib/content";
import { publicContent } from "@/lib/server/content";

/** One project at a time: its words stay beside the window while the window travels down the site. */
export function Projects({ projects, level: Heading = "h3" }: { projects: PublicContent["projects"]; level?: "h2" | "h3" }) {
  return projects.map((project) => (
    <article key={project.slug} className={`work-track ${project.shots && project.shots.page.height > 1000 ? "work-long" : ""}`}>
      <div className="work-stage shell">
        <div className="lg:col-span-4">
          <Heading className="display text-[clamp(1.75rem,3.1vw,3rem)]">{project.client}</Heading>
          <p className="mt-5 max-w-[34rem] text-lg leading-normal">{project.built}</p>
          <div className="mt-4 flex flex-wrap gap-x-8">
            <Link href={`/work/${project.slug}`} className="link" aria-label={`See the project: ${project.client}`}>
              See the project
            </Link>
            {project.url && (
              <a href={project.url} className="link">
                Visit the site
              </a>
            )}
          </div>
          {project.shots?.note && <p className="mt-4 max-w-[30rem] text-sm text-mist">{project.shots.note}</p>}
        </div>
        <div className="lg:col-span-8">
          <SiteWindow project={project} />
        </div>
      </div>
    </article>
  ));
}

/** Scene 7. Nothing is shown until there is a project that may be; the page is complete without it. */
export async function Work() {
  const { projects } = await publicContent();
  if (!projects.length) return null;
  return (
    <section id="work" data-ground-section="ink" className="ground-ink py-24 md:py-32">
      <div className="shell">
        <h2 className="display max-w-[16ch] text-[clamp(2.1rem,5vw,4.75rem)]">Built for real businesses</h2>
      </div>
      <Projects projects={projects.slice(0, 3)} />
      {projects.length > 3 && (
        <div className="shell pt-10">
          <Link href="/work" className="button button-quiet">
            See all our work
          </Link>
        </div>
      )}
    </section>
  );
}
