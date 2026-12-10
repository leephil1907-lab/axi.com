import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { Reveal } from "./motion";

export function Section({
  children,
  className,
  tone = "white",
  id,
}: {
  children: ReactNode;
  className?: string;
  tone?: "white" | "mist" | "deep";
  id?: string;
}) {
  return (
    <section
      id={id}
      className={cn(
        "py-14 lg:py-20",
        tone === "mist" && "bg-surface",
        tone === "deep" && "dark-surface text-white",
        className,
      )}
    >
      <div className="container-x">{children}</div>
    </section>
  );
}

export function SectionHead({
  eyebrow,
  title,
  subtitle,
  action,
  tone = "light",
  align = "left",
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: string;
  action?: ReactNode;
  tone?: "light" | "dark";
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <Reveal
      className={cn(
        "flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between",
        align === "center" && "sm:flex-col sm:items-center sm:text-center",
        className,
      )}
    >
      <div className={cn("max-w-[620px]", align === "center" && "mx-auto")}>
        {eyebrow && (
          <span className={cn("eyebrow mb-3", tone === "dark" ? "text-accent" : "text-accent-dark")}>
            <span className="h-px w-6 bg-current" />
            {eyebrow}
          </span>
        )}
        <h2
          className={cn(
            "font-display text-[26px] font-extrabold leading-[1.12] tracking-[-0.03em] sm:text-[34px]",
            tone === "dark" ? "text-white" : "text-ink",
          )}
        >
          {title}
        </h2>
        {subtitle && (
          <p
            className={cn(
              "mt-3 text-[14px] leading-relaxed",
              tone === "dark" ? "text-white/60" : "text-muted",
            )}
          >
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="flex flex-wrap items-center gap-3">{action}</div>}
    </Reveal>
  );
}

export function FeatureCard({
  icon: Icon,
  title,
  body,
  to,
  action,
  className,
}: {
  icon: LucideIcon;
  title: string;
  body: string;
  to?: string;
  action?: string;
  className?: string;
}) {
  return (
    <article
      className={cn(
        "group flex h-full flex-col rounded-2xl border border-line bg-white p-6 shadow-card transition-all duration-200 hover:-translate-y-1 hover:border-ink/15 hover:shadow-lift",
        className,
      )}
    >
      <span className="grid h-11 w-11 place-items-center rounded-xl bg-mist text-ink transition-colors group-hover:bg-ink group-hover:text-white">
        <Icon size={19} strokeWidth={1.9} />
      </span>
      <h3 className="mt-5 font-display text-[16.5px] font-bold tracking-[-0.015em]">{title}</h3>
      <p className="mt-2 flex-1 text-[13px] leading-relaxed text-muted">{body}</p>
      {to && (
        <Link
          to={to}
          className="mt-5 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-ink transition-colors hover:text-accent-dark"
        >
          {action ?? "Learn more"} <ArrowRight size={14} />
        </Link>
      )}
    </article>
  );
}

export function CtaBand({
  eyebrow = "Get started",
  title,
  body,
  children,
  className,
}: {
  eyebrow?: string;
  title: string;
  body: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Section className={className} tone="white">
      <Reveal className="relative overflow-hidden rounded-[2rem] dark-surface px-6 py-10 text-white sm:px-10 lg:px-14 lg:py-14">
        <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-accent/25 blur-[100px]" />
        <div className="grid-lines pointer-events-none absolute inset-0 opacity-25" />
        <div className="relative max-w-[620px]">
          <span className="eyebrow text-accent">
            <span className="h-px w-6 bg-accent" />
            {eyebrow}
          </span>
          <h2 className="mt-4 font-display text-[28px] font-extrabold leading-[1.1] tracking-[-0.03em] sm:text-[36px]">
            {title}
          </h2>
          <p className="mt-3 text-[14px] leading-relaxed text-white/60">{body}</p>
          <div className="mt-7 flex flex-wrap items-center gap-3">{children}</div>
        </div>
      </Reveal>
    </Section>
  );
}

export function StatStrip({
  items,
  tone = "light",
  className,
}: {
  items: { value: string; label: string; note?: string }[];
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-px overflow-hidden rounded-2xl sm:grid-cols-4",
        tone === "dark" ? "bg-white/10" : "bg-line",
        className,
      )}
    >
      {items.map((item) => (
        <div
          key={item.label}
          className={cn("px-5 py-5 sm:px-6 sm:py-6", tone === "dark" ? "bg-ink" : "bg-white")}
        >
          <p
            className={cn(
              "num font-display text-[22px] font-extrabold leading-none tracking-[-0.02em] sm:text-[26px]",
              tone === "dark" ? "text-white" : "text-ink",
            )}
          >
            {item.value}
          </p>
          <p className={cn("mt-2 text-[11.5px]", tone === "dark" ? "text-white/50" : "text-muted")}>
            {item.label}
          </p>
          {item.note && (
            <p className={cn("mt-0.5 text-[10px]", tone === "dark" ? "text-white/30" : "text-muted/70")}>
              {item.note}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

export function Bullets({ items, dark = false }: { items: string[]; dark?: boolean }) {
  return (
    <ul className="space-y-2.5">
      {items.map((item) => (
        <li
          key={item}
          className={cn(
            "flex items-start gap-2.5 text-[13px] leading-relaxed",
            dark ? "text-white/70" : "text-ink/70",
          )}
        >
          <span
            className={cn(
              "mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full",
              dark ? "bg-accent" : "bg-accent",
            )}
          />
          {item}
        </li>
      ))}
    </ul>
  );
}
