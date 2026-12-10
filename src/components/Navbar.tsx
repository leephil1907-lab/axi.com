import { useEffect, useMemo, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Menu, Search, X } from "lucide-react";
import { Logo } from "./Logo";
import { Modal } from "./Modal";
import { useDialogs } from "./AccountDialogs";
import { formatPct, formatPrice, useMarket } from "@/lib/market";
import { NAV_LINKS } from "@/lib/content";
import { cn } from "@/lib/cn";

const SECONDARY_LINKS = [
  { label: "Axi Select", to: "/axi-select" },
  { label: "Forex", to: "/forex" },
  { label: "Cryptocurrency", to: "/cryptocurrency" },
  { label: "Support", to: "/support" },
];

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const { openAccount } = useDialogs();
  const navigate = useNavigate();
  const { list } = useMarket();

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const pool = q
      ? list.filter(
          (item) => item.symbol.toLowerCase().includes(q) || item.name.toLowerCase().includes(q),
        )
      : list.slice(0, 8);
    return pool.slice(0, 8);
  }, [query, list]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-line/80 bg-white/85 backdrop-blur-xl">
        <div className="container-x flex h-[70px] items-center justify-between gap-4">
          <Link to="/" aria-label="Axi home" className="shrink-0">
            <Logo />
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-6 lg:flex xl:gap-7">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  cn(
                    "relative py-2 text-[13px] font-medium transition-colors",
                    isActive ? "text-ink" : "text-ink/60 hover:text-ink",
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {link.label}
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-underline"
                        className="absolute inset-x-0 -bottom-[2px] h-[2px] rounded-full bg-ink"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <button
              onClick={() => setSearchOpen(true)}
              aria-label="Search markets"
              className="grid h-9 w-9 place-items-center rounded-full text-ink/65 transition-colors hover:bg-surface hover:text-ink"
            >
              <Search size={18} />
            </button>
            <Link
              to="/account"
              className="hidden rounded-full px-3 py-2 text-[13px] font-semibold text-ink/70 transition-colors hover:text-ink sm:inline-flex"
            >
              Login
            </Link>
            <button onClick={() => openAccount()} className="btn-primary btn-sm">
              Open Account
            </button>
            <button
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={menuOpen}
              className="grid h-9 w-9 place-items-center rounded-full border border-line text-ink lg:hidden"
            >
              <Menu size={18} />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            key="mobile-menu"
            className="fixed inset-0 z-[70] lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <button
              aria-label="Close menu"
              className="absolute inset-0 bg-ink/55 backdrop-blur-sm"
              onClick={() => setMenuOpen(false)}
            />
            <motion.div
              role="dialog"
              aria-label="Mobile navigation"
              className="absolute inset-y-0 right-0 w-[88%] max-w-sm overflow-y-auto bg-white p-6 shadow-lift"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 34 }}
            >
              <div className="mb-8 flex items-center justify-between">
                <Logo />
                <button
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu"
                  className="grid h-9 w-9 place-items-center rounded-full border border-line"
                >
                  <X size={18} />
                </button>
              </div>
              <nav className="flex flex-col" aria-label="Mobile primary">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-between border-b border-line py-4 font-display text-[19px] font-semibold tracking-[-0.02em]"
                  >
                    {link.label}
                    <ArrowRight size={16} className="text-ink/30" />
                  </Link>
                ))}
                {SECONDARY_LINKS.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setMenuOpen(false)}
                    className="border-b border-line2 py-3.5 text-[13.5px] font-medium text-ink/60"
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
              <div className="mt-6 grid gap-2">
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    openAccount();
                  }}
                  className="btn-primary w-full"
                >
                  Open Account
                </button>
                <Link
                  to="/account"
                  onClick={() => setMenuOpen(false)}
                  className="btn-ghost w-full"
                >
                  Login
                </Link>
              </div>
              <p className="mt-6 text-[10.5px] leading-relaxed text-muted">
                CFDs are leveraged products and carry a high risk of loss to your capital.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Modal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        title="Search markets"
        subtitle="Find an instrument by symbol or name."
      >
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Try EUR/USD, Gold or Bitcoin"
          className="field-input"
          aria-label="Search instruments"
        />
        <ul className="mt-4 divide-y divide-line">
          {results.map((quote) => (
            <li key={quote.symbol}>
              <button
                onClick={() => {
                  setSearchOpen(false);
                  navigate("/markets");
                }}
                className="flex w-full items-center justify-between gap-4 py-3 text-left"
              >
                <span>
                  <span className="block text-[13px] font-semibold">{quote.symbol}</span>
                  <span className="block text-[11px] text-muted">{quote.name}</span>
                </span>
                <span className="text-right">
                  <span className="num block text-[13px] font-semibold">{formatPrice(quote)}</span>
                  <span
                    className={cn(
                      "num block text-[11px] font-semibold",
                      quote.changePct === null
                        ? "text-muted"
                        : quote.changePct >= 0
                          ? "text-up"
                          : "text-down",
                    )}
                  >
                    {formatPct(quote.changePct)}
                  </span>
                </span>
              </button>
            </li>
          ))}
          {!results.length && (
            <li className="py-6 text-center text-[12.5px] text-muted">
              No instruments match “{query}”.
            </li>
          )}
        </ul>
        <p className="mt-4 border-t border-line pt-3 text-[10.5px] leading-relaxed text-muted">
          Prices, where shown, are sourced from public market-data feeds. Some instruments require a
          configured data provider.
        </p>
      </Modal>
    </>
  );
}
