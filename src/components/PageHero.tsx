import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/cn";

/**
 * Blue-grey gradient page hero with layered glass depth, matching the Axi
 * mobile welcome screen. Content is dark-on-light rather than a dark section.
 */
export function PageHero({
  eyebrow,
  title,
  subtitle,
  children,
  visual,
  aside,
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  subtitle: string;
  children?: ReactNode;
  visual?: ReactNode;
  aside?: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("hero-sky relative overflow-hidden", className)}>
      <div className="pointer-events-none absolute inset-0 dot-grid opacity-[0.45]" />
      <div className="pointer-events-none absolute -left-24 -top-24 h-[420px] w-[420px] rounded-full bg-white/60 blur-[110px]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-white" />

      <div className="container-x relative py-12 lg:py-20">
        <div
          className={cn(
            "grid items-center gap-10",
            visual ? "lg:grid-cols-[1.02fr_0.98fr]" : "max-w-3xl",
          )}
        >
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            {eyebrow && (
              <span className="eyebrow mb-4 text-ink/50">
                <span className="h-px w-6 bg-ink/30" />
                {eyebrow}
              </span>
            )}
            <h1 className="font-display text-[34px] font-extrabold leading-[1.03] tracking-[-0.04em] text-ink sm:text-[46px] lg:text-[56px]">
              {title}
            </h1>
            <p className="mt-5 max-w-[500px] text-[14.5px] leading-relaxed text-ink/60">{subtitle}</p>
            {children && <div className="mt-8 flex flex-wrap items-center gap-3">{children}</div>}
            {aside}
          </motion.div>
          {visual && (
            <motion.div
              className="relative flex justify-center lg:justify-end"
              initial={{ opacity: 0, scale: 0.97, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            >
              {visual}
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
