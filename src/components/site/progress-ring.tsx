import { cn } from "@/lib/utils";

export function ProgressRing({
  value,
  total,
  size = 128,
  stroke = 7,
  className,
}: {
  value: number;
  total: number;
  size?: number;
  stroke?: number;
  className?: string;
}) {
  const safeTotal = Math.max(total, 1);
  const progress = Math.min(Math.max(value / safeTotal, 0), 1);
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - progress);
  const percentage = Math.round(progress * 100);

  return (
    <div
      className={cn("relative grid place-items-center", className)}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${value} de ${total} días descubiertos, ${percentage}%`}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <defs>
          <linearGradient id="progress-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#e8c878" />
            <stop offset="55%" stopColor="#c8a2e8" />
            <stop offset="100%" stopColor="#7b2cbf" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(200,162,232,.14)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#progress-gradient)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-[stroke-dashoffset] duration-1000 ease-out"
          style={{ filter: "drop-shadow(0 0 6px rgba(200,162,232,.45))" }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <span className="display block text-3xl leading-none text-white">{value}</span>
          <span className="mt-1 block text-[9px] font-bold uppercase tracking-[0.24em] text-lavender/55">
            de {total}
          </span>
        </div>
      </div>
    </div>
  );
}
