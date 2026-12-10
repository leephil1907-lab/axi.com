import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Category = "Forex" | "Indices" | "Commodities" | "Shares" | "Crypto";

export type Instrument = {
  symbol: string;
  name: string;
  category: Category;
  decimals: number;
  /** CoinGecko id — live, no key required */
  coingecko?: string;
  /** Frankfurter quote currency — live daily reference rate */
  fx?: string;
  /** gold-api.com symbol — live, no key required */
  metal?: string;
  /** Twelve Data symbol — requires VITE_TWELVEDATA_KEY */
  twelve?: string;
};

/**
 * Instrument catalogue. No prices live here: every quote is filled from a real
 * feed or stays empty until that feed is connected.
 */
export const INSTRUMENTS: Instrument[] = [
  { symbol: "EUR/USD", name: "Euro / US Dollar", category: "Forex", decimals: 5, fx: "EUR" },
  { symbol: "GBP/USD", name: "British Pound / US Dollar", category: "Forex", decimals: 5, fx: "GBP" },
  { symbol: "USD/JPY", name: "US Dollar / Japanese Yen", category: "Forex", decimals: 3, fx: "JPY" },
  { symbol: "AUD/USD", name: "Australian Dollar / US Dollar", category: "Forex", decimals: 5, fx: "AUD" },
  { symbol: "XAU/USD", name: "Gold / US Dollar", category: "Commodities", decimals: 2, metal: "XAU" },
  { symbol: "XAG/USD", name: "Silver / US Dollar", category: "Commodities", decimals: 3, metal: "XAG" },
  { symbol: "US30", name: "Wall Street 30", category: "Indices", decimals: 2, twelve: "DJI" },
  { symbol: "NAS100", name: "Nasdaq 100", category: "Indices", decimals: 2, twelve: "NDX" },
  { symbol: "GER40", name: "Germany 40", category: "Indices", decimals: 2, twelve: "DAX" },
  { symbol: "SPX500", name: "S&P 500", category: "Indices", decimals: 2, twelve: "SPX" },
  { symbol: "AAPL", name: "Apple Inc.", category: "Shares", decimals: 2, twelve: "AAPL" },
  { symbol: "TSLA", name: "Tesla Inc.", category: "Shares", decimals: 2, twelve: "TSLA" },
  { symbol: "NVDA", name: "NVIDIA Corp.", category: "Shares", decimals: 2, twelve: "NVDA" },
  { symbol: "MSFT", name: "Microsoft Corp.", category: "Shares", decimals: 2, twelve: "MSFT" },
  { symbol: "BTC/USD", name: "Bitcoin", category: "Crypto", decimals: 2, coingecko: "bitcoin" },
  { symbol: "ETH/USD", name: "Ethereum", category: "Crypto", decimals: 2, coingecko: "ethereum" },
  { symbol: "SOL/USD", name: "Solana", category: "Crypto", decimals: 2, coingecko: "solana" },
  { symbol: "XRP/USD", name: "XRP", category: "Crypto", decimals: 4, coingecko: "ripple" },
];

export const CATEGORIES: Category[] = ["Forex", "Indices", "Commodities", "Shares", "Crypto"];

export type Quote = {
  symbol: string;
  name: string;
  category: Category;
  decimals: number;
  price: number | null;
  changePct: number | null;
  /** real observations only, appended each time the feed returns a new price */
  history: number[];
  updatedAt: number | null;
  source: "CoinGecko" | "Frankfurter" | "gold-api.com" | "Twelve Data" | null;
};

export type FeedStatus = "connecting" | "live" | "unavailable" | "unconfigured";

type FeedName = "crypto" | "fx" | "metals" | "equities";

const TWELVE_KEY = import.meta.env.VITE_TWELVEDATA_KEY as string | undefined;
export const equitiesConfigured = Boolean(TWELVE_KEY);

const BY_SYMBOL: Record<string, Instrument> = Object.fromEntries(
  INSTRUMENTS.map((i) => [i.symbol, i]),
);
const BY_COINGECKO: Record<string, Instrument> = Object.fromEntries(
  INSTRUMENTS.filter((i) => i.coingecko).map((i) => [i.coingecko as string, i]),
);
const BY_TWELVE: Record<string, Instrument> = Object.fromEntries(
  INSTRUMENTS.filter((i) => i.twelve).map((i) => [i.twelve as string, i]),
);

function initialQuotes(): Record<string, Quote> {
  const out: Record<string, Quote> = {};
  for (const inst of INSTRUMENTS) {
    out[inst.symbol] = {
      symbol: inst.symbol,
      name: inst.name,
      category: inst.category,
      decimals: inst.decimals,
      price: null,
      changePct: null,
      history: [],
      updatedAt: null,
      source: null,
    };
  }
  return out;
}

