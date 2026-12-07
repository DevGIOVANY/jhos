import type { FlipCardTheme } from "@/lib/types";

function ArmyScene() {
  return (
    <svg viewBox="0 0 280 130" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden="true">
      <defs>
        <radialGradient id="army-glow" cx="50%" cy="48%" r="50%">
          <stop offset="0%" stopColor="#d6b8f2" stopOpacity="0.55" />
          <stop offset="45%" stopColor="#7b2cbf" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#160d25" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="army-handle" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3b1d5e" />
          <stop offset="100%" stopColor="#160d25" />
        </linearGradient>
      </defs>
      <rect width="280" height="130" fill="url(#army-glow)" />
      {/* Concert spotlights */}
      <path d="M35 0 L125 130 L85 130 L10 0 Z" fill="#c8a2e8" opacity="0.08" />
      <path d="M245 0 L155 130 L195 130 L270 0 Z" fill="#f0cf7b" opacity="0.08" />
      {/* Floating stars and hearts */}
      <path d="M58 34 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5-6 -6-2.5 6-2.5z" fill="#f0cf7b" opacity="0.9" />
      <path d="M222 28 l2 4.5 4.5 2 -4.5 2 -2 4.5 -2-4.5 -4.5-2 4.5-2z" fill="#f3e8ff" opacity="0.85" />
      <path
        d="M78 88 c0-4 5-6.5 8-3 c3-3.5 8-1 8 3 c0 4.5-8 9.5-8 9.5 s-8-5-8-9.5z"
        fill="#e06b82"
        opacity="0.8"
      />
      <path
        d="M195 78 c0-3.2 4-5.2 6.5-2.4 c2.5-2.8 6.5-0.8 6.5 2.4 c0 3.6-6.5 7.6-6.5 7.6 s-6.5-4-6.5-7.6z"
        fill="#d6b8f2"
        opacity="0.85"
      />
      {/* Lightstick */}
      <circle cx="140" cy="48" r="24" fill="#f3e8ff" opacity="0.16" />
      <circle cx="140" cy="48" r="18" fill="#d6b8f2" stroke="#f0cf7b" strokeWidth="1.5" />
      <circle cx="140" cy="48" r="10" fill="#ffffff" opacity="0.55" />
      <rect x="131" y="64" width="18" height="7" rx="3" fill="#f0cf7b" />
      <rect x="134" y="71" width="12" height="36" rx="5" fill="url(#army-handle)" stroke="#d6b8f2" strokeOpacity="0.45" />
      <circle cx="140" cy="84" r="2.2" fill="#f0cf7b" />
    </svg>
  );
}

function CaporalScene() {
  return (
    <svg viewBox="0 0 280 130" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden="true">
      <defs>
        <radialGradient id="caporal-glow" cx="50%" cy="55%" r="55%">
          <stop offset="0%" stopColor="#f0cf7b" stopOpacity="0.32" />
          <stop offset="55%" stopColor="#e06b82" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#160d25" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="280" height="130" fill="url(#caporal-glow)" />
      {/* Dynamic rhythmic arcs */}
      <path d="M28 96 Q 90 48, 140 82 T 252 52" fill="none" stroke="#f0cf7b" strokeOpacity="0.35" strokeWidth="1.8" strokeDasharray="4 4" />
      <path d="M40 108 Q 112 64, 174 96 T 246 74" fill="none" stroke="#e06b82" strokeOpacity="0.4" strokeWidth="1.5" />
      {/* Stylized Caporal Hat with plumes & ribbon */}
      <path d="M168 38 C 194 22, 214 34, 206 54" fill="none" stroke="#e06b82" strokeWidth="4" strokeLinecap="round" opacity="0.85" />
      <path d="M166 42 C 198 34, 218 46, 208 62" fill="none" stroke="#f0cf7b" strokeWidth="3" strokeLinecap="round" opacity="0.85" />
      <path d="M104 66 L112 38 C 115 32, 165 32, 168 38 L176 66 Z" fill="#2e174b" stroke="#f0cf7b" strokeWidth="1.6" />
      <rect x="106" y="57" width="68" height="8" rx="3" fill="#e06b82" />
      <ellipse cx="140" cy="68" rx="54" ry="11" fill="#431d6b" stroke="#f0cf7b" strokeWidth="1.6" />
      {/* Golden cascabeles (bells) */}
      <circle cx="88" cy="94" r="6" fill="#f0cf7b" />
      <circle cx="104" cy="102" r="5" fill="#d6b8f2" />
      <circle cx="192" cy="94" r="6" fill="#f0cf7b" />
      <circle cx="176" cy="102" r="5" fill="#e06b82" />
      <path d="M64 36 l2 5 5 2 -5 2 -2 5 -2-5 -5-2 5-2z" fill="#f0cf7b" />
    </svg>
  );
}

