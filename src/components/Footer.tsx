import { Link } from "react-router-dom";
import { Logo } from "./Logo";

const COLUMNS = [
  {
    title: "Markets",
    links: [
      { label: "Forex", to: "/forex" },
      { label: "Cryptocurrency", to: "/cryptocurrency" },
      { label: "Indices", to: "/markets" },
      { label: "Commodities", to: "/markets" },
      { label: "Shares & ETFs", to: "/products" },
    ],
  },
  {
    title: "Trading",
    links: [
      { label: "Trading overview", to: "/trading" },
      { label: "Products", to: "/products" },
      { label: "Platforms", to: "/platforms" },
      { label: "Axi Select", to: "/axi-select" },
      { label: "Live markets", to: "/markets" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Axi", to: "/about" },
      { label: "Education", to: "/education" },
      { label: "Support", to: "/support" },
      { label: "Contact", to: "/support" },
      { label: "Account access", to: "/account" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy policy", to: "/support/privacy" },
      { label: "Terms & conditions", to: "/support/terms" },
      { label: "Risk disclosure", to: "/support/risk" },
      { label: "Regulatory information", to: "/support/regulatory" },
      { label: "Help centre", to: "/support" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-ink text-white">
      <div className="container-x py-14">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:grid-cols-[1.5fr_repeat(4,1fr)] lg:gap-10">
          <div className="col-span-2 sm:col-span-4 lg:col-span-1">
            <Link to="/" aria-label="Axi home">
              <Logo variant="light" />
            </Link>
            <p className="mt-4 max-w-[270px] text-[13px] leading-relaxed text-white/50">
              Built by traders, for traders. Trade global markets with tight spreads, fast execution
              and platforms designed for every trading style.
            </p>
            <p className="mt-6 text-[10px] uppercase tracking-[0.2em] text-white/30">
              Trading involves risk
            </p>
          </div>
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-white/40">
                {col.title}
              </p>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((link) => (
                  <li key={`${col.title}-${link.label}`}>
                    <Link
                      to={link.to}
                      className="text-[12.5px] text-white/65 transition-colors hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 border-t border-white/10 pt-6">
          <p className="max-w-4xl text-[10.5px] leading-relaxed text-white/35">
            CFDs and other leveraged products are high-risk instruments and may not be suitable for
            all investors. You could lose more than your initial deposit. You do not own or have any
            rights to the underlying assets. Market data displayed on this site comes from public
            feeds, may be delayed and is shown for information only. Product availability, spreads,
            leverage and fees depend on the Axi entity that services your account and are set out in
            the client agreement.
          </p>
          <div className="mt-5 flex flex-col gap-3 text-[11px] text-white/40 sm:flex-row sm:items-center sm:justify-between">
            <span>© 2026 Axi Group of Companies. All rights reserved.</span>
            <div className="flex flex-wrap gap-5">
              <Link to="/support/privacy" className="hover:text-white">
                Privacy
              </Link>
              <Link to="/support/terms" className="hover:text-white">
                Terms
              </Link>
              <Link to="/support/risk" className="hover:text-white">
                Risk disclosure
              </Link>
              <Link to="/support/regulatory" className="hover:text-white">
                Regulatory
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
