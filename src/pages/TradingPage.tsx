import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  Clock,
  Gauge,
  Layers,
  LineChart,
  Percent,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { Shot } from "@/components/Shot";
import { useDialogs } from "@/components/AccountDialogs";
import { Bullets, CtaBand, FeatureCard, Section, SectionHead, StatStrip } from "@/components/Section";
import { Reveal } from "@/components/motion";
import { usePageMeta } from "@/lib/usePageMeta";

const CONDITIONS = [
  { label: "Spreads", standard: "From 0.9 pips", pro: "From 0.0 pips" },
  { label: "Commission", standard: "Included in spread", pro: "Separate per-lot commission" },
  { label: "Leverage", standard: "Up to 1:1000*", pro: "Up to 1:1000*" },
  { label: "Minimum trade size", standard: "0.01 lots", pro: "0.01 lots" },
  { label: "Margin close-out", standard: "50%", pro: "50%" },
  { label: "Platforms", standard: "App, MT4, MT5", pro: "App, MT4, MT5" },
];

const BENEFITS = [
  {
    icon: Gauge,
    title: "Tight, transparent pricing",
    body: "Competitive spreads with costs disclosed before you trade — no hidden charges buried in the platform.",
  },
  {
    icon: Zap,
    title: "Fast execution",
    body: "Orders are routed through deep liquidity, with execution designed to reduce slippage in fast markets.",
  },
  {
    icon: Layers,
    title: "Multi-asset access",
    body: "Forex, indices, commodities, shares, ETFs and crypto products from a single account and login.",
  },
  {
    icon: ShieldCheck,
    title: "Risk controls built in",
    body: "Stop-loss, take-profit, limit orders and margin monitoring are available on every supported platform.",
  },
];

