// Placeholder art until real photos are in: layered ridges, Taal in the lake, and fog.
// Original SVG, so it is safe to publish. Swap for a photo via lib/photos.ts.
import { useId } from "react";

const TONES = {
  mist: { sky: ["#8ea39d", "#d3dcd5"], far: "#9fb1ab", lake: ["#7aa2a0", "#3f6966"], island: "#56705f", near: "#23352c" },
  dawn: { sky: ["#c9a58f", "#efe0cf"], far: "#b6a59a", lake: ["#b9a596", "#6b6e69"], island: "#6b6458", near: "#2e2a26" },
  lake: { sky: ["#9fc0c4", "#e4eeec"], far: "#a3bdbb", lake: ["#5fa3a6", "#2f6b6d"], island: "#4d7563", near: "#1f3a31" },
  pine: { sky: ["#7f938a", "#c3cec6"], far: "#8a9e95", lake: ["#6c8d88", "#35534e"], island: "#4a6152", near: "#1a2a23" },
} as const;

export type RidgeTone = keyof typeof TONES;

export function RidgeArt({ tone = "mist", className = "" }: { tone?: RidgeTone; className?: string }) {
  const t = TONES[tone];
  // Unique per instance, so two drawings on one page don't share gradient ids.
  const id = `ridge-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg
      viewBox="0 0 1200 800"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      role="img"
      aria-label="Illustration of Taal Lake and the Tagaytay ridge in the fog"
    >
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={t.sky[0]} />
          <stop offset="1" stopColor={t.sky[1]} />
        </linearGradient>
        <linearGradient id={`${id}-lake`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={t.lake[0]} />
          <stop offset="1" stopColor={t.lake[1]} />
        </linearGradient>
        <filter id={`${id}-blur`} x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur stdDeviation="22" />
        </filter>
      </defs>

      <rect width="1200" height="800" fill={`url(#${id}-sky)`} />

      {/* far caldera rim */}
      <path
        d="M0 430 C120 400 210 372 330 384 C450 396 520 352 640 360 C760 368 850 330 980 348 C1080 362 1140 380 1200 372 V520 H0 Z"
        fill={t.far}
        opacity="0.75"
      />

      {/* lake */}
      <rect y="470" width="1200" height="330" fill={`url(#${id}-lake)`} />

      {/* volcano island */}
      <path
        d="M420 492 C480 470 520 440 566 432 C590 428 604 440 622 436 C660 428 700 458 760 476 C800 488 840 494 880 498 Z"
        fill={t.island}
      />

      {/* fog bands */}
      <g filter={`url(#${id}-blur)`} fill="#ffffff">
        <ellipse cx="300" cy="440" rx="420" ry="34" opacity="0.55" />
        <ellipse cx="900" cy="410" rx="380" ry="30" opacity="0.5" />
        <ellipse cx="640" cy="520" rx="520" ry="26" opacity="0.35" />
      </g>

      {/* near ridge with pines, left and right */}
      <path
        d="M0 560 C80 540 150 548 220 580 C290 612 330 660 360 800 H0 Z"
        fill={t.near}
      />
      <path
        d="M1200 520 C1120 520 1050 540 990 580 C930 620 900 690 880 800 H1200 Z"
        fill={t.near}
      />
      <g fill={t.near}>
        {[40, 90, 140, 190, 240].map((x, i) => (
          <path key={`l${x}`} d={`M${x} ${560 - (i % 2) * 22} l-26 70 h52 Z M${x} ${520 - (i % 2) * 22} l-20 60 h40 Z`} />
        ))}
        {[960, 1010, 1060, 1110, 1160].map((x, i) => (
          <path key={`r${x}`} d={`M${x} ${540 - (i % 2) * 26} l-28 76 h56 Z M${x} ${496 - (i % 2) * 26} l-22 64 h44 Z`} />
        ))}
      </g>
    </svg>
  );
}
