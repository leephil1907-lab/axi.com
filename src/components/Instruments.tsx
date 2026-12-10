import {
  ArrowLeftRight,
  BarChart3,
  Bitcoin,
  Building2,
  Gem,
  Layers,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Category } from "@/lib/market";
import { cn } from "@/lib/cn";

const MAP: Record<string, LucideIcon> = {
  Forex: ArrowLeftRight,
  Indices: BarChart3,
  Commodities: Gem,
  Shares: Building2,
  Crypto: Bitcoin,
  ETFs: Layers,
};

export function CategoryIcon({
  category,
  size = 18,
  className,
  boxClassName,
}: {
  category: Category | "ETFs";
  size?: number;
  className?: string;
  boxClassName?: string;
}) {
  const Icon = MAP[category] ?? MAP.Forex;
  return (
    <span
      className={cn(
        "grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-mist text-ink/70",
        boxClassName,
      )}
    >
      <Icon size={size} className={className} strokeWidth={2} />
    </span>
  );
}
