import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, ChevronDown, Clock, GraduationCap, Search } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { Shot } from "@/components/Shot";
import { TabBar } from "@/components/TabBar";
import { useDialogs } from "@/components/AccountDialogs";
import { CtaBand, Section, SectionHead } from "@/components/Section";
import { Reveal } from "@/components/motion";
import { ARTICLES, LEARN_TABS } from "@/lib/content";
import { usePageMeta } from "@/lib/usePageMeta";

type Tab = (typeof LEARN_TABS)[number];

export default function EducationPage() {
  usePageMeta({
    title: "Education — Trading Guides, Analysis & Strategies",
    description:
      "Learn to trade with Axi: beginner guides, technical analysis, market analysis, strategies and Axi Select education.",
    path: "/education",
  });
  const [tab, setTab] = useState<Tab>("All");
  const [query, setQuery] = useState("");
  const { openAccount } = useDialogs();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ARTICLES.filter((article) => {
      const tabMatch = tab === "All" || article.category === tab;
      const textMatch =
        !q ||
        article.title.toLowerCase().includes(q) ||
        article.blurb.toLowerCase().includes(q) ||
        article.category.toLowerCase().includes(q);
      return tabMatch && textMatch;
    });
  }, [tab, query]);

  return (
    <>
      <PageHero
        eyebrow="Education"
        title={
          <>
            Learn the markets.
            <br />
            Then trade them.
          </>
        }
        subtitle="Practical guides, technical analysis and market insight — from the fundamentals of a currency pair to the mechanics of a leveraged CFD."
        visual={
          <Shot
            src="/img/team-support.webp"
            alt="Two traders reviewing markets on a laptop and tablet"
            ratio="aspect-[3/2]"
            focus="50% 50%"
            badge={`${ARTICLES.length} guides`}
            caption="Education only. Not investment advice."
          />
        }
      >
        <a href="#library" className="btn-primary">
          Browse the library
        </a>
        <Link to="/forex" className="btn-ghost">
          Start with forex <ArrowRight size={14} />
        </Link>
      </PageHero>

      <Section className="pt-10 lg:pt-12">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { icon: GraduationCap, title: "Beginner path", body: "Start with market structure, risk and platform basics.", href: "#library" },
            { icon: BookOpen, title: "Technical analysis", body: "Charts, candlesticks, levels and indicators.", href: "#library" },
            { icon: Clock, title: "Trading routines", body: "Preparation, execution and journaling.", href: "#library" },
          ].map((item) => (
            <Reveal key={item.title} className="rounded-2xl border border-line bg-white p-5 shadow-card">
              <item.icon size={18} className="text-ink/70" />
              <p className="mt-3 text-[13px] font-semibold">{item.title}</p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-muted">{item.body}</p>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section tone="mist" className="pt-12 lg:pt-14" id="library">
        <SectionHead
          eyebrow="Resource library"
          title="Guides and analysis"
          subtitle="Filter by topic or search the library. Every guide is educational only and is not investment advice."
        />

        <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <TabBar tabs={LEARN_TABS} active={tab} onChange={setTab} label="Education topics" />
          <div className="relative w-full lg:max-w-[300px]">
            <Search
              size={15}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search guides"
              aria-label="Search education guides"
              className="field-input pl-9"
            />
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((article) => (
            <details
              key={article.title}
              className="group h-fit rounded-2xl border border-line bg-white p-5 shadow-card transition-shadow open:shadow-lift"
            >
              <summary className="cursor-pointer list-none marker:hidden">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-accent-dark">
                    {article.category}
                  </span>
                  <span className="num text-[10.5px] text-muted">{article.minutes} min</span>
                </div>
                <h3 className="mt-3 font-display text-[16px] font-bold leading-snug tracking-[-0.015em]">
                  {article.title}
                </h3>
                <p className="mt-1.5 text-[12px] leading-relaxed text-muted">{article.blurb}</p>
                <span className="mt-4 flex items-center gap-1.5 text-[11.5px] font-semibold text-ink">
                  Read overview
                  <ChevronDown
                    size={13}
                    className="transition-transform group-open:rotate-180"
                  />
                </span>
              </summary>
              <div className="mt-3 border-t border-line2 pt-3">
                <p className="text-[12px] leading-relaxed text-ink/70">{article.summary}</p>
                {article.to && (
                  <Link
                    to={article.to}
                    className="mt-3 inline-flex items-center gap-1 text-[11.5px] font-semibold text-accent-dark hover:text-ink"
                  >
                    Related market page <ArrowRight size={12} />
                  </Link>
                )}
              </div>
            </details>
          ))}
          {!filtered.length && (
            <div className="col-span-full rounded-2xl border border-line bg-white px-6 py-12 text-center">
              <p className="text-sm font-medium">No guides match your search</p>
              <p className="mt-1 text-[12px] text-muted">
                Try a different topic or clear the search field.
              </p>
            </div>
          )}
        </div>

        <p className="mt-5 text-[10.5px] leading-relaxed text-muted">
          Educational content only. It does not take your circumstances into account and should not be
          read as a recommendation to buy or sell any instrument. Trading leveraged products carries a
          high risk of loss.
        </p>
      </Section>

      <Section>
        <SectionHead
          eyebrow="Next step"
          title="Put the theory into practice"
          subtitle="Open an account and explore the platforms with the market knowledge you have built."
        />
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Reveal className="rounded-2xl border border-line bg-white p-6 shadow-card">
            <h3 className="font-display text-[17px] font-bold">Choose your platform</h3>
            <p className="mt-2 text-[12.5px] leading-relaxed text-muted">
              Compare the Axi Trading Platform, MT4 and MT5, then pick the environment that matches
              how you analyse and execute trades.
            </p>
            <Link
              to="/platforms"
              className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-semibold text-ink hover:text-accent-dark"
            >
              Explore platforms <ArrowRight size={13} />
            </Link>
          </Reveal>
          <Reveal delay={0.06} className="rounded-2xl border border-line bg-white p-6 shadow-card">
            <h3 className="font-display text-[17px] font-bold">Read the risk disclosure</h3>
            <p className="mt-2 text-[12.5px] leading-relaxed text-muted">
              Before trading, understand leverage, margin close-out and how losses can exceed your
              deposit. It is the most important page on this site.
            </p>
            <Link
              to="/support/risk"
              className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-semibold text-ink hover:text-accent-dark"
            >
              Risk disclosure <ArrowRight size={13} />
            </Link>
          </Reveal>
        </div>
      </Section>

      <CtaBand
        eyebrow="Keep learning"
        title="Market insight, delivered with context"
        body="Open an account to access platform tools, live analysis and the Axi Select Trading Room where eligible."
      >
        <button onClick={() => openAccount()} className="btn-light">
          Open Account
        </button>
        <Link to="/markets" className="btn-ghost-dark">
          Explore markets
        </Link>
      </CtaBand>
    </>
  );
}
