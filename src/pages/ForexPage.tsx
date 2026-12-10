import { Link } from "react-router-dom";
import { ArrowRight, Clock, Globe2, Layers, TrendingUp } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { MarketTable } from "@/components/MarketTable";
import { Shot } from "@/components/Shot";
import { useDialogs } from "@/components/AccountDialogs";
import { Bullets, CtaBand, FeatureCard, Section, SectionHead } from "@/components/Section";
import { Reveal } from "@/components/motion";
import { useMarket } from "@/lib/market";
import { usePageMeta } from "@/lib/usePageMeta";

const PAIR_CLASSES = [
  {
    name: "Majors",
    body: "The most liquid pairs, all quoted against the US dollar. Tight spreads and deep liquidity.",
    examples: "EUR/USD · GBP/USD · USD/JPY · USD/CHF",
  },
  {
    name: "Minors",
    body: "Cross-currency pairs without the US dollar. Slightly wider spreads, still highly liquid.",
    examples: "EUR/GBP · EUR/JPY · GBP/JPY · AUD/NZD",
  },
  {
    name: "Exotics",
    body: "A major currency against a smaller or emerging-market currency. Wider spreads and higher volatility.",
    examples: "USD/MXN · USD/ZAR · USD/TRY · USD/SGD",
  },
];

export default function ForexPage() {
  usePageMeta({
    title: "Forex Trading — Currency Pairs, Spreads & Sessions",
    description:
      "Trade forex CFDs with Axi. Explore major, minor and exotic currency pairs, trading sessions and conditions, and live FX quotes.",
    path: "/forex",
  });
  const { openAccount } = useDialogs();
  const { list } = useMarket();
  const fx = list.filter((quote) => quote.category === "Forex");

  return (
    <>
      <PageHero
        eyebrow="Forex"
        title={
          <>
            The world's
            <br />
            largest market.
          </>
        }
        subtitle="Trade more than 60 currency pairs as CFDs, with tight spreads on the majors and access across the Asian, London and New York sessions."
        visual={
          <Shot
            src="/img/forex-coins.webp"
            alt="Engraved euro, yen, pound and dollar coins"
            ratio="aspect-[4/3]"
            focus="50% 50%"
            badge="60+ pairs"
          />
        }
      >
        <button onClick={() => openAccount()} className="btn-primary">
          Open Account
        </button>
        <Link to="/markets" className="btn-ghost">
          All markets <ArrowRight size={14} />
        </Link>
      </PageHero>

      <Section>
        <SectionHead
          eyebrow="Live forex"
          title="Currency pairs with live quotes"
          subtitle="Quotes are sourced from a public reference feed and update while the page is open. CFD pricing at your broker may differ."
          action={
            <Link to="/trading" className="btn-ghost btn-sm">
              Trading conditions <ArrowRight size={13} />
            </Link>
          }
        />
        <div className="mt-8">
          <MarketTable
            items={fx}
            emptyHint="No forex feed is connected yet. The table fills automatically when the public FX feed responds."
          />
        </div>
      </Section>

      <Section tone="mist">
        <SectionHead
          eyebrow="Pair categories"
          title="Three groups of currency pairs"
          subtitle="Liquidity and volatility differ by group, which affects spreads, position sizing and the time of day you trade."
        />
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {PAIR_CLASSES.map((group) => (
            <Reveal key={group.name} className="rounded-2xl border border-line bg-white p-6 shadow-card">
              <h3 className="font-display text-[18px] font-bold tracking-[-0.02em]">{group.name}</h3>
              <p className="mt-2 text-[12.5px] leading-relaxed text-muted">{group.body}</p>
              <p className="mt-4 rounded-lg bg-surface px-3 py-2 text-[11px] font-medium text-ink/70">
                {group.examples}
              </p>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHead
          eyebrow="Market information"
          title="Know the session you are trading"
          subtitle="Forex trades 24 hours a day, five days a week. Liquidity peaks when the major sessions overlap."
        />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Globe2, title: "Sydney & Tokyo", body: "Asian session opens the trading week, with JPY and AUD pairs most active." },
            { icon: Clock, title: "London", body: "The largest FX session by volume. Major European and USD pairs see peak liquidity." },
            { icon: TrendingUp, title: "New York", body: "Overlap with London creates the most active window for EUR/USD and GBP/USD." },
            { icon: Layers, title: "Economic data", body: "Rate decisions, inflation and employment data drive short-term volatility." },
          ].map((item) => (
            <FeatureCard key={item.title} {...item} />
          ))}
        </div>

        <Reveal className="mt-8 grid gap-8 rounded-2xl border border-line bg-white p-6 shadow-card lg:grid-cols-2 lg:p-8">
          <div>
            <h3 className="font-display text-[20px] font-bold tracking-[-0.02em]">
              Forex trading conditions
            </h3>
            <p className="mt-2 text-[13px] leading-relaxed text-muted">
              Standard accounts include the spread with no separate commission. Pro accounts offer raw
              spreads with a per-lot commission. Leverage is capped by the regulator and by instrument.
            </p>
            <div className="mt-4">
              <Bullets
                items={[
                  "Spreads from 0.0 pips on Pro accounts",
                  "Minimum trade size of 0.01 lots",
                  "Long or short positions",
                  "Overnight financing on positions held past rollover",
                ]}
              />
            </div>
          </div>
          <div className="rounded-xl bg-surface p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
              Before you trade
            </p>
            <p className="mt-2 text-[12.5px] leading-relaxed text-ink/75">
              Currency markets can move quickly around data releases. Define your risk per trade,
              understand how leverage affects margin, and never risk capital you cannot afford to lose.
              Past performance is not indicative of future results.
            </p>
            <Link
              to="/education"
              className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-semibold text-ink hover:text-accent-dark"
            >
              Forex education <ArrowRight size={13} />
            </Link>
          </div>
        </Reveal>
      </Section>

      <CtaBand
        eyebrow="Trade forex"
        title="Open an account and trade the majors"
        body="Access forex CFDs alongside indices, commodities, shares and crypto from one Axi account."
      >
        <button onClick={() => openAccount()} className="btn-light">
          Open Account
        </button>
        <Link to="/education" className="btn-ghost-dark">
          Learn forex
        </Link>
      </CtaBand>
    </>
  );
}
