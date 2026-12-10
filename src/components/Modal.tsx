import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  width = "max-w-md",
  dark = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  width?: string;
  dark?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto p-4 sm:items-center">
      <button
        aria-label="Close dialog"
        onClick={onClose}
        className="fixed inset-0 cursor-default bg-ink/60 backdrop-blur-sm"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          "relative my-8 w-full animate-fadeUp rounded-2xl border p-6 shadow-lift sm:p-7",
          width,
          dark ? "border-white/10 bg-ink2 text-white" : "border-line bg-white text-ink",
        )}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 className={cn("font-display text-xl font-bold tracking-[-0.02em]", dark && "text-white")}>
              {title}
            </h2>
            {subtitle && (
              <p className={cn("mt-1 text-sm", dark ? "text-white/60" : "text-muted")}>{subtitle}</p>
            )}
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className={cn(
              "grid h-9 w-9 shrink-0 place-items-center rounded-full border transition-colors",
              dark
                ? "border-white/15 text-white/70 hover:bg-white/10 hover:text-white"
                : "border-line text-muted hover:bg-surface hover:text-ink",
            )}
          >
            <X size={16} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Field({
  label,
  dark = false,
  children,
  hint,
}: {
  label: string;
  dark?: boolean;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <label className="block">
      <span
        className={cn(
          "mb-1.5 block text-[12px] font-semibold",
          dark ? "text-white/70" : "text-ink/70",
        )}
      >
        {label}
      </span>
      {children}
      {hint && (
        <span className={cn("mt-1 block text-[11px]", dark ? "text-white/40" : "text-muted")}>
          {hint}
        </span>
      )}
    </label>
  );
}

export const inputClass = "field-input";

export const inputClassDark =
  "w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 transition-colors focus:border-accent/70 focus:outline-none focus:ring-2 focus:ring-accent/25";
