/** A picture rendered from our own 3D scenes, in two formats. Without alt text it only decorates. */
export function Still({ name, width, height, alt = "", className, priority = false }: { name: string; width: number; height: number; alt?: string; className?: string; priority?: boolean }) {
  return (
    <picture>
      <source type="image/avif" srcSet={`/stills/${name}.avif`} />
      <img
        src={`/stills/${name}.webp`}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
        className={className}
      />
    </picture>
  );
}
