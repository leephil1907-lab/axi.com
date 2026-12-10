import { Link } from "react-router-dom";
import { AlertTriangle, ArrowRight, Bitcoin, Repeat, Wallet } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { MarketTable } from "@/components/MarketTable";
import { Shot } from "@/components/Shot";
import { useDialogs } from "@/components/AccountDialogs";
import { Bullets, CtaBand, Section, SectionHead } from "@/components/Section";
import { Reveal } from "@/components/motion";
import { useMarket } from "@/lib/market";
import { usePageMeta } from "@/lib/usePageMeta";

const PRODUCTS = [
  {
    icon: Bitcoin,
    name: "Crypto CFDs",
    tag: "Leveraged price exposure",
    body: "Speculate on the price of a cryptocurrency without owning it. Positions settle in cash and can be held long or short.",
    points: ["Up to 200:1 leverage on supported pairs", "No wallet or custody", "You have no rights to the coin"],
  },
  {
    icon: Repeat,
    name: "Crypto perpetuals",
    tag: "No expiry date",
    body: "Perpetual futures track the price of a crypto asset with no expiry, available on the Axi Trading Platform to eligible clients.",
    points: ["No expiry date", "Up to 125:1 leverage", "Funding rates may apply"],
  },
  {
    icon: Wallet,
    name: "Spot crypto",
    tag: "Own the asset",
    body: "Buy, sell and hold real cryptocurrencies with secure custody on the Axi Trading Platform, where the product is available.",
    points: ["You own the underlying asset", "Secure custody, no seed phrases", "Availability varies by entity"],
  },
];

export default function CryptocurrencyPage() {
  usePageMeta({
    title: "Cryptocurrency Trading — CFDs, Perpetuals & Spot",
    description:
      "Trade crypto CFDs and perpetuals or buy spot crypto on the Axi Trading Platform. Understand the difference in ownership and risk.",
    path: "/cryptocurrency",
  });
  const { openAccount } = useDialogs();
  const { list } = useMarket();
  const crypto = list.filter((quote) => quote.category === "Crypto");

  return (
    <>
      <PageHero
        eyebrow="Cryptocurrency"
        title={
          <>
            Three ways
            <br />
            to trade crypto.
          </>
        }
        subtitle="Leveraged CFDs, perpetual futures or spot ownership — each product has a different risk profile. No wallet, gas fees or seed phrases required on the Axi Trading Platform."
        visual={
          <Shot
            src="/img/crypto-coins.webp"
            alt="Silver coins engraved with crypto symbols"
            ratio="aspect-[4/3]"
            focus="50% 50%"
            badge="No wallet needed"
          />
        }
      >
        <button onClick={() => openAccount()} className="btn-primary">
          Open Account
        </button>
        <Link to="/markets" className="btn-ghost">
          Crypto markets <ArrowRight size={14} />
        </Link>
      </PageHero>

      <Section>
        <SectionHead
          eyebrow="Crypto products"
          title="Choose ownership or exposure"
          subtitle="A crypto CFD is not the same as owning crypto. Read the differences before choosing a product."
        />
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {PRODUCTS.map((product) => (
            <Reveal key={product.name} className="flex h-full flex-col rounded-2xl border border-line bg-white p-6 shadow-card">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-mist text-ink">
                <product.icon size={18} />
              </span>
              <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.14em] text-accent-dark">
                {product.tag}
              </p>
              <h3 className="mt-1.5 font-display text-[18px] font-bold tracking-[-0.02em]">
                {product.name}
              </h3>
              <p className="mt-2 text-[12.5px] leading-relaxed text-muted">{product.body}</p>
              <ul className="mt-4 flex-1 space-y-2">
                {product.points.map((point) => (
                  <li key={point} className="flex items-start gap-2 text-[11.5px] text-ink/70">
                    <span className="mt-[6px] h-1 w-1 shrink-0 rounded-full bg-accent" />
                    {point}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section tone="mist">
        <SectionHead
          eyebrow="Live crypto"
          title="Crypto market performance"
          subtitle="Prices from a public market feed. Crypto trades continuously, so quotes can change rapidly."
          action={
            <Link to="/trading" className="btn-ghost btn-sm">
              Trading conditions <ArrowRight size={13} />
            </Link>
          }
        />
        <div className="mt-8">
          <MarketTable
            items={crypto}
            emptyHint="No crypto feed is connected yet. Prices populate automatically when the public feed responds."
          />
        </div>
        <p className="mt-3 text-[10.5px] leading-relaxed text-muted">
          Indicative USD prices from CoinGecko. CFD pricing may differ from the spot market and is set
          by the broker.
        </p>
      </Section>

      <Section>
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <Reveal>
            <span className="eyebrow mb-3 text-accent-dark">
              <span className="h-px w-6 bg-current" />
              Risk information
            </span>
            <h2 className="font-display text-[28px] font-extrabold leading-[1.1] tracking-[-0.03em] sm:text-[34px]">
              Crypto is volatile by design
            </h2>
            <p className="mt-3 max-w-lg text-[13.5px] leading-relaxed text-muted">
              Crypto markets trade 24/7 and can move sharply on news, liquidity and sentiment. With
              leverage, a small adverse move can erase a large part of your capital.
            </p>
            <div className="mt-5">
              <Bullets
                items={[
                  "CFDs are leveraged and losses can exceed your deposit",
                  "CFD holders do not own the underlying cryptocurrency",
                  "Stop-loss orders do not guarantee an exit price in fast markets",
                  "Spot crypto held with a custodian carries operational and custody risk",
                ]}
              />
            </div>
            <Link
              to="/support/risk"
              className="mt-6 inline-flex items-center gap-1.5 text-[12px] font-semibold text-ink hover:text-accent-dark"
            >
              Full risk disclosure <ArrowRight size={13} />
            </Link>
          </Reveal>
          <Reveal delay={0.08} className="rounded-3xl border border-amber-200 bg-amber-50/60 p-6">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-amber-100 text-amber-700">
              <AlertTriangle size={18} />
            </span>
            <h3 className="mt-4 font-display text-[18px] font-bold tracking-[-0.02em] text-amber-950">
              Before you trade crypto
            </h3>
            <p className="mt-2 text-[12.5px] leading-relaxed text-amber-950/70">
              Decide in advance how much of your portfolio you are prepared to lose. Use position sizes
              that keep a single trade small relative to your equity, and avoid holding leveraged
              positions through periods of extreme volatility unless that is part of a defined plan.
            </p>
            <p className="mt-4 text-[10.5px] leading-relaxed text-amber-950/50">
              Product availability, leverage and fees depend on your jurisdiction and the Axi entity
              servicing your account.
            </p>
          </Reveal>
        </div>
      </Section>

      <CtaBand
        eyebrow="Trade crypto"
        title="Crypto markets, without the wallet"
        body="Trade crypto CFDs and perpetuals, or buy spot crypto where available on the Axi Trading Platform."
      >
        <button onClick={() => openAccount()} className="btn-light">
          Open Account
        </button>
        <Link to="/platforms" className="btn-ghost-dark">
          Explore the platform
        </Link>
      </CtaBand>
    </>
  );
}
