"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { RotateCcw, Sparkles, Star } from "lucide-react";

import { useStarBurst } from "@/components/site/star-burst";
import { RichText } from "@/components/ui/rich-text";
import type { ResolvedConstellationStar, ResolvedExperience } from "@/lib/types";
import { cn } from "@/lib/utils";

type ConstellationConfig = Extract<ResolvedExperience, { type: "constellation" }>;

const AMBIENT_POINTS = [
  { x: 10, y: 14, r: 1.5, delay: 0.2 },
  { x: 88, y: 16, r: 2, delay: 1.1 },
  { x: 14, y: 86, r: 1.5, delay: 0.7 },
  { x: 90, y: 84, r: 2, delay: 1.9 },
  { x: 38, y: 10, r: 1.2, delay: 2.3 },
  { x: 64, y: 12, r: 1.4, delay: 0.5 },
  { x: 48, y: 89, r: 1.8, delay: 1.5 },
  { x: 8, y: 58, r: 1.3, delay: 2.8 },
  { x: 92, y: 56, r: 1.3, delay: 0.9 },
  { x: 50, y: 50, r: 1.4, delay: 1.7 },
];

type Segment = {
  key: string;
  from: ResolvedConstellationStar;
  to: ResolvedConstellationStar;
};

export function Constellation({
  config,
  seedKey,
}: {
  config: ConstellationConfig;
  seedKey: string;
}) {
  const storageKey = `pc_constellation_${seedKey}`;
  const [litOrder, setLitOrder] = useState<string[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const reduceMotion = useReducedMotion();
  const { triggerFromEvent } = useStarBurst();

  // Recupera el progreso guardado sin desajustar hidratación SSR
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(storageKey);
        if (!raw) return;
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) {
          const validIds = new Set(config.stars.map((star) => star.id));
          const restored = parsed.filter(
            (id): id is string => typeof id === "string" && validIds.has(id),
          );
          if (restored.length > 0) {
            setLitOrder(restored);
            setActiveId(restored[restored.length - 1] ?? null);
          }
        }
      } catch {
        // noop
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [config.stars, storageKey]);

  const starMap = useMemo(
    () => new Map(config.stars.map((star) => [star.id, star])),
    [config.stars],
  );

  const litSet = useMemo(() => new Set(litOrder), [litOrder]);
  const totalStars = config.stars.length;
  const completed = totalStars > 0 && litSet.size === totalStars;
  const activeStar = activeId ? (starMap.get(activeId) ?? null) : null;

  // Líneas guía tenues formando el contorno base de la constelación
  const guideSegments = useMemo<Segment[]>(() => {
    if (config.stars.length < 2) return [];
    return config.stars.map((star, index) => ({
      key: `guide-${star.id}`,
      from: star,
      to: config.stars[(index + 1) % config.stars.length]!,
    }));
  }, [config.stars]);

  // Líneas encendidas en el orden en que Jhoselyn fue uniendo las estrellas
  const litSegments = useMemo<Segment[]>(() => {
    const segments: Segment[] = [];
    for (let index = 1; index < litOrder.length; index += 1) {
      const from = starMap.get(litOrder[index - 1]!);
      const to = starMap.get(litOrder[index]!);
      if (from && to) {
        segments.push({ key: `lit-${from.id}-${to.id}`, from, to });
      }
    }
    if (completed && litOrder.length >= 3) {
      const last = starMap.get(litOrder[litOrder.length - 1]!);
      const first = starMap.get(litOrder[0]!);
      if (last && first) {
        segments.push({ key: `lit-close-${last.id}-${first.id}`, from: last, to: first });
      }
    }
    return segments;
  }, [completed, litOrder, starMap]);

  const persist = (nextOrder: string[]) => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(nextOrder));
    } catch {
      // noop
    }
  };

  const handleStarClick = (
    star: ResolvedConstellationStar,
    event: React.MouseEvent<HTMLButtonElement>,
  ) => {
    setActiveId(star.id);

    if (!litSet.has(star.id)) {
      const nextOrder = [...litOrder, star.id];
      const willComplete = nextOrder.length === totalStars;
      triggerFromEvent(event, willComplete ? "grand" : "normal");
      setLitOrder(nextOrder);
      persist(nextOrder);
    } else {
      triggerFromEvent(event, "normal");
    }
  };

  const reset = () => {
    setLitOrder([]);
    setActiveId(null);
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      // noop
    }
  };

  return (
    <div className="space-y-5">
      {config.subtitle && (
        <p className="display mx-auto max-w-lg text-center text-lg italic text-lavender/95 sm:text-xl">
          «{config.subtitle}»
        </p>
      )}

      {config.hint && (
        <p className="text-center text-[11px] font-semibold uppercase tracking-[0.2em] text-lavender/65">
          {config.hint}
        </p>
      )}

      {/* Progreso */}
      <div className="mx-auto max-w-sm">
        <div className="mb-1.5 flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.18em] text-lavender/70">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="size-3 text-gold" aria-hidden="true" />
            Estrellas encendidas
          </span>
          <span className="tabular-nums text-gold">
            {litSet.size}/{totalStars}
          </span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-purple via-lavender to-gold transition-all duration-500"
            style={{ width: `${(litSet.size / Math.max(1, totalStars)) * 100}%` }}
          />
        </div>
      </div>

      {/* Lienzo nocturno interactivo */}
      <div
        className={cn(
          "relative mx-auto aspect-[5/6] w-full overflow-hidden rounded-[1.5rem] border transition-colors duration-700 sm:aspect-[16/10]",
          completed
            ? "border-gold/50 bg-[radial-gradient(circle_at_50%_45%,rgba(123,44,191,0.34),rgba(22,13,37,0.96)_72%)] shadow-gold"
            : "border-lavender/25 bg-[radial-gradient(circle_at_50%_45%,rgba(123,44,191,0.22),rgba(17,9,29,0.96)_74%)]",
        )}
      >
        {/* Estrellas decorativas de fondo */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          {AMBIENT_POINTS.map((dot, index) => (
            <span
              key={index}
              className="star"
              style={{
                left: `${dot.x}%`,
                top: `${dot.y}%`,
                width: `${dot.r * 2}px`,
                height: `${dot.r * 2}px`,
                ["--twinkle-delay" as string]: `${dot.delay}s`,
                ["--twinkle-duration" as string]: `${3.5 + (index % 3)}s`,
              }}
            />
          ))}
        </div>

        {/* Líneas SVG de la constelación */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <defs>
            <linearGradient id="constellation-line-grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#d6b8f2" />
              <stop offset="50%" stopColor="#f0cf7b" />
              <stop offset="100%" stopColor="#fdf6e9" />
            </linearGradient>
          </defs>

          {/* Guía tenue */}
          {guideSegments.map((seg) => (
            <line
              key={seg.key}
              x1={seg.from.x}
              y1={seg.from.y}
              x2={seg.to.x}
              y2={seg.to.y}
              stroke="rgba(214, 184, 242, 0.14)"
              strokeWidth="0.4"
              strokeDasharray="1.4 1.6"
            />
          ))}

          {/* Contorno completo suave cuando termina */}
          {completed &&
            guideSegments.map((seg) => (
              <motion.line
                key={`done-${seg.key}`}
                x1={seg.from.x}
                y1={seg.from.y}
                x2={seg.to.x}
                y2={seg.to.y}
                stroke="rgba(240, 207, 123, 0.28)"
                strokeWidth="0.55"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: reduceMotion ? 0 : 0.8 }}
              />
            ))}

          {/* Trazo luminoso real en orden de clic */}
          {litSegments.map((seg) => (
            <motion.line
              key={seg.key}
              x1={seg.from.x}
              y1={seg.from.y}
              x2={seg.to.x}
              y2={seg.to.y}
              stroke="url(#constellation-line-grad)"
              strokeWidth="0.85"
              strokeLinecap="round"
              initial={reduceMotion ? { pathLength: 1 } : { pathLength: 0, opacity: 0.4 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: reduceMotion ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] }}
            />
          ))}
        </svg>

        {/* Nombre de la constelación al centro cuando se completa */}
        <AnimatePresence>
          {completed && (
            <motion.div
              initial={reduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: reduceMotion ? 0 : 0.7 }}
              className="pointer-events-none absolute inset-x-4 top-1/2 -translate-y-1/2 text-center"
            >
              <span className="script gold-text text-glow block text-3xl sm:text-4xl">
                {config.constellationName || "Constelación Jhoselyn"}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Estrellas interactivas (área táctil >= 48px) */}
        {config.stars.map((star, index) => {
          const isLit = litSet.has(star.id);
          const isActive = activeId === star.id;

          return (
            <button
              key={star.id}
              type="button"
              onClick={(event) => handleStarClick(star, event)}
              aria-pressed={isLit}
              aria-label={`Estrella ${index + 1}: ${star.label}${isLit ? " (encendida)" : ""}`}
              style={{ left: `${star.x}%`, top: `${star.y}%` }}
              className="group absolute -translate-x-1/2 -translate-y-1/2 touch-manipulation focus-visible:outline-none"
            >
              <span className="relative flex size-12 items-center justify-center">
                {/* Halo */}
                <span
                  className={cn(
                    "absolute inset-1.5 rounded-full transition-all duration-500",
                    isLit
                      ? "bg-gold/30 blur-md scale-125"
                      : "bg-lavender/15 blur-sm group-hover:bg-lavender/30 group-hover:scale-110",
                    isActive && "bg-gold/45 scale-150",
                  )}
                />
                {/* Estrella */}
                <span
                  className={cn(
                    "relative grid place-items-center rounded-full border transition-all duration-300",
                    isLit
                      ? "size-8 border-gold/80 bg-gradient-to-br from-gold/35 to-purple/50 text-gold shadow-gold"
                      : "size-7 border-lavender/40 bg-night/80 text-lavender/65 group-hover:scale-110 group-hover:border-gold/60 group-hover:text-gold",
                    isActive && "ring-2 ring-gold/70 ring-offset-2 ring-offset-night scale-110",
                  )}
                >
                  <Star
                    className={cn("size-3.5 transition-transform", isLit && "scale-110")}
                    fill={isLit ? "currentColor" : "none"}
                    aria-hidden="true"
                  />
                </span>
              </span>

              {/* Etiqueta legible debajo sin desbordar */}
              <span
                className={cn(
                  "pointer-events-none block -mt-1 max-w-[6.4rem] rounded-full px-2 py-0.5 text-center text-[10px] font-semibold leading-tight transition sm:max-w-[8rem] sm:text-[11px]",
                  isLit
                    ? "bg-night/75 text-gold shadow-sm"
                    : "bg-night/60 text-lavender/70 group-hover:text-cream",
                )}
              >
                {star.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selector rápido accesible de estrellas */}
      <div className="flex flex-wrap justify-center gap-1.5">
        {config.stars.map((star, index) => {
          const isLit = litSet.has(star.id);
          const isActive = activeId === star.id;
          return (
            <button
              key={star.id}
              type="button"
              onClick={(event) => handleStarClick(star, event)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-semibold transition",
                isActive
                  ? "border-gold/60 bg-gold/15 text-gold"
                  : isLit
                    ? "border-gold/30 bg-white/[0.04] text-cream"
                    : "border-white/10 bg-white/[0.02] text-lavender/60 hover:border-lavender/35 hover:text-cream",
              )}
            >
              <Star
                className="size-2.5"
                fill={isLit ? "currentColor" : "none"}
                aria-hidden="true"
              />
              {index + 1}. {star.label}
            </button>
          );
        })}
      </div>

      {/* Tarjeta de la faceta seleccionada */}
      <AnimatePresence mode="wait">
        {activeStar && (
          <motion.div
            key={activeStar.id}
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: reduceMotion ? 0 : 0.35 }}
            className="glass-soft rounded-2xl border border-lavender/25 p-5 sm:p-6"
          >
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-gold/85">
              Estrella encendida
            </p>
            <h4 className="display mt-1.5 text-2xl text-cream sm:text-3xl">
              {activeStar.title}
            </h4>
            <p className="mt-2.5 text-sm leading-relaxed text-cream/90 sm:text-[15px]">
              {activeStar.message}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mensaje final al unir las 5 estrellas */}
      <AnimatePresence>
        {completed && (
          <motion.div
            key="constellation-finale"
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: reduceMotion ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}
            role="status"
            aria-live="polite"
            className="relative overflow-hidden rounded-[1.5rem] border border-gold/45 bg-gradient-to-b from-gold/[0.12] via-purple/20 to-night/75 p-6 text-center shadow-gold sm:p-8"
          >
            <div
              className="pointer-events-none absolute -top-16 left-1/2 size-48 -translate-x-1/2 rounded-full bg-gold/15 blur-3xl"
              aria-hidden="true"
            />
            <span className="chip relative border-gold/45 text-gold">
              <Sparkles className="size-3.5" aria-hidden="true" />
              Constelación completa
            </span>
            <h4 className="display gold-text relative mt-4 text-2xl italic sm:text-3xl">
              {config.finale.headline}
            </h4>
            <div className="relative mx-auto mt-4 max-w-xl">
              <RichText text={config.finale.message} className="text-left sm:text-center" />
            </div>
            {config.finale.signature && (
              <p className="script relative mt-6 text-3xl text-gold">
                — {config.finale.signature}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {litOrder.length > 0 && (
        <div className="text-center">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-lavender/55 transition hover:text-lavender"
          >
            <RotateCcw className="size-3" aria-hidden="true" /> Volver a encender estrellas
          </button>
        </div>
      )}
    </div>
  );
}
