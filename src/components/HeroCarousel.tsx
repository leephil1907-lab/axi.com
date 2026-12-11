import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { cn } from "@/lib/cn";

type Slide = {
  id: string;
  kind: "video" | "image";
  eyebrow: string;
  title: string;
  body: string;
  primary: { label: string; to: string };
  secondary?: { label: string; to: string };
  poster: string;
  desktopVideo?: string;
  mobileVideo?: string;
  image?: string;
  /** object-position for the media */
  focus?: string;
};

const SLIDES: Slide[] = [
  {
    id: "hero-film",
    kind: "video",
    eyebrow: "Built by traders, for traders",
    title: "Trade any asset. One secure place.",
    body: "Forex, indices, commodities, shares and crypto — all from a single Axi account, with tight spreads and fast execution.",
    primary: { label: "Open Account", to: "/account?mode=register" },
    secondary: { label: "Explore Markets", to: "/markets" },
    poster: "/img/hero-desktop-poster.webp",
    desktopVideo: "/video/axi-hero-desktop.mp4",
    mobileVideo: "/video/axi-hero-mobile.mp4",
    focus: "50% 35%",
  },
  {
    id: "hero-traders",
    kind: "image",
    eyebrow: "Axi Select",
    title: "Trade your edge. Get backed with up to $1M.",
    body: "A free capital allocation programme. Progress through six stages with your Edge Score and keep up to 80% of the profits on funded capital.",
    primary: { label: "Explore Axi Select", to: "/axi-select" },
    secondary: { label: "Learn to trade", to: "/education" },
    poster: "/img/traders.webp",
    image: "/img/traders.webp",
    focus: "50% 40%",
  },
  {
    id: "hero-platform",
    kind: "image",
    eyebrow: "Trading platforms",
    title: "Powerful platforms. One login.",
    body: "Trade 650+ markets on the Axi Trading Platform, or use the global standard with MetaTrader 4 and MetaTrader 5.",
    primary: { label: "Compare platforms", to: "/platforms" },
    secondary: { label: "Trading conditions", to: "/trading" },
    poster: "/img/app-portfolio.webp",
    image: "/img/app-portfolio.webp",
    focus: "50% 43%",
  },
];

const DURATION = 8000;

export function HeroCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [isNarrow, setIsNarrow] = useState(false);
  const reduce = useReducedMotion();
  const timer = useRef<number | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const slide = SLIDES[index];

  useEffect(() => {
    const query = window.matchMedia("(max-width: 767px)");
    const sync = () => setIsNarrow(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  const go = useCallback((next: number) => {
    setIndex((next + SLIDES.length) % SLIDES.length);
  }, []);

  // Muted autoplay needs the property set on the element, not only the attribute.
  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = true;
    el.defaultMuted = true;
    const attempt = el.play();
    if (attempt) void attempt.catch(() => undefined);
  }, [index, isNarrow]);

  useEffect(() => {
    if (paused || reduce) return;
    timer.current = window.setTimeout(() => go(index + 1), DURATION);
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, [index, paused, reduce, go]);

  return (
    <section
      className="relative bg-ink"
      aria-roledescription="carousel"
      aria-label="Axi highlights"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="relative h-[78svh] min-h-[500px] max-h-[720px] w-full overflow-hidden sm:h-[560px] lg:h-[640px]">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={slide.id}
            className="absolute inset-0"
            initial={reduce ? { opacity: 1 } : { opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.01 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          >
            {slide.kind === "video" ? (
              <video
                ref={videoRef}
                className="absolute inset-0 h-full w-full object-cover"
                style={{ objectPosition: slide.focus }}
                src={isNarrow ? slide.mobileVideo : slide.desktopVideo}
                poster={slide.poster}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                aria-hidden="true"
              />
            ) : (
              <img
                src={slide.image}
                alt=""
                className="absolute inset-0 h-full w-full object-cover"
                style={{ objectPosition: slide.focus }}
                loading={index === 0 ? "eager" : "lazy"}
                decoding="async"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-ink/85 via-ink/55 to-ink/5" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent" />
          </motion.div>
        </AnimatePresence>

        <div className="container-x relative flex h-full flex-col justify-center pb-14 pt-10">
          <div className="max-w-[620px]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={slide.id}
                initial={reduce ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -12 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              >
                <span className="eyebrow mb-4 text-white/60">
                  <span className="h-px w-6 bg-white/40" />
                  {slide.eyebrow}
                </span>
                <h1 className="font-display text-[34px] font-extrabold leading-[1.04] tracking-[-0.04em] text-white sm:text-[46px] lg:text-[56px]">
                  {slide.title}
                </h1>
                <p className="mt-4 max-w-[480px] text-[13.5px] leading-relaxed text-white/70 sm:text-[14.5px]">
                  {slide.body}
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Link to={slide.primary.to} className="btn-light btn-lg">
                    {slide.primary.label}
                  </Link>
                  {slide.secondary && (
                    <Link to={slide.secondary.to} className="btn-ghost-dark btn-lg">
                      {slide.secondary.label} <ArrowRight size={14} />
                    </Link>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-auto flex items-end justify-between gap-4 pt-10">
            <div className="flex items-center gap-3">
              <button
                onClick={() => go(index - 1)}
                aria-label="Previous slide"
                className="grid h-9 w-9 place-items-center rounded-full border border-white/25 text-white/80 transition-colors hover:border-white/60 hover:text-white"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={() => go(index + 1)}
                aria-label="Next slide"
                className="grid h-9 w-9 place-items-center rounded-full border border-white/25 text-white/80 transition-colors hover:border-white/60 hover:text-white"
              >
                <ChevronRight size={16} />
              </button>
              <button
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? "Play slideshow" : "Pause slideshow"}
                className="grid h-9 w-9 place-items-center rounded-full border border-white/25 text-white/80 transition-colors hover:border-white/60 hover:text-white"
              >
                {paused ? <Play size={14} /> : <Pause size={14} />}
              </button>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden gap-1.5 sm:flex" role="tablist" aria-label="Choose slide">
                {SLIDES.map((item, i) => (
                  <button
                    key={item.id}
                    role="tab"
                    aria-selected={i === index}
                    aria-label={`Slide ${i + 1}: ${item.eyebrow}`}
                    onClick={() => go(i)}
                    className={cn(
                      "h-1 rounded-full transition-all duration-300",
                      i === index ? "w-8 bg-white" : "w-4 bg-white/35 hover:bg-white/60",
                    )}
                  />
                ))}
              </div>
              <span className="num text-[11px] font-semibold text-white/60">
                {String(index + 1).padStart(2, "0")} / {String(SLIDES.length).padStart(2, "0")}
              </span>
            </div>
          </div>
        </div>
      </div>

      <p className="absolute bottom-2 left-1/2 hidden -translate-x-1/2 text-[9.5px] text-white/35 lg:block">
        CFDs are leveraged products and carry a high risk of loss to your capital.
      </p>
    </section>
  );
}
