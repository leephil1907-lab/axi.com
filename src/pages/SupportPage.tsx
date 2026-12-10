import { useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FileText,
  Headphones,
  Mail,
  MessageSquare,
  ScrollText,
  ShieldCheck,
} from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { GlassList } from "@/components/GlassList";
import { CtaBand, Section, SectionHead } from "@/components/Section";
import { Reveal } from "@/components/motion";
import { FAQS, LEGAL_DOCS, SUPPORT_TOPICS } from "@/lib/content";
import { isApiConfigured, NOT_CONNECTED_MESSAGE, postJson } from "@/lib/api";
import { usePageMeta } from "@/lib/usePageMeta";
import { cn } from "@/lib/cn";

type Notice = { tone: "ok" | "error" | "info"; title: string; message: string } | null;

const TOPIC_ICONS = [ShieldCheck, FileText, BookOpen, Headphones];
const LEGAL_ICONS = [ShieldCheck, ScrollText, AlertCircle, FileText];

export default function SupportPage() {
  usePageMeta({
    title: "Support & Legal — Help Centre, FAQs and Documents",
    description:
      "Get help with your Axi account, funding, platforms and Axi Select. Read the FAQ, contact support and find legal and regulatory documents.",
    path: "/support",
  });

  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [error, setError] = useState("");
  const [notice, setNotice] = useState<Notice>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (
      form.name.trim().length < 2 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email) ||
      form.message.trim().length < 10
    ) {
      setError("Enter your name, a valid email address and a message of at least 10 characters.");
      return;
    }
    setError("");
    if (!isApiConfigured) {
      setNotice({ tone: "info", title: "Support inbox not connected", message: NOT_CONNECTED_MESSAGE });
      return;
    }
    setBusy(true);
    const result = await postJson<{ message?: string }>("/support/messages", {
      name: form.name.trim(),
      email: form.email.trim(),
      message: form.message.trim(),
    });
    setBusy(false);
    if (!result.ok) {
      setNotice({ tone: "error", title: "Message not sent", message: result.message });
      return;
    }
    setNotice({
      tone: "ok",
      title: "Message sent",
      message: result.data?.message ?? "Our team will reply to your email address.",
    });
    setForm({ name: "", email: "", message: "" });
  };

  return (
    <>
      <PageHero
        eyebrow="Support"
        title={
          <>
            How can we
            <br />
            help you?
          </>
        }
        subtitle="Find answers about accounts, funding, platforms and Axi Select — or contact the support team directly. Legal and regulatory documents are available below."
        visual={
          <GlassList
            eyebrow="Support"
            title="Help, without the runaround."
            items={[
              { icon: BookOpen, label: "Help centre", meta: "Accounts, funding, platforms & Axi Select" },
              { icon: MessageSquare, label: "Contact support", meta: "24/5 multilingual team" },
              { icon: FileText, label: "Legal & compliance", meta: "Policies, terms and risk disclosure" },
            ]}
            footnote="Never share your password, full card number or one-time codes in a support message."
          />
        }
      >
        <a href="#contact" className="btn-primary">
          Contact support
        </a>
        <a href="#faq" className="btn-ghost">
          Read the FAQ <ArrowRight size={14} />
        </a>
      </PageHero>

      <Section>
        <SectionHead
          eyebrow="Help centre"
          title="Start with a topic"
          subtitle="Answers to the questions our support team sees most often, grouped by area."
        />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SUPPORT_TOPICS.map((topic, index) => {
            const Icon = TOPIC_ICONS[index] ?? Headphones;
            return (
              <Reveal
                key={topic.title}
                className="rounded-2xl border border-line bg-white p-5 shadow-card"
              >
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-mist text-ink">
                  <Icon size={17} />
                </span>
                <h3 className="mt-4 text-[13px] font-semibold">{topic.title}</h3>
                <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">{topic.detail}</p>
              </Reveal>
            );
          })}
        </div>
      </Section>

      <Section tone="mist" id="faq">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <span className="eyebrow mb-3 text-accent-dark">
              <span className="h-px w-6 bg-current" />
              FAQ
            </span>
            <h2 className="font-display text-[28px] font-extrabold leading-[1.1] tracking-[-0.03em] sm:text-[34px]">
              Frequently asked questions
            </h2>
            <p className="mt-3 max-w-sm text-[13px] leading-relaxed text-muted">
              If your question is not covered here, send the team a message and we will point you to
              the right answer.
            </p>
            <a href="#contact" className="btn-primary btn-sm mt-6">
              Ask a question
            </a>
          </Reveal>
          <div className="space-y-3">
            {FAQS.map((faq) => (
              <details
                key={faq.question}
                className="group rounded-2xl border border-line bg-white p-5 shadow-card"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[13px] font-semibold marker:hidden">
                  {faq.question}
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-line text-[15px] text-muted transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 border-t border-line2 pt-3 text-[12.5px] leading-relaxed text-muted">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </Section>

      <Section id="contact">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <Reveal>
            <span className="eyebrow mb-3 text-accent-dark">
              <span className="h-px w-6 bg-current" />
              Contact
            </span>
            <h2 className="font-display text-[28px] font-extrabold leading-[1.1] tracking-[-0.03em] sm:text-[34px]">
              Send us a message
            </h2>
            <p className="mt-3 max-w-sm text-[13px] leading-relaxed text-muted">
              Support covers account, funding and platform questions 24 hours a day, five days a week.
              Include your account email so the team can find your file.
            </p>
            <div className="mt-6 space-y-3 text-[12.5px] text-ink/70">
              <a href="mailto:support@axi.com" className="flex items-center gap-2 hover:text-accent-dark">
                <Mail size={14} className="text-ink/50" /> support@axi.com
              </a>
              <p className="flex items-center gap-2">
                <MessageSquare size={14} className="text-ink/50" /> Live chat in the Axi Trading Platform
              </p>
              <p className="flex items-center gap-2">
                <Headphones size={14} className="text-ink/50" /> Multilingual support team
              </p>
            </div>
            <div className="mt-6 rounded-2xl border border-line bg-surface/60 p-4">
              <p className="text-[11px] font-semibold">Before you write</p>
              <p className="mt-1 text-[10.5px] leading-relaxed text-muted">
                Never include your password, full card number or one-time codes in a support message.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.06}>
            <form onSubmit={submit} className="rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-[12px] font-semibold text-ink/70">Name</span>
                  <input
                    className="field-input"
                    placeholder="Your name"
                    autoComplete="name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-[12px] font-semibold text-ink/70">Email</span>
                  <input
                    type="email"
                    className="field-input"
                    placeholder="you@example.com"
                    autoComplete="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </label>
              </div>
              <label className="mt-4 block">
                <span className="mb-1.5 block text-[12px] font-semibold text-ink/70">Your message</span>
                <textarea
                  rows={5}
                  className="field-input resize-none"
                  placeholder="How can we help?"
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                />
              </label>

              {error && (
                <p className="mt-3 flex items-center gap-2 text-[11.5px] font-medium text-down" role="alert">
                  <AlertCircle size={13} /> {error}
                </p>
              )}
              {notice && (
                <div
                  role="status"
                  className={cn(
                    "mt-3 flex items-start gap-2.5 rounded-xl border p-3",
                    notice.tone === "ok" && "border-up/25 bg-up/5 text-up",
                    notice.tone === "error" && "border-down/25 bg-down/5 text-down",
                    notice.tone === "info" && "border-line bg-surface text-ink/75",
                  )}
                >
                  {notice.tone === "ok" ? (
                    <CheckCircle2 size={15} className="mt-0.5 shrink-0" />
                  ) : (
                    <AlertCircle size={15} className="mt-0.5 shrink-0" />
                  )}
                  <div>
                    <p className="text-[12px] font-semibold">{notice.title}</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed opacity-85">{notice.message}</p>
                  </div>
                </div>
              )}

              <div className="mt-5 flex flex-wrap items-center gap-4">
                <button type="submit" disabled={busy} className="btn-primary">
                  {busy ? "Sending…" : "Send message"}
                </button>
                <a
                  href={`mailto:support@axi.com?subject=${encodeURIComponent("Support request")}&body=${encodeURIComponent(form.message)}`}
                  className="text-[11.5px] font-medium text-muted underline-offset-2 hover:underline"
                >
                  Or use your email app
                </a>
              </div>
              <p className="mt-4 text-[10.5px] leading-relaxed text-muted">
                {isApiConfigured
                  ? "Your message is sent to the configured support inbox."
                  : "No support inbox is configured, so this form reports the connection state instead of pretending the message was delivered."}
              </p>
            </form>
          </Reveal>
        </div>
      </Section>

      <Section tone="mist">
        <SectionHead
          eyebrow="Legal & compliance"
          title="Documents and disclosures"
          subtitle="Read the policies that govern use of this website and Axi trading services."
        />
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {LEGAL_DOCS.map((doc, index) => {
            const Icon = LEGAL_ICONS[index] ?? FileText;
            return (
              <Link
                key={doc.slug}
                to={`/support/${doc.slug}`}
                className="group flex items-start gap-4 rounded-2xl border border-line bg-white p-5 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-lift"
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-mist text-ink">
                  <Icon size={17} />
                </span>
                <div>
                  <p className="text-[13px] font-semibold">{doc.title}</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-muted">{doc.intro}</p>
                </div>
                <ArrowRight
                  size={14}
                  className="ml-auto mt-1 shrink-0 text-ink/25 transition-colors group-hover:text-ink"
                />
              </Link>
            );
          })}
        </div>
      </Section>

      <CtaBand
        eyebrow="Still need help?"
        title="Talk to a human"
        body="Our support team can help with account access, platform setup, funding and Axi Select questions."
      >
        <a href="#contact" className="btn-light">
          Contact support
        </a>
        <Link to="/education" className="btn-ghost-dark">
          Browse education
        </Link>
      </CtaBand>
    </>
  );
}
