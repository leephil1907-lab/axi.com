import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Real instrument marks: crypto brand glyphs, metal symbols and FX flag pairs.
 * All drawn as inline SVG so they render offline and never depend on a CDN.
 */

type CryptoGlyph = "btc" | "eth" | "sol" | "xrp";

const CRYPTO: Record<string, { bg: string; glyph: CryptoGlyph }> = {
  "BTC/USD": { bg: "#F7931A", glyph: "btc" },
  "ETH/USD": { bg: "#627EEA", glyph: "eth" },
  "SOL/USD": { bg: "#101014", glyph: "sol" },
  "XRP/USD": { bg: "#23292F", glyph: "xrp" },
};

const METALS: Record<string, { from: string; to: string; label: string; ink: string }> = {
  "XAU/USD": { from: "#F6D77B", to: "#B8860B", label: "Au", ink: "#3B2A05" },
  "XAG/USD": { from: "#EDF1F6", to: "#98A2B3", label: "Ag", ink: "#2B313B" },
};

function CryptoGlyphSvg({ glyph, size }: { glyph: CryptoGlyph; size: number }) {
  if (glyph === "btc") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <g fill="#fff">
          <path d="M10.9 4.2h1.6v1.5h-1.6zM13.7 4.2h1.5v1.5h-1.5zM10.9 18.3h1.6v1.5h-1.6zM13.7 18.3h1.5v1.5h-1.5z" />
          <path
            fillRule="evenodd"
            d="M8 5.6h4.9c2.5 0 4.1 1.2 4.1 3.3 0 1.4-.8 2.4-2 2.8 1.6.4 2.6 1.5 2.6 3.2 0 2.3-1.8 3.5-4.6 3.5H8V5.6Zm2.3 1.9v3.6h2.3c1.2 0 1.9-.6 1.9-1.8s-.7-1.8-1.9-1.8h-2.3Zm0 5.4v3.6h2.6c1.3 0 2.1-.6 2.1-1.8s-.8-1.8-2.1-1.8h-2.6Z"
          />
        </g>
      </svg>
    );
  }
  if (glyph === "eth") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2.6 5.9 12.3 12 16l6.1-3.7L12 2.6Z" fill="#fff" fillOpacity=".92" />
        <path d="M12 21.4 5.9 13.4 12 17l6.1-3.6L12 21.4Z" fill="#fff" fillOpacity=".68" />
      </svg>
    );
  }
  if (glyph === "sol") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <defs>
          <linearGradient id="sol-mark" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#14F195" />
            <stop offset="100%" stopColor="#9945FF" />
          </linearGradient>
        </defs>
        <g fill="url(#sol-mark)">
          <path d="M6.4 6.2h12.1l-2.9 2.6H3.5l2.9-2.6Z" />
          <path d="M3.5 10.7h12.1l2.9 2.6H6.4l-2.9-2.6Z" />
          <path d="M6.4 15.2h12.1l-2.9 2.6H3.5l2.9-2.6Z" />
        </g>
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M5.4 5.2 12 11.1l6.6-5.9h3.1l-8.5 7.6 8.7 7.9h-3.2L12 14.8l-6.7 5.9H2.2l8.7-7.9-8.5-7.6h3Z"
        fill="#fff"
      />
    </svg>
  );
}

