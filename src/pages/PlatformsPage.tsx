import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Laptop, ShieldCheck, Smartphone, Tablet } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { TabBar } from "@/components/TabBar";
import { Shot } from "@/components/Shot";
import { useDialogs } from "@/components/AccountDialogs";
import { CtaBand, Section, SectionHead } from "@/components/Section";
import { Reveal } from "@/components/motion";
import { PLATFORMS } from "@/lib/content";
import { usePageMeta } from "@/lib/usePageMeta";
import { cn } from "@/lib/cn";

const TABS = ["AXI", "MT4", "MT5"] as const;
type Tab = (typeof TABS)[number];

const TITLES: Record<Tab, string> = {
  AXI: "Axi Trading Platform",
  MT4: "MetaTrader 4",
  MT5: "MetaTrader 5",
};

const COMPARE = [
  { feature: "Markets", axi: "650+ in one app", mt4: "FX & CFDs", mt5: "Multi-asset" },
  { feature: "Charts", axi: "TradingView", mt4: "Built-in", mt5: "Built-in" },
  { feature: "Expert Advisors", axi: "Not supported", mt4: "Supported", mt5: "Supported" },
  { feature: "Indicators", axi: "Curated set", mt4: "Custom", mt5: "Custom" },
  { feature: "Desktop app", axi: "Web & mobile", mt4: "Yes", mt5: "Yes" },
  { feature: "Axi Select", axi: "Account management", mt4: "Eligible", mt5: "Eligible" },
];