export default function TradingPage() {
  usePageMeta({
    title: "Trading — Conditions, Execution & Benefits",
    description:
      "Understand Axi trading conditions: spreads, commissions, leverage, margin and execution. Compare Standard and Pro account features.",
    path: "/trading",
  });
  const { openAccount } = useDialogs();

  return (
    <>
      <PageHero
        eyebrow="Trading"
        title={
          <>
            Tight spreads.
            <br />
            Real prices.
            <br />
            Unmatched execution.
          </>
        }
        subtitle="Trade CFDs across global markets with conditions designed for active traders — and risk controls that keep you in control."
        visual={
          <Shot
            src="/img/chart-candles.webp"
            alt="Candlestick price chart"
            ratio="aspect-[4/3]"
            focus="50% 50%"
            badge="Execution"
          />
        }
      >
        <button onClick={() => openAccount()} className="btn-primary">
          Open Account
        </button>
        <Link to="/platforms" className="btn-ghost">
          View platforms <ArrowRight size={14} />
        </Link>
      </PageHero>

      <Section>
        <SectionHead
          eyebrow="Overview"
          title="How trading with Axi works"
          subtitle="From account opening to your first order, the process is designed to be straightforward — and every stage is handled by the regulated entity that services you."
        />
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            {
              step: "01",
              title: "Choose your account",
              body: "Pick Standard for all-inclusive spreads or Pro for raw pricing with commission. Both include access to the same markets.",
            },
            {
              step: "02",
              title: "Fund and verify",
              body: "Complete identity verification and fund your account using the methods available in your region.",
            },
            {
              step: "03",
              title: "Trade your plan",
              body: "Open positions on the Axi Trading Platform, MT4 or MT5, with stops and limits set before you enter.",
            },
          ].map((item) => (
            <Reveal key={item.step} className="rounded-2xl border border-line bg-white p-6 shadow-card">
              <span className="num font-display text-[12px] font-extrabold tracking-[0.18em] text-accent-dark">
                {item.step}
              </span>
              <h3 className="mt-3 font-display text-[17px] font-bold tracking-[-0.015em]">
                {item.title}
              </h3>
              <p className="mt-2 text-[12.5px] leading-relaxed text-muted">{item.body}</p>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section tone="mist">
        <SectionHead
          eyebrow="Trading conditions"
          title="Standard and Pro at a glance"
          subtitle="Indicative conditions for major instruments. Actual spreads, commissions and leverage depend on the entity, account type and instrument, and are confirmed in your client agreement."
        />

        <div className="mt-8 overflow-hidden rounded-2xl border border-line bg-white shadow-card">
          <div className="hidden grid-cols-[1.2fr_1fr_1fr] gap-4 border-b border-line bg-surface/80 px-5 py-3 text-[10px] font-bold uppercase tracking-[0.14em] text-muted sm:grid">
            <span>Condition</span>
            <span>Standard account</span>
            <span>Pro account</span>
          </div>
          <ul className="divide-y divide-line2">
            {CONDITIONS.map((row) => (
              <li
                key={row.label}
                className="grid gap-1 px-5 py-4 sm:grid-cols-[1.2fr_1fr_1fr] sm:gap-4"
              >
                <span className="text-[12.5px] font-semibold">{row.label}</span>
                <span className="text-[12.5px] text-muted sm:text-ink/75">{row.standard}</span>
                <span className="text-[12.5px] text-muted sm:text-ink/75">{row.pro}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <p className="rounded-xl border border-line bg-white/70 p-4 text-[10.5px] leading-relaxed text-muted">
            *Maximum leverage is capped by the regulator and product. Professional classification can
            change the leverage available to you. Leverage magnifies both profits and losses.
          </p>
          <p className="rounded-xl border border-line bg-white/70 p-4 text-[10.5px] leading-relaxed text-muted">
            Overnight financing (swap) may apply to positions held past the daily rollover. Swap rates
            are displayed in the platform and vary by instrument and direction.
          </p>
        </div>
      </Section>

      <Section>
        <SectionHead
          eyebrow="Execution"
          title="Built for the way markets actually move"
          subtitle="Execution quality matters most when volatility spikes. Axi combines deep liquidity with infrastructure designed for consistent fills."
        />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((benefit) => (
            <FeatureCard key={benefit.title} {...benefit} />
          ))}
        </div>

        <Reveal className="mt-8 grid gap-6 rounded-2xl border border-line bg-white p-6 shadow-card lg:grid-cols-[1.1fr_0.9fr] lg:p-8">
          <div>
            <h3 className="font-display text-[20px] font-bold tracking-[-0.02em]">
              Order types and risk tools
            </h3>
            <p className="mt-2 max-w-lg text-[13px] leading-relaxed text-muted">
              Every supported platform gives you the tools to define your risk before you enter a
              trade, and to manage it while the position is open.
            </p>
            <div className="mt-4">
              <Bullets
                items={[
                  "Market, limit and stop orders",
                  "Stop-loss and take-profit on every position",
                  "Partial closes and position hedging (where permitted)",
                  "Real-time margin and equity monitoring",
                ]}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: Percent, k: "Costs", v: "Disclosed upfront" },
              { icon: Clock, k: "Sessions", v: "24/5 FX & 24/7 crypto" },
              { icon: Activity, k: "Volatility", v: "Manage with stops" },
              { icon: LineChart, k: "Analysis", v: "TradingView charts" },
            ].map((item) => (
              <div key={item.k} className="rounded-xl bg-surface p-4">
                <item.icon size={16} className="text-ink/60" />
                <p className="mt-3 text-[10px] uppercase tracking-[0.12em] text-muted">{item.k}</p>
                <p className="mt-0.5 text-[12px] font-semibold">{item.v}</p>
              </div>
            ))}
          </div>
        </Reveal>

        <StatStrip
          className="mt-8"
          items={[
            { value: "0.0", label: "Spreads from (Pro, pips)" },
            { value: "1:1000", label: "Maximum leverage*" },
            { value: "650+", label: "Markets in the Axi app" },
            { value: "24/5", label: "Support coverage" },
          ]}
        />
      </Section>

      <Section tone="mist">
        <div className="grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-center">
          <Reveal>
            <span className="eyebrow mb-3 text-accent-dark">
              <span className="h-px w-6 bg-current" />
              Accounts
            </span>
            <h2 className="font-display text-[28px] font-extrabold leading-[1.1] tracking-[-0.03em] sm:text-[34px]">
              An account for every stage
            </h2>
            <p className="mt-3 max-w-md text-[13.5px] leading-relaxed text-muted">
              Start with a Standard account and move to Pro when your strategy needs raw pricing and
              higher trade frequency. Both are managed from the same secure client area.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button onClick={() => openAccount()} className="btn-primary btn-sm">
                Open Account
              </button>
              <Link to="/products" className="btn-ghost btn-sm">
                See products <ArrowRight size={13} />
              </Link>
            </div>
          </Reveal>
          <Reveal delay={0.08} className="grid gap-3 sm:grid-cols-2">
            {[
              {
                name: "Standard",
                tag: "All-inclusive",
                points: ["Spreads from 0.9 pips", "No separate commission", "Great for newer traders"],
              },
              {
                name: "Pro",
                tag: "Raw pricing",
                points: ["Spreads from 0.0 pips", "Per-lot commission", "Built for active traders"],
              },
            ].map((tier) => (
              <div key={tier.name} className="rounded-2xl border border-line bg-white p-5 shadow-card">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-accent-dark">
                  {tier.tag}
                </p>
                <h3 className="mt-2 font-display text-[18px] font-bold">{tier.name}</h3>
                <ul className="mt-3 space-y-2">
                  {tier.points.map((point) => (
                    <li key={point} className="text-[11.5px] leading-relaxed text-muted">
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </Reveal>
        </div>
      </Section>

      <CtaBand
        eyebrow="Start trading"
        title="Trade global markets with Axi"
        body="Open an account, choose Standard or Pro, and trade from the Axi Trading Platform, MT4 or MT5."
      >
        <button onClick={() => openAccount()} className="btn-light">
          Open Account
        </button>
        <Link to="/support" className="btn-ghost-dark">
          Talk to support
        </Link>
      </CtaBand>
    </>
  );
}
