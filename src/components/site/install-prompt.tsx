"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Download, PlusSquare, Share, Sparkles, X } from "lucide-react";

const INSTALL_SEEN_KEY = "pc_install_prompt_seen_v1";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

function detectIos(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  const isAppleMobile = /iPad|iPhone|iPod/.test(ua);
  const isIpadOs = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  return isAppleMobile || isIpadOs;
}

function isRunningStandalone(): boolean {
  if (typeof window === "undefined") return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia("(display-mode: standalone)").matches || nav.standalone === true
  );
}

export function InstallPrompt() {
  const [visible, setVisible] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [canInstallNatively, setCanInstallNatively] = useState(false);
  const deferredPromptRef = useRef<BeforeInstallPromptEvent | null>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
        // El navegador no permite SW en este contexto.
      });
    }

    if (isRunningStandalone()) return;

    let alreadyAsked = false;
    try {
      alreadyAsked = window.localStorage.getItem(INSTALL_SEEN_KEY) === "1";
    } catch {
      alreadyAsked = false;
    }
    if (alreadyAsked) return;

    const iosTimer = window.setTimeout(() => {
      setIsIos(detectIos());
    }, 0);

    const onBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      deferredPromptRef.current = event as BeforeInstallPromptEvent;
      setCanInstallNatively(true);
    };

    const onAppInstalled = () => {
      try {
        window.localStorage.setItem(INSTALL_SEEN_KEY, "1");
      } catch {
        // noop
      }
      deferredPromptRef.current = null;
      setCanInstallNatively(false);
      setVisible(false);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    window.addEventListener("appinstalled", onAppInstalled);

    let showTimer = 0;
    const reveal = () => {
      showTimer = window.setTimeout(() => setVisible(true), 450);
    };

    const onGiftIntroClosed = () => {
      reveal();
    };
    window.addEventListener("pc:gift-intro-closed", onGiftIntroClosed);

    const checkIntroTimer = window.setTimeout(() => {
      const introActive = Boolean(document.querySelector('[aria-labelledby="gift-intro-title"]'));
      if (!introActive) {
        reveal();
      }
    }, 650);

    return () => {
      window.clearTimeout(iosTimer);
      window.clearTimeout(checkIntroTimer);
      window.clearTimeout(showTimer);
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
      window.removeEventListener("appinstalled", onAppInstalled);
      window.removeEventListener("pc:gift-intro-closed", onGiftIntroClosed);
    };
  }, []);

  const dismiss = () => {
    try {
      window.localStorage.setItem(INSTALL_SEEN_KEY, "1");
    } catch {
      // noop
    }
    setVisible(false);
  };

  const install = async () => {
    const promptEvent = deferredPromptRef.current;
    if (!promptEvent) {
      dismiss();
      return;
    }
    try {
      await promptEvent.prompt();
      await promptEvent.userChoice;
    } finally {
      deferredPromptRef.current = null;
      setCanInstallNatively(false);
      dismiss();
    }
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.aside
          initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.98 }}
          transition={{ duration: reduceMotion ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
          role="dialog"
          aria-modal="false"
          aria-labelledby="install-prompt-title"
          className="fixed inset-x-4 bottom-4 z-[65] mx-auto max-w-md sm:inset-x-auto sm:bottom-6 sm:right-6"
        >
          <div className="glass-deep relative overflow-hidden rounded-[1.5rem] border border-gold/30 p-5 shadow-card">
            <div
              className="pointer-events-none absolute -right-10 -top-10 size-32 rounded-full bg-gold/15 blur-2xl"
              aria-hidden="true"
            />
            <button
              type="button"
              onClick={dismiss}
              aria-label="Cerrar aviso de instalación"
              className="absolute right-3.5 top-3.5 grid size-8 place-items-center rounded-full border border-white/10 text-lavender/65 transition hover:bg-white/10 hover:text-cream"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>

            <p className="eyebrow relative pr-8">
              <Sparkles className="mr-1 inline size-3 text-gold" aria-hidden="true" />
              Instalar en tu dispositivo
            </p>
            <h2 id="install-prompt-title" className="display relative mt-1.5 text-2xl text-cream">
              Lleva esta Navidad{" "}
              <span className="italic gold-text">en tu pantalla</span>
            </h2>
            <p className="relative mt-2 text-xs leading-relaxed text-lilac/80">
              Guarda el calendario como app en tu celular o computadora para abrir cada noche en un
              toque, sin buscar el enlace.
            </p>

            {isIos ? (
              <div className="relative mt-3.5 rounded-xl border border-lavender/20 bg-white/[0.04] p-3 text-xs leading-relaxed text-lilac/85">
                <p className="flex items-center gap-2">
                  <Share className="size-3.5 shrink-0 text-gold" aria-hidden="true" />
                  <span>
                    1. Toca el botón <strong className="text-cream">Compartir</strong> en Safari.
                  </span>
                </p>
                <p className="mt-1.5 flex items-center gap-2">
                  <PlusSquare className="size-3.5 shrink-0 text-gold" aria-hidden="true" />
                  <span>
                    2. Elige <strong className="text-cream">“Agregar a pantalla de inicio”</strong>.
                  </span>
                </p>
              </div>
            ) : !canInstallNatively ? (
              <p className="relative mt-3 rounded-xl border border-lavender/20 bg-white/[0.04] p-3 text-[11px] leading-relaxed text-lilac/80">
                Abre el menú de tu navegador (⋮) o el ícono de la barra superior y elige{" "}
                <strong className="text-cream">“Instalar aplicación”</strong> o{" "}
                <strong className="text-cream">“Agregar a la pantalla principal”</strong>.
              </p>
            ) : null}

            <div className="relative mt-4 flex flex-wrap items-center gap-2.5">
              {canInstallNatively ? (
                <button type="button" onClick={install} className="btn btn-gold px-4 py-2 text-[11px]">
                  <Download className="size-3.5" aria-hidden="true" />
                  Instalar ahora
                </button>
              ) : (
                <button type="button" onClick={dismiss} className="btn btn-gold px-4 py-2 text-[11px]">
                  Entendido
                </button>
              )}
              <button
                type="button"
                onClick={dismiss}
                className="rounded-full px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-lavender/65 transition hover:text-cream"
              >
                Ahora no
              </button>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
