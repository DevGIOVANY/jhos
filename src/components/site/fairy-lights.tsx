import { cn } from "@/lib/utils";

const BULBS = Array.from({ length: 24 }, (_, index) => {
  const x = 20 + index * 50;
  const y = 18 + Math.sin(index * 0.72) * 9;
  const palette = ["#f0cf7b", "#f3e8ff", "#e06b82", "#d6b8f2", "#64b687"];
  return {
    id: index,
    x,
    y,
    color: palette[index % palette.length] ?? "#f0cf7b",
    delay: (index % 6) * 0.35,
  };
});

export function FairyLights({ className }: { className?: string }) {
  const points = BULBS.map((bulb) => `${bulb.x},${bulb.y}`).join(" ");

  return (
    <div aria-hidden="true" className={cn("pointer-events-none w-full", className)}>
      <svg
        viewBox="0 0 1200 52"
        preserveAspectRatio="none"
        className="h-12 w-full overflow-visible"
        fill="none"
      >
        <polyline
          points={points}
          stroke="rgba(200,162,232,.38)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        {BULBS.map((bulb) => (
          <g key={bulb.id} style={{ opacity: 0.55 + (bulb.id % 3) * 0.15 }}>
            <line
              x1={bulb.x}
              y1={bulb.y}
              x2={bulb.x}
              y2={bulb.y + 5}
              stroke="rgba(233,213,255,.45)"
              strokeWidth="1"
            />
            <circle
              cx={bulb.x}
              cy={bulb.y + 7}
              r="8"
              fill={bulb.color}
              opacity="0.12"
              style={{ animation: `twinkle 4s ease-in-out ${bulb.delay}s infinite` }}
            />
            <circle
              cx={bulb.x}
              cy={bulb.y + 7}
              r="2.6"
              fill={bulb.color}
              style={{
                filter: `drop-shadow(0 0 6px ${bulb.color})`,
                animation: `twinkle 3.4s ease-in-out ${bulb.delay}s infinite`,
              }}
            />
          </g>
        ))}
      </svg>
    </div>
  );
}
