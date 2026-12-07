"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Check,
  Clapperboard,
  Copy,
  Film,
  Gift,
  Heart,
  RotateCcw,
  Shuffle,
  Sparkles,
  Ticket,
  Trophy,
  X,
} from "lucide-react";

import { Constellation } from "@/components/day/constellation";
import { MovieCardArt } from "@/components/day/movie-card-art";
import { useStarBurst } from "@/components/site/star-burst";
import { RichText } from "@/components/ui/rich-text";
import type { DayContent, ResolvedExperience } from "@/lib/types";
import { cn } from "@/lib/utils";

type FlipCardsConfig = Extract<ResolvedExperience, { type: "flip_cards" }>;
type QuestionConfig = Extract<ResolvedExperience, { type: "question" }>;
type CouponConfig = Extract<ResolvedExperience, { type: "coupon" }>;
type RevealConfig = Extract<ResolvedExperience, { type: "reveal" }>;
type RouletteConfig = Extract<ResolvedExperience, { type: "roulette" }>;
type PuzzleConfig = Extract<ResolvedExperience, { type: "puzzle" }>;

function ExperienceHeader({ content }: { content: Extract<DayContent, { kind: "experience" }> }) {
  if (!content.title && !content.body) return null;
  return (
    <div className="mb-6 text-center">
      {content.title && <h3 className="display text-2xl text-white sm:text-3xl">{content.title}</h3>}
      {content.body && <RichText text={content.body} className="mx-auto mt-2 max-w-xl text-sm" />}
    </div>
  );
}

