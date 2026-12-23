import outlines from "@/content/loop-outline.json";

const alt = "";

/** The loop as a pre-rendered picture. CSS shows it on the Low and Still tiers only; hidden, it is never downloaded. */
export function LoopPicture() {
  return (
    <div className="loop-picture">
      <picture>
        <source media="(max-aspect-ratio: 3/5)" type="image/avif" srcSet="/stills/loop-phone.avif" />
        <source media="(max-aspect-ratio: 3/5)" type="image/webp" srcSet="/stills/loop-phone.webp" />
        <source media="(max-aspect-ratio: 1/1)" type="image/avif" srcSet="/stills/loop-tablet.avif" />
        <source media="(max-aspect-ratio: 1/1)" type="image/webp" srcSet="/stills/loop-tablet.webp" />
        <source type="image/avif" srcSet="/stills/loop-desktop.avif" />
        <img src="/stills/loop-desktop.webp" alt={alt} width={1920} height={1080} loading="lazy" decoding="async" />
      </picture>
      {(["phone", "tablet", "desktop"] as const).map((name) => {
        const { width, height, path } = outlines[name];
        return (
          <svg key={name} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMaxYMin slice" className={`loop-line-${name}`} fill="none">
            <path d={path} pathLength={1} stroke="var(--color-marigold)" strokeWidth="2" />
          </svg>
        );
      })}
    </div>
  );
}
