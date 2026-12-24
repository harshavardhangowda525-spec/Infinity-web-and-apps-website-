import type { Picture, Strip } from "@/content/projects";
import type { PublicContent } from "@/lib/content";
import { SiteScroller } from "./SiteScroller";

/** A client's website that scrolls inside its own frame. The page stays still until the end is reached. */
function Scroller({ strip, first, className }: { strip: Strip; first: boolean; className: string }) {
  const { src, width, heights, alt } = strip;
  return (
    <SiteScroller label={`${alt}. Scroll to see all of it.`} className={className}>
      {heights.map((height, i) => (
        <picture key={i}>
          <source srcSet={`${src}-${i}.avif`} type="image/avif" />
          <img src={`${src}-${i}.webp`} alt={i ? "" : alt} width={width} height={height} loading={first && !i ? "eager" : "lazy"} fetchPriority={first && !i ? "high" : undefined} decoding="async" />
        </picture>
      ))}
    </SiteScroller>
  );
}

/**
 * On a computer: the website in a window, with its phone version in front.
 * On a phone: the phone version, large enough to read.
 * `first` is for the window a visitor sees on opening: it is fetched at once.
 */
export function SiteWindow({ project, first = false }: { project: PublicContent["projects"][number]; first?: boolean }) {
  const { shots, film, client } = project;
  if (!shots)
    return film ? (
      <div className="site-window">
        {/* eslint-disable-next-line @next/next/no-img-element -- supplied at its final size */}
        <img src={film} alt={`The ${client} website`} width={1600} height={1000} loading="lazy" className="w-full" />
      </div>
    ) : null;
  return (
    <div className="site-view">
      <div className="site-window">
        <p className="site-bar">
          <span className="truncate font-semibold">{client}</span>
          <span className="shrink-0">Scroll inside</span>
        </p>
        <Scroller strip={shots.page} first={first} className="site-computer" />
        <Scroller strip={shots.phone} first={first} className="site-handheld" />
      </div>
      <div className="site-phone">
        <Scroller strip={shots.phone} first={false} className="h-full" />
      </div>
    </div>
  );
}

function Still({ picture }: { picture: Picture }) {
  const { src, width, height, alt } = picture;
  const sizes = "(min-width: 64rem) 50vw, 88vw";
  const set = (type: string) => `${src}-small.${type} 720w, ${src}.${type} ${width}w`;
  return (
    <picture>
      <source srcSet={set("avif")} sizes={sizes} type="image/avif" />
      <img src={`${src}.webp`} srcSet={set("webp")} sizes={sizes} alt={alt} width={width} height={height} loading="lazy" decoding="async" className="block h-auto w-full" />
    </picture>
  );
}

/** Other parts of the same project, each with what it is. */
export function MorePictures({ project }: { project: PublicContent["projects"][number] }) {
  if (!project.shots?.more.length) return null;
  return (
    <ul className={`mt-16 grid gap-x-10 gap-y-12 md:mt-28 ${project.shots.more.length > 1 ? "md:grid-cols-2" : ""}`}>
      {project.shots.more.map((picture) => (
        <li key={picture.src}>
          <div className="site-window">
            <Still picture={picture} />
          </div>
          <p className="mt-3 text-ink-soft">{picture.caption}</p>
        </li>
      ))}
    </ul>
  );
}
