import { useId } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/cn";

export function TabBar<T extends string>({
  tabs,
  active,
  onChange,
  variant = "light",
  className,
  label = "Sections",
  wrap = false,
}: {
  tabs: readonly T[] | T[];
  active: T;
  onChange: (tab: T) => void;
  variant?: "light" | "dark" | "pill";
  className?: string;
  label?: string;
  wrap?: boolean;
}) {
  const id = useId().replace(/:/g, "");

  if (variant === "pill") {
    return (
      <div
        className={cn(
          "hide-scrollbar flex items-center gap-1.5 rounded-full border border-white/70 bg-white/60 p-1.5 shadow-pill backdrop-blur",
          wrap ? "flex-wrap overflow-visible" : "snap-x overflow-x-auto",
          className,
        )}
        role="tablist"
        aria-label={label}
      >
        {tabs.map((tab) => {
          const isActive = tab === active;
          return (
            <button
              key={tab}
              role="tab"
              aria-selected={isActive}
              onClick={() => onChange(tab)}
              className={cn(
                "relative shrink-0 rounded-full px-4 py-2 text-[12.5px] font-semibold transition-colors",
                wrap ? "whitespace-normal" : "snap-start whitespace-nowrap",
                isActive ? "bg-ink text-white shadow-sm" : "text-ink/60 hover:text-ink",
              )}
            >
              {tab}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "hide-scrollbar flex snap-x items-center gap-1 overflow-x-auto",
        variant === "dark" ? "border-b border-white/10" : "border-b border-line",
        className,
      )}
      role="tablist"
      aria-label={label}
    >
      {tabs.map((tab) => {
        const isActive = tab === active;
        return (
          <button
            key={tab}
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab)}
            className={cn(
              "relative shrink-0 snap-start whitespace-nowrap px-4 py-3 text-[13px] font-semibold transition-colors",
              isActive
                ? variant === "dark"
                  ? "text-white"
                  : "text-ink"
                : variant === "dark"
                  ? "text-white/45 hover:text-white/80"
                  : "text-muted hover:text-ink",
            )}
          >
            {tab}
            {isActive && (
              <motion.span
                layoutId={`tab-underline-${id}`}
                className={cn(
                  "absolute inset-x-3 -bottom-px h-[2px] rounded-full",
                  variant === "dark" ? "bg-accent" : "bg-ink",
                )}
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