function FlipCards({ config }: { config: FlipCardsConfig }) {
  const [flipped, setFlipped] = useState<Set<number>>(new Set());
  const [discovered, setDiscovered] = useState<Set<number>>(new Set());
  const reduceMotion = useReducedMotion();
  const { triggerFromEvent } = useStarBurst();

  const hasRichCards =
    Boolean(config.subtitle || config.finale) ||
    config.cards.some((card) => Boolean(card.title || card.media || (card.theme && card.theme !== "custom")));
  const totalCards = config.cards.length;
  const allDiscovered = totalCards > 0 && discovered.size === totalCards;

  const toggle = (index: number, event: React.MouseEvent<HTMLButtonElement>) => {
    const isFirstFlip = !discovered.has(index);
    if (isFirstFlip) {
      const nextCount = discovered.size + 1;
      triggerFromEvent(event, nextCount === totalCards && config.finale ? "grand" : "normal");
      setDiscovered((previous) => {
        const next = new Set(previous);
        next.add(index);
        return next;
      });
    }

    setFlipped((previous) => {
      const next = new Set(previous);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const resetAll = () => {
    setFlipped(new Set());
    setDiscovered(new Set());
  };

  return (
    <div>
      {config.subtitle && (
        <p className="display mx-auto mb-4 max-w-lg text-center text-lg italic text-lavender/95 sm:text-xl">
          «{config.subtitle}»
        </p>
      )}

      {config.hint && (
        <p className="mb-4 text-center text-[11px] font-semibold uppercase tracking-[0.2em] text-lavender/65">
          {config.hint}
        </p>
      )}

      {hasRichCards && (
        <div className="mx-auto mb-6 max-w-sm">
          <div className="mb-1.5 flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.18em] text-lavender/70">
            <span className="inline-flex items-center gap-1.5">
              <Film className="size-3 text-gold" aria-hidden="true" />
              Escenas descubiertas
            </span>
            <span className="tabular-nums text-gold">
              {discovered.size}/{totalCards}
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-purple via-lavender to-gold transition-all duration-500"
              style={{ width: `${(discovered.size / Math.max(1, totalCards)) * 100}%` }}
            />
          </div>
        </div>
      )}

      <div className="grid items-stretch gap-4 sm:grid-cols-2">
        {config.cards.map((card, index) => {
          const isFlipped = flipped.has(index);
          const isDiscovered = discovered.has(index);
          const hasArtwork = Boolean(card.media || (card.theme && card.theme !== "custom"));

          return (
            <button
              key={index}
              type="button"
              onClick={(event) => toggle(index, event)}
              aria-pressed={isFlipped}
              aria-label={`${card.title ?? `Tarjeta ${index + 1}`}. ${isFlipped ? card.back : card.front}`}
              className="group flex h-full w-full touch-manipulation text-left [perspective:1200px]"
            >
              <div
                className={cn(
                  "relative grid w-full [transform-style:preserve-3d]",
                  hasArtwork ? "min-h-[21rem]" : "min-h-[11rem]",
                  reduceMotion ? "transition-opacity duration-150" : "transition-transform duration-700",
                  !reduceMotion && isFlipped && "[transform:rotateY(180deg)]",
                )}
              >
                {/* Cara frontal */}
                <div
                  className={cn(
                    "glass-soft [grid-area:1/1] flex flex-col justify-between overflow-hidden rounded-2xl border p-5 [backface-visibility:hidden]",
                    isDiscovered ? "border-gold/35" : "border-lavender/20 group-hover:border-lavender/45",
                    reduceMotion && isFlipped && "pointer-events-none opacity-0",
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    {hasArtwork || card.badge ? (
                      <span className="chip border-gold/30 text-[9px] text-gold/90">
                        {card.badge || `Tarjeta ${String(index + 1).padStart(2, "0")}`}
                      </span>
                    ) : (
                      <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-lavender/50">
                        Tarjeta {String(index + 1).padStart(2, "0")}
                      </span>
                    )}
                    {isDiscovered ? (
                      <Check className="size-3.5 text-gold" aria-hidden="true" />
                    ) : (
                      <Sparkles className="size-4 text-gold/75" aria-hidden="true" />
                    )}
                  </div>

                  <div className="my-auto py-3">
                    {card.title && (
                      <h4
                        className={cn(
                          "display text-cream",
                          hasArtwork ? "text-2xl leading-tight sm:text-[1.7rem]" : "mb-1.5 text-xl",
                        )}
                      >
                        {card.title}
                      </h4>
                    )}
                    <p
                      className={cn(
                        hasArtwork
                          ? "mt-2 text-sm leading-relaxed text-lilac/85"
                          : "display text-2xl leading-tight text-cream",
                      )}
                    >
                      {card.front}
                    </p>
                  </div>

                  <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-lavender/65 transition group-hover:text-gold">
                    Toca para voltear →
                  </span>
                </div>

                {/* Reverso: imagen ajustada al card + pequeña descripción */}
                <div
                  className={cn(
                    "[grid-area:1/1] flex flex-col justify-between overflow-hidden rounded-2xl border border-gold/40 bg-gradient-to-br from-purple/40 via-deep/90 to-night/95 p-4 shadow-card [backface-visibility:hidden] sm:p-5",
                    !reduceMotion && "[transform:rotateY(180deg)]",
                    reduceMotion && !isFlipped && "pointer-events-none opacity-0",
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-gold">
                      <Heart className="size-3.5 shrink-0" aria-hidden="true" fill="currentColor" />
                      {card.title || "Para ti"}
                    </span>
                    {card.badge && (
                      <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-lavender/60">
                        {card.badge}
                      </span>
                    )}
                  </div>

                  <div className="my-auto flex flex-col gap-3 py-2.5">
                    {hasArtwork && (
                      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/15 bg-night/80">
                        {card.media ? (
                          <>
                            <Image
                              src={card.media.src}
                              alt=""
                              fill
                              unoptimized
                              aria-hidden="true"
                              className="scale-110 object-cover opacity-35 blur-lg"
                            />
                            <Image
                              src={card.media.src}
                              alt={card.media.alt || card.title || "Imagen de la tarjeta"}
                              fill
                              unoptimized
                              className="relative object-contain p-1"
                            />
                          </>
                        ) : (
                          <MovieCardArt theme={card.theme} />
                        )}
                      </div>
                    )}

                    <p className="text-xs leading-relaxed text-cream/95 sm:text-sm">
                      {card.back}
                    </p>
                  </div>

                  <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-lavender/60">
                    Toca para volver
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <AnimatePresence>
        {allDiscovered && config.finale && (
          <motion.div
            key="flip-cards-finale"
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: reduceMotion ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}
            role="status"
            aria-live="polite"
            className="relative mt-7 overflow-hidden rounded-[1.5rem] border border-gold/40 bg-gradient-to-b from-gold/[0.1] via-purple/20 to-night/70 p-6 text-center shadow-gold sm:p-8"
          >
            <div
              className="pointer-events-none absolute -top-16 left-1/2 size-48 -translate-x-1/2 rounded-full bg-gold/15 blur-3xl"
              aria-hidden="true"
            />
            <span className="chip relative border-gold/40 text-gold">
              <Clapperboard className="size-3.5" aria-hidden="true" />
              Revelación final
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

      {(flipped.size > 0 || discovered.size > 0) && (
        <div className="mt-5 text-center">
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-lavender/55 transition hover:text-lavender"
          >
            <RotateCcw className="size-3" aria-hidden="true" /> Volver a empezar
          </button>
        </div>
      )}
    </div>
  );
}

function Question({ config }: { config: QuestionConfig }) {
  const [selected, setSelected] = useState<number | null>(null);
  const [solved, setSolved] = useState(false);

  const choose = (index: number) => {
    if (solved) return;
    setSelected(index);
    if (index === config.correctIndex) setSolved(true);
  };

  return (
    <div>
      <p className="display text-center text-2xl leading-snug text-white sm:text-3xl">
        {config.prompt}
      </p>
      <div className="mt-6 grid gap-2.5">
        {config.options.map((option, index) => {
          const isCorrect = solved && index === config.correctIndex;
          const isWrong = !solved && selected === index && index !== config.correctIndex;
          return (
            <button
              key={index}
              type="button"
              onClick={() => choose(index)}
              disabled={solved}
              className={cn(
                "flex items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left text-sm transition",
                "border-white/10 bg-white/[0.03] text-lilac/85 hover:border-lavender/40 hover:bg-white/[0.06]",
                isCorrect && "border-gold/60 bg-gold/10 text-white",
                isWrong && "border-rose-400/50 bg-rose-500/10 text-rose-100",
              )}
            >
              <span>{option}</span>
              {isCorrect && <Check className="size-4 shrink-0 text-gold" aria-hidden="true" />}
              {isWrong && <X className="size-4 shrink-0 text-rose-300" aria-hidden="true" />}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {solved ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-5 rounded-2xl border border-gold/30 bg-gold/[0.07] p-5 text-center"
            role="status"
          >
            <Trophy className="mx-auto size-6 text-gold" aria-hidden="true" />
            <p className="mt-2 text-sm leading-relaxed text-lilac/90">{config.successMessage}</p>
          </motion.div>
        ) : selected !== null ? (
          <motion.div
            key="error"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-5 rounded-2xl border border-rose-400/25 bg-rose-500/[0.06] p-4 text-center"
            role="status"
          >
            <p className="text-sm text-rose-100/80">
              {config.errorMessage || "Casi. Inténtalo otra vez, tienes otra oportunidad."}
            </p>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function Coupon({ config }: { config: CouponConfig }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    if (!config.code) return;
    try {
      await navigator.clipboard.writeText(config.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-gold/35 bg-gradient-to-br from-gold/[0.12] via-purple/10 to-transparent p-1">
      <div className="relative rounded-[0.9rem] border border-dashed border-gold/25 bg-night/40 px-5 py-7 text-center sm:px-8">
        <span className="absolute left-0 top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-night" aria-hidden="true" />
        <span className="absolute right-0 top-1/2 size-4 -translate-y-1/2 translate-x-1/2 rounded-full bg-night" aria-hidden="true" />
        <Ticket className="mx-auto size-6 text-gold" aria-hidden="true" />
        <p className="mt-3 text-[9px] font-bold uppercase tracking-[0.28em] text-gold/80">Cupón especial</p>
        <h4 className="display mt-2 text-2xl text-white sm:text-3xl">{config.title}</h4>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-lilac/75">
          {config.description}
        </p>

        {config.code && (
          <button
            type="button"
            onClick={copy}
            className="mx-auto mt-5 flex items-center gap-2 rounded-xl border border-gold/35 bg-black/25 px-4 py-2.5 font-mono text-sm tracking-[0.18em] text-gold transition hover:border-gold/60"
          >
            {config.code}
            {copied ? (
              <Check className="size-3.5" aria-hidden="true" />
            ) : (
              <Copy className="size-3.5" aria-hidden="true" />
            )}
            <span className="sr-only">{copied ? "Código copiado" : "Copiar código"}</span>
          </button>
        )}

        {config.expires && (
          <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-lavender/45">
            Válido hasta {config.expires}
          </p>
        )}
        {config.note && <p className="mt-2 text-xs text-lavender/50">{config.note}</p>}
      </div>
    </div>
  );
}

function Reveal({ config }: { config: RevealConfig }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="text-center">
      <AnimatePresence mode="wait">
        {!open ? (
          <motion.div
            key="closed"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="py-6"
          >
            <motion.div
              className="mx-auto grid size-20 place-items-center rounded-full border border-lavender/25 bg-gradient-to-br from-purple/40 to-deep/60"
              animate={{ scale: [1, 1.06, 1] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
            >
              <Gift className="size-8 text-lilac" aria-hidden="true" />
            </motion.div>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="btn btn-primary mt-6"
            >
              {config.label || "Abrir mensaje"}
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="open"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {config.media && (
              <div className="relative mx-auto mb-5 aspect-[4/3] w-full max-w-md overflow-hidden rounded-2xl border border-white/15 bg-night/80">
                <Image
                  src={config.media.src}
                  alt=""
                  fill
                  unoptimized
                  aria-hidden="true"
                  className="scale-110 object-cover opacity-35 blur-lg"
                />
                <Image
                  src={config.media.src}
                  alt={config.media.alt || "Recuerdo"}
                  fill
                  unoptimized
                  className="relative object-contain p-1.5"
                />
              </div>
            )}
            <RichText text={config.message} className="mx-auto max-w-lg text-left sm:text-center" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const WHEEL_COLORS = ["#7b2cbf", "#4a2a70", "#9a55d6", "#2e174b", "#b07ae0", "#5c1f95"];

function Roulette({ config }: { config: RouletteConfig }) {
  const reduceMotion = useReducedMotion();
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const segment = 360 / config.prizes.length;

  const wheelBackground = useMemo(() => {
    const stops = config.prizes.map((_, index) => {
      const color = WHEEL_COLORS[index % WHEEL_COLORS.length];
      return `${color} ${index * segment}deg ${(index + 1) * segment}deg`;
    });
    return `conic-gradient(from 0deg, ${stops.join(", ")})`;
  }, [config.prizes, segment]);

  const spin = () => {
    if (spinning) return;
    setSpinning(true);
    setResult(null);
    const index = Math.floor(Math.random() * config.prizes.length);
    if (reduceMotion) {
      setRotation(rotation + 360 * 5 + (360 - (index * segment + segment / 2)));
      setResult(config.prizes[index] ?? null);
      setSpinning(false);
      return;
    }
    const currentMod = ((rotation % 360) + 360) % 360;
    const desiredMod = (360 - (index * segment + segment / 2)) % 360;
    const delta = 360 * 5 + ((desiredMod - currentMod + 360) % 360);
    setRotation(rotation + delta);
  };

  return (
    <div className="text-center">
      {config.message && <p className="mb-5 text-sm text-lilac/75">{config.message}</p>}
      <div className="relative mx-auto size-72 max-w-full sm:size-80">
        <div className="absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-1">
          <div className="size-0 border-x-[9px] border-b-[16px] border-x-transparent border-b-gold drop-shadow-[0_0_8px_rgba(232,200,120,.8)]" />
        </div>
        <motion.div
          className="relative size-full rounded-full border-4 border-deep shadow-[0_0_60px_-20px_rgba(164,95,224,.9)]"
          style={{ background: wheelBackground }}
          animate={{ rotate: rotation }}
          transition={{ duration: reduceMotion ? 0 : 4.4, ease: [0.12, 0.8, 0.15, 1] }}
          onAnimationComplete={() => {
            if (!spinning) return;
            const currentMod = ((rotation % 360) + 360) % 360;
            const index = Math.floor(((360 - currentMod + segment / 2) % 360) / segment) % config.prizes.length;
            setResult(config.prizes[index] ?? null);
            setSpinning(false);
          }}
        >
          {config.prizes.map((prize, index) => {
            const angle = index * segment + segment / 2;
            return (
              <span
                key={index}
                className="absolute left-1/2 top-1/2 max-w-[6.5rem] -translate-x-1/2 -translate-y-1/2 text-center text-[9px] font-bold uppercase leading-tight tracking-wide text-white/85"
                style={{
                  transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(-6.4rem) rotate(${-angle}deg)`,
                }}
              >
                {prize}
              </span>
            );
          })}
          <div className="absolute left-1/2 top-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-gold/40 bg-night/90 shadow-inner">
            <Sparkles className="size-5 text-gold" aria-hidden="true" />
          </div>
        </motion.div>
      </div>

      <button type="button" onClick={spin} disabled={spinning} className="btn btn-gold mt-7">
        <Shuffle className="size-4" aria-hidden="true" />
        {spinning ? "Girando…" : result ? "Girar otra vez" : "Girar la ruleta"}
      </button>

      <div aria-live="polite" className="min-h-[3rem]">
        {result && (
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 text-sm text-lilac/85"
          >
            <span className="text-[9px] font-bold uppercase tracking-[0.24em] text-gold/80">Te tocó</span>
            <br />
            <span className="display text-2xl text-white">{result}</span>
          </motion.p>
        )}
      </div>
    </div>
  );
}

function neighborsOf(index: number, size: number) {
  const row = Math.floor(index / size);
  const col = index % size;
  const neighbors: number[] = [];
  if (row > 0) neighbors.push(index - size);
  if (row < size - 1) neighbors.push(index + size);
  if (col > 0) neighbors.push(index - 1);
  if (col < size - 1) neighbors.push(index + 1);
  return neighbors;
}

function isSolvedPuzzle(tiles: number[]) {
  return tiles.every((value, index) => value === index);
}

function seedFromString(value: string) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function mulberry32(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function shufflePuzzle(size: number, moves: number, seed: number) {
  const random = mulberry32(seed);
  const tiles = Array.from({ length: size * size }, (_, index) => index);
  let blank = tiles.length - 1;
  let previous = -1;
  for (let step = 0; step < moves; step += 1) {
    const options = neighborsOf(blank, size).filter((index) => index !== previous);
    const pick = options[Math.floor(random() * options.length)];
    if (pick === undefined) break;
    [tiles[blank], tiles[pick]] = [tiles[pick], tiles[blank]];
    previous = blank;
    blank = pick;
  }
  if (isSolvedPuzzle(tiles)) return shufflePuzzle(size, moves, seed + 1);
  return tiles;
}

function Puzzle({ config, seedKey }: { config: PuzzleConfig; seedKey: string }) {
  const size = config.difficulty === "easy" ? 3 : 4;
  const [tiles, setTiles] = useState<number[]>(() =>
    shufflePuzzle(size, size === 3 ? 60 : 140, seedFromString(seedKey)),
  );
  const [moves, setMoves] = useState(0);

  const shuffle = () => {
    setTiles(
      shufflePuzzle(size, size === 3 ? 60 : 140, Math.floor(Math.random() * 2 ** 31)),
    );
    setMoves(0);
  };

  const solved = isSolvedPuzzle(tiles);
  const blank = tiles.indexOf(size * size - 1);

  const move = (index: number) => {
    if (solved) return;
    if (!neighborsOf(blank, size).includes(index)) return;
    setTiles((previous) => {
      const next = [...previous];
      [next[blank], next[index]] = [next[index], next[blank]];
      return next;
    });
    setMoves((value) => value + 1);
  };

  return (
    <div>
      <div className="relative mx-auto max-w-md">
        <div
          className="grid aspect-square gap-1 rounded-2xl border border-white/10 bg-black/30 p-1.5"
          style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
          role="group"
          aria-label="Rompecabezas deslizante"
        >
          {tiles.map((value, index) => {
            const isBlank = value === size * size - 1;
            const row = Math.floor(value / size);
            const col = value % size;
            return (
              <button
                key={index}
                type="button"
                onClick={() => move(index)}
                disabled={isBlank}
                aria-label={isBlank ? "Espacio vacío" : `Mover pieza ${value + 1}`}
                className={cn(
                  "relative overflow-hidden rounded-lg transition-transform duration-200",
                  isBlank
                    ? "border border-dashed border-white/[0.06] bg-night/30"
                    : "border border-white/10 hover:scale-[0.98]",
                )}
                style={
                  isBlank
                    ? undefined
                    : {
                        backgroundImage: `url("${config.media.src}")`,
                        backgroundSize: `${size * 100}% ${size * 100}%`,
                        backgroundPosition: `${(col / (size - 1)) * 100}% ${(row / (size - 1)) * 100}%`,
                      }
                }
              />
            );
          })}
        </div>

        <AnimatePresence>
          {solved && (
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute inset-0 grid place-items-center rounded-2xl bg-night/80 p-6 text-center backdrop-blur-sm"
              role="status"
            >
              <div>
                <Trophy className="mx-auto size-8 text-gold" aria-hidden="true" />
                <p className="display mt-3 text-2xl text-white">¡Lo lograste!</p>
                <p className="mt-1 text-sm text-lavender/65">{config.caption || "Cada pieza encontró su lugar."}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-4 flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.18em] text-lavender/45">
        <span>{moves} movimientos</span>
        <button
          type="button"
          onClick={shuffle}
          className="inline-flex items-center gap-2 transition hover:text-lavender"
        >
          <RotateCcw className="size-3" aria-hidden="true" /> Mezclar
        </button>
      </div>
      {config.caption && !solved && (
        <p className="mt-2 text-center text-xs italic text-lavender/50">{config.caption}</p>
      )}
    </div>
  );
}

export function ExperienceBlock({
  content,
}: {
  content: Extract<DayContent, { kind: "experience" }>;
}) {
  const experience = content.experience;

  return (
    <section className="glass relative overflow-hidden rounded-[1.75rem] p-6 sm:p-8">
      <div
        className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-purple/20 blur-3xl"
        aria-hidden="true"
      />
      <ExperienceHeader content={content} />
      <div className="relative">
        {experience.type === "flip_cards" && <FlipCards config={experience} />}
        {experience.type === "constellation" && (
          <Constellation config={experience} seedKey={content.id} />
        )}
        {experience.type === "question" && <Question config={experience} />}
        {experience.type === "coupon" && <Coupon config={experience} />}
        {experience.type === "reveal" && <Reveal config={experience} />}
        {experience.type === "roulette" && <Roulette config={experience} />}
        {experience.type === "puzzle" && (
          <Puzzle config={experience} seedKey={content.id} />
        )}
      </div>
    </section>
  );
}
