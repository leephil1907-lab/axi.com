import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ShieldCheck, Wallet } from "lucide-react";
import { useMarket, formatPct, formatPrice } from "@/lib/market";
import { InstrumentMark } from "@/components/InstrumentMark";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { useDialogs } from "@/components/AccountDialogs";
import { Shot } from "@/components/Shot";
import { CtaBand, Section, SectionHead } from "@/components/Section";
import { TabBar } from "@/components/TabBar";
import { usePageMeta } from "@/lib/usePageMeta";
import { cn } from "@/lib/cn";

const HERO_TABS = ["Popular CFDs", "Popular Perps", "Popular Forex"] as const;
type HeroTab = (typeof HERO_TABS)[number];

const TAB_SYMBOLS: Record<HeroTab, string[]> = {
  "Popular CFDs": ["EUR/USD", "XAU/USD", "BTC/USD", "US30"],
  "Popular Perps": ["BTC/USD", "ETH/USD", "SOL/USD", "XRP/USD"],
  "Popular Forex": ["EUR/USD", "GBP/USD", "USD/JPY", "AUD/USD"],
};

const MARKETS = [
  { label: "Forex", note: "60+ currency pairs", to: "/forex", src: "/img/tile-forex.webp" },
  {
    label: "Commodities",
    note: "Gold, silver & oil",
    to: "/markets",
    src: "/img/tile-gold.webp",
  },
  {
    label: "Indices",
    note: "Global benchmarks",
    to: "/markets",
    src: "/img/tile-indices.webp",
  },
  { label: "Shares", note: "Global companies", to: "/markets", src: "/img/tile-shares.webp" },
  { label: "Crypto", note: "CFDs, perps & spot", to: "/cryptocurrency", src: "/img/tile-crypto.webp" },
];

