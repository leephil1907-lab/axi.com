import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, RefreshCw, Search, X } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { TabBar } from "@/components/TabBar";
import { CategoryIcon } from "@/components/Instruments";
import { MarketTable } from "@/components/MarketTable";
import { Shot } from "@/components/Shot";
import { useDialogs } from "@/components/AccountDialogs";
import { Bullets, CtaBand, Section, SectionHead, StatStrip } from "@/components/Section";
import { Reveal } from "@/components/motion";
import { MARKET_CARDS } from "@/lib/content";
import { CATEGORIES, useMarket } from "@/lib/market";
import { usePageMeta } from "@/lib/usePageMeta";

const FILTERS = ["All Markets", ...CATEGORIES] as const;
type Filter = (typeof FILTERS)[number];

export default function MarketsPage() {
  usePageMeta({
    title: "Markets — Forex, Indices, Commodities, Shares & Crypto",
    description:
      "Browse Axi markets by asset class. Search instruments, compare live quotes and find the market that fits your strategy.",
    path: "/markets",
  });
  const [filter, setFilter] = useState<Filter>("All Markets");
  const [query, setQuery] = useState("");
  const { openAccount } = useDialogs();
  const { list, feeds, refresh, updatedAt } = useMarket();

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return list.filter((quote) => {
      const categoryMatch = filter === "All Markets" || quote.category === filter;
      const textMatch =
        !q || quote.symbol.toLowerCase().includes(q) || quote.name.toLowerCase().includes(q);
      return categoryMatch && textMatch;
    });
  }, [filter, list, query]);

  const cards = useMemo(() => {
    if (filter === "All Markets") return MARKET_CARDS;
    return MARKET_CARDS.filter((card) => card.category === filter || card.name === filter);
  }, [filter]);

  const liveCount = rows.filter((quote) => quote.price !== null).length;
  const equitiesConnected = feeds.equities === "live";

  return (
    <>
      <PageHero
        eyebrow="Markets"
        title={
          <>
            Every market.
            <br />
            One account.
          </>
        }
        subtitle="Search and filter forex, indices, commodities, shares and crypto. Quotes come from public feeds and appear only when a real price is available."
        visual={
          <Shot
            src="/img/shares-tiles.webp"
            alt="Metal tiles engraved with the logos of global companies"
            ratio="aspect-[4/3]"
            focus="50% 50%"
            badge="650+ markets"
          />
        }
      >
        <button onClick={() => openAccount()} className="btn-primary">
          Open Account
        </button>
        <a href="#market-list" className="btn-ghost">
          Browse markets
          <ArrowRight size={14} />
        </a>
      </PageHero>

      <section id="market-list" className="bg-white py-12 lg:py-16">
        <div className="container-x">
          <StatStrip
            items={[
              { value: "650+", label: "Markets in the Axi app" },
              { value: "5", label: "Asset classes" },
              { value: "24/5", label: "FX trading" },
              { value: "24/7", label: "Crypto markets" },
            ]}
          />

          <div className="mt-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <TabBar
              tabs={FILTERS}
              active={filter}
              onChange={(next) => {
                setFilter(next);
                setQuery("");
              }}
              label="Asset class"
            />
            <div className="relative w-full lg:max-w-[300px]">
              <Search
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search symbol or name"
                aria-label="Search instruments"
                className="field-input pl-9 pr-9"
              />
              {query && (
                <button
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          <div className="mt-6 mb-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[11.5px] text-muted">
              Showing <span className="font-semibold text-ink">{rows.length}</span> instruments
              {liveCount > 0 ? ` · ${liveCount} with a live quote` : " · no live quotes yet"}
            </p>
            <div className="flex items-center gap-4">
              {updatedAt && (
                <span className="num text-[10.5px] text-muted">
                  Updated {new Date(updatedAt).toLocaleTimeString("en-US", { hour12: false })}
                </span>
              )}
              <button
                onClick={refresh}
                className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-ink/50 hover:text-ink"
              >
                <RefreshCw size={12} /> Refresh
              </button>
            </div>
          </div>

          <MarketTable
            items={rows}
            emptyHint={
              query
                ? `No instrument matches “${query}” in this category.`
                : "No instrument is available in this selection yet. Prices are never simulated."
            }
          />

          <p className="mt-3 text-[10.5px] leading-relaxed text-muted">
            Forex, metals and crypto stream from public reference feeds; index and share prices
            require a configured market-data provider. CFD prices are set by the broker, may differ
            from the underlying exchange and are not an offer to trade.
            {!equitiesConnected && " Index and share quotes are currently unavailable."}
          </p>

          <div className="mt-12">
            <SectionHead
              title="Browse by asset class"
              subtitle="Each asset class has its own trading conditions, sessions and risk profile."
            />
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {cards.map((card) => (
                <button
                  key={card.name}
                  onClick={() => setFilter(card.name === filter ? "All Markets" : (card.name as Filter))}
                  className="group flex flex-col rounded-2xl border border-line bg-white p-5 text-left shadow-card transition-all hover:-translate-y-0.5 hover:border-ink/15 hover:shadow-lift"
                >
                  <div className="flex items-start justify-between">
                    <CategoryIcon category={card.category} size={19} />
                    <ArrowRight
                      size={15}
                      className="text-ink/25 transition-colors group-hover:text-ink"
                    />
                  </div>
                  <h3 className="mt-4 font-display text-[16.5px] font-bold tracking-[-0.015em]">
                    {card.name}
                  </h3>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">{card.blurb}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Section tone="mist">
        <div className="grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-center">
          <Reveal>
            <span className="eyebrow mb-3 text-accent-dark">
              <span className="h-px w-6 bg-current" />
              Trading hours
            </span>
            <h2 className="font-display text-[28px] font-extrabold leading-[1.1] tracking-[-0.03em] sm:text-[34px]">
              Markets that fit your schedule
            </h2>
            <p className="mt-3 max-w-md text-[13.5px] leading-relaxed text-muted">
              Trade forex and metals around the clock during the trading week, follow index and share
              sessions, or access crypto markets 24/7. Available hours depend on the instrument and
              the Axi entity servicing your account.
            </p>
            <Bullets
              items={[
                "Forex: Sunday evening to Friday evening (UTC)",
                "Indices and shares: exchange trading hours",
                "Commodities: extended sessions with daily breaks",
                "Crypto: 24/7 on supported products",
              ]}
            />
          </Reveal>
          <Reveal delay={0.08} className="grid gap-3 sm:grid-cols-2">
            {[
              { title: "Market data", body: "Quotes from public feeds; delays possible.", to: "/trading" },
              { title: "Trading conditions", body: "Spreads, margins and overnight costs.", to: "/trading" },
              { title: "Platforms", body: "Compare the app, MT4 and MT5.", to: "/platforms" },
              { title: "Risk disclosure", body: "How leverage affects your capital.", to: "/support/risk" },
            ].map((item) => (
              <Link
                key={item.title}
                to={item.to}
                className="group rounded-2xl border border-line bg-white p-5 transition-all hover:-translate-y-0.5 hover:shadow-card"
              >
                <p className="text-[12.5px] font-semibold">{item.title}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-muted">{item.body}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-ink/60 group-hover:text-ink">
                  Read more <ArrowRight size={12} />
                </span>
              </Link>
            ))}
          </Reveal>
        </div>
      </Section>

      <CtaBand
        eyebrow="Trade markets"
        title="Open an account and start trading"
        body="Access forex, indices, commodities, shares and crypto products from a single Axi account."
      >
        <button onClick={() => openAccount()} className="btn-light">
          Open Account
        </button>
        <Link to="/trading" className="btn-ghost-dark">
          Trading conditions
        </Link>
      </CtaBand>
    </>
  );
}
