"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";

export function LightStick({ 
  activated = false, 
  onActivate,
  size = "md" 
}: {
  activated?: boolean;
  onActivate?: () => void;
  size?: "sm" | "md" | "lg";
}) {
  const [glow, setGlow] = useState(false);
  const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number; delay: number }>>([]);

  const sizeClasses = {
    sm: "size-8",
    md: "size-12",
    lg: "size-16",
  };

  useEffect(() => {
    if (activated && onActivate) {
      onActivate();
      
      // Generate particles
      const newParticles = Array.from({ length: 20 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        delay: i * 0.05,
      }));
      setParticles(newParticles);
      
      // Glow effect
      setGlow(true);
      setTimeout(() => setGlow(false), 2000);
    }
  }, [activated, onActivate]);

  return (
    <div className="relative inline-block">
      <motion.div
        className={"relative " + sizeClasses[size]}
        animate={activated ? "activated" : "inactive"}
        variants={{
          inactive: { scale: 1, rotate: 0 },
          activated: {
            scale: [1, 1.1, 1],
            rotate: [0, 5, 0],
          }}
        }}
      >
        {/* Lightstick body */}
        <motion.div
          className="relative rounded-full bg-gradient-to-r from-[#6D2489] via-[#C8A2E8] to-[#FFD700]"
          animate={{
            boxShadow: glow 
              ? ["0 0 20px #FFD700", "0 0 40px #FFD700", "0 0 20px #FFD700"]
              : "0 0 5px #FFD700",
          }}
          transition={{ duration: 0.5 }}
        >
          {/* Button */}
          <motion.div
            className="absolute -bottom-1 left-1/2 -translate-x-1/2 size-2 rounded-full bg-white"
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
              className="absolute rounded-full bg-[#F2C649] opacity-0"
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