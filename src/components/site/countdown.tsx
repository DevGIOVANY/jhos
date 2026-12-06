"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { countdownParts, type CountdownParts } from "@/lib/dates";
import { cn } from "@/lib/utils";

function Unit({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex min-w-[3.2rem] flex-col items-center rounded-xl border border-white/[0.08] bg-black/20 px-2.5 py-2">
      <span className="display text-2xl leading-none tabular-nums text-white">
        {String(value).padStart(2, "0")}
      </span>
      <span className="mt-1 text-[8px] font-bold uppercase tracking-[0.2em] text-lavender/50">{label}</span>
    </div>
  );
}

export function Countdown({
  target,
  compact = false,
  refreshOnComplete = false,
  className,
}: {
  target: string;
  compact?: boolean;
  refreshOnComplete?: boolean;
  className?: string;
}) {
  const [parts, setParts] = useState<CountdownParts | null>(null);
  const refreshed = useRef(false);
  const router = useRouter();

  useEffect(() => {
    refreshed.current = false;
    const update = () => setParts(countdownParts(target, new Date()));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [target]);

  useEffect(() => {
    if (!parts?.done || !refreshOnComplete || refreshed.current) return;
    refreshed.current = true;
    const timeout = window.setTimeout(() => router.refresh(), 1200);
    return () => window.clearTimeout(timeout);
  }, [parts?.done, refreshOnComplete, router]);

  if (!parts) {
    return (
      <div className={cn("flex items-center gap-2", className)} aria-hidden="true">
        {["Días", "Horas", "Min", "Seg"].map((label) => (
          <div
            key={label}
            className="flex min-w-[3.2rem] flex-col items-center rounded-xl border border-white/[0.08] bg-black/20 px-2.5 py-2"
          >
            <span className="display text-2xl leading-none text-white/40">--</span>
            <span className="mt-1 text-[8px] font-bold uppercase tracking-[0.2em] text-lavender/40">
              {label}
            </span>
          </div>
        ))}
      </div>
    );
  }

  if (parts.done) {
    return (
      <p className={cn("text-sm font-semibold text-gold", className)} role="status">
        ¡La sorpresa ya está disponible!
      </p>
    );
  }

  if (compact) {
    return (
      <span className={cn("text-sm tabular-nums text-lilac/80", className)}>
        {parts.days > 0 ? `${parts.days}d ` : ""}
        {String(parts.hours).padStart(2, "0")}h {String(parts.minutes).padStart(2, "0")}m{" "}
        {String(parts.seconds).padStart(2, "0")}s
      </span>
    );
  }

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)} role="timer" aria-label="Tiempo hasta la próxima sorpresa">
      <Unit value={parts.days} label="Días" />
      <Unit value={parts.hours} label="Horas" />
      <Unit value={parts.minutes} label="Min" />
      <Unit value={parts.seconds} label="Seg" />
    </div>
  );
}
