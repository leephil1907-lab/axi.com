import { Link } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  Bitcoin,
  Coins,
  Gem,
  Layers,
  LineChart,
  Wallet,
} from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { Shot } from "@/components/Shot";
import { MarketTable } from "@/components/MarketTable";
import { useDialogs } from "@/components/AccountDialogs";
import { CtaBand, Section, SectionHead } from "@/components/Section";
import { Reveal } from "@/components/motion";
import { useMarket } from "@/lib/market";
import { usePageMeta } from "@/lib/usePageMeta";

const PRODUCTS = [
  {
    name: "Forex CFDs",
    icon: Coins,
    tag: "60+ pairs",
    body: "Speculate on major, minor and exotic currency pairs. Positions are CFDs — you never take delivery of the currency.",
    points: ["Major, minor & exotic pairs", "24/5 trading", "Leverage subject to entity rules"],
    to: "/forex",
  },
  {
    name: "Crypto CFDs",
    icon: Bitcoin,
    tag: "30+ markets",
    body: "Trade the price of major cryptocurrencies as leveraged CFDs without holding the underlying asset or using a wallet.",
    points: ["No wallet or seed phrase", "Long or short", "High volatility and risk"],
    to: "/cryptocurrency",
  },
  {
    name: "Crypto perpetuals",
    icon: ActivityIcon,
    tag: "Axi Trading Platform",
    body: "Perpetual futures on crypto with no expiry date, available on the Axi Trading Platform with taker fees from 0.035%.",
    points: ["No expiry date", "Up to 125:1 leverage", "Available to eligible clients"],
    to: "/cryptocurrency",
  },
  {
    name: "Spot crypto",
    icon: Wallet,
    tag: "Buy & hold",
    body: "Buy, sell and hold real cryptocurrencies with secure custody on the Axi Trading Platform, where the product is available.",
    points: ["Own the underlying asset", "24/7 market access", "Availability varies by entity"],
    to: "/cryptocurrency",
  },
  {
    name: "Indices",
    icon: BarChart3,
    tag: "Global benchmarks",
    body: "Take a position on leading indices such as the S&P 500, Nasdaq 100, Dow 30 and DAX as CFDs.",
    points: ["Cash and futures-based CFDs", "Long or short exposure", "Exchange session hours"],
    to: "/markets",
  },
  {
    name: "Commodities",
    icon: Gem,
    tag: "Metals & energy",
    body: "Trade gold, silver, oil and other commodities, with pricing that responds to macro data, supply and demand.",
    points: ["Precious metals & energy", "Flexible position sizes", "Overnight financing applies"],
    to: "/markets",
  },
  {
    name: "Shares",
    icon: LineChart,
    tag: "Global companies",
    body: "CFDs on leading listed companies. You gain price exposure without owning the shares or receiving dividends.",
    points: ["CFDs, not share ownership", "Corporate actions may affect price", "Leverage increases risk"],
    to: "/markets",
  },
  {
    name: "ETFs",
    icon: Layers,
    tag: "Diversified exposure",
    body: "Trade exchange-traded fund CFDs for diversified exposure to sectors, indices and themes from one instrument.",
    points: ["Single-instrument diversification", "Index and sector exposure", "Market hours apply"],
    to: "/markets",
  },
];

function ActivityIcon(props: { size?: number; className?: string }) {
  return <LineChart {...props} />;
}

