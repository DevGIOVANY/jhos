"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

type Flake = {
  x: number;
  y: number;
  radius: number;
  speed: number;
  drift: number;
  phase: number;
  opacity: number;
  hue: "white" | "lilac" | "gold";
};

function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

export function Snowfall({ density = 1, className }: { density?: number; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const random = createRandom(20261224);

    let width = 0;
    let height = 0;
    let flakes: Flake[] = [];
    let animationFrame = 0;
    let lastTime = 0;
    let paused = false;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const makeFlake = (): Flake => {
      const hueRoll = random();
      return {
        x: random() * width,
        y: random() * height,
        radius: 0.6 + random() * 2.2,
        speed: 6 + random() * 20,
        drift: 6 + random() * 18,
        phase: random() * Math.PI * 2,
        opacity: 0.18 + random() * 0.55,
        hue: hueRoll > 0.88 ? "gold" : hueRoll > 0.68 ? "lilac" : "white",
      };
    };

    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.max(
        18,
        Math.min(180, Math.round(((width * height) / 15000) * density)),
      );
      flakes = Array.from({ length: count }, makeFlake);
      draw(0);
    };

    const draw = (deltaSeconds: number) => {
      context.clearRect(0, 0, width, height);
      for (const flake of flakes) {
        flake.phase += deltaSeconds * 0.7;
        flake.y += flake.speed * deltaSeconds;
        flake.x += Math.sin(flake.phase) * flake.drift * deltaSeconds;

        if (flake.y - flake.radius > height) {
          flake.y = -flake.radius;
          flake.x = random() * width;
        }
        if (flake.x < -10) flake.x = width + 10;
        if (flake.x > width + 10) flake.x = -10;

        const color =
          flake.hue === "gold"
            ? `rgba(232, 200, 120, ${flake.opacity})`
            : flake.hue === "lilac"
              ? `rgba(233, 213, 255, ${flake.opacity})`
              : `rgba(255, 255, 255, ${flake.opacity})`;

        context.beginPath();
        context.fillStyle = color;
        context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        context.fill();
      }
    };

    const frame = (time: number) => {
      if (paused) return;
      const deltaSeconds = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0;
      lastTime = time;
      draw(deltaSeconds);
      animationFrame = window.requestAnimationFrame(frame);
    };

    const handleVisibility = () => {
      paused = document.hidden;
      if (!paused) {
        lastTime = 0;
        animationFrame = window.requestAnimationFrame(frame);
      }
    };

    resize();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", handleVisibility);

    if (!reduceMotion) {
      animationFrame = window.requestAnimationFrame(frame);
    }

    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [density]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn("pointer-events-none h-full w-full", className)}
    />
  );
}
