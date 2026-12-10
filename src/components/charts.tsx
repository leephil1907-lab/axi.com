import { cn } from "@/lib/cn";

/** Sparkline of observed feed values only. Renders nothing until two points exist. */
export function Sparkline({
  data,
  className,
  strokeWidth = 1.6,
}: {
  data: number[];
  className?: string;
  strokeWidth?: number;
}) {
  if (data.length < 2) return null;
  const w = 100;
  const h = 32;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const points = data.map((value, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((value - min) / span) * (h - 4) - 2;
    return `${x.toFixed(2)},${y.toFixed(2)}`;
  });
  const up = data[data.length - 1] >= data[0];

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="none"
      className={cn("h-7 w-16", up ? "text-up" : "text-down", className)}
      aria-hidden="true"
    >
      <polyline
        points={points.join(" ")}
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