export default function ProductsPage() {
  usePageMeta({
    title: "Products — Forex, Crypto, Indices, Commodities & Shares",
    description:
      "Explore Axi products: forex CFDs, crypto CFDs, perpetuals and spot crypto, indices, commodities, shares and ETFs.",
    path: "/products",
  });
  const { openAccount } = useDialogs();
  const { list } = useMarket();

  return (
    <>
      <PageHero
        eyebrow="Products"
        title={
          <>
            Trade what
            <br />
            moves markets.
          </>
        }
        subtitle="Axi offers CFDs across forex, indices, commodities and shares, plus crypto products with different ownership and risk profiles. Product availability depends on the entity servicing your account."
        visual={
          <Shot
            src="/img/gold-bars.webp"
            alt="Gold, silver and platinum bars"
            ratio="aspect-[4/3]"
            focus="50% 50%"
            badge="Eight product types"
            caption="CFDs are leveraged; you do not own the underlying asset."
          />
        }
      >
        <button onClick={() => openAccount()} className="btn-primary">
          Open Account
        </button>
        <Link to="/markets" className="btn-ghost">
          View live markets <ArrowRight size={14} />
        </Link>
      </PageHero>

      <Section>
        <SectionHead
          eyebrow="Product range"
          title="Eight ways to access the markets"
          subtitle="Each product has its own mechanics. Understanding the difference between a CFD, a perpetual future and spot ownership matters before you trade."
        />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PRODUCTS.map((product) => (
            <Reveal
              key={product.name}
              className="group flex h-full flex-col rounded-2xl border border-line bg-white p-5 shadow-card transition-all hover:-translate-y-1 hover:shadow-lift"
            >
              <div className="flex items-start justify-between">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-mist text-ink">
                  <product.icon size={17} />
                </span>
                <span className="rounded-full bg-surface px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.1em] text-muted">
                  {product.tag}
                </span>
              </div>
              <h3 className="mt-4 font-display text-[16px] font-bold tracking-[-0.015em]">
                {product.name}
              </h3>
              <p className="mt-2 text-[12px] leading-relaxed text-muted">{product.body}</p>
              <ul className="mt-4 flex-1 space-y-1.5">
                {product.points.map((point) => (
                  <li key={point} className="flex items-start gap-2 text-[11px] text-ink/65">
                    <span className="mt-[6px] h-1 w-1 shrink-0 rounded-full bg-accent" />
                    {point}
                  </li>
                ))}
              </ul>
              <Link
                to={product.to}
                className="mt-5 inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-ink hover:text-accent-dark"
              >
                Explore {product.name.split(" ")[0]} <ArrowRight size={12} />
              </Link>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section tone="mist">
        <SectionHead
          eyebrow="Live products"
          title="Popular instruments"
          subtitle="Quotes appear only where a public feed is connected. Nothing on this page is simulated."
          action={
            <Link to="/markets" className="btn-ghost btn-sm">
              All instruments <ArrowRight size={13} />
            </Link>
          }
        />
        <div className="mt-8">
          <MarketTable
            items={list.slice(0, 8)}
            emptyHint="No live pricing is available yet. Instruments populate automatically when a public feed responds."
          />
        </div>
      </Section>

      <Section>
        <div className="grid gap-8 lg:grid-cols-2">
          <Reveal className="rounded-3xl border border-line bg-white p-7 shadow-card">
            <h2 className="font-display text-[22px] font-bold tracking-[-0.02em]">
              CFDs, explained plainly
            </h2>
            <p className="mt-3 text-[13px] leading-relaxed text-muted">
              A contract for difference is an agreement to exchange the difference in an asset's price
              between opening and closing a position. You do not own or have rights to the underlying
              asset. CFDs are leveraged, so losses can exceed your initial deposit.
            </p>
            <Link
              to="/support/risk"
              className="mt-5 inline-flex items-center gap-1.5 text-[12px] font-semibold text-ink hover:text-accent-dark"
            >
              Read the risk disclosure <ArrowRight size={13} />
            </Link>
          </Reveal>
          <Reveal delay={0.08} className="rounded-3xl dark-surface p-7 text-white">
            <h2 className="font-display text-[22px] font-bold tracking-[-0.02em]">
              Three ways to trade crypto
            </h2>
            <p className="mt-3 text-[13px] leading-relaxed text-white/60">
              On the Axi Trading Platform you can trade crypto CFDs, crypto perpetual futures, or buy
              and hold spot crypto where the product is offered — without managing wallets, gas fees
              or seed phrases.
            </p>
            <Link
              to="/cryptocurrency"
              className="mt-5 inline-flex items-center gap-1.5 text-[12px] font-semibold text-white hover:text-accent"
            >
              Compare crypto products <ArrowRight size={13} />
            </Link>
          </Reveal>
        </div>
      </Section>

      <CtaBand
        eyebrow="Open an account"
        title="Access the full product range"
        body="One Axi account gives you access to the markets and platforms that fit your strategy."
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