export default function HomePage() {
  usePageMeta({
    title: "Online Trading Broker — Forex, Crypto & CFDs",
    description:
      "Trade forex, indices, commodities, shares and crypto with Axi. Tight spreads, fast execution and the Axi Trading Platform, MT4 and MT5.",
    path: "/",
  });
  const { openAccount } = useDialogs();
  const { quotes, feeds, refresh } = useMarket();
  const [heroTab, setHeroTab] = useState<HeroTab>("Popular CFDs");
  const anyLive = Object.values(feeds).some((status) => status === "live");
  const heroRows = TAB_SYMBOLS[heroTab].map((symbol) => quotes[symbol]).filter(Boolean);

  return (
    <>
      <section className="hero-sky relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 dot-grid opacity-40" />
        <div className="container-x relative">
          <div className="grid items-center gap-10 pb-4 pt-12 lg:grid-cols-[1.05fr_0.95fr] lg:pb-10 lg:pt-16">
            <Reveal>
              <span className="eyebrow mb-5 text-ink/50">
                <span className="h-px w-6 bg-ink/30" />
                Built by traders, for traders
              </span>
              <h1 className="font-display text-[38px] font-extrabold leading-[1.02] tracking-[-0.045em] text-ink sm:text-[52px] lg:text-[60px]">
                Trade any asset.
                <br />
                <span className="text-ink/55">One secure place.</span>
              </h1>
              <p className="mt-6 max-w-[440px] text-[15px] leading-relaxed text-ink/65">
                Forex, indices, commodities, shares and crypto — all from a single Axi account, with
                tight spreads and fast execution.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button onClick={() => openAccount()} className="btn-primary btn-lg">
                  Open Account
                </button>
                <Link to="/markets" className="btn-ghost btn-lg">
                  Explore Markets
                  <ArrowRight size={15} />
                </Link>
              </div>
              <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-[11.5px] text-ink/50">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck size={14} className="text-ink/40" /> Regulated in multiple jurisdictions
                </span>
                <span className="flex items-center gap-1.5">
                  <Wallet size={14} className="text-ink/40" /> Crypto without a wallet
                </span>
                <span className="flex items-center gap-1.5">
                  <span
                    className={cn(
                      "h-1.5 w-1.5 rounded-full",
                      anyLive ? "animate-pulseDot bg-accent" : "bg-ink/25",
                    )}
                  />
                  {anyLive ? "Live market feeds connected" : "Connecting market feed"}
                </span>
              </div>
            </Reveal>

            <Reveal delay={0.08} className="relative">
              <Shot
                src="/img/axi-coin.webp"
                alt="Axi trading platform coin with a candlestick chart"
                ratio="aspect-[16/10]"
                focus="50% 50%"
                priority
                frameClassName="rounded-[2rem]"
              />
              <div className="liquid-glass -mt-8 rounded-2xl px-4 py-3 sm:absolute sm:-bottom-5 sm:left-6 sm:mt-0 sm:max-w-[260px]">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-muted">
                  650+ markets
                </p>
                <p className="mt-1 text-[12.5px] leading-snug text-ink/70">
                  One login across desktop, web and mobile.
                </p>
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.12} className="relative z-10 pb-14 pt-12 lg:pb-20">
            <div className="overflow-hidden rounded-[1.75rem] border border-white/80 bg-white/85 shadow-glass backdrop-blur-xl">
              <div className="flex flex-col gap-3 border-b border-line/80 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <TabBar
                  tabs={HERO_TABS}
                  active={heroTab}
                  onChange={setHeroTab}
                  variant="pill"
                  label="Popular markets"
                  wrap
                  className="border-0 bg-transparent p-0 shadow-none"
                />
                <div className="flex items-center gap-3">
                  <span className="hidden text-[10.5px] text-muted sm:block">
                    Prices from public feeds
                  </span>
                  <button
                    onClick={refresh}
                    className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-ink/50 hover:text-ink"
                  >
                    Refresh
                  </button>
                </div>
              </div>
              <ul className="divide-y divide-line2">
                {heroRows.map((quote) => (
                  <li
                    key={quote.symbol}
                    className="flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-surface/60 sm:px-5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <InstrumentMark symbol={quote.symbol} size={32} />
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold">{quote.symbol}</p>
                        <p className="truncate text-[11px] text-muted">{quote.name}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 sm:gap-8">
                      <span className="num text-right text-[13px] font-semibold">
                        {quote.price === null ? "—" : formatPrice(quote)}
                      </span>
                      <span
                        className={cn(
                          "num w-[68px] rounded-full px-2 py-1 text-center text-[11px] font-bold",
                          quote.changePct === null
                            ? "bg-surface text-muted"
                            : quote.changePct >= 0
                              ? "bg-up/10 text-up"
                              : "bg-down/10 text-down",
                        )}
                      >
                        {formatPct(quote.changePct)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line/80 px-4 py-3.5 sm:px-5">
                <p className="text-[10.5px] leading-relaxed text-muted">
                  Indicative only. CFD prices are set by the broker, not an exchange.
                </p>
                <Link
                  to="/markets"
                  className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-ink hover:text-accent-dark"
                >
                  View all markets <ArrowRight size={13} />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <Section>
        <SectionHead
          eyebrow="Markets"
          title="Every major market, one account"
          subtitle="Trade CFDs across the asset classes that move global markets."
          action={
            <Link to="/markets" className="btn-ghost btn-sm">
              Open markets <ArrowRight size={13} />
            </Link>
          }
        />
        <Stagger className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {MARKETS.map((market) => (
            <StaggerItem key={market.label} className="h-full">
              <Link
                to={market.to}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-card transition-all hover:-translate-y-0.5 hover:border-ink/15 hover:shadow-lift"
              >
                <span className="relative block aspect-square w-full overflow-hidden bg-mist/50">
                  <img
                    src={market.src}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </span>
                <span className="flex flex-1 items-center justify-between gap-2 px-4 py-3">
                  <span className="min-w-0">
                    <span className="block text-[12.5px] font-semibold">{market.label}</span>
                    <span className="block truncate text-[10px] text-muted">{market.note}</span>
                  </span>
                  <ArrowRight
                    size={13}
                    className="shrink-0 text-ink/25 transition-colors group-hover:text-ink"
                  />
                </span>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </Section>

      <Section tone="mist">
        <div className="grid items-center gap-8 lg:grid-cols-[0.95fr_1.05fr]">
          <Reveal>
            <span className="eyebrow mb-3 text-accent-dark">
              <span className="h-px w-6 bg-current" />
              Trading platforms
            </span>
            <h2 className="font-display text-[28px] font-extrabold leading-[1.1] tracking-[-0.03em] sm:text-[34px]">
              Powerful platforms. One login.
            </h2>
            <p className="mt-4 max-w-md text-[14px] leading-relaxed text-muted">
              Trade 650+ markets on the Axi Trading Platform, or use the global standard with
              MetaTrader 4 and MetaTrader 5 — desktop, web and mobile.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/platforms" className="btn-primary btn-sm">
                Compare platforms <ArrowRight size={13} />
              </Link>
              <Link to="/trading" className="btn-ghost btn-sm">
                Trading conditions
              </Link>
            </div>
          </Reveal>
          <Reveal delay={0.08} className="mx-auto w-full max-w-[420px] lg:mr-0">
            <Shot
              src="/img/app-portfolio.webp"
              alt="Axi Trading Platform app showing portfolio equity and watchlist"
              ratio="aspect-[4/3]"
              focus="50% 38%"
            />
          </Reveal>
        </div>
      </Section>

      <Section tone="deep">
        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <Reveal>
            <span className="eyebrow mb-3 text-accent">
              <span className="h-px w-6 bg-accent" />
              Axi Select
            </span>
            <h2 className="max-w-[460px] font-display text-[28px] font-extrabold leading-[1.1] tracking-[-0.03em] sm:text-[34px]">
              Trade your edge.
              <br />
              Get backed with up to $1M.
            </h2>
            <p className="mt-4 max-w-[480px] text-[14px] leading-relaxed text-white/60">
              A free capital allocation programme. Progress through six stages using your Edge Score
              and keep up to 80% of the profits on funded capital.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/axi-select" className="btn-light btn-sm">
                Explore Axi Select
              </Link>
              <Link to="/education" className="btn-ghost-dark btn-sm">
                Learn to trade
              </Link>
            </div>
          </Reveal>
          <Reveal delay={0.08} className="grid grid-cols-2 gap-3">
            {[
              { value: "6", label: "Programme stages" },
              { value: "$1M", label: "Maximum funding" },
              { value: "80%", label: "Maximum profit share" },
              { value: "Free", label: "To join" },
            ].map((item) => (
              <div key={item.label} className="glass-dark p-5">
                <p className="num font-display text-[28px] font-extrabold tracking-[-0.03em] text-white">
                  {item.value}
                </p>
                <p className="mt-1 text-[11px] text-white/50">{item.label}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </Section>

      <CtaBand
        eyebrow="Open an account"
        title="Ready to trade your edge?"
        body="Open an Axi account in minutes, choose your platform and access global markets from desktop, web or mobile."
      >
        <button onClick={() => openAccount()} className="btn-light">
          Open Account
        </button>
        <Link to="/platforms" className="btn-ghost-dark">
          Explore platforms
        </Link>
      </CtaBand>
    </>
  );
}
