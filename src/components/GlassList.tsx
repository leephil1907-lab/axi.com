import type { LucideIcon } from "lucide-react";

/** Compact glass hero panel used to give page heroes visual depth without stock photos. */
export function GlassList({
  eyebrow,
  title,
  items,
  footnote,
  className,
}: {
  eyebrow: string;
  title: string;
  items: { icon: LucideIcon; label: string; meta: string }[];
  footnote?: string;
  className?: string;
}) {
  return (
    <div className={`glass relative w-full max-w-[430px] overflow-hidden p-6 sm:p-7 ${className ?? ""}`}>
      <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-accent/15 blur-[60px]" />
      <div className="relative">
        <p className="eyebrow text-accent-dark">
          <span className="h-px w-5 bg-current" />
          {eyebrow}
        </p>
        <h2 className="mt-3 font-display text-[20px] font-extrabold leading-tight tracking-[-0.025em] text-ink">
          {title}
        </h2>
        <ul className="mt-5 divide-y divide-ink/[0.07]">
          {items.map((item) => (
            <li key={item.label} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/70 bg-white/80 text-ink shadow-sm">
                <item.icon size={15} strokeWidth={1.9} />
              </span>
              <div className="min-w-0">
                <p className="text-[12.5px] font-semibold text-ink">{item.label}</p>
                <p className="text-[10.5px] text-ink/50">{item.meta}</p>
              </div>
            </li>
          ))}
        </ul>
        {footnote && (
          <p className="mt-4 border-t border-ink/[0.07] pt-3 text-[10px] leading-relaxed text-ink/45">
            {footnote}
          </p>
        )}
      </div>
    </div>
  );
}
