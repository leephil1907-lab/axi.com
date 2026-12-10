import { Link } from "react-router-dom";
import { ArrowRight, Compass } from "lucide-react";
import { Section } from "@/components/Section";
import { usePageMeta } from "@/lib/usePageMeta";

const LINKS = [
  { label: "Home", to: "/" },
  { label: "Markets", to: "/markets" },
  { label: "Trading", to: "/trading" },
  { label: "Platforms", to: "/platforms" },
  { label: "Support", to: "/support" },
];

export default function NotFoundPage() {
  usePageMeta({
    title: "Page not found",
    description: "The page you requested does not exist on this Axi website.",
    noIndex: true,
  });

  return (
    <Section className="hero-sky py-20 lg:py-28">
      <div className="mx-auto max-w-lg text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-white/70 bg-white/70 text-ink shadow-glass">
          <Compass size={24} />
        </span>
        <p className="num mt-6 font-display text-[13px] font-extrabold tracking-[0.3em] text-ink/40">
          404
        </p>
        <h1 className="mt-3 font-display text-[34px] font-extrabold leading-[1.05] tracking-[-0.04em] sm:text-[42px]">
          This page is not in the market.
        </h1>
        <p className="mt-4 text-[14px] leading-relaxed text-ink/60">
          The link may be outdated, or the page may have moved. Use the links below to get back to
          the markets.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-2">
          {LINKS.map((link) => (
            <Link key={link.to} to={link.to} className="btn-ghost btn-sm bg-white/80">
              {link.label}
            </Link>
          ))}
        </div>
        <Link to="/" className="btn-primary mt-4 inline-flex">
          Back to home <ArrowRight size={14} />
        </Link>
      </div>
    </Section>
  );
}
