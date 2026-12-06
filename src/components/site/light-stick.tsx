"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";

type Particle = {
  id: number;
  x: number;
  y: number;
  delay: number;
};

export function LightStick({
  activated = false,
  onActivate,
  size = "md",
}: {
  activated?: boolean;
  onActivate?: () => void;
  size?: "sm" | "md" | "lg";
}) {
  const [glow, setGlow] = useState(false);
  const [particles, setParticles] = useState<Particle[]>([]);

  const sizeClasses = {
    sm: "size-8",
    md: "size-12",
    lg: "size-16",
  };

  useEffect(() => {
    if (!activated) return;

    onActivate?.();

    const startTimer = window.setTimeout(() => {
      setParticles(
        Array.from({ length: 20 }, (_, index) => ({
          id: index,
          x: Math.random() * 100,
          y: Math.random() * 100,
          delay: index * 0.05,
        })),
      );
      setGlow(true);
    }, 0);

    const endTimer = window.setTimeout(() => {
      setGlow(false);
    }, 2000);

    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(endTimer);
    };
  }, [activated, onActivate]);

  return (
    <div className="relative inline-block">
      <motion.div
        className={`relative ${sizeClasses[size]}`}
        animate={activated ? "activated" : "inactive"}
        variants={{
          inactive: { scale: 1, rotate: 0 },
          activated: {
            scale: [1, 1.1, 1],
            rotate: [0, 5, 0],
          },
        }}
      >
        {/* Lightstick body */}
        <motion.div
          className="relative size-full rounded-full bg-gradient-to-r from-[#6D2489] via-[#C8A2E8] to-[#E8C878]"
          animate={{
            boxShadow: glow
              ? ["0 0 20px #E8C878", "0 0 40px #E8C878", "0 0 20px #E8C878"]
              : "0 0 5px #E8C878",
          }}
          transition={{ duration: 0.5 }}
        >
          {/* Button */}
          <motion.div
            className="absolute -bottom-1 left-1/2 size-2 -translate-x-1/2 rounded-full bg-white"
            animate={{
              opacity: [1, 0.5, 1],
              scale: [1, 0.7, 1],
            }}
            transition={{
              duration: 0.3,
              repeat: activated ? Infinity : 0,
              repeatDelay: 0.5,
            }}
          />
        </motion.div>

        {/* Particles */}
        <AnimatePresence>
          {particles.map((particle) => (
            <motion.div
              key={particle.id}
              className="absolute rounded-full bg-[#E8C878] opacity-0"
              style={{
                left: `${particle.x}%`,
                top: `${particle.y}%`,
                width: size === "lg" ? 20 : size === "md" ? 12 : 8,
                height: size === "lg" ? 20 : size === "md" ? 12 : 8,
              }}
              initial={activated ? { opacity: 0, scale: 0 } : { opacity: 0 }}
              animate={{
                opacity: [0, 0.8, 0],
                scale: [0, 1, 0],
              }}
              exit={{ opacity: 0, scale: 0 }}
              transition={{
                duration: 1.5,
                delay: particle.delay,
                ease: "easeOut",
              }}
            />
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