type MarketState = {
  quotes: Record<string, Quote>;
  list: Quote[];
  loaded: Quote[];
  feeds: Record<FeedName, FeedStatus>;
  updatedAt: number | null;
  refresh: () => void;
};

const MarketContext = createContext<MarketState | null>(null);

export function MarketProvider({ children }: { children: ReactNode }) {
  const [quotes, setQuotes] = useState<Record<string, Quote>>(initialQuotes);
  const [feeds, setFeeds] = useState<Record<FeedName, FeedStatus>>({
    crypto: "connecting",
    fx: "connecting",
    metals: "connecting",
    equities: equitiesConfigured ? "connecting" : "unconfigured",
  });
  const [updatedAt, setUpdatedAt] = useState<number | null>(null);

  const setFeed = useCallback((feed: FeedName, status: FeedStatus) => {
    setFeeds((prev) => (prev[feed] === status ? prev : { ...prev, [feed]: status }));
  }, []);

  const applyQuote = useCallback(
    (symbol: string, price: number, changePct: number | null, source: Quote["source"]) => {
      if (!Number.isFinite(price) || price <= 0) return;
      setQuotes((prev) => {
        const current = prev[symbol];
        if (!current) return prev;
        const last = current.history[current.history.length - 1];
        const history =
          last === price ? current.history : [...current.history, price].slice(-180);
        return {
          ...prev,
          [symbol]: {
            ...current,
            price,
            changePct: changePct ?? current.changePct,
            history,
            updatedAt: Date.now(),
            source,
          },
        };
      });
      setUpdatedAt(Date.now());
    },
    [],
  );

  const loadCrypto = useCallback(async () => {
    const ids = INSTRUMENTS.filter((i) => i.coingecko).map((i) => i.coingecko as string);
    try {
      const res = await fetch(
        `https://api.coingecko.com/api/v3/simple/price?ids=${ids.join(",")}&vs_currencies=usd&include_24hr_change=true`,
      );
      if (!res.ok) throw new Error(String(res.status));
      const data = (await res.json()) as Record<
        string,
        { usd?: number; usd_24h_change?: number }
      >;
      let applied = 0;
      for (const [id, value] of Object.entries(data)) {
        const inst = BY_COINGECKO[id];
        if (!inst || typeof value.usd !== "number") continue;
        applyQuote(
          inst.symbol,
          value.usd,
          typeof value.usd_24h_change === "number" ? value.usd_24h_change : null,
          "CoinGecko",
        );
        applied += 1;
      }
      if (!applied) throw new Error("empty");
      setFeed("crypto", "live");
    } catch {
      setFeed("crypto", "unavailable");
    }
  }, [applyQuote, setFeed]);

  const loadFx = useCallback(async () => {
    const currencies = INSTRUMENTS.filter((i) => i.fx).map((i) => i.fx as string);
    try {
      const res = await fetch(
        `https://api.frankfurter.dev/v1/latest?base=USD&symbols=${currencies.join(",")}`,
      );
      if (!res.ok) throw new Error(String(res.status));
      const data = (await res.json()) as { rates?: Record<string, number> };
      if (!data.rates) throw new Error("empty");
      let applied = 0;
      for (const inst of INSTRUMENTS) {
        if (!inst.fx) continue;
        const rate = data.rates[inst.fx];
        if (typeof rate !== "number" || rate <= 0) continue;
        applyQuote(inst.symbol, inst.fx === "JPY" ? rate : 1 / rate, null, "Frankfurter");
        applied += 1;
      }
      if (!applied) throw new Error("empty");
      setFeed("fx", "live");
    } catch {
      setFeed("fx", "unavailable");
    }
  }, [applyQuote, setFeed]);

  const loadMetals = useCallback(async () => {
    const metals = INSTRUMENTS.filter((i) => i.metal);
    try {
      const results = await Promise.all(
        metals.map(async (inst) => {
          const res = await fetch(`https://api.gold-api.com/price/${inst.metal}`);
          if (!res.ok) throw new Error(String(res.status));
          const data = (await res.json()) as { price?: number };
          return { inst, price: data.price };
        }),
      );
      let applied = 0;
      for (const { inst, price } of results) {
        if (typeof price !== "number") continue;
        applyQuote(inst.symbol, price, null, "gold-api.com");
        applied += 1;
      }
      if (!applied) throw new Error("empty");
      setFeed("metals", "live");
    } catch {
      setFeed("metals", "unavailable");
    }
  }, [applyQuote, setFeed]);

  const loadEquities = useCallback(async () => {
    if (!TWELVE_KEY) return;
    const symbols = INSTRUMENTS.filter((i) => i.twelve).map((i) => i.twelve as string);
    try {
      const res = await fetch(
        `https://api.twelvedata.com/quote?symbol=${symbols.join(",")}&apikey=${TWELVE_KEY}`,
      );
      if (!res.ok) throw new Error(String(res.status));
      const payload = (await res.json()) as
        | Record<string, { symbol?: string; close?: string; percent_change?: string; status?: string }>
        | { symbol?: string; close?: string; percent_change?: string; status?: string };
      const rows: Record<string, { symbol?: string; close?: string; percent_change?: string }> =
        "symbol" in payload
          ? { [(payload as { symbol: string }).symbol]: payload as { symbol: string; close?: string; percent_change?: string } }
          : (payload as Record<string, { symbol?: string; close?: string; percent_change?: string }>);
      let applied = 0;
      for (const [key, row] of Object.entries(rows)) {
        const inst = BY_TWELVE[key] ?? BY_TWELVE[row?.symbol ?? ""];
        const price = Number(row?.close);
        if (!inst || !Number.isFinite(price) || price <= 0) continue;
        const change = Number(row?.percent_change);
        applyQuote(inst.symbol, price, Number.isFinite(change) ? change : null, "Twelve Data");
        applied += 1;
      }
      if (!applied) throw new Error("empty");
      setFeed("equities", "live");
    } catch {
      setFeed("equities", "unavailable");
    }
  }, [applyQuote, setFeed]);

  const refresh = useCallback(() => {
    setFeed("crypto", "connecting");
    setFeed("fx", "connecting");
    setFeed("metals", "connecting");
    if (equitiesConfigured) setFeed("equities", "connecting");
    void loadCrypto();
    void loadFx();
    void loadMetals();
    if (equitiesConfigured) void loadEquities();
  }, [loadCrypto, loadEquities, loadFx, loadMetals, setFeed]);

  useEffect(() => {
    void loadCrypto();
    void loadFx();
    void loadMetals();
    if (equitiesConfigured) void loadEquities();
  }, [loadCrypto, loadEquities, loadFx, loadMetals]);

  useEffect(() => {
    const timers = [
      window.setInterval(() => {
        if (document.visibilityState === "visible") void loadCrypto();
      }, 30000),
      window.setInterval(() => {
        if (document.visibilityState === "visible") void loadMetals();
      }, 45000),
      window.setInterval(() => {
        if (document.visibilityState === "visible") void loadFx();
      }, 300000),
      window.setInterval(() => {
        if (document.visibilityState === "visible" && equitiesConfigured) void loadEquities();
      }, 120000),
    ];
    return () => timers.forEach((id) => window.clearInterval(id));
  }, [loadCrypto, loadEquities, loadFx, loadMetals]);

  const list = useMemo(() => INSTRUMENTS.map((i) => quotes[i.symbol]).filter(Boolean), [quotes]);
  const loaded = useMemo(() => list.filter((q) => q.price !== null), [list]);

  const value = useMemo<MarketState>(
    () => ({ quotes, list, loaded, feeds, updatedAt, refresh }),
    [quotes, list, loaded, feeds, updatedAt, refresh],
  );

  return <MarketContext.Provider value={value}>{children}</MarketContext.Provider>;
}

export function useMarket() {
  const ctx = useContext(MarketContext);
  if (!ctx) throw new Error("useMarket must be used inside MarketProvider");
  return ctx;
}

export function useQuote(symbol: string) {
  const { quotes } = useMarket();
  return quotes[symbol];
}

export function formatPrice(quote: { price: number | null; decimals: number }) {
  if (quote.price === null) return "—";
  return quote.price.toLocaleString("en-US", {
    minimumFractionDigits: quote.decimals,
    maximumFractionDigits: quote.decimals,
  });
}

export function formatPct(value: number | null) {
  if (value === null || !Number.isFinite(value)) return "—";
  return `${value >= 0 ? "+" : ""}${value.toFixed(2)}%`;
}

export function formatMoney(value: number | null) {
  if (value === null || !Number.isFinite(value)) return "$0.00";
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function feedLabel(status: FeedStatus) {
  switch (status) {
    case "live":
      return "Live";
    case "connecting":
      return "Connecting";
    case "unconfigured":
      return "Not connected";
    default:
      return "Feed unavailable";
  }
}

export { BY_SYMBOL };
