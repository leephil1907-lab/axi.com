import { cn } from "@/lib/cn";

/**
 * Image panel for real Axi product photography.
 * `focus` is the CSS object-position used to keep the subject in frame when the
 * panel crops a taller or wider source. Source files are pre-cropped to the
 * panel ratio where possible, so most panels use the default centred focus.
 */
export function Shot({
  src,
  alt,
  ratio = "aspect-[4/3]",
  focus = "50% 50%",
  fit = "cover",
  badge,
  caption,
  priority = false,
  className,
  frameClassName,
}: {
  src: string;
  alt: string;
  ratio?: string;
  focus?: string;
  fit?: "cover" | "contain";
  badge?: string;
  caption?: string;
  priority?: boolean;
  className?: string;
  frameClassName?: string;
}) {
  return (
    <figure className={cn("w-full", className)}>
      <div
        className={cn(
          "relative overflow-hidden rounded-[1.75rem] border border-white/80 bg-white shadow-glass",
          ratio,
          frameClassName,
        )}
      >
        <img
          src={src}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          className={cn(
            "absolute inset-0 h-full w-full",
            fit === "contain" ? "object-contain" : "object-cover",
          )}
          style={{ objectPosition: focus }}
        />
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]"
        />
        {badge && (
          <span className="absolute left-4 top-4 rounded-full border border-white/70 bg-white/85 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-ink/70 backdrop-blur">
            {badge}
          </span>
        )}
      </div>
      {caption && <figcaption className="mt-3 text-[11px] text-muted">{caption}</figcaption>}
    </figure>
  );
}