export default function PlatformsPage() {
  usePageMeta({
    title: "Trading Platforms — Axi App, MT4 & MT5",
    description:
      "Compare the Axi Trading Platform, MetaTrader 4 and MetaTrader 5. Trade desktop, web and mobile with charts, analysis and risk tools.",
    path: "/platforms",
  });
  const [tab, setTab] = useState<Tab>("AXI");
  const { openAccount } = useDialogs();

  return (
    <>
      <PageHero
        eyebrow="Platforms"
        title={
          <>
            Choose your
            <br />
            gateway to markets.
          </>
        }
        subtitle="The Axi Trading Platform, MetaTrader 4 and MetaTrader 5 — desktop, web and mobile, with the tools to analyse, execute and manage risk."
        visual={
          <Shot
            src="/img/app-portfolio.webp"
            alt="Axi Trading Platform mobile app showing account equity and watchlist"
            ratio="aspect-[4/5]"
            focus="50% 50%"
            fit="contain"
            badge="Desktop · Web · Mobile"
            className="mx-auto max-w-[420px] lg:mr-0"
          />
        }
      >
        <button onClick={() => openAccount()} className="btn-primary">
          Open Account
        </button>
        <a href="#compare" className="btn-ghost">
          Compare platforms <ArrowRight size={14} />
        </a>
      </PageHero>

      <Section>
        <TabBar tabs={TABS} active={tab} onChange={setTab} className="mx-auto max-w-lg" label="Platforms" />

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {PLATFORMS.map((platform) => {
            const active = platform.id === tab;
            return (
              <Reveal
                key={platform.id}
                className={cn(
                  "flex flex-col rounded-2xl border bg-white p-6 shadow-card transition-all",
                  active ? "border-ink/25 ring-1 ring-ink/10" : "border-line hover:border-ink/15",
                )}
              >
                <div className="flex items-start justify-between">
                  <span
                    className={cn(
                      "grid h-11 min-w-11 place-items-center rounded-xl px-2 font-display text-[11px] font-extrabold tracking-tight text-white",
                      platform.id === "AXI" && "bg-gradient-to-br from-accent to-accent-dark",
                      platform.id === "MT4" && "bg-gradient-to-br from-ink3 to-ink2",
                      platform.id === "MT5" && "bg-gradient-to-br from-muted to-ink3",
                    )}
                  >
                    {platform.id}
                  </span>
                  <span className="rounded-full bg-surface px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.1em] text-muted">
                    {platform.meta}
                  </span>
                </div>
                <h2 className="mt-5 font-display text-[17.5px] font-bold tracking-[-0.02em]">
                  {platform.name}
                </h2>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">{platform.blurb}</p>
                <ul className="mt-4 flex-1 space-y-2">
                  {platform.points.map((point) => (
                    <li key={point} className="flex items-start gap-2 text-[11.5px] text-ink/70">
                      <Check size={13} className="mt-0.5 shrink-0 text-up" /> {point}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => setTab(platform.id as Tab)}
                  className={cn(
                    "mt-5 inline-flex items-center gap-1.5 text-[11.5px] font-semibold",
                    active ? "text-ink" : "text-ink/55 hover:text-ink",
                  )}
                >
                  {active ? "Selected" : "Select platform"} <ArrowRight size={12} />
                </button>
              </Reveal>
            );
          })}
        </div>

        <p className="mt-4 text-[10.5px] leading-relaxed text-muted">
          MT4/MT5 and the Axi Trading Platform require separate registrations. Positions and history are
          not shared between them.
        </p>
      </Section>

      <Section tone="mist" id="compare">
        <SectionHead
          eyebrow="Comparison"
          title={`${TITLES[tab]} at a glance`}
          subtitle="A side-by-side view of what each platform offers. Features and availability can change; confirm current details in the platform documentation."
        />
        <div className="mt-8 overflow-hidden rounded-2xl border border-line bg-white shadow-card">
          <div className="grid grid-cols-[1.2fr_1fr_1fr_1fr] gap-2 border-b border-line bg-surface/80 px-4 py-3 text-[9.5px] font-bold uppercase tracking-[0.1em] text-muted sm:gap-4 sm:px-5 sm:text-[10px]">
            <span>Feature</span>
            <span>Axi app</span>
            <span>MT4</span>
            <span>MT5</span>
          </div>
          <ul className="divide-y divide-line2">
            {COMPARE.map((row) => (
              <li
                key={row.feature}
                className="grid grid-cols-[1.2fr_1fr_1fr_1fr] items-center gap-2 px-4 py-3 text-[11px] sm:gap-4 sm:px-5 sm:text-[12px]"
              >
                <span className="font-semibold">{row.feature}</span>
                <span className="text-muted">{row.axi}</span>
                <span className="text-muted">{row.mt4}</span>
                <span className="text-muted">{row.mt5}</span>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section>
        <SectionHead
          eyebrow="Every device"
          title="Trade wherever the market takes you"
          subtitle="Your account, watchlists and open positions stay in sync across desktop, tablet and mobile."
        />
        <div className="mt-8 grid items-center gap-8 rounded-3xl border border-line bg-gradient-to-b from-surface to-white p-6 sm:p-8 lg:grid-cols-[0.75fr_1.25fr] lg:p-10">
          <div className="mx-auto w-full max-w-[320px]">
            <Shot
              src="/img/app-portfolio.webp"
              alt="Axi Trading Platform app showing equity, watchlist and open positions"
              ratio="aspect-[4/5]"
              focus="50% 30%"
              badge="Axi app"
            />
          </div>
          <div>
            <div className="flex flex-wrap gap-5 text-[12px] text-ink/60">
              <span className="flex items-center gap-2">
                <Laptop size={15} className="text-ink" /> Desktop
              </span>
              <span className="flex items-center gap-2">
                <Tablet size={15} className="text-ink" /> Tablet
              </span>
              <span className="flex items-center gap-2">
                <Smartphone size={15} className="text-ink" /> Mobile
              </span>
              <span className="flex items-center gap-2">
                <ShieldCheck size={15} className="text-ink" /> Secure login
              </span>
            </div>
            <h3 className="mt-5 font-display text-[22px] font-bold tracking-[-0.02em]">
              One account, every screen
            </h3>
            <p className="mt-2 max-w-lg text-[13px] leading-relaxed text-muted">
              Watchlists, layouts and open positions stay in sync between the desktop, web and mobile
              versions of the Axi Trading Platform, so you can analyse at your desk and manage a
              position from your phone.
            </p>
            <Link
              to="/account"
              className="mt-5 inline-flex items-center gap-1.5 text-[12px] font-semibold text-ink hover:text-accent-dark"
            >
              Log in to your account <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      </Section>

      <CtaBand
        eyebrow="Get started"
        title="Open an account and pick your platform"
        body="Choose the Axi Trading Platform for multi-asset access in one app, or trade the global standard with MT4 and MT5."
      >
        <button onClick={() => openAccount()} className="btn-light">
          Open Account
        </button>
        <Link to="/axi-select" className="btn-ghost-dark">
          Axi Select
        </Link>
      </CtaBand>
    </>
  );
}
