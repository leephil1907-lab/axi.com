import { Link } from "react-router-dom";
import { ArrowRight, Award, Globe2, ShieldCheck, Target, Users } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { Shot } from "@/components/Shot";
import { useDialogs } from "@/components/AccountDialogs";
import { Bullets, CtaBand, Section, SectionHead, StatStrip } from "@/components/Section";
import { Reveal } from "@/components/motion";
import { usePageMeta } from "@/lib/usePageMeta";

const TIMELINE = [
  {
    year: "2007",
    title: "Axi is founded",
    body: "Two traders start a brokerage built around the needs of people who actually trade the markets.",
  },
  {
    year: "Growth",
    title: "A global trading brand",
    body: "The business expands to serve more than 1.4 million traders across 100+ countries, with multiple regulated entities.",
  },
  {
    year: "2024",
    title: "Axi Select launches",
    body: "Axi introduces its capital allocation programme, alongside a new Cyprus entity authorised and regulated by CySEC.",
  },
  {
    year: "Today",
    title: "Built by traders, for traders",
    body: "Axi combines multi-asset access, the Axi Trading Platform, MT4 and MT5 with education and support.",
  },
];

export default function AboutPage() {
  usePageMeta({
    title: "About Axi — Global Trading Broker Since 2007",
    description:
      "Founded in 2007, Axi serves more than 1.4 million traders in 100+ countries. Learn about the company, its mission, values and regulated entities.",
    path: "/about",
  });
  const { openAccount } = useDialogs();

  return (
    <>
      <PageHero
        eyebrow="Company"
        title={
          <>
            Built by traders.
            <br />
            For traders.
          </>
        }
        subtitle="Founded in 2007, Axi has grown from a two-person startup into a global trading brand trusted by more than 1.4 million traders in over 100 countries."
        visual={
          <Shot
            src="/img/traders.webp"
            alt="Two Axi traders using the mobile app"
            ratio="aspect-[4/3]"
            focus="50% 50%"
            badge="Since 2007"
          />
        }
      >
        <button onClick={() => openAccount()} className="btn-primary">
          Open Account
        </button>
        <Link to="/platforms" className="btn-ghost">
          Our platforms <ArrowRight size={14} />
        </Link>
      </PageHero>

      <Section>
        <StatStrip
          items={[
            { value: "2007", label: "Founded" },
            { value: "1.4M+", label: "Traders worldwide", note: "Axi Group of Companies" },
            { value: "100+", label: "Countries served" },
            { value: "35+", label: "Industry awards*" },
          ]}
        />

        <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_1fr]">
          <Reveal>
            <span className="eyebrow mb-3 text-accent-dark">
              <span className="h-px w-6 bg-current" />
              Our mission
            </span>
            <h2 className="font-display text-[28px] font-extrabold leading-[1.1] tracking-[-0.03em] sm:text-[34px]">
              Give every trader the edge
            </h2>
            <p className="mt-4 text-[13.5px] leading-relaxed text-muted">
              As traders ourselves, we know what matters in the markets. Axi backs every trader with
              tight spreads, fast execution, deep liquidity and advanced tools — and a support team
              that understands the questions that come up at 2am.
            </p>
            <div className="mt-5">
              <Bullets
                items={[
                  "Multi-asset access across six market categories",
                  "Platforms for beginners, active traders and professionals",
                  "Education and analysis available to every client",
                  "Regulated entities in multiple jurisdictions",
                ]}
              />
            </div>
          </Reveal>
          <Reveal delay={0.08} className="grid gap-3 sm:grid-cols-2">
            {[
              { icon: Target, title: "Trader-first", body: "Product decisions start with what traders actually need." },
              { icon: ShieldCheck, title: "Transparent", body: "Costs, risk and conditions are stated plainly." },
              { icon: Globe2, title: "Global", body: "Local entities, local support, global market access." },
              { icon: Award, title: "Recognised", body: "35+ awards granted to the Axi Group of Companies." },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-line bg-white p-5 shadow-card">
                <item.icon size={18} className="text-ink/70" />
                <p className="mt-3 text-[12.5px] font-semibold">{item.title}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-muted">{item.body}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </Section>

      <Section tone="mist">
        <SectionHead
          eyebrow="History"
          title="From a two-person startup to a global broker"
          subtitle="Axi has grown steadily since 2007 while keeping the same focus on traders."
        />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TIMELINE.map((item) => (
            <Reveal key={item.year} className="rounded-2xl border border-line bg-white p-5 shadow-card">
              <span className="num font-display text-[12px] font-extrabold uppercase tracking-[0.16em] text-accent-dark">
                {item.year}
              </span>
              <h3 className="mt-3 font-display text-[15px] font-bold tracking-[-0.01em]">
                {item.title}
              </h3>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">{item.body}</p>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section>
        <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          <Reveal className="rounded-3xl border border-line bg-white p-7 shadow-card">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-mist text-ink">
              <ShieldCheck size={19} />
            </span>
            <h2 className="mt-4 font-display text-[21px] font-bold tracking-[-0.02em]">
              Regulation and client money
            </h2>
            <p className="mt-2 text-[13px] leading-relaxed text-muted">
              The Axi Group includes entities authorised and regulated by the Financial Conduct
              Authority (UK), the Australian Securities and Investments Commission, the Cyprus
              Securities and Exchange Commission and the Dubai Financial Services Authority.
            </p>
            <p className="mt-3 text-[13px] leading-relaxed text-muted">
              The entity that services your account depends on your country of residence, and its
              client agreement sets out the protections, leverage and products available to you.
              Where required, client funds are held in segregated accounts.
            </p>
            <Link
              to="/support/regulatory"
              className="mt-5 inline-flex items-center gap-1.5 text-[12px] font-semibold text-ink hover:text-accent-dark"
            >
              Regulatory information <ArrowRight size={13} />
            </Link>
          </Reveal>
          <Reveal delay={0.08} className="flex flex-col justify-between rounded-3xl dark-surface p-7 text-white">
            <div>
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-white/10 text-white">
                <Users size={19} />
              </span>
              <h2 className="mt-4 font-display text-[21px] font-bold tracking-[-0.02em]">
                Join 1.4 million traders
              </h2>
              <p className="mt-2 text-[13px] leading-relaxed text-white/60">
                Open an account, choose your platform and trade global markets with a broker that has
                been building for traders since 2007.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button onClick={() => openAccount()} className="btn-light btn-sm">
                Open Account
              </button>
              <Link to="/support" className="btn-ghost-dark btn-sm">
                Contact us
              </Link>
            </div>
          </Reveal>
        </div>

        <p className="mt-6 text-[10.5px] leading-relaxed text-muted">
          *Awards granted to the Axi Group of Companies. Company facts on this page are drawn from
          Axi's published corporate information; product availability and regulatory details vary by
          jurisdiction.
        </p>
      </Section>

      <CtaBand
        eyebrow="Axi"
        title="Trade with a broker built around you"
        body="Access forex, indices, commodities, shares and crypto products with the platform and account that fit your strategy."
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
