import { useMarket, formatPct, formatPrice } from "@/lib/market";
import { cn } from "@/lib/cn";

function Quote({ symbol }: { symbol: string }) {
  const { quotes } = useMarket();
  const quote = quotes[symbol];
  if (!quote) return null;
  return (
    <span className="flex items-center gap-2 whitespace-nowrap text-[11px]">
      <span className="font-semibold text-white/75">{quote.symbol}</span>
      <span className="num text-white">{formatPrice(quote)}</span>
      <span
        className={cn(
          "num",
          quote.changePct === null
            ? "text-white/35"
            : quote.changePct >= 0
              ? "text-emerald-400"
              : "text-rose-400",
        )}
      >
        {formatPct(quote.changePct)}
      </span>
    </span>
  );
}

export function TickerBar() {
  const { list, feeds, updatedAt } = useMarket();
  const anyLive = Object.values(feeds).some((status) => status === "live");
  const live = list.filter((quote) => quote.price !== null);
  const strip = [...live, ...live];

  return (
    <div className="relative overflow-hidden border-b border-white/10 bg-ink text-white">
      <div className="container-x flex h-9 items-center gap-4">
        <span className="hidden shrink-0 items-center gap-2 text-[9.5px] font-bold uppercase tracking-[0.18em] text-white/55 sm:flex">
          <span
            className={cn(
              "h-1.5 w-1.5 rounded-full",
              anyLive ? "animate-pulseDot bg-accent" : "bg-white/25",
            )}
          />
          {anyLive ? "Live markets" : "Connecting feed"}
        </span>

        {live.length === 0 ? (
          <span className="flex-1 truncate text-[11px] text-white/40">
            Waiting for a market feed — live prices appear here when a public source responds.
          </span>
        ) : (
          <>
            <div className="hidden flex-1 items-center justify-between gap-4 lg:flex">
              {live.slice(0, 8).map((quote) => (
                <Quote key={quote.symbol} symbol={quote.symbol} />
              ))}
            </div>
            <div className="relative flex-1 overflow-hidden lg:hidden">
              <div className="marquee-track flex w-max items-center gap-8">
                {strip.map((quote, i) => (
                  <Quote key={`${quote.symbol}-${i}`} symbol={quote.symbol} />
                ))}
              </div>
            </div>
          </>
        )}

        <span className="hidden shrink-0 text-[10px] text-white/30 md:block">
          {updatedAt
            ? `Updated ${new Date(updatedAt).toLocaleTimeString("en-US", { hour12: false })}`
            : "No data"}
        </span>
      </div>
    </div>
  );
}