function AdventurerScene() {
  return (
    <svg viewBox="0 0 280 130" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden="true">
      <defs>
        <radialGradient id="adv-glow" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#64b687" stopOpacity="0.22" />
          <stop offset="50%" stopColor="#7b2cbf" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#160d25" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="280" height="130" fill="url(#adv-glow)" />
      {/* Open book */}
      <path d="M74 96 C 95 86, 122 86, 140 94 L140 50 C 122 42, 95 42, 74 52 Z" fill="#2e174b" stroke="#d6b8f2" strokeWidth="1.4" />
      <path d="M206 96 C 185 86, 158 86, 140 94 L140 50 C 158 42, 185 42, 206 52 Z" fill="#24123c" stroke="#d6b8f2" strokeWidth="1.4" />
      <line x1="88" y1="62" x2="126" y2="59" stroke="#f0cf7b" strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" />
      <line x1="88" y1="72" x2="124" y2="69" stroke="#d6b8f2" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
      <line x1="154" y1="59" x2="192" y2="62" stroke="#f0cf7b" strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" />
      <line x1="156" y1="69" x2="192" y2="72" stroke="#d6b8f2" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
      {/* Headphones arch above book */}
      <path d="M108 42 A 32 32 0 0 1 172 42" fill="none" stroke="#f0cf7b" strokeWidth="3.2" strokeLinecap="round" />
      <rect x="101" y="38" width="10" height="18" rx="5" fill="#d6b8f2" />
      <rect x="169" y="38" width="10" height="18" rx="5" fill="#d6b8f2" />
      {/* Language / learning spark */}
      <g fill="#fdf6e9" fontSize="11" fontWeight="700" fontFamily="sans-serif" opacity="0.85">
        <text x="48" y="40">Aa</text>
        <text x="214" y="42">EN</text>
      </g>
      <path d="M224 82 l2 4.5 4.5 2 -4.5 2 -2 4.5 -2-4.5 -4.5-2 4.5-2z" fill="#f0cf7b" />
    </svg>
  );
}

function DreamerScene() {
  return (
    <svg viewBox="0 0 280 130" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden="true">
      <defs>
        <radialGradient id="dream-glow" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#d6b8f2" stopOpacity="0.34" />
          <stop offset="55%" stopColor="#7b2cbf" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#160d25" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="280" height="130" fill="url(#dream-glow)" />
      {/* Crescent moon */}
      <path
        d="M150 26 A 26 26 0 1 0 176 62 A 20 20 0 1 1 150 26 Z"
        fill="#f0cf7b"
        opacity="0.92"
      />
      {/* Shooting star trail */}
      <path d="M52 88 Q 112 58, 198 34" fill="none" stroke="#f0cf7b" strokeOpacity="0.4" strokeWidth="1.5" strokeDasharray="3 4" />
      <path d="M198 28 l2.5 5.5 5.5 2.5 -5.5 2.5 -2.5 5.5 -2.5-5.5 -5.5-2.5 5.5-2.5z" fill="#fdf6e9" />
      {/* Cinema reel / frame */}
      <rect x="86" y="74" width="108" height="38" rx="8" fill="#1d1030" stroke="#d6b8f2" strokeOpacity="0.45" strokeWidth="1.3" />
      <circle cx="102" cy="93" r="8" fill="none" stroke="#f0cf7b" strokeWidth="1.4" />
      <circle cx="178" cy="93" r="8" fill="none" stroke="#f0cf7b" strokeWidth="1.4" />
      <polygon points="134,85 150,93 134,101" fill="#f0cf7b" />
      <path d="M62 42 l2 4 4 2 -4 2 -2 4 -2-4 -4-2 4-2z" fill="#d6b8f2" />
      <path d="M224 72 l2 4 4 2 -4 2 -2 4 -2-4 -4-2 4-2z" fill="#f0cf7b" />
    </svg>
  );
}

export function MovieCardArt({ theme }: { theme?: FlipCardTheme }) {
  switch (theme) {
    case "army":
      return <ArmyScene />;
    case "caporal":
      return <CaporalScene />;
    case "adventurer":
      return <AdventurerScene />;
    case "dreamer":
      return <DreamerScene />;
    default:
      return null;
  }
}
