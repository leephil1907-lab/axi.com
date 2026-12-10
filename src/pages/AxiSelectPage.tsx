import { Link } from "react-router-dom";
import { ArrowRight, Award, Gauge, Layers, Sparkles, Users } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { Shot } from "@/components/Shot";
import { useDialogs } from "@/components/AccountDialogs";
import { Bullets, CtaBand, FeatureCard, Section, SectionHead, StatStrip } from "@/components/Section";
import { Reveal } from "@/components/motion";
import { AXI_SELECT_STAGES } from "@/lib/content";
import { usePageMeta } from "@/lib/usePageMeta";

export default function AxiSelectPage() {
  usePageMeta({
    title: "Axi Select — Funded Trading Programme",
    description:
      "Axi Select is a free capital allocation programme for traders. Progress through six stages with the Edge Score and receive funding of up to $1 million.",
    path: "/axi-select",
  });
  const { openAccount } = useDialogs();

  return (
    <>
      <PageHero
        eyebrow="Axi Select"
        title={
          <>
            Your trading edge,
            <br />
            backed with capital.
          </>
        }
        subtitle="Axi Select is a capital allocation programme with no challenge and no upfront fee. Progress through six stages and receive up to $1 million in funding, keeping up to 80% of the profits."
        visual={
          <Shot
            src="/img/select-climb.webp"
            alt="Trader climbing a rock face"
            ratio="aspect-[4/3]"
            focus="50% 50%"
            badge="Up to $1M funded"
          />
        }
      >
        <button onClick={() => openAccount()} className="btn-primary">
          Join Axi Select
        </button>
        <a href="#stages" className="btn-ghost">
          See the stages <ArrowRight size={14} />
        </a>
      </PageHero>

      <Section>
        <StatStrip
          items={[
            { value: "$1M", label: "Maximum funding" },
            { value: "80%", label: "Maximum profit share" },
            { value: "6", label: "Stages to progress" },
            { value: "Free", label: "No join fee" },
          ]}
        />

        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-center">
          <Reveal>
            <span className="eyebrow mb-3 text-accent-dark">
              <span className="h-px w-6 bg-current" />
              How it works
            </span>
            <h2 className="font-display text-[28px] font-extrabold leading-[1.1] tracking-[-0.03em] sm:text-[34px]">
              Trade as usual. Progress on performance.
            </h2>
            <p className="mt-3 max-w-lg text-[13.5px] leading-relaxed text-muted">
              There is no evaluation challenge to buy. You trade your own Axi MT4 or MT5 account,
              build an Edge Score based on your trading performance, and unlock allocated capital as
              you move through the programme.
            </p>
            <div className="mt-5">
              <Bullets
                items={[
                  "All traders start at the Pre-Seed stage",
                  "Progression is measured by your Edge Score",
                  "No third-party evaluation or membership fee",
                  "Available to eligible clients under AxiTrader LLC",
                ]}
              />
            </div>
          </Reveal>
          <Reveal delay={0.08} className="grid gap-3 sm:grid-cols-2">
            {[
              { icon: Gauge, title: "Edge Score", body: "A real-time metric of trading performance and consistency." },
              { icon: Layers, title: "Allocation account", body: "Funded capital allocated as you progress through stages." },
              { icon: Users, title: "Trading Room", body: "A community for sharing ideas with other Select traders." },
              { icon: Sparkles, title: "Live education", body: "Sessions and market analysis from experienced traders." },
            ].map((item) => (
              <FeatureCard key={item.title} {...item} />
            ))}
          </Reveal>
        </div>
      </Section>

      <Section tone="mist" id="stages">
        <SectionHead
          eyebrow="Stages"
          title="Six stages, from Seed to Pro M"
          subtitle="Minimum equity, Edge Score, funding multiplier and profit share change at each stage. Figures below reflect the programme structure published by Axi."
        />
        <div className="mt-8 overflow-x-auto rounded-2xl border border-line bg-white shadow-card">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr className="border-b border-line bg-surface/80 text-[9.5px] uppercase tracking-[0.1em] text-muted">
                {["Stage", "Min. equity", "Edge Score", "Multiplier", "Max funding", "Profit share"].map(
                  (head) => (
                    <th key={head} className="px-4 py-3 font-bold">
                      {head}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {AXI_SELECT_STAGES.map((stage) => (
                <tr key={stage.stage} className="border-b border-line2 last:border-0">
                  <td className="px-4 py-3.5 text-[12.5px] font-semibold">{stage.stage}</td>
                  <td className="num px-4 py-3.5 text-[12.5px] text-muted">{stage.equity}</td>
                  <td className="num px-4 py-3.5 text-[12.5px] text-muted">{stage.edge}</td>
                  <td className="num px-4 py-3.5 text-[12.5px] text-muted">{stage.multiplier}</td>
                  <td className="num px-4 py-3.5 text-[12.5px] font-semibold">{stage.funding}</td>
                  <td className="num px-4 py-3.5 text-[12.5px] text-muted">{stage.share}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-[10.5px] leading-relaxed text-muted">
          Programme terms, eligibility and stage requirements are set by Axi and may change. The
          allocation account carries a 7% profit target and a maximum loss limit, and trading funded
          capital involves risk. Check the current programme terms before joining.
        </p>
      </Section>

      <Section>
        <div className="grid gap-8 lg:grid-cols-2">
          <Reveal className="rounded-3xl border border-line bg-white p-7 shadow-card">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-mist text-ink">
              <Award size={19} />
            </span>
            <h2 className="mt-4 font-display text-[21px] font-bold tracking-[-0.02em]">
              Eligibility
            </h2>
            <p className="mt-2 text-[13px] leading-relaxed text-muted">
              Axi Select is available to eligible clients trading an Axi MT4 or MT5 account. You start
              at Pre-Seed and need the minimum equity for the Seed stage to begin progressing. Identity
              verification and the client agreement of the servicing entity apply.
            </p>
            <Link
              to="/support"
              className="mt-5 inline-flex items-center gap-1.5 text-[12px] font-semibold text-ink hover:text-accent-dark"
            >
              Ask about eligibility <ArrowRight size={13} />
            </Link>
          </Reveal>
          <Reveal delay={0.08} className="rounded-3xl dark-surface p-7 text-white">
            <h2 className="font-display text-[21px] font-bold tracking-[-0.02em]">
              What gets assessed
            </h2>
            <p className="mt-2 text-[13px] leading-relaxed text-white/60">
              The Edge Score looks at the quality and consistency of your trading, not a single lucky
              result. That means risk management, consistency and decision-making all matter as much
              as returns.
            </p>
            <div className="mt-5">
              <Bullets
                dark
                items={[
                  "Consistency of performance over time",
                  "Risk-adjusted returns, not raw profit",
                  "Adherence to the programme's loss limits",
                  "Trading activity across the stage period",
                ]}
              />
            </div>
          </Reveal>
        </div>
      </Section>

      <CtaBand
        eyebrow="Axi Select"
        title="See if your trading qualifies"
        body="Join the programme from your Axi MT4 or MT5 account. There is no challenge fee — performance decides progression."
      >
        <button onClick={() => openAccount()} className="btn-light">
          Open Account
        </button>
        <Link to="/platforms" className="btn-ghost-dark">
          Trading platforms
        </Link>
      </CtaBand>
    </>
  );
}
