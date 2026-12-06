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
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

type StarParticle = {
  id: number;
  dx: number;
  dy: number;
  size: number;
  rotate: number;
  delay: number;
  duration: number;
  color: string;
  shape: "four-point" | "five-point" | "spark";
};

export type StarBurstOrigin = {
  id: number;
  x: number;
  y: number;
  intensity: "normal" | "grand";
  particles: StarParticle[];
};

const BURST_COLORS = ["#f0cf7b", "#fdf6e9", "#d6b8f2", "#e06b82", "#ffeaa7"];

function buildParticles(intensity: "normal" | "grand"): StarParticle[] {
  const count = intensity === "grand" ? 44 : 20;
  const maxDist = intensity === "grand" ? 240 : 125;
  const minDist = intensity === "grand" ? 55 : 32;

  return Array.from({ length: count }, (_, index) => {
    const baseAngle = (index / count) * Math.PI * 2;
    const jitterAngle = (Math.random() - 0.5) * 0.45;
    const angle = baseAngle + jitterAngle;
    const distance = minDist + Math.random() * (maxDist - minDist);
    const shapeRoll = index % 5;

    return {
      id: index,
      dx: Math.cos(angle) * distance,
      dy: Math.sin(angle) * distance + (Math.random() * 28 - 8),
      size:
        shapeRoll === 0
          ? 16 + Math.random() * 10
          : shapeRoll === 1 || shapeRoll === 2
            ? 10 + Math.random() * 8
            : 4 + Math.random() * 4,
      rotate: (Math.random() - 0.5) * 320,
      delay: Math.random() * 0.08,
      duration: intensity === "grand" ? 0.62 + Math.random() * 0.34 : 0.45 + Math.random() * 0.25,
      color: BURST_COLORS[index % BURST_COLORS.length] ?? "#f0cf7b",
      shape: shapeRoll === 0 ? "four-point" : shapeRoll <= 2 ? "five-point" : "spark",
    };
  });
}

function StarShape({
  shape,
  size,
  color,
}: {
  shape: StarParticle["shape"];
  size: number;
  color: string;
}) {
  if (shape === "spark") {
    return (
      <span
        className="block rounded-full"
        style={{
          width: size,
          height: size,
          backgroundColor: color,
          boxShadow: `0 0 12px 2px ${color}`,
        }}
      />
    );
  }

  if (shape === "five-point") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill={color}
        style={{ filter: `drop-shadow(0 0 8px ${color})` }}
      >
        <path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z" />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={color}
      style={{ filter: `drop-shadow(0 0 10px ${color})` }}
    >
      <path d="M12 1l2.8 8.2L23 12l-8.2 2.8L12 23l-2.8-8.2L1 12l8.2-2.8L12 1z" />
    </svg>
  );
}

function StarBurstPortal({ bursts }: { bursts: StarBurstOrigin[] }) {
  if (typeof document === "undefined" || bursts.length === 0) return null;

  return createPortal(
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[95] overflow-hidden"
    >
      <AnimatePresence>
        {bursts.map((burst) => (
          <div
            key={burst.id}
            className="absolute"
            style={{ left: burst.x, top: burst.y }}
          >
            {/* Destello central */}
            <motion.span
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-cream"
              initial={{ width: 12, height: 12, opacity: 0.95 }}
              animate={{
                width: burst.intensity === "grand" ? 115 : 65,
                height: burst.intensity === "grand" ? 115 : 65,
                opacity: 0,
              }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              style={{
                boxShadow: "0 0 50px 16px rgba(240, 207, 123, 0.78)",
              }}
            />

            {/* Onda expansiva dorada */}
            <motion.span
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-gold/80"
              initial={{ width: 16, height: 16, opacity: 0.9 }}
              animate={{
                width: burst.intensity === "grand" ? 260 : 150,
                height: burst.intensity === "grand" ? 260 : 150,
                opacity: 0,
              }}
              transition={{ duration: 0.58, ease: [0.16, 1, 0.3, 1] }}
              style={{
                boxShadow: "0 0 24px rgba(214, 184, 242, 0.55)",
              }}
            />

            {/* Estrellas explosivas */}
            {burst.particles.map((particle) => (
              <motion.span
                key={particle.id}
                className="absolute -translate-x-1/2 -translate-y-1/2"
                initial={{ x: 0, y: 0, scale: 0.25, opacity: 1, rotate: 0 }}
                animate={{
                  x: particle.dx,
                  y: particle.dy,
                  scale: [0.35, 1.25, 0.75, 0],
                  opacity: [1, 1, 0.85, 0],
                  rotate: particle.rotate,
                }}
                transition={{
                  duration: particle.duration,
                  delay: particle.delay,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                <StarShape
                  shape={particle.shape}
                  size={particle.size}
                  color={particle.color}
                />
              </motion.span>
            ))}
          </div>
        ))}
      </AnimatePresence>
    </div>,
    document.body,
  );
}

type StarBurstContextValue = {
  reduceMotion: boolean;
  trigger: (x: number, y: number, intensity?: "normal" | "grand") => void;
  triggerFromEvent: (
    event: { clientX: number; clientY: number; currentTarget: HTMLElement },
    intensity?: "normal" | "grand",
  ) => void;
};

const StarBurstContext = createContext<StarBurstContextValue>({
  reduceMotion: false,
  trigger: () => {},
  triggerFromEvent: () => {},
});

export function StarBurstProvider({ children }: { children: React.ReactNode }) {
  const [bursts, setBursts] = useState<StarBurstOrigin[]>([]);
  const reduceMotion = Boolean(useReducedMotion());
  const timersRef = useRef<number[]>([]);
  const nextIdRef = useRef(1);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  const trigger = useCallback(
    (x: number, y: number, intensity: "normal" | "grand" = "grand") => {
      if (reduceMotion) return;
      const id = nextIdRef.current++;
      const particles = buildParticles(intensity);
      setBursts((prev) => [...prev, { id, x, y, intensity, particles }]);

      const cleanupTimer = window.setTimeout(() => {
        setBursts((prev) => prev.filter((item) => item.id !== id));
      }, 1100);
      timersRef.current.push(cleanupTimer);
    },
    [reduceMotion],
  );

  const triggerFromEvent = useCallback(
    (
      event: { clientX: number; clientY: number; currentTarget: HTMLElement },
      intensity: "normal" | "grand" = "grand",
    ) => {
      if (event.clientX > 0 || event.clientY > 0) {
        trigger(event.clientX, event.clientY, intensity);
        return;
      }
      const rect = event.currentTarget.getBoundingClientRect();
      trigger(rect.left + rect.width / 2, rect.top + rect.height / 2, intensity);
    },
    [trigger],
  );

  const value = useMemo(
    () => ({ reduceMotion, trigger, triggerFromEvent }),
    [reduceMotion, trigger, triggerFromEvent],
  );

  return (
    <StarBurstContext.Provider value={value}>
      {children}
      <StarBurstPortal bursts={bursts} />
    </StarBurstContext.Provider>
  );
}

export function useStarBurst() {
  return useContext(StarBurstContext);
}
