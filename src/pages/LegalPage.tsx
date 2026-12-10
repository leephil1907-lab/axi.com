import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, FileText } from "lucide-react";
import { Section } from "@/components/Section";
import { Reveal } from "@/components/motion";
import { LEGAL_DOCS } from "@/lib/content";
import { usePageMeta } from "@/lib/usePageMeta";
import NotFoundPage from "./NotFoundPage";

export default function LegalPage() {
  const { slug } = useParams();
  const doc = LEGAL_DOCS.find((item) => item.slug === slug);

  usePageMeta({
    title: doc ? doc.title : "Document not found",
    description: doc
      ? doc.intro
      : "The requested legal document could not be found.",
    path: doc ? `/support/${doc.slug}` : "/support",
  });

  if (!doc) return <NotFoundPage />;

  return (
    <>
      <section className="hero-sky relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 dot-grid opacity-40" />
        <div className="container-x relative py-12 lg:py-16">
          <nav aria-label="Breadcrumb" className="text-[11.5px] text-ink/50">
            <Link to="/support" className="hover:text-ink">
              Support
            </Link>
            <span className="mx-2">/</span>
            <span className="text-ink/70">{doc.title}</span>
          </nav>
          <div className="mt-6 max-w-3xl">
            <span className="eyebrow text-ink/45">
              <FileText size={13} /> Legal
            </span>
            <h1 className="mt-3 font-display text-[32px] font-extrabold leading-[1.05] tracking-[-0.04em] sm:text-[44px]">
              {doc.title}
            </h1>
            <p className="mt-4 max-w-2xl text-[14px] leading-relaxed text-ink/60">{doc.intro}</p>
            <p className="mt-3 text-[11px] uppercase tracking-[0.14em] text-ink/40">{doc.updated}</p>
          </div>
        </div>
      </section>

      <Section className="pt-10 lg:pt-14">
        <div className="grid gap-10 lg:grid-cols-[0.28fr_0.72fr] lg:items-start">
          <aside className="lg:sticky lg:top-24">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-muted">Documents</p>
            <ul className="mt-3 space-y-1.5">
              {LEGAL_DOCS.map((item) => (
                <li key={item.slug}>
                  <Link
                    to={`/support/${item.slug}`}
                    className={
                      item.slug === doc.slug
                        ? "block rounded-lg bg-ink px-3 py-2 text-[12px] font-semibold text-white"
                        : "block rounded-lg px-3 py-2 text-[12px] text-ink/60 hover:bg-surface hover:text-ink"
                    }
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              to="/support"
              className="mt-6 inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-ink/60 hover:text-ink"
            >
              <ArrowLeft size={12} /> Back to support
            </Link>
          </aside>

          <article className="max-w-[760px]">
            {doc.sections.map((section, index) => (
              <Reveal key={section.heading} delay={index * 0.04} className="border-b border-line py-6 first:pt-0">
                <h2 className="font-display text-[17px] font-bold tracking-[-0.015em]">
                  {section.heading}
                </h2>
                <p className="mt-2 text-[13.5px] leading-relaxed text-muted">{section.body}</p>
              </Reveal>
            ))}

            <div className="mt-8 rounded-2xl border border-line bg-surface p-5">
              <p className="text-[11px] leading-relaxed text-muted">
                This document is provided for information on this website. Your client relationship is
                governed by the agreement of the Axi entity that services your account. If anything
                here conflicts with that agreement, the agreement prevails.
              </p>
              <div className="mt-4 flex flex-wrap gap-4">
                <Link
                  to="/support"
                  className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-ink hover:text-accent-dark"
                >
                  Contact support <ArrowRight size={12} />
                </Link>
                <Link
                  to="/account"
                  className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-ink/60 hover:text-ink"
                >
                  Account access <ArrowRight size={12} />
                </Link>
              </div>
            </div>
          </article>
        </div>
      </Section>
    </>
  );
}