function Flag({ code, size }: { code: string; size: number }) {
  const clip = `flag-${code}`;
  let body: ReactNode = null;

  if (code === "EU") {
    body = (
      <>
        <circle cx="12" cy="12" r="12" fill="#0A3A8B" />
        {Array.from({ length: 12 }).map((_, i) => {
          const angle = (i / 12) * Math.PI * 2;
          return (
            <circle
              key={i}
              cx={12 + Math.sin(angle) * 7.2}
              cy={12 - Math.cos(angle) * 7.2}
              r="1.05"
              fill="#FFCC00"
            />
          );
        })}
      </>
    );
  } else if (code === "US") {
    body = (
      <>
        <rect width="24" height="24" fill="#fff" />
        {[0, 2, 4, 6, 8, 10].map((i) => (
          <rect key={i} y={i * 2.1} width="24" height={i % 4 === 0 ? 1.4 : 2.4} fill="#B22234" />
        ))}
        <rect width="13" height="13" fill="#3C3B6E" />
        {[3, 6.5, 10].map((y) =>
          [3, 6.5, 10].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="0.85" fill="#fff" />),
        )}
      </>
    );
  } else if (code === "GB") {
    body = (
      <>
        <rect width="24" height="24" fill="#012169" />
        <path d="M0 0 24 24M24 0 0 24" stroke="#fff" strokeWidth="4.4" />
        <path d="M0 0 24 24M24 0 0 24" stroke="#C8102E" strokeWidth="2.1" />
        <path d="M12 0v24M0 12h24" stroke="#fff" strokeWidth="7" />
        <path d="M12 0v24M0 12h24" stroke="#C8102E" strokeWidth="4" />
      </>
    );
  } else if (code === "JP") {
    body = (
      <>
        <rect width="24" height="24" fill="#fff" />
        <circle cx="12" cy="12" r="6.2" fill="#BC002D" />
      </>
    );
  } else if (code === "AU") {
    body = (
      <>
        <rect width="24" height="24" fill="#00247D" />
        <path d="M0 0h12v7H0z" fill="#00247D" />
        <path d="M0 0 12 7M12 0 0 7" stroke="#fff" strokeWidth="1.8" />
        <path d="M6 0v7M0 3.5h12" stroke="#fff" strokeWidth="2.6" />
        <path d="M6 0v7M0 3.5h12" stroke="#C8102E" strokeWidth="1.4" />
        <g fill="#fff">
          <circle cx="17" cy="6" r="1" />
          <circle cx="19" cy="10" r=".9" />
          <circle cx="17.5" cy="14" r="1.05" />
          <circle cx="20.5" cy="17" r=".8" />
          <circle cx="6" cy="17" r="1.3" />
        </g>
      </>
    );
  }

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="block">
      <defs>
        <clipPath id={clip}>
          <circle cx="12" cy="12" r="12" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>{body}</g>
      <circle cx="12" cy="12" r="11.5" fill="none" stroke="rgba(0,0,0,.12)" />
    </svg>
  );
}

const PAIR_FLAGS: Record<string, [string, string]> = {
  "EUR/USD": ["EU", "US"],
  "GBP/USD": ["GB", "US"],
  "USD/JPY": ["US", "JP"],
  "AUD/USD": ["AU", "US"],
};

function monogram(symbol: string) {
  return symbol.replace("/", "").slice(0, 2).toUpperCase();
}

export function InstrumentMark({
  symbol,
  size = 32,
  className,
}: {
  symbol: string;
  size?: number;
  className?: string;
}) {
  const crypto = CRYPTO[symbol];
  if (crypto) {
    return (
      <span
        className={cn("grid shrink-0 place-items-center rounded-full", className)}
        style={{ width: size, height: size, background: crypto.bg }}
        aria-hidden="true"
      >
        <CryptoGlyphSvg glyph={crypto.glyph} size={size * 0.66} />
      </span>
    );
  }

  const metal = METALS[symbol];
  if (metal) {
    return (
      <span
        className={cn(
          "grid shrink-0 place-items-center rounded-full font-display font-extrabold",
          className,
        )}
        style={{
          width: size,
          height: size,
          background: `linear-gradient(140deg, ${metal.from}, ${metal.to})`,
          color: metal.ink,
          fontSize: size * 0.36,
          letterSpacing: "-0.02em",
        }}
        aria-hidden="true"
      >
        {metal.label}
      </span>
    );
  }

  const pair = PAIR_FLAGS[symbol];
  if (pair) {
    const flagSize = size * 0.82;
    return (
      <span
        className={cn("relative shrink-0", className)}
        style={{ width: size * 1.45, height: size }}
        aria-hidden="true"
      >
        {/* quote currency sits behind, base currency stays fully legible in front */}
        <span className="absolute" style={{ right: 0, top: (size - flagSize) / 2 }}>
          <Flag code={pair[1]} size={flagSize} />
        </span>
        <span
          className="absolute rounded-full ring-2 ring-white"
          style={{ left: 0, top: (size - flagSize) / 2 }}
        >
          <Flag code={pair[0]} size={flagSize} />
        </span>
      </span>
    );
  }

  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center rounded-lg border border-line bg-white font-display font-bold text-ink/70",
        className,
      )}
      style={{ width: size, height: size, fontSize: size * 0.28 }}
      aria-hidden="true"
    >
      {monogram(symbol)}
    </span>
  );
}
