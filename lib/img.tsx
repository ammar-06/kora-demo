import assets from "./assets.json";

type ImgKey = keyof typeof assets.img;

/** Responsive WebP image with known aspect ratio, so the layout never jumps. */
export function Img({
  name,
  alt,
  sizes = "100vw",
  className,
  priority = false,
}: {
  name: string;
  alt: string;
  sizes?: string;
  className?: string;
  priority?: boolean;
}) {
  const entry = assets.img[name as ImgKey];
  if (!entry) return null;
  const widths = entry.w;
  const largest = widths[widths.length - 1];
  const srcSet = widths.map((w) => `/img/${name}-${w}.webp ${w}w`).join(", ");
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={className}
      src={`/img/${name}-${largest}.webp`}
      srcSet={srcSet}
      sizes={sizes}
      width={largest}
      height={Math.round(largest / entry.ratio)}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
    />
  );
}
