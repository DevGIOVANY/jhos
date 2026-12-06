import { cn } from "@/lib/utils";

function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

const random = createRandom(24122026);

const stars = Array.from({ length: 84 }, (_, index) => ({
  id: index,
  left: Number((random() * 100).toFixed(3)),
  top: Number((random() * 100).toFixed(3)),
  size: Number((0.8 + random() * 1.9).toFixed(2)),
  delay: Number((random() * 6).toFixed(2)),
  duration: Number((3 + random() * 5).toFixed(2)),
  gold: random() > 0.82,
}));

export function StarField({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
    >
      {stars.map((star) => (
        <span
          key={star.id}
          className="star"
          style={{
            left: `${star.left}%`,
            top: `${star.top}%`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            background: star.gold ? "#e8c878" : "#ffffff",
            boxShadow: star.gold
              ? "0 0 10px 1px rgba(232,200,120,.8)"
              : "0 0 10px 1px rgba(233,213,255,.75)",
            ["--twinkle-delay" as string]: `${star.delay}s`,
            ["--twinkle-duration" as string]: `${star.duration}s`,
          }}
        />
      ))}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_-20%,rgba(200,162,232,.12),transparent_55%)]" />
    </div>
  );
}
