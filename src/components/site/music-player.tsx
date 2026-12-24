"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Music2,
  Pause,
  Play,
  Shuffle,
  SkipBack,
  SkipForward,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";

import { cn } from "@/lib/utils";

type BtsTrack = {
  id: string;
  title: string;
  artist: string;
  youtubeId: string;
  note: string;
};

const BTS_TRACKS: readonly BtsTrack[] = [
  {
    id: "christmas-tree",
    title: "Christmas Tree",
    artist: "V (BTS)",
    youtubeId: "lj8TV9q59P4",
    note: "Cálida y navideña",
  },
  {
    id: "spring-day",
    title: "Spring Day (봄날)",
    artist: "BTS",
    youtubeId: "xEeFrLSkMm8",
    note: "Clásico ARMY",
  },
  {
    id: "winter-bear",
    title: "Winter Bear",
    artist: "V (BTS)",
    youtubeId: "pk7ESz6vtyA",
    note: "Suave para la noche",
  },
  {
    id: "permission-to-dance",
    title: "Permission to Dance",
    artist: "BTS",
    youtubeId: "CuklIb9d3fI",
    note: "Energía y alegría",
  },
  {
    id: "dynamite",
    title: "Dynamite",
    artist: "BTS",
    youtubeId: "gdZLi9oWNZg",
    note: "Brillo retro",
  },
  {
    id: "butter",
    title: "Butter",
    artist: "BTS",
    youtubeId: "WMweEpGlu_U",
    note: "Ritmo dorado",
  },
  {
    id: "boy-with-luv",
    title: "Boy With Luv",
    artist: "BTS",
    youtubeId: "XsX3ATc3FbA",
    note: "Dulce y alegre",
  },
];

// Melodía de cajita musical navideña (fallback offline sin dependencias)
const MUSIC_BOX_NOTES: readonly number[] = [
  659.25, 783.99, 880.0, 783.99, 659.25, 523.25, 587.33, 659.25,
  698.46, 880.0, 1046.5, 880.0, 783.99, 659.25, 587.33, 523.25,
];

type PlayMode = "musicbox" | "youtube";

type MusicContextValue = {
  suppressed: boolean;
  acquireSuppression: () => void;
  releaseSuppression: () => void;
  pauseForActiveMedia: () => void;
};

const MusicContext = createContext<MusicContextValue>({
  suppressed: false,
  acquireSuppression: () => {},
  releaseSuppression: () => {},
  pauseForActiveMedia: () => {},
});

export function useBackgroundMusic() {
  return useContext(MusicContext);
}

export function MusicProvider({ children }: { children: React.ReactNode }) {
  const [suppressCount, setSuppressCount] = useState(0);
  const [manualOverride, setManualOverride] = useState(false);

  const acquireSuppression = useCallback(() => {
    setSuppressCount((count) => count + 1);
    setManualOverride(false);
  }, []);

  const releaseSuppression = useCallback(() => {
    setSuppressCount((count) => Math.max(0, count - 1));
    setManualOverride(false);
  }, []);

  const pauseForActiveMedia = useCallback(() => {
    setManualOverride(false);
  }, []);

  const suppressed = suppressCount > 0 && !manualOverride;

  const value = useMemo(
    () => ({
      suppressed,
      acquireSuppression,
      releaseSuppression,
      pauseForActiveMedia,
      setManualOverride,
    }),
    [acquireSuppression, pauseForActiveMedia, releaseSuppression, suppressed],
  );

  return (
    <InternalMusicContext.Provider value={value}>
      <MusicContext.Provider
        value={{ suppressed, acquireSuppression, releaseSuppression, pauseForActiveMedia }}
      >
        {children}
      </MusicContext.Provider>
    </InternalMusicContext.Provider>
  );
}

const InternalMusicContext = createContext<
  (MusicContextValue & { setManualOverride: (value: boolean) => void }) | null
>(null);

export function BackgroundAudioSuppressor({ active }: { active: boolean }) {
  const { acquireSuppression, releaseSuppression } = useBackgroundMusic();

  useEffect(() => {
    if (!active) return;
    acquireSuppression();
    return () => {
      releaseSuppression();
    };
  }, [acquireSuppression, active, releaseSuppression]);

  return null;
}

function createShuffledQueue(excludeIndex: number): number[] {
  const indices = BTS_TRACKS.map((_, i) => i).filter((i) => i !== excludeIndex);
  for (let i = indices.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j]!, indices[i]!];
  }
  return indices;
}

