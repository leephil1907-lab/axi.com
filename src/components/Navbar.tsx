import { useEffect, useMemo, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronDown, Menu, Search, X } from "lucide-react";
import { Logo } from "./Logo";
import { Modal } from "./Modal";
import { useDialogs } from "./AccountDialogs";
import { formatPct, formatPrice, useMarket } from "@/lib/market";
import { cn } from "@/lib/cn";

type NavItem = { label: string; to: string; note?: string; badge?: string };
type NavColumn = { heading: string; items: NavItem[] };
type NavMenu = {
  label: string;
  to: string;
  columns: NavColumn[];
  promo: { title: string; note: string; to: string; src: string };
};

const MENUS: NavMenu[] = [
  {
    label: "Markets",
    to: "/markets",
    columns: [
      {
        heading: "CFDs",
        items: [
          { label: "Forex", to: "/forex", note: "Access forex pairs and trade in markets 24/5" },
          {
            label: "Indices",
            to: "/markets",
            note: "Invest in key leading market indices globally",
          },
          { label: "Shares", to: "/markets", note: "Trade stocks from leading global companies" },
        ],
      },
      {
        heading: "More markets",
        items: [
          {
            label: "ETFs",
            to: "/products",
            note: "Broad exposure with exchange-traded funds",
            badge: "Trending",
          },
          {
            label: "Commodities",
            to: "/markets",
            note: "Diversify with hard and soft commodity markets",
          },
          {
            label: "Cryptocurrencies",
            to: "/cryptocurrency",
            note: "Trade digital assets, explore crypto options",
          },
        ],
      },
    ],
    promo: {
      title: "TradFi Markets 24/7",
      note: "Trade gold, stocks, indices and commodities 24x7.",
      to: "/markets",
      src: "/img/gold-bars.webp",
    },
  },
  {
    label: "Trade",
    to: "/trading",
    columns: [
      {
        heading: "Accounts",
        items: [
          { label: "Account Types", to: "/account" },
          { label: "Axi Select", to: "/axi-select" },
          { label: "Copy Trading", to: "/axi-select" },
        ],
      },
      {
        heading: "Platforms",
        items: [
          { label: "Axi Trading Platform", to: "/platforms" },
          { label: "MetaTrader 5", to: "/platforms" },
          { label: "MetaTrader 4", to: "/platforms" },
        ],
      },
      {
        heading: "Tools",
        items: [
          { label: "Calculators", to: "/trading" },
          { label: "Economic Calendar", to: "/markets" },
          { label: "Autochartist", to: "/products" },
        ],
      },
      {
        heading: "Payments",
        items: [
          { label: "Payment Methods", to: "/support" },
          { label: "Fees & Charges", to: "/trading" },
        ],
      },
    ],
    promo: {
      title: "Pricing and Execution",
      note: "Transparent pricing with fast, reliable execution.",
      to: "/trading",
      src: "/img/chart-candles.webp",
    },
  },
  {
    label: "Education",
    to: "/education",
    columns: [
      {
        heading: "Learn",
        items: [
          {
            label: "Getting started with Axi",
            to: "/education",
            note: "Open an account, verify, deposit and place a first trade",
          },
          { label: "Axi Academy", to: "/education", note: "Free tutorials and resources" },
          { label: "Free eBooks", to: "/education", note: "Trading strategies and guides" },
          { label: "Blog", to: "/education", note: "Technical analysis and market news" },
          { label: "Help Centre", to: "/support", note: "Answers to common questions" },
        ],
      },
    ],
    promo: {
      title: "Trading Edge",
      note: "Giving you more to trade your edge.",
      to: "/education",
      src: "/img/select-climb.webp",
    },
  },
  {
    label: "Partnerships",
    to: "/about",
    columns: [
      {
        heading: "Programmes",
        items: [
          { label: "Introducing Brokers", to: "/about", note: "Earn commissions by referring clients" },
          {
            label: "Affiliate Programme",
            to: "/about",
            note: "Flexible rewards for promoters",
            badge: "Popular",
          },
          {
            label: "Hybrid Programme",
            to: "/about",
            note: "CPA and revenue share in one model",
            badge: "New",
          },
          { label: "MT4 Multi-Account Manager", to: "/about", note: "Manage multiple client accounts" },
          { label: "MT4 PAMM Manager", to: "/about", note: "Become a fund manager" },
        ],
      },
    ],
    promo: {
      title: "Award-Winning Service",
      note: "Recognised for excellence in trading.",
      to: "/about",
      src: "/img/traders.webp",
    },
  },
  {
    label: "Our Company",
    to: "/about",
    columns: [
      {
        heading: "Company",
        items: [
          { label: "About Axi", to: "/about", note: "Our mission and values" },
          { label: "Sponsorship", to: "/about", note: "Our sponsorship and partnerships" },
          { label: "Corporate Social Responsibility", to: "/about", note: "Our social impact" },
          { label: "Investor Relations", to: "/about", note: "Innovation and strength" },
          { label: "Company News", to: "/about", note: "Latest news and events" },
          { label: "Careers", to: "/about", note: "Join our team" },
          { label: "Contact Us", to: "/support", note: "Get in touch with support" },
        ],
      },
    ],
    promo: {
      title: "Trade Safely",
      note: "Advanced security to protect your trading.",
      to: "/about",
      src: "/img/shares-tiles.webp",
    },
  },
];

