"use client";

import { useEffect, useState, useTransition } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowDown, Gift, Sparkles } from "lucide-react";

import { markDayOpenedAction } from "@/app/actions";
import { useStarBurst } from "@/components/site/star-burst";
import { cn } from "@/lib/utils";

export function GiftReveal({
  dayId,
  dayNumber,
  alreadyOpened,
  teaser,
  children,
}: {
  dayId: string;
  dayNumber: number;
  alreadyOpened: boolean;
  teaser: string | null;
  children: React.ReactNode;
}) {
  const storageKey = `pc_day_revealed_${dayId}`;
  const [overlayVisible, setOverlayVisible] = useState(false);
  const [pending, startTransition] = useTransition();
  const reduceMotion = useReducedMotion();
  const { triggerFromEvent } = useStarBurst();

  useEffect(() => {
    let locallyRevealed = false;
    try {
      locallyRevealed = window.sessionStorage.getItem(storageKey) === "1";
    } catch {
      locallyRevealed = false;
    }
    if (alreadyOpened || locallyRevealed) return;
    const timer = window.setTimeout(() => setOverlayVisible(true), 350);
    return () => window.clearTimeout(timer);
  }, [alreadyOpened, storageKey]);

  const reveal = (event: React.MouseEvent<HTMLButtonElement>) => {
    triggerFromEvent(event, "grand");
    setOverlayVisible(false);
    try {
      window.sessionStorage.setItem(storageKey, "1");
    } catch {
      // noop
    }
    startTransition(() => {
      void markDayOpenedAction(dayId);
    });
  };

  return (
    <>
      <div
        className={cn(
          "transition-all duration-700",
          overlayVisible && "pointer-events-none scale-[0.99] opacity-60 blur-sm",
        )}
        inert={overlayVisible}
        aria-hidden={overlayVisible}
      >
        {children}
      </div>

      <AnimatePresence>
        {overlayVisible && (
          <motion.div
            className="fixed inset-0 z-[70] grid place-items-center bg-night/70 px-5 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="reveal-title"
          >
            <motion.div
              initial={{ opacity: 0, y: 26, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.97 }}
              transition={{ duration: reduceMotion ? 0 : 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="glass-deep relative w-full max-w-md overflow-hidden rounded-[2rem] p-8 text-center"
            >
              <div
                className="absolute -top-24 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full bg-purple/40 blur-3xl"
                aria-hidden="true"
              />
              <span className="chip relative border-gold/30 text-gold/90">
                <Sparkles className="size-3" aria-hidden="true" /> Día {String(dayNumber).padStart(2, "0")}
              </span>

              <motion.div
                className="relative mx-auto mt-6 grid size-24 place-items-center rounded-full border border-lavender/25 bg-gradient-to-br from-purple/40 to-deep/60"
                animate={reduceMotion ? undefined : { scale: [1, 1.05, 1] }}
                transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              >
                <Gift className="size-10 text-lilac" aria-hidden="true" />
                <span className="absolute inset-0 rounded-full shadow-[0_0_60px_-10px_rgba(200,162,232,.7)]" />
              </motion.div>

              <h2 id="reveal-title" className="relative mt-6 text-3xl text-white sm:text-4xl">
                Hay algo{" "}
                <span className="display italic gold-text">para ti</span>
              </h2>
              <p className="relative mx-auto mt-3 max-w-sm text-sm leading-relaxed text-lavender/70">
                {teaser ||
                  "Una pequeña sorpresa pensada para ti. Tómate tu tiempo: está hecha para que la disfrutes."}
              </p>

              <button type="button" onClick={reveal} className="btn btn-primary relative mt-7" disabled={pending}>
                Descubrir mi sorpresa
                <ArrowDown className="size-4" aria-hidden="true" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