export function MusicPlayer() {
  const musicControl = useContext(InternalMusicContext);
  const suppressed = musicControl?.suppressed ?? false;

  const [ready, setReady] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [mode, setMode] = useState<PlayMode>("youtube");
  const [trackIndex, setTrackIndex] = useState(0);
  const [shuffle, setShuffle] = useState(true);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(false);
  const [ytActive, setYtActive] = useState(false);
  const [initialAutoplay, setInitialAutoplay] = useState(true);
  const reduceMotion = useReducedMotion();

  const effectivePlaying = playing && !suppressed;

  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const historyRef = useRef<number[]>([]);
  const shuffleQueueRef = useRef<number[]>([]);
  const ytPlayingRef = useRef(false);
  const consecutiveErrorsRef = useRef(0);
  const trackIndexRef = useRef(0);
  const shuffleRef = useRef(true);
  const effectivePlayingRef = useRef(effectivePlaying);
  const suppressedRef = useRef(suppressed);
  const modeRef = useRef<PlayMode>("youtube");
  const mutedRef = useRef(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const noteTimerRef = useRef<number | null>(null);
  const stepRef = useRef(0);

  const track = BTS_TRACKS[trackIndex] ?? BTS_TRACKS[0]!;

  useEffect(() => {
    trackIndexRef.current = trackIndex;
  }, [trackIndex]);

  useEffect(() => {
    shuffleRef.current = shuffle;
  }, [shuffle]);

  useEffect(() => {
    effectivePlayingRef.current = effectivePlaying;
  }, [effectivePlaying]);

  useEffect(() => {
    suppressedRef.current = suppressed;
  }, [suppressed]);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  // Selección aleatoria inicial solo en el cliente para evitar mismatch de hidratación
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const initial = Math.floor(Math.random() * BTS_TRACKS.length);
      shuffleQueueRef.current = createShuffledQueue(initial);
      trackIndexRef.current = initial;
      setTrackIndex(initial);
      setInitialAutoplay(!suppressedRef.current);
      setReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const postYouTubeCommand = useCallback((func: string, args: unknown[] = []) => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage(
      JSON.stringify({ event: "command", func, args }),
      "https://www.youtube-nocookie.com",
    );
  }, []);

  const advanceTrack = useCallback((direction: "next" | "prev" = "next") => {
    const current = trackIndexRef.current;

    if (direction === "prev") {
      const previousIndex = historyRef.current.pop();
      if (previousIndex !== undefined) {
        setTrackIndex(previousIndex);
      } else {
        setTrackIndex((current - 1 + BTS_TRACKS.length) % BTS_TRACKS.length);
      }
      setPlaying(true);
      return;
    }

    historyRef.current = [...historyRef.current.slice(-14), current];

    if (shuffleRef.current) {
      if (shuffleQueueRef.current.length === 0) {
        shuffleQueueRef.current = createShuffledQueue(current);
      }
      const next = shuffleQueueRef.current.shift() ?? 0;
      setTrackIndex(next);
    } else {
      setTrackIndex((current + 1) % BTS_TRACKS.length);
    }
    setPlaying(true);
  }, []);

  // Escucha mensajes de YouTube IFrame API (fin de canción, reproducción real y errores)
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (
        event.origin !== "https://www.youtube-nocookie.com" &&
        event.origin !== "https://www.youtube.com"
      ) {
        return;
      }

      let data: unknown = event.data;
      if (typeof data === "string") {
        try {
          data = JSON.parse(data);
        } catch {
          return;
        }
      }
      if (!data || typeof data !== "object") return;
      const payload = data as {
        event?: string;
        info?: number | { playerState?: number };
      };

      if (payload.event === "onError") {
        consecutiveErrorsRef.current += 1;
        if (consecutiveErrorsRef.current >= BTS_TRACKS.length) {
          setMode("musicbox");
          return;
        }
        advanceTrack("next");
        return;
      }

      let playerState: number | undefined;
      if (payload.event === "onStateChange" && typeof payload.info === "number") {
        playerState = payload.info;
      } else if (
        payload.event === "infoDelivery" &&
        payload.info &&
        typeof payload.info === "object" &&
        typeof payload.info.playerState === "number"
      ) {
        playerState = payload.info.playerState;
      }

      if (playerState === undefined) return;

      if (playerState === 1) {
        consecutiveErrorsRef.current = 0;
        if (!effectivePlayingRef.current) {
          ytPlayingRef.current = false;
          setYtActive(false);
          postYouTubeCommand("pauseVideo");
          return;
        }
        ytPlayingRef.current = true;
        setYtActive(true);
      } else if (playerState === 2 || playerState === -1 || playerState === 5) {
        ytPlayingRef.current = false;
        setYtActive(false);
      } else if (playerState === 0) {
        ytPlayingRef.current = false;
        setYtActive(false);
        if (effectivePlayingRef.current) {
          advanceTrack("next");
        }
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [advanceTrack, postYouTubeCommand]);

  // Desbloquea el audio automático al primer toque/clic/tecla si el navegador lo bloqueó al cargar
  useEffect(() => {
    if (!ready) return;

    const unlock = () => {
      if (!effectivePlayingRef.current) return;
      if (modeRef.current === "youtube") {
        if (!ytPlayingRef.current) {
          if (!mutedRef.current) postYouTubeCommand("unMute");
          postYouTubeCommand("playVideo");
        }
      } else if (audioCtxRef.current?.state === "suspended") {
        void audioCtxRef.current.resume();
      }
    };

    window.addEventListener("pointerdown", unlock, { capture: true, passive: true });
    window.addEventListener("keydown", unlock, { capture: true, passive: true });

    return () => {
      window.removeEventListener("pointerdown", unlock, { capture: true });
      window.removeEventListener("keydown", unlock, { capture: true });
    };
  }, [postYouTubeCommand, ready]);

  // Sincroniza play/pause y mute en YouTube cuando cambia el estado o entra en un día con audio
  useEffect(() => {
    if (!ready || mode !== "youtube") return;
    if (effectivePlaying) {
      if (!muted) postYouTubeCommand("unMute");
      postYouTubeCommand("playVideo");
    } else {
      postYouTubeCommand("pauseVideo");
    }
  }, [effectivePlaying, mode, muted, postYouTubeCommand, ready]);

  useEffect(() => {
    if (!ready || mode !== "youtube") return;
    postYouTubeCommand(muted ? "mute" : "unMute");
  }, [mode, muted, postYouTubeCommand, ready]);

  // Cajita musical Web Audio API (modo alternativo/fallback)
  const stopMusicBox = useCallback(() => {
    if (noteTimerRef.current !== null) {
      window.clearInterval(noteTimerRef.current);
      noteTimerRef.current = null;
    }
  }, []);

  const playBellNote = useCallback((freq: number) => {
    const ctx = audioCtxRef.current;
    const master = masterGainRef.current;
    if (!ctx || !master) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const env = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    harmonic.type = "triangle";
    harmonic.frequency.setValueAtTime(freq * 2, now);

    const harmonicGain = ctx.createGain();
    harmonicGain.gain.setValueAtTime(0.14, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(0.18, now + 0.03);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);

    osc.connect(env);
    harmonic.connect(harmonicGain);
    harmonicGain.connect(env);
    env.connect(master);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + 1.5);
    harmonic.stop(now + 1.5);
  }, []);

  const startMusicBox = useCallback(() => {
    stopMusicBox();
    const AudioCtx =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === "suspended") {
      void ctx.resume();
    }
    if (!masterGainRef.current) {
      const master = ctx.createGain();
      master.gain.value = mutedRef.current ? 0 : 0.45;
      master.connect(ctx.destination);
      masterGainRef.current = master;
    }

    const triggerNote = () => {
      const note = MUSIC_BOX_NOTES[stepRef.current % MUSIC_BOX_NOTES.length] ?? 659.25;
      stepRef.current += 1;
      playBellNote(note);
    };

    triggerNote();
    noteTimerRef.current = window.setInterval(triggerNote, 620);
  }, [playBellNote, stopMusicBox]);

  useEffect(() => {
    if (masterGainRef.current && audioCtxRef.current) {
      masterGainRef.current.gain.setTargetAtTime(
        muted ? 0 : 0.45,
        audioCtxRef.current.currentTime,
        0.05,
      );
    }
  }, [muted]);

  useEffect(() => {
    if (ready && effectivePlaying && mode === "musicbox") {
      startMusicBox();
    } else {
      stopMusicBox();
    }
    return () => {
      stopMusicBox();
    };
  }, [effectivePlaying, mode, ready, startMusicBox, stopMusicBox]);

  useEffect(() => {
    return () => {
      stopMusicBox();
      if (audioCtxRef.current) {
        void audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
    };
  }, [stopMusicBox]);

  const handleIframeLoad = () => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage(
      JSON.stringify({ event: "listening", id: 1, channel: "widget" }),
      "https://www.youtube-nocookie.com",
    );
    postYouTubeCommand("addEventListener", ["onStateChange"]);
    postYouTubeCommand("addEventListener", ["onError"]);
    if (effectivePlayingRef.current) {
      if (!mutedRef.current) postYouTubeCommand("unMute");
      postYouTubeCommand("playVideo");
    } else {
      postYouTubeCommand("pauseVideo");
    }
  };

  const togglePlay = () => {
    if (suppressed) {
      musicControl?.setManualOverride(true);
      setPlaying(true);
      return;
    }
    setPlaying((prev) => !prev);
  };

  const youtubeSrc = `https://www.youtube-nocookie.com/embed/${track.youtubeId}?autoplay=${initialAutoplay ? 1 : 0}&enablejsapi=1&rel=0&modestbranding=1&playsinline=1`;

  return (
    <div className="fixed bottom-4 left-4 z-[60] max-w-[calc(100vw-2rem)] sm:bottom-6 sm:left-6">
      <AnimatePresence>
        {expanded && (
          <motion.section
            key="music-panel"
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: reduceMotion ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Reproductor automático de música BTS"
            className="glass-deep mb-2.5 w-[19.5rem] overflow-hidden rounded-2xl border border-lavender/25 p-4 shadow-card sm:w-80"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="eyebrow flex items-center gap-1.5">
                <Sparkles className="size-3 text-gold" aria-hidden="true" />
                Música BTS
              </p>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShuffle((prev) => !prev)}
                  aria-pressed={shuffle}
                  aria-label={shuffle ? "Desactivar modo aleatorio" : "Activar modo aleatorio"}
                  title={shuffle ? "Aleatorio activado" : "Aleatorio desactivado"}
                  className={cn(
                    "grid size-7 place-items-center rounded-full border transition",
                    shuffle
                      ? "border-gold/50 bg-gold/15 text-gold"
                      : "border-white/10 text-lavender/60 hover:bg-white/10 hover:text-cream",
                  )}
                >
                  <Shuffle className="size-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setMuted((prev) => !prev)}
                  aria-label={muted ? "Activar sonido" : "Silenciar"}
                  className="grid size-7 place-items-center rounded-full border border-white/10 text-lavender/75 transition hover:bg-white/10 hover:text-cream"
                >
                  {muted ? <VolumeX className="size-3.5" /> : <Volume2 className="size-3.5" />}
                </button>
              </div>
            </div>

            {suppressed && (
              <p className="mt-2.5 rounded-xl border border-gold/25 bg-gold/[0.08] px-3 py-2 text-[11px] leading-snug text-gold/90">
                En pausa automática porque este día incluye video o música propia.
              </p>
            )}

            <div className="mt-3 grid grid-cols-2 gap-1.5 rounded-xl bg-black/25 p-1">
              <button
                type="button"
                onClick={() => {
                  musicControl?.setManualOverride(true);
                  setMode("youtube");
                  setPlaying(true);
                }}
                className={cn(
                  "rounded-lg px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] transition",
                  mode === "youtube"
                    ? "bg-purple/50 text-cream shadow-sm"
                    : "text-lavender/60 hover:text-cream",
                )}
              >
                BTS Oficial
              </button>
              <button
                type="button"
                onClick={() => {
                  musicControl?.setManualOverride(true);
                  setMode("musicbox");
                  setPlaying(true);
                }}
                className={cn(
                  "rounded-lg px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] transition",
                  mode === "musicbox"
                    ? "bg-purple/50 text-cream shadow-sm"
                    : "text-lavender/60 hover:text-cream",
                )}
              >
                Cajita Navidad
              </button>
            </div>

            {mode === "youtube" ? (
              <div className="mt-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-cream">{track.title}</p>
                    <p className="truncate text-[11px] text-lavender/70">
                      {track.artist} · {track.note}
                    </p>
                  </div>
                  <a
                    href={`https://www.youtube.com/watch?v=${track.youtubeId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Abrir ${track.title} en YouTube`}
                    className="grid size-7 shrink-0 place-items-center rounded-full border border-white/10 text-lavender/70 transition hover:border-gold/40 hover:text-gold"
                  >
                    <ExternalLink className="size-3.5" aria-hidden="true" />
                  </a>
                </div>

                <div className="mt-3 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      musicControl?.setManualOverride(true);
                      setMode("youtube");
                      advanceTrack("prev");
                    }}
                    aria-label="Canción anterior"
                    className="grid size-8 place-items-center rounded-full border border-white/10 text-lavender/80 transition hover:bg-white/10 hover:text-cream"
                  >
                    <SkipBack className="size-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={effectivePlaying ? "Pausar música" : "Reproducir música"}
                    className="grid size-10 place-items-center rounded-full border border-gold/45 bg-gradient-to-br from-purple to-deep text-gold shadow-gold transition hover:scale-105"
                  >
                    {effectivePlaying ? (
                      <Pause className="size-4" aria-hidden="true" />
                    ) : (
                      <Play className="size-4 translate-x-0.5" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      musicControl?.setManualOverride(true);
                      setMode("youtube");
                      advanceTrack("next");
                    }}
                    aria-label="Siguiente canción aleatoria"
                    className="grid size-8 place-items-center rounded-full border border-white/10 text-lavender/80 transition hover:bg-white/10 hover:text-cream"
                  >
                    <SkipForward className="size-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-1.5">
                  {BTS_TRACKS.map((item, index) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        musicControl?.setManualOverride(true);
                        historyRef.current = [...historyRef.current.slice(-14), trackIndex];
                        setTrackIndex(index);
                        setPlaying(true);
                      }}
                      className={cn(
                        "truncate rounded-lg border px-2 py-1.5 text-left text-[10px] transition",
                        index === trackIndex
                          ? "border-gold/45 bg-gold/10 text-gold"
                          : "border-white/[0.08] bg-white/[0.02] text-lavender/70 hover:border-lavender/30 hover:text-cream",
                      )}
                    >
                      {item.title}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mt-3 rounded-xl border border-lavender/15 bg-white/[0.03] p-3 text-center">
                <p className="display text-lg text-cream">Cajita musical de invierno</p>
                <p className="mt-1 text-[11px] leading-relaxed text-lavender/75">
                  Campanitas suaves de Navidad sin depender de conexión ni YouTube.
                </p>
                <button
                  type="button"
                  onClick={togglePlay}
                  className="btn btn-gold mt-3 px-4 py-1.5 text-[10px]"
                >
                  {effectivePlaying ? (
                    <>
                      <Pause className="size-3.5" aria-hidden="true" /> Pausar melodía
                    </>
                  ) : (
                    <>
                      <Play className="size-3.5" aria-hidden="true" /> Escuchar melodía
                    </>
                  )}
                </button>
              </div>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      {/* Iframe montado dentro del viewport para reproducción continua automática y aleatoria */}
      {ready && mode === "youtube" && (
        <div
          className={cn(
            "overflow-hidden rounded-xl border border-white/10 bg-black/70 transition-all",
            expanded
              ? "mb-2.5 h-36 w-[19.5rem] sm:w-80"
              : "pointer-events-none fixed bottom-0 left-0 h-[112px] w-[200px] opacity-0",
          )}
        >
          <iframe
            ref={iframeRef}
            key={track.youtubeId}
            src={youtubeSrc}
            onLoad={handleIframeLoad}
            title={`Reproductor BTS: ${track.title}`}
            className="h-full w-full"
            allow="autoplay; encrypted-media; picture-in-picture"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
      )}

      <div className="glass-deep inline-flex items-center gap-1.5 rounded-full border border-lavender/30 p-1.5 pr-3 shadow-card">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={effectivePlaying ? "Pausar música de fondo" : "Reproducir música BTS de fondo"}
          className={cn(
            "grid size-8 place-items-center rounded-full border transition",
            effectivePlaying
              ? "border-gold/55 bg-gold/20 text-gold shadow-gold"
              : "border-lavender/30 bg-purple/40 text-cream hover:border-gold/50",
          )}
        >
          {effectivePlaying ? (
            <Pause className="size-3.5" aria-hidden="true" />
          ) : (
            <Music2 className="size-3.5" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="flex items-center gap-2 text-left"
        >
          <span className="max-w-[9.5rem] truncate text-[11px] font-semibold text-cream sm:max-w-[11.5rem]">
            {suppressed
              ? "En pausa · audio del día"
              : mode === "musicbox"
                ? effectivePlaying
                  ? "Cajita navideña ♪"
                  : "Música navideña"
                : effectivePlaying
                  ? ytActive
                    ? `${track.title} ♪`
                    : `${track.title} · listo`
                  : "Música en pausa"}
          </span>
          {shuffle && mode === "youtube" && !suppressed && (
            <Shuffle className="size-3 shrink-0 text-gold/80" aria-hidden="true" />
          )}
          {expanded ? (
            <ChevronDown className="size-3.5 text-lavender/70" aria-hidden="true" />
          ) : (
            <ChevronUp className="size-3.5 text-lavender/70" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
}
