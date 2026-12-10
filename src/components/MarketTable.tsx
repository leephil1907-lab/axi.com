import { ArrowUpRight, RefreshCw } from "lucide-react";
import { formatPct, formatPrice, type Quote, useMarket } from "@/lib/market";
import { Sparkline } from "./charts";
import { InstrumentMark } from "./InstrumentMark";
import { useDialogs } from "./AccountDialogs";
import { cn } from "@/lib/cn";

export function MarketTable({
  items,
  showSpark = true,
  className,
  emptyHint = "No live pricing is connected for this selection.",
}: {
  items: Quote[];
  showSpark?: boolean;
  className?: string;
  emptyHint?: string;
}) {
  const { openAccount } = useDialogs();
  const { refresh } = useMarket();

  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-line bg-white shadow-card",
        className,
      )}
    >
      <div className="hidden grid-cols-[1.6fr_1fr_0.8fr_0.8fr_auto] gap-4 border-b border-line bg-surface/80 px-5 py-3 text-[10px] font-bold uppercase tracking-[0.14em] text-muted sm:grid">
        <span>Instrument</span>
        <span className="text-right">Price</span>
        <span className="text-right">Change (24h)</span>
        <span className="text-right">Observed</span>
        <span className="w-[86px]" />
      </div>
      <ul className="divide-y divide-line2">
        {items.map((quote) => {
          const up = (quote.changePct ?? 0) >= 0;
          return (
            <li
              key={quote.symbol}
              className="grid grid-cols-[1fr_auto] items-center gap-3 px-5 py-3.5 transition-colors hover:bg-surface/60 sm:grid-cols-[1.6fr_1fr_0.8fr_0.8fr_auto] sm:gap-4"
            >
              <div className="flex min-w-0 items-center gap-3">
                <InstrumentMark symbol={quote.symbol} size={30} />
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-semibold">{quote.symbol}</p>
                  <p className="truncate text-[11px] text-muted">
                    {quote.name}
                    {quote.price !== null && (
                      <span className="ml-1.5 text-[9px] font-bold uppercase tracking-wide text-up">
                        live
                      </span>
                    )}
                  </p>
                </div>
              </div>
              <p className="num text-right text-[13px] font-semibold">
                {quote.price === null ? <span className="text-muted">—</span> : formatPrice(quote)}
              </p>
              <p
                className={cn(
                  "num hidden text-right text-[12.5px] font-semibold sm:block",
                  quote.changePct === null ? "text-muted" : up ? "text-up" : "text-down",
                )}
              >
                {formatPct(quote.changePct)}
              </p>
              {showSpark && (
                <div className="hidden justify-end sm:flex">
                  {quote.history.length >= 2 ? (
                    <Sparkline data={quote.history.slice(-40)} />
                  ) : (
                    <span className="text-[10px] text-muted/70">
                      {quote.price === null ? "No feed" : "Collecting"}
                    </span>
                  )}
                </div>
              )}
              <button
                onClick={() => openAccount()}
                className="group hidden items-center justify-center gap-1 rounded-full border border-line px-3 py-1.5 text-[11px] font-semibold text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white sm:flex"
              >
                Trade
                <ArrowUpRight size={12} />
              </button>
              <span
                className={cn(
                  "num text-right text-[12px] font-semibold sm:hidden",
                  quote.changePct === null ? "text-muted" : up ? "text-up" : "text-down",
                )}
              >
                {formatPct(quote.changePct)}
              </span>
            </li>
          );
        })}
        {!items.length && (
          <li className="px-5 py-10 text-center">
            <p className="text-sm font-medium text-ink/70">No instruments to show</p>
            <p className="mx-auto mt-1 max-w-[340px] text-[11.5px] leading-relaxed text-muted">
              {emptyHint}
            </p>
            <button
              onClick={refresh}
              className="mt-3 inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-accent-dark hover:text-ink"
            >
              <RefreshCw size={12} /> Retry feed
            </button>
          </li>
        )}
      </ul>
    </div>
  );
}
