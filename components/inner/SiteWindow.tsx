import type { Picture } from "@/content/projects";
import type { PublicContent } from "@/lib/content";

function Shot({ picture, className = "", first = false }: { picture: Picture; className?: string; first?: boolean }) {
  const { src, width, height, alt } = picture;
  // Wide pictures also come in a small size for phones.
  const sizes = width > 720 ? "(min-width: 64rem) 66vw, 88vw" : undefined;
  const set = (type: string) => (sizes ? `${src}-small.${type} 720w, ${src}.${type} ${width}w` : `${src}.${type}`);
  return (
    <picture>
      <source srcSet={set("avif")} sizes={sizes} type="image/avif" />
      { }
      <img src={`${src}.webp`} srcSet={sizes && set("webp")} sizes={sizes} alt={alt} width={width} height={height} loading={first ? "eager" : "lazy"} fetchPriority={first ? "high" : undefined} decoding="async" className={className} />
    </picture>
  );
}

/**
 * A client's website in a browser window, with the phone version in front.
 * The window travels down the page as the visitor scrolls; where the browser
 * cannot do that, or motion is reduced, it shows the top of the page.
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
    <div className="relative pb-[9%] pr-[4%] md:pl-[4%] md:pr-0">
      <div className="site-window">
        <div className={`site-travel ${shots.page.height > 1000 ? "" : "aspect-[8/5]!"}`}>
          <Shot picture={shots.page} className="site-page" first={first} />
        </div>
      </div>
      <div className="site-phone">
        <Shot picture={shots.phone} className="block h-auto w-full" />
      </div>
    </div>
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
            <Shot picture={picture} className="block h-auto w-full" />
          </div>
          <p className="mt-3 text-ink-soft">{picture.caption}</p>
        </li>
      ))}
    </ul>
  );
}
