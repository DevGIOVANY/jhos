"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Gift, Sparkles, X } from "lucide-react";

const STORAGE_KEY = "pc_gift_intro_seen_v1";

type Stage = "closed" | "opening" | "open";

export function GiftIntro({
  recipientName,
  welcomeMessage,
}: {
  recipientName: string;
  welcomeMessage: string | null;
}) {
  const [visible, setVisible] = useState(false);
  const [stage, setStage] = useState<Stage>("closed");
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    let seen = "1";
    try {
      seen = window.sessionStorage.getItem(STORAGE_KEY) ?? "0";
    } catch {
      // Sin sessionStorage simplemente no mostramos la intro dos veces.
    }
    if (seen === "1") return;
    const timer = window.setTimeout(() => setVisible(true), 0);
    return () => window.clearTimeout(timer);
  }, []);

  const dismiss = () => {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // noop
    }
    setVisible(false);
    window.dispatchEvent(new CustomEvent("pc:gift-intro-closed"));
  };

  useEffect(() => {
    if (!visible) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [visible]);

  const openGift = () => {
    if (stage !== "closed") return;
    setStage("opening");
    if (reduceMotion) {
      setStage("open");
      return;
    }
    window.setTimeout(() => setStage("open"), 1000);
  };

  const name = recipientName.trim();

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-[80] grid place-items-center overflow-y-auto bg-night/85 px-5 py-10 backdrop-blur-2xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="gift-intro-title"
        >
          <button
            type="button"
            onClick={dismiss}
            aria-label="Cerrar la bienvenida"
            className="absolute right-5 top-5 grid size-10 place-items-center rounded-full border border-white/10 text-lavender/60 transition hover:bg-white/10 hover:text-white"
          >
            <X className="size-4" aria-hidden="true" />
          </button>

          <motion.div
            className="relative w-full max-w-lg text-center"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="eyebrow">
              <Sparkles className="mr-1 inline size-3 text-gold" aria-hidden="true" />
              Un regalo para {name || "Jhoselyn"}
            </p>

            <div className="relative mx-auto mt-4 h-56 w-56 sm:h-64 sm:w-64">
              <motion.div
                className="absolute inset-6 rounded-full bg-purple/40 blur-3xl"
                animate={
                  stage === "open"
                    ? { scale: 1.7, opacity: 0.95 }
                    : { scale: [1, 1.08, 1], opacity: 0.55 }
                }
                transition={
                  stage === "open"
                    ? { duration: 0.8 }
                    : { repeat: Infinity, duration: 5, ease: "easeInOut" }
                }
              />

              {stage === "open" &&
                Array.from({ length: 10 }).map((_, index) => {
                  const angle = (index / 10) * Math.PI * 2;
                  const distance = 92 + (index % 3) * 18;
                  return (
                    <motion.span
                      key={index}
                      className="absolute left-1/2 top-1/2 size-1.5 rounded-full"
                      style={{ background: index % 2 === 0 ? "#e8c878" : "#e9d5ff" }}
                      initial={{ x: 0, y: 0, opacity: 0 }}
                      animate={{
                        x: Math.cos(angle) * distance,
                        y: Math.sin(angle) * distance - 10,
                        opacity: [0, 1, 0],
                        scale: [0.4, 1, 0.2],
                      }}
                      transition={{ duration: 1.6, delay: 0.1 + index * 0.03, ease: "easeOut" }}
                    />
                  );
                })}

              <motion.svg
                viewBox="0 0 220 220"
                className="relative z-10 h-full w-full overflow-visible"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="gift-body" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#8f3fd1" />
                    <stop offset="55%" stopColor="#5c1f95" />
                    <stop offset="100%" stopColor="#2e174b" />
                  </linearGradient>
                  <linearGradient id="gift-lid" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#a45fe0" />
                    <stop offset="100%" stopColor="#5c1f95" />
                  </linearGradient>
                  <linearGradient id="gift-gold" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#f6e7bd" />
                    <stop offset="50%" stopColor="#e8c878" />
                    <stop offset="100%" stopColor="#c9a04e" />
                  </linearGradient>
                </defs>

                <motion.g
                  animate={
                    stage === "closed" && !reduceMotion
                      ? { y: [0, -5, 0] }
                      : { y: 0 }
                  }
                  transition={
                    stage === "closed" && !reduceMotion
                      ? { repeat: Infinity, duration: 4.5, ease: "easeInOut" }
                      : { duration: 0.3 }
                  }
                >
                  <rect x="62" y="104" width="96" height="82" rx="8" fill="url(#gift-body)" stroke="rgba(200,162,232,.4)" />
                  <rect x="100" y="104" width="20" height="82" fill="url(#gift-gold)" opacity="0.95" />
                  <rect x="62" y="136" width="96" height="15" fill="url(#gift-gold)" opacity="0.9" />
                  <rect x="62" y="104" width="96" height="82" rx="8" fill="none" stroke="rgba(255,255,255,.12)" />
                </motion.g>

                <motion.g
                  animate={
                    stage === "open"
                      ? { y: -78, rotate: -12, opacity: 0 }
                      : { y: 0, rotate: 0, opacity: 1 }
                  }
                  transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformOrigin: "110px 92px" }}
                >
                  <rect x="52" y="84" width="116" height="28" rx="7" fill="url(#gift-lid)" stroke="rgba(200,162,232,.45)" />
                  <rect x="100" y="84" width="20" height="28" fill="url(#gift-gold)" />
                  <path
                    d="M110 84 C 88 64, 68 66, 70 78 C 72 88, 94 86, 110 84 Z"
                    fill="url(#gift-gold)"
                    opacity="0.95"
                  />
                  <path
                    d="M110 84 C 132 64, 152 66, 150 78 C 148 88, 126 86, 110 84 Z"
                    fill="url(#gift-gold)"
                    opacity="0.95"
                  />
                  <circle cx="110" cy="83" r="5" fill="#f6e7bd" />
                </motion.g>
              </motion.svg>
            </div>

            <AnimatePresence mode="wait">
              {stage !== "open" ? (
                <motion.div
                  key="closed"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.4 }}
                >
                  <h2 id="gift-intro-title" className="mt-2 text-4xl text-white sm:text-5xl">
                    Antes de empezar,{" "}
                    <span className="display italic gold-text">sonríe</span>
                  </h2>
                  <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-lavender/70">
                    Hay 24 sorpresas esperando por ti. Una para cada noche de diciembre, hasta llegar al día más especial.
                  </p>
                  <div className="mt-7 flex flex-col items-center gap-3">
                    <button type="button" onClick={openGift} className="btn btn-primary">
                      <Gift className="size-4" aria-hidden="true" />
                      {stage === "opening" ? "Abriendo…" : "Abrir mi regalo"}
                    </button>
                    <button
                      type="button"
                      onClick={dismiss}
                      className="text-[10px] font-semibold uppercase tracking-[0.22em] text-lavender/40 transition hover:text-lavender/80"
                    >
                      Saltar por ahora
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="open"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6 }}
                >
                  <h2 id="gift-intro-title" className="mt-2 text-4xl text-white sm:text-5xl">
                    Es todo{" "}
                    <span className="display italic gold-text">tuyo</span>
                  </h2>
                  <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-lavender/75">
                    {welcomeMessage ||
                      "Hay regalos que no caben en una caja. Este es uno de ellos: un pedacito de diciembre hecho solo para ti."}
                  </p>
                  <Link href="/calendario" onClick={dismiss} className="btn btn-gold mt-7">
                    Entrar al calendario
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