const SECONDARY_LINKS = [
  { label: "Products", to: "/products" },
  { label: "Platforms", to: "/platforms" },
  { label: "Support", to: "/support" },
];

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [openSection, setOpenSection] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const { openAccount } = useDialogs();
  const navigate = useNavigate();
  const { pathname } = useLocation();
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

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenMenu(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <header
        className="sticky top-0 z-50 border-b border-line/80 bg-white/85 backdrop-blur-xl"
        onMouseLeave={() => setOpenMenu(null)}
      >
        <div className="container-x flex h-[70px] items-center justify-between gap-4">
          <Link to="/" aria-label="Axi home" className="shrink-0">
            <Logo />
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
            {MENUS.map((menu) => {
              const isOpen = openMenu === menu.label;
              const isActive = pathname === menu.to;
              return (
                <div
                  key={menu.label}
                  className="relative"
                  onMouseEnter={() => setOpenMenu(menu.label)}
                >
                  <NavLink
                    to={menu.to}
                    onClick={() => setOpenMenu(null)}
                    onFocus={() => setOpenMenu(menu.label)}
                    aria-expanded={isOpen}
                    className={cn(
                      "relative flex items-center gap-1.5 rounded-full px-3 py-2 text-[13px] font-medium transition-colors",
                      isActive || isOpen ? "text-ink" : "text-ink/60 hover:text-ink",
                    )}
                  >
                    {menu.label}
                    <ChevronDown
                      size={13}
                      className={cn(
                        "mt-px text-ink/40 transition-transform duration-200",
                        isOpen && "rotate-180",
                      )}
                    />
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-underline"
                        className="absolute inset-x-3 -bottom-[2px] h-[2px] rounded-full bg-ink"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      />
                    )}
                  </NavLink>
                </div>
              );
            })}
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

        <AnimatePresence>
          {openMenu && (
            <motion.div
              key={openMenu}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="absolute inset-x-0 top-full hidden border-b border-line bg-white shadow-[0_30px_60px_-40px_rgba(11,15,20,0.45)] lg:block"
            >
              {MENUS.filter((menu) => menu.label === openMenu).map((menu) => (
                <div key={menu.label} className="container-x flex items-start gap-10 py-8">
                  <div
                    className="grid flex-1 gap-x-8 gap-y-6"
                    style={{
                      gridTemplateColumns: `repeat(${menu.columns.length}, minmax(0, 1fr))`,
                    }}
                  >
                    {menu.columns.map((column) => (
                      <div key={column.heading}>
                        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted">
                          {column.heading}
                        </p>
                        <ul className="mt-3.5 space-y-0.5">
                          {column.items.map((item) => (
                            <li key={`${column.heading}-${item.label}`}>
                              <Link
                                to={item.to}
                                onClick={() => setOpenMenu(null)}
                                className="group block rounded-lg px-2 py-2 transition-colors hover:bg-surface"
                              >
                                <span className="flex items-center gap-2">
                                  <span className="text-[13px] font-semibold text-ink/85 group-hover:text-ink">
                                    {item.label}
                                  </span>
                                  {item.badge && (
                                    <span className="rounded-full bg-accent/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-accent">
                                      {item.badge}
                                    </span>
                                  )}
                                </span>
                                {item.note && (
                                  <span className="mt-0.5 block text-[11px] leading-snug text-muted">
                                    {item.note}
                                  </span>
                                )}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>

                  <Link
                    to={menu.promo.to}
                    onClick={() => setOpenMenu(null)}
                    className="group hidden w-[280px] shrink-0 self-start overflow-hidden rounded-2xl border border-line bg-surface xl:block"
                  >
                    <span className="block aspect-[16/9] overflow-hidden">
                      <img
                        src={menu.promo.src}
                        alt=""
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </span>
                    <span className="flex items-center justify-between gap-3 px-4 py-3.5">
                      <span>
                        <span className="block text-[13px] font-semibold text-ink">
                          {menu.promo.title}
                        </span>
                        <span className="mt-0.5 block text-[11px] leading-snug text-muted">
                          {menu.promo.note}
                        </span>
                      </span>
                      <ArrowRight
                        size={15}
                        className="shrink-0 text-ink/35 transition-transform group-hover:translate-x-0.5 group-hover:text-ink"
                      />
                    </span>
                  </Link>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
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
              <div className="mb-6 flex items-center justify-between">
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
                {MENUS.map((menu) => {
                  const expanded = openSection === menu.label;
                  return (
                    <div key={menu.label} className="border-b border-line">
                      <button
                        onClick={() => setOpenSection(expanded ? null : menu.label)}
                        aria-expanded={expanded}
                        className="flex w-full items-center justify-between py-4 text-left font-display text-[19px] font-semibold tracking-[-0.02em]"
                      >
                        {menu.label}
                        <ChevronDown
                          size={17}
                          className={cn(
                            "text-ink/35 transition-transform duration-200",
                            expanded && "rotate-180",
                          )}
                        />
                      </button>
                      <AnimatePresence initial={false}>
                        {expanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2, ease: "easeOut" }}
                            className="overflow-hidden"
                          >
                            <div className="pb-4">
                              {menu.columns.map((column) => (
                                <div key={column.heading} className="mb-3 last:mb-0">
                                  <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-muted">
                                    {column.heading}
                                  </p>
                                  <ul className="mt-1.5">
                                    {column.items.map((item) => (
                                      <li key={`${column.heading}-${item.label}`}>
                                        <Link
                                          to={item.to}
                                          onClick={() => setMenuOpen(false)}
                                          className="flex items-center justify-between gap-3 py-2 text-[13.5px] font-medium text-ink/70"
                                        >
                                          {item.label}
                                          <ArrowRight size={13} className="shrink-0 text-ink/25" />
                                        </Link>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
                {SECONDARY_LINKS.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-between border-b border-line2 py-3.5 text-[13.5px] font-medium text-ink/60"
                  >
                    {link.label}
                    <ArrowRight size={14} className="text-ink/25" />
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
                <Link to="/account" onClick={() => setMenuOpen(false)} className="btn-ghost w-full">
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
