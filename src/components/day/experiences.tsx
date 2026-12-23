"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Check,
  Clapperboard,
  Copy,
  Download,
  Film,
  Gift,
  Heart,
  MessageCircle,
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

type StoredCouponClaim = {
  optionIndex: number | null;
  optionText: string | null;
  claimedAt: string;
};

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
) {
  const words = text.split(/\s+/).filter(Boolean);
  let line = "";
  let currentY = y;

  for (const word of words) {
    const testLine = line ? `${line} ${word}` : word;
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = word;
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

function downloadCouponPng({
  title,
  description,
  recipient,
  selectedOption,
  code,
  expires,
  note,
}: {
  title: string;
  description: string;
  recipient?: string;
  selectedOption?: string | null;
  code?: string;
  expires?: string;
  note?: string;
}) {
  const width = 1080;
  const height = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, "#0b0414");
  bg.addColorStop(0.45, "#230e3d");
  bg.addColorStop(1, "#0d0518");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  const glow = ctx.createRadialGradient(width / 2, 290, 40, width / 2, 290, 520);
  glow.addColorStop(0, "rgba(232, 200, 120, 0.22)");
  glow.addColorStop(0.5, "rgba(123, 44, 191, 0.16)");
  glow.addColorStop(1, "rgba(11, 4, 20, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Subtle decorative stars
  for (let i = 0; i < 42; i += 1) {
    const sx = ((i * 239) % (width - 80)) + 40;
    const sy = ((i * 373) % (height - 80)) + 40;
    const r = (i % 3) + 1;
    ctx.fillStyle = i % 4 === 0 ? "rgba(232, 200, 120, 0.55)" : "rgba(255, 255, 255, 0.35)";
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Outer card
  const pad = 72;
  const cardW = width - pad * 2;
  const cardH = height - pad * 2;
  ctx.save();
  ctx.strokeStyle = "rgba(232, 200, 120, 0.65)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(pad, pad, cardW, cardH, 42);
  ctx.stroke();

  // Inner dashed frame
  ctx.setLineDash([12, 10]);
  ctx.strokeStyle = "rgba(232, 200, 120, 0.32)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(pad + 22, pad + 22, cardW - 44, cardH - 44, 30);
  ctx.stroke();
  ctx.restore();

  // Ticket side notches
  ctx.fillStyle = "#0b0414";
  ctx.beginPath();
  ctx.arc(pad, height / 2, 28, 0, Math.PI * 2);
  ctx.arc(width - pad, height / 2, 28, 0, Math.PI * 2);
  ctx.fill();

  ctx.textAlign = "center";

  // Header pill
  ctx.fillStyle = "#e8c878";
  ctx.font = "700 24px sans-serif";
  ctx.fillText(
    recipient ? `VALE ESPECIAL · PARA ${recipient.toUpperCase()}` : "VALE ESPECIAL · ADVIENTO MORADO",
    width / 2,
    185,
  );

  // Title
  ctx.fillStyle = "#fff9ef";
  ctx.font = "700 58px Georgia, serif";
  let cursorY = drawWrappedText(ctx, title, width / 2, 285, cardW - 150, 72);

  // Description
  ctx.fillStyle = "rgba(241, 226, 255, 0.86)";
  ctx.font = "400 30px sans-serif";
  cursorY = drawWrappedText(ctx, description, width / 2, cursorY + 26, cardW - 180, 44);

  // Selected option highlight box
  if (selectedOption) {
    const boxX = pad + 72;
    const boxW = cardW - 144;
    const boxY = Math.max(cursorY + 26, 535);
    const boxH = 210;

    ctx.fillStyle = "rgba(232, 200, 120, 0.12)";
    ctx.strokeStyle = "rgba(232, 200, 120, 0.65)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxW, boxH, 26);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#e8c878";
    ctx.font = "700 22px sans-serif";
    ctx.fillText("PLAN ELEGIDO", width / 2, boxY + 52);

    ctx.fillStyle = "#ffffff";
    ctx.font = "600 30px sans-serif";
    drawWrappedText(ctx, selectedOption, width / 2, boxY + 108, boxW - 72, 42);
    cursorY = boxY + boxH + 40;
  } else {
    cursorY += 50;
  }

  // Code box
  if (code) {
    const codeY = Math.max(cursorY + 20, 845);
    const codeW = 540;
    const codeH = 104;
    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
    ctx.strokeStyle = "rgba(232, 200, 120, 0.55)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(width / 2 - codeW / 2, codeY, codeW, codeH, 22);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#e8c878";
    ctx.font = "700 40px monospace";
    ctx.fillText(code, width / 2, codeY + 66);
    cursorY = codeY + codeH + 46;
  }

  // Footer info
  if (expires) {
    ctx.fillStyle = "rgba(222, 198, 245, 0.85)";
    ctx.font = "600 24px sans-serif";
    ctx.fillText(`Válido hasta: ${expires}`, width / 2, Math.max(cursorY + 14, 1045));
  }

  if (note) {
    ctx.fillStyle = "rgba(216, 190, 242, 0.65)";
    ctx.font = "italic 24px Georgia, serif";
    drawWrappedText(ctx, note, width / 2, Math.max(cursorY + 62, 1105), cardW - 180, 34);
  }

  // Stamp seal
  ctx.save();
  ctx.translate(width - 210, 215);
  ctx.rotate(-0.18);
  ctx.strokeStyle = "rgba(232, 200, 120, 0.85)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(-125, -42, 250, 84, 14);
  ctx.stroke();
  ctx.fillStyle = "rgba(232, 200, 120, 0.14)";
  ctx.fill();
  ctx.fillStyle = "#e8c878";
  ctx.font = "700 20px sans-serif";
  ctx.fillText("RESERVADO", 0, -4);
  ctx.font = "700 18px sans-serif";
  ctx.fillText(
    recipient?.toLowerCase().startsWith("jhos") ? "PARA JHOS." : "VALE OFICIAL",
    0,
    24,
  );
  ctx.restore();

  const link = document.createElement("a");
  link.download = `vale-${(code || "adviento").toLowerCase().replace(/[^a-z0-9-]+/g, "-")}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

function Coupon({ config, seedKey }: { config: CouponConfig; seedKey: string }) {
  const [copied, setCopied] = useState(false);
  const [sharedCopied, setSharedCopied] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [claimed, setClaimed] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [selectionWarning, setSelectionWarning] = useState(false);
  const redirectTimerRef = useRef<number | null>(null);
  const { triggerFromEvent } = useStarBurst();

  const options = useMemo(() => config.options ?? [], [config.options]);
  const hasOptions = options.length > 0;
  const isInteractive = hasOptions || Boolean(config.whatsappPhone) || Boolean(config.recipient);
  const storageKey = `pc_coupon_${seedKey}`;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(storageKey);
        if (!raw) return;
        const parsed = JSON.parse(raw) as Partial<StoredCouponClaim>;
        if (parsed.claimedAt) {
          setClaimed(true);
          if (typeof parsed.optionIndex === "number" && parsed.optionIndex >= 0 && parsed.optionIndex < options.length) {
            setSelectedIndex(parsed.optionIndex);
          } else if (parsed.optionText) {
            const matched = options.findIndex((item) => item === parsed.optionText);
            if (matched >= 0) setSelectedIndex(matched);
          }
        }
      } catch {
        // Ignore storage read issues
      }
    }, 0);

    return () => {
      window.clearTimeout(timer);
      if (redirectTimerRef.current) {
        window.clearTimeout(redirectTimerRef.current);
      }
    };
  }, [options, storageKey]);

  const chosenOption =
    selectedIndex !== null && options[selectedIndex] ? options[selectedIndex] : null;

  const whatsappMessage = useMemo(() => {
    const lines = [
      chosenOption
        ? `¡Ya elegí mi vale del Día 9! 💜✨\nQuiero: ${chosenOption}`
        : `¡Ya sellé mi vale "${config.title}"! 💜✨`,
    ];
    if (config.code) {
      lines.push(`Código: ${config.code}`);
    }
    return lines.join("\n");
  }, [chosenOption, config.code, config.title]);

  const whatsappUrl = config.whatsappPhone
    ? `https://wa.me/${config.whatsappPhone}?text=${encodeURIComponent(whatsappMessage)}`
    : null;

  const stampName = config.recipient?.trim().toLowerCase().startsWith("jhos")
    ? "JHOS."
    : config.recipient?.trim().toUpperCase() || "TI";

  const copyCode = async () => {
    if (!config.code) return;
    try {
      await navigator.clipboard.writeText(config.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const copyShareMessage = async () => {
    try {
      await navigator.clipboard.writeText(whatsappMessage);
      setSharedCopied(true);
      window.setTimeout(() => setSharedCopied(false), 2200);
    } catch {
      setSharedCopied(false);
    }
  };

  const sealCoupon = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (hasOptions && selectedIndex === null) {
      setSelectionWarning(true);
      return;
    }

    setSelectionWarning(false);
    triggerFromEvent(event, "grand");
    setClaimed(true);

    try {
      const payload: StoredCouponClaim = {
        optionIndex: selectedIndex,
        optionText: chosenOption,
        claimedAt: new Date().toISOString(),
      };
      window.localStorage.setItem(storageKey, JSON.stringify(payload));
    } catch {
      // Ignore storage write issues
    }

    if (whatsappUrl && config.autoRedirect !== false) {
      setRedirecting(true);
      if (redirectTimerRef.current) {
        window.clearTimeout(redirectTimerRef.current);
      }
      redirectTimerRef.current = window.setTimeout(() => {
        window.location.assign(whatsappUrl);
        window.setTimeout(() => setRedirecting(false), 2500);
      }, 750);
    }
  };

  const resetChoice = () => {
    if (redirectTimerRef.current) {
      window.clearTimeout(redirectTimerRef.current);
      redirectTimerRef.current = null;
    }
    setClaimed(false);
    setRedirecting(false);
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      // Ignore storage delete issues
    }
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-gold/40 bg-gradient-to-br from-gold/[0.14] via-purple/20 to-night/80 p-1 shadow-gold">
      <div className="relative rounded-[0.95rem] border border-dashed border-gold/30 bg-night/65 px-5 py-7 text-center sm:px-8 sm:py-8">
        <span className="absolute left-0 top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-night" aria-hidden="true" />
        <span className="absolute right-0 top-1/2 size-4 -translate-y-1/2 translate-x-1/2 rounded-full bg-night" aria-hidden="true" />

        <AnimatePresence>
          {claimed && (
            <motion.div
              initial={{ opacity: 0, scale: 1.5, rotate: -18 }}
              animate={{ opacity: 1, scale: 1, rotate: -8 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 280, damping: 18 }}
              className="mx-auto mb-4 inline-flex flex-col items-center rounded-xl border-2 border-gold/80 bg-gold/15 px-4 py-1.5 text-gold shadow-[0_0_24px_-6px_rgba(232,200,120,0.6)] sm:absolute sm:right-6 sm:top-6 sm:mb-0"
              role="status"
            >
              <span className="text-[8px] font-extrabold uppercase tracking-[0.26em]">
                Reservado para
              </span>
              <span className="text-xs font-extrabold tracking-[0.2em]">{stampName}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <Ticket className="mx-auto size-7 text-gold" aria-hidden="true" />
        <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.28em] text-gold/85">
          {config.recipient ? `Vale oficial para ${config.recipient}` : "Cupón especial"}
        </p>
        <h4 className="display mt-2 text-2xl text-white sm:text-3xl">{config.title}</h4>
        <p className="mx-auto mt-2.5 max-w-lg text-sm leading-relaxed text-lilac/85">
          {config.description}
        </p>

        {hasOptions && (
          <div className="mx-auto mt-6 max-w-lg text-left">
            <p className="mb-3 text-center text-[10px] font-bold uppercase tracking-[0.22em] text-gold/85">
              {claimed ? "Tu elección reservada" : "¿Qué quieres canjear?"}
            </p>
            <div className="grid gap-2.5">
              {options.map((option, index) => {
                const isSelected = selectedIndex === index;
                return (
                  <button
                    key={index}
                    type="button"
                    disabled={claimed}
                    onClick={() => {
                      setSelectedIndex(index);
                      setSelectionWarning(false);
                    }}
                    aria-pressed={isSelected}
                    className={cn(
                      "flex items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left text-xs leading-relaxed transition sm:text-sm",
                      isSelected
                        ? "border-gold/75 bg-gold/15 text-white shadow-[0_0_24px_-12px_rgba(232,200,120,0.7)]"
                        : claimed
                          ? "border-white/[0.06] bg-white/[0.02] text-lilac/45"
                          : "border-white/15 bg-white/[0.04] text-lilac/90 hover:border-lavender/45 hover:bg-white/[0.08]",
                    )}
                  >
                    <span>{option}</span>
                    <span
                      className={cn(
                        "grid size-5 shrink-0 place-items-center rounded-full border transition",
                        isSelected
                          ? "border-gold bg-gold text-night"
                          : "border-white/20 bg-transparent text-transparent",
                      )}
                      aria-hidden="true"
                    >
                      <Check className="size-3.5" />
                    </span>
                  </button>
                );
              })}
            </div>
            {selectionWarning && (
              <p className="mt-2.5 text-center text-xs text-gold" role="alert">
                Elige primero la opción que más te provoque.
              </p>
            )}
          </div>
        )}

        {config.code && (
          <button
            type="button"
            onClick={copyCode}
            className="mx-auto mt-6 inline-flex items-center gap-2 rounded-xl border border-gold/40 bg-black/35 px-4 py-2.5 font-mono text-sm tracking-[0.18em] text-gold transition hover:border-gold/75"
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

        {isInteractive && (
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            {!claimed ? (
              <button
                type="button"
                onClick={sealCoupon}
                className="btn btn-gold"
              >
                <Sparkles className="size-4" aria-hidden="true" />
                Sellar mi vale
              </button>
            ) : (
              <>
                {whatsappUrl ? (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-gold"
                  >
                    <MessageCircle className="size-4" aria-hidden="true" />
                    Enviar mi elección
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={copyShareMessage}
                    className="btn btn-gold"
                  >
                    {sharedCopied ? (
                      <Check className="size-4" aria-hidden="true" />
                    ) : (
                      <Copy className="size-4" aria-hidden="true" />
                    )}
                    {sharedCopied ? "Mensaje copiado" : "Copiar mi elección"}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() =>
                    downloadCouponPng({
                      title: config.title,
                      description: config.description,
                      recipient: config.recipient,
                      selectedOption: chosenOption,
                      code: config.code,
                      expires: config.expires,
                      note: config.note,
                    })
                  }
                  className="btn btn-ghost"
                >
                  <Download className="size-4" aria-hidden="true" />
                  Descargar vale
                </button>
              </>
            )}
          </div>
        )}

        {redirecting && (
          <p className="mt-3 text-xs font-medium text-gold/90" role="status">
            Abriendo WhatsApp para enviar tu elección…
          </p>
        )}

        {claimed && hasOptions && (
          <div className="mt-3">
            <button
              type="button"
              onClick={resetChoice}
              className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-lavender/55 transition hover:text-gold"
            >
              <RotateCcw className="size-3" aria-hidden="true" />
              Cambiar elección
            </button>
          </div>
        )}

        {config.expires && (
          <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.18em] text-lavender/65">
            Válido hasta: {config.expires}
          </p>
        )}
        {config.note && <p className="mt-2 text-xs text-lavender/60">{config.note}</p>}
      </div>
    </div>
  );
}

function Reveal({ config }: { config: RevealConfig }) {
  const [open, setOpen] = useState(false);
  const { triggerFromEvent } = useStarBurst();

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
              onClick={(event) => {
                triggerFromEvent(event, "grand");
                setOpen(true);
              }}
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
              <div className="relative mx-auto mb-5 aspect-[4/3] w-full max-w-md overflow-hidden rounded-2xl border border-gold/25 bg-night/80 shadow-card">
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

const WHEEL_COLORS = ["#7b2cbf", "#432168", "#9752d4", "#2c1447", "#aa72de", "#5a1d91"];

function wrapWheelText(text: string, maxChars = 11): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word.length > maxChars ? `${word.slice(0, maxChars - 1)}…` : word;
    }
  }
  if (current) lines.push(current);

  if (lines.length <= 2) return lines;
  return [lines[0]!, lines.slice(1).join(" ").slice(0, maxChars + 2)];
}

function polarToCartesian(cx: number, cy: number, radius: number, angleInDegrees: number) {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(angleInRadians),
    y: cy + radius * Math.sin(angleInRadians),
  };
}

function describeSector(cx: number, cy: number, radius: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, radius, endAngle);
  const end = polarToCartesian(cx, cy, radius, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
  return [
    "M",
    cx,
    cy,
    "L",
    start.x.toFixed(2),
    start.y.toFixed(2),
    "A",
    radius,
    radius,
    0,
    largeArcFlag,
    0,
    end.x.toFixed(2),
    end.y.toFixed(2),
    "Z",
  ].join(" ");
}

function Roulette({ config, seedKey }: { config: RouletteConfig; seedKey: string }) {
  const reduceMotion = useReducedMotion();
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const wheelRef = useRef<HTMLDivElement>(null);
  const { trigger } = useStarBurst();
  const count = config.prizes.length;
  const segment = 360 / count;
  const storageKey = `pc_roulette_${seedKey}`;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(storageKey);
        if (saved && config.prizes.includes(saved)) {
          setResult(saved);
        }
      } catch {
        // Ignore storage read issues
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [config.prizes, storageKey]);

  const savePrize = (prize: string | null) => {
    setResult(prize);
    if (!prize) return;
    try {
      window.localStorage.setItem(storageKey, prize);
    } catch {
      // Ignore storage write issues
    }
    const rect = wheelRef.current?.getBoundingClientRect();
    if (rect) {
      trigger(rect.left + rect.width / 2, rect.top + rect.height / 2, "grand");
    }
  };

  const spin = () => {
    if (spinning) return;
    setSpinning(true);
    setResult(null);
    const index = Math.floor(Math.random() * count);
    if (reduceMotion) {
      setRotation(rotation + 360 * 5 + (360 - (index * segment + segment / 2)));
      savePrize(config.prizes[index] ?? null);
      setSpinning(false);
      return;
    }
    const currentMod = ((rotation % 360) + 360) % 360;
    const desiredMod = (360 - (index * segment + segment / 2)) % 360;
    const delta = 360 * 5 + ((desiredMod - currentMod + 360) % 360);
    setRotation(rotation + delta);
  };

  const whatsappUrl =
    result && config.whatsappPhone
      ? `https://wa.me/${config.whatsappPhone}?text=${encodeURIComponent(
          `¡Giré la ruleta del calendario y me tocó: "${result}"! 💜🎁`,
        )}`
      : null;

  const fontSize = count >= 8 ? 9.5 : count >= 6 ? 11 : 12.5;
  const lineHeight = fontSize + 2.5;

  return (
    <div className="text-center">
      {config.message && <p className="mb-5 text-sm text-lilac/80">{config.message}</p>}
      <div ref={wheelRef} className="relative mx-auto size-[19rem] max-w-full sm:size-[22rem]">
        {/* Puntero superior */}
        <div className="absolute left-1/2 top-0 z-20 -translate-x-1/2 -translate-y-1.5">
          <div className="size-0 border-x-[10px] border-t-[18px] border-x-transparent border-t-gold drop-shadow-[0_2px_10px_rgba(232,200,120,.9)]" />
        </div>

        <motion.div
          className="relative size-full rounded-full shadow-[0_0_60px_-18px_rgba(164,95,224,.85)]"
          animate={{ rotate: rotation }}
          transition={{ duration: reduceMotion ? 0 : 4.4, ease: [0.12, 0.8, 0.15, 1] }}
          onAnimationComplete={() => {
            if (!spinning) return;
            const currentMod = ((rotation % 360) + 360) % 360;
            const pointerAngle = (360 - currentMod) % 360;
            const index = Math.floor(pointerAngle / segment) % count;
            savePrize(config.prizes[index] ?? null);
            setSpinning(false);
          }}
        >
          <svg viewBox="0 0 360 360" className="size-full overflow-visible" aria-hidden="true">
            <circle cx={180} cy={180} r={176} fill="#140822" stroke="rgba(232,200,120,0.45)" strokeWidth={2.5} />

            {config.prizes.map((prize, index) => {
              const startAngle = index * segment;
              const endAngle = (index + 1) * segment;
              const midAngle = startAngle + segment / 2;
              const color = WHEEL_COLORS[index % WHEEL_COLORS.length];
              const rimDot = polarToCartesian(180, 180, 170.5, startAngle);

              // Texto radial contenido estrictamente entre r=64 y r=148 dentro del sector
              const lines = wrapWheelText(prize, count >= 7 ? 10 : 12);
              const labelPos = polarToCartesian(180, 180, 108, midAngle);
              const textRotate = midAngle > 180 ? midAngle + 90 : midAngle - 90;
              const startOffsetY = -((lines.length - 1) * lineHeight) / 2;

              return (
                <g key={index}>
                  <path
                    d={describeSector(180, 180, 165, startAngle, endAngle)}
                    fill={color}
                    stroke="rgba(232, 200, 120, 0.28)"
                    strokeWidth={1.25}
                  />
                  <circle cx={rimDot.x} cy={rimDot.y} r={2.4} fill="#e8c878" opacity={0.85} />
                  <text
                    x={labelPos.x}
                    y={labelPos.y}
                    transform={`rotate(${textRotate.toFixed(2)} ${labelPos.x.toFixed(2)} ${labelPos.y.toFixed(2)})`}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#fff9f2"
                    fontSize={fontSize}
                    fontWeight={700}
                    letterSpacing="0.03em"
                    style={{ textShadow: "0 1px 4px rgba(10,4,18,0.85)" }}
                  >
                    {lines.map((line, lineIdx) => (
                      <tspan
                        key={lineIdx}
                        x={labelPos.x}
                        dy={lineIdx === 0 ? startOffsetY : lineHeight}
                      >
                        {line}
                      </tspan>
                    ))}
                  </text>
                </g>
              );
            })}

            <circle cx={180} cy={180} r={165} fill="none" stroke="rgba(232,200,120,0.45)" strokeWidth={1.5} />
          </svg>

          <div className="pointer-events-none absolute left-1/2 top-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-gold/60 bg-night/95 shadow-[0_0_24px_rgba(11,4,20,0.9)]">
            <Sparkles className="size-5 text-gold" aria-hidden="true" />
          </div>
        </motion.div>
      </div>

      <button type="button" onClick={spin} disabled={spinning} className="btn btn-gold mt-7">
        <Shuffle className="size-4" aria-hidden="true" />
        {spinning ? "Girando…" : result ? "Girar otra vez" : "Girar la ruleta"}
      </button>

      <div aria-live="polite" className="min-h-[4rem]">
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto mt-5 max-w-md rounded-2xl border border-gold/35 bg-gold/[0.08] px-5 py-4"
          >
            <span className="text-[9px] font-bold uppercase tracking-[0.24em] text-gold/85">
              Te tocó
            </span>
            <p className="display mt-1 text-2xl text-white">{result}</p>
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="btn btn-gold mt-4"
              >
                <MessageCircle className="size-4" aria-hidden="true" />
                Reclamar por WhatsApp
              </a>
            )}
          </motion.div>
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
  const [inspectFull, setInspectFull] = useState(false);
  const { triggerFromEvent } = useStarBurst();

  const shuffle = () => {
    setTiles(
      shufflePuzzle(size, size === 3 ? 60 : 140, Math.floor(Math.random() * 2 ** 31)),
    );
    setMoves(0);
    setInspectFull(false);
  };

  const solved = isSolvedPuzzle(tiles);
  const blank = tiles.indexOf(size * size - 1);

  const move = (index: number, event: React.MouseEvent<HTMLButtonElement>) => {
    if (solved) return;
    if (!neighborsOf(blank, size).includes(index)) return;
    const next = [...tiles];
    [next[blank], next[index]] = [next[index], next[blank]];
    setTiles(next);
    setMoves((value) => value + 1);
    if (isSolvedPuzzle(next)) {
      triggerFromEvent(event, "grand");
    }
  };

  return (
    <div>
      <div className="relative mx-auto max-w-md">
        {solved && inspectFull ? (
          <div className="relative aspect-square overflow-hidden rounded-2xl border border-gold/45 bg-black/30 shadow-gold">
            <Image
              src={config.media.src}
              alt={config.media.alt || "Imagen completa del rompecabezas"}
              fill
              unoptimized
              className="object-cover"
            />
          </div>
        ) : (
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
                  onClick={(event) => move(index, event)}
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
        )}

        <AnimatePresence>
          {solved && !inspectFull && (
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute inset-0 grid place-items-center rounded-2xl bg-night/80 p-6 text-center backdrop-blur-sm"
              role="status"
            >
              <div>
                <Trophy className="mx-auto size-8 text-gold" aria-hidden="true" />
                <p className="display mt-3 text-2xl text-white">¡Lo lograste!</p>
                <p className="mt-1 text-sm text-lavender/75">{config.caption || "Cada pieza encontró su lugar."}</p>
                <button
                  type="button"
                  onClick={() => setInspectFull(true)}
                  className="btn btn-gold mt-4 px-4 py-2 text-[10px]"
                >
                  <Sparkles className="size-3.5" aria-hidden="true" />
                  Ver imagen completa
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-4 flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.18em] text-lavender/55">
        <span>{moves} movimientos</span>
        <div className="flex items-center gap-3">
          {solved && inspectFull && (
            <button
              type="button"
              onClick={() => setInspectFull(false)}
              className="text-gold transition hover:opacity-80"
            >
              Ver mensaje
            </button>
          )}
          <button
            type="button"
            onClick={shuffle}
            className="inline-flex items-center gap-2 transition hover:text-lavender"
          >
            <RotateCcw className="size-3" aria-hidden="true" /> Mezclar
          </button>
        </div>
      </div>
      {config.caption && (!solved || inspectFull) && (
        <p className="mt-2 text-center text-xs italic text-lavender/65">{config.caption}</p>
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
        {experience.type === "coupon" && <Coupon config={experience} seedKey={content.id} />}
        {experience.type === "reveal" && <Reveal config={experience} />}
        {experience.type === "roulette" && (
          <Roulette config={experience} seedKey={content.id} />
        )}
        {experience.type === "puzzle" && (
          <Puzzle config={experience} seedKey={content.id} />
        )}
      </div>
    </section>
  );
}
