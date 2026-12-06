"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, LockKeyhole, Sparkles, Star } from "lucide-react";

import { DayBurstLink } from "@/components/site/day-burst-link";
import { useStarBurst } from "@/components/site/star-burst";
import { formatDayShort, formatDateLong } from "@/lib/dates";
import type { PublicDay } from "@/lib/types";
import { cn } from "@/lib/utils";

function DayIcon({ day }: { day: PublicDay }) {
  if (day.status === "opened") {
    return <Check className="size-3.5 text-gold" aria-hidden="true" />;
  }
  if (day.status === "locked") {
    return <LockKeyhole className="size-3.5 text-lavender/35" aria-hidden="true" />;
  }
  return <Sparkles className="size-3.5 text-lilac" aria-hidden="true" />;
}

function DayCard({
  day,
  onLocked,
}: {
  day: PublicDay;
  onLocked: (day: PublicDay, event: React.MouseEvent<HTMLButtonElement>) => void;
}) {
  const isLocked = day.status === "locked";
  const isOpened = day.status === "opened";
  const isAvailable = day.status === "available";
  const isFinal = day.dayNumber === 24;
  const accent = day.accent || (isFinal ? "#e8c878" : "#c8a2e8");

  const inner = (
    <div
      className={cn(
        "relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border p-3 text-left transition duration-500 sm:p-4",
        isLocked && "border-white/[0.06] bg-white/[0.018] hover:border-white/10",
        isOpened && "border-gold/25 bg-white/[0.04] hover:border-gold/45 hover:bg-white/[0.06]",
        isAvailable &&
          "border-lavender/40 bg-gradient-to-br from-purple/30 via-deep/50 to-night/60 shadow-[0_0_45px_-18px_rgba(164,95,224,.75)] hover:-translate-y-1 hover:border-lavender/70",
        isFinal && !isLocked && "border-gold/50",
      )}
      style={
        isAvailable
          ? { boxShadow: `0 0 50px -22px ${accent}, inset 0 1px 0 rgba(255,255,255,.1)` }
          : undefined
      }
    >
      {isAvailable && (
        <span
          className="pointer-events-none absolute -right-8 -top-10 size-28 rounded-full opacity-40 blur-2xl"
          style={{ background: accent }}
          aria-hidden="true"
        />
      )}

      <div className="relative flex items-center justify-between">
        <span
          className={cn(
            "text-[8px] font-bold uppercase tracking-[0.26em]",
            isLocked ? "text-lavender/25" : "text-lavender/60",
          )}
        >
          Día {String(day.dayNumber).padStart(2, "0")}
        </span>
        <span
          className={cn(
            "grid size-6 place-items-center rounded-full border",
            isLocked && "border-white/[0.06]",
            isAvailable && "border-lavender/30 bg-white/5",
            isOpened && "border-gold/25 bg-gold/10",
          )}
        >
          <DayIcon day={day} />
        </span>
      </div>

      <div className="relative flex flex-1 items-center justify-center py-2">
        <span
          className={cn(
            "display leading-none transition",
            isLocked && "text-white/20",
            isOpened && "text-white/90",
            isAvailable && "gold-text text-glow",
            "text-[2.6rem] sm:text-5xl",
          )}
        >
          {String(day.dayNumber).padStart(2, "0")}
        </span>
        {day.isSpecial && (
          <Star
            className={cn(
              "absolute right-0 top-1 size-3",
              isLocked ? "text-gold/30" : "text-gold drop-shadow-[0_0_6px_rgba(232,200,120,.8)]",
            )}
            aria-hidden="true"
            fill="currentColor"
          />
        )}
      </div>

      <div className="relative min-h-[2.25rem]">
        {isOpened && day.title ? (
          <p className="line-clamp-2 text-[11px] font-medium leading-snug text-lilac/80">{day.title}</p>
        ) : isOpened ? (
          <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-gold/70">Descubierto</p>
        ) : isAvailable ? (
          <p className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.2em] text-lilac/90">
            Abrir <span aria-hidden="true">→</span>
          </p>
        ) : (
          <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-lavender/30">
            {formatDayShort(day.unlockAt)}
          </p>
        )}
      </div>
    </div>
  );

  if (isLocked) {
    return (
      <button
        type="button"
        onClick={(event) => onLocked(day, event)}
        aria-label={`Día ${day.dayNumber}, bloqueado. Se abre el ${formatDateLong(day.unlockAt)}`}
        className="group block h-full w-full cursor-not-allowed rounded-2xl text-left active:scale-[0.97]"
      >
        {inner}
      </button>
    );
  }

  return (
    <DayBurstLink
      href={`/dia/${day.dayNumber}`}
      aria-label={`Abrir el día ${day.dayNumber}${day.title ? `: ${day.title}` : ""}`}
      className="group block h-full w-full rounded-2xl active:scale-[0.96]"
    >
      {inner}
    </DayBurstLink>
  );
}

export function CalendarGrid({ days }: { days: PublicDay[] }) {
  const [notice, setNotice] = useState<string | null>(null);
  const timeoutRef = useRef<number | null>(null);
  const { triggerFromEvent } = useStarBurst();

  useEffect(() => {
    return () => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    };
  }, []);

  const handleLocked = (day: PublicDay, event: React.MouseEvent<HTMLButtonElement>) => {
    triggerFromEvent(event, "normal");
    setNotice(`El día ${day.dayNumber} se abrirá el ${formatDateLong(day.unlockAt)}.`);
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(() => setNotice(null), 4200);
  };

  return (
    <div className="relative">
      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-3 lg:grid-cols-6">
        {days.map((day) => (
          <DayCard key={day.id} day={day} onLocked={handleLocked} />
        ))}
      </div>

      <AnimatePresence>
        {notice && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.3 }}
            className="fixed bottom-6 left-1/2 z-50 w-[calc(100%-2.5rem)] max-w-md -translate-x-1/2"
            role="status"
            aria-live="polite"
          >
            <div className="glass-deep flex items-center gap-3 rounded-2xl px-4 py-3 text-sm text-lilac/90 shadow-card">
              <LockKeyhole className="size-4 shrink-0 text-gold" aria-hidden="true" />
              <p>{notice}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
