"use client";

/**
 * Full-screen overlay: soft floating sparkles + gentle diagonal shine above the background.
 * Respects prefers-reduced-motion. Does not capture pointer events.
 */
const SPARKLE_COUNT = 42;

// Varied sizes (1.5–5px), blur levels for depth, twinkle on ~40%
const SPARKLES: Array<{
  left: number;
  top: number;
  size: number;
  blur: number;
  delay: number;
  duration: number;
  driftX: number;
  driftY: number;
  twinkle?: boolean;
}> = [
  { left: 6, top: 10, size: 3.5, blur: 0.5, delay: 0, duration: 15, driftX: 5, driftY: -5, twinkle: true },
  { left: 20, top: 6, size: 2, blur: 1, delay: 1.2, duration: 17, driftX: -4, driftY: 6 },
  { left: 38, top: 14, size: 4, blur: 0.5, delay: 2.5, duration: 14, driftX: 6, driftY: 3, twinkle: true },
  { left: 55, top: 8, size: 2.5, blur: 1, delay: 0.6, duration: 16, driftX: -5, driftY: -4 },
  { left: 72, top: 12, size: 3, blur: 0.5, delay: 3, duration: 13, driftX: 3, driftY: 5, twinkle: true },
  { left: 88, top: 5, size: 5, blur: 1, delay: 1.5, duration: 18, driftX: -3, driftY: 4 },
  { left: 10, top: 28, size: 2, blur: 0.5, delay: 2, duration: 15, driftX: 4, driftY: -3, twinkle: true },
  { left: 28, top: 32, size: 3.5, blur: 1, delay: 0.8, duration: 16, driftX: -6, driftY: 4 },
  { left: 48, top: 26, size: 1.5, blur: 0.5, delay: 2.8, duration: 12, driftX: 5, driftY: 2, twinkle: true },
  { left: 65, top: 35, size: 4, blur: 1, delay: 1, duration: 17, driftX: -2, driftY: -5 },
  { left: 82, top: 30, size: 2.5, blur: 0.5, delay: 2.2, duration: 14, driftX: 3, driftY: 3, twinkle: true },
  { left: 4, top: 48, size: 3, blur: 1, delay: 0.4, duration: 18, driftX: -4, driftY: 5 },
  { left: 22, top: 52, size: 2, blur: 0.5, delay: 2.6, duration: 13, driftX: 6, driftY: -2, twinkle: true },
  { left: 42, top: 45, size: 4.5, blur: 1, delay: 1.4, duration: 15, driftX: -3, driftY: 4 },
  { left: 60, top: 50, size: 2.5, blur: 0.5, delay: 3.2, duration: 16, driftX: 4, driftY: 3, twinkle: true },
  { left: 78, top: 42, size: 1.5, blur: 1, delay: 0.2, duration: 14, driftX: -5, driftY: -4 },
  { left: 92, top: 48, size: 3.5, blur: 0.5, delay: 1.8, duration: 17, driftX: 2, driftY: 5, twinkle: true },
  { left: 8, top: 62, size: 4, blur: 1, delay: 2.4, duration: 12, driftX: 5, driftY: 2 },
  { left: 32, top: 68, size: 2, blur: 0.5, delay: 0.9, duration: 18, driftX: -4, driftY: -3, twinkle: true },
  { left: 52, top: 58, size: 3, blur: 1, delay: 2.1, duration: 15, driftX: 3, driftY: 6 },
  { left: 68, top: 65, size: 2.5, blur: 0.5, delay: 1.6, duration: 16, driftX: -6, driftY: 2, twinkle: true },
  { left: 85, top: 58, size: 4, blur: 1, delay: 0.5, duration: 13, driftX: 4, driftY: -4 },
  { left: 14, top: 78, size: 2, blur: 0.5, delay: 2.9, duration: 17, driftX: -2, driftY: 5, twinkle: true },
  { left: 35, top: 82, size: 3.5, blur: 1, delay: 0.7, duration: 14, driftX: 6, driftY: -2 },
  { left: 58, top: 75, size: 1.5, blur: 0.5, delay: 2.3, duration: 18, driftX: -5, driftY: 4, twinkle: true },
  { left: 75, top: 80, size: 4, blur: 1, delay: 1.1, duration: 15, driftX: 3, driftY: 3 },
  { left: 90, top: 72, size: 2.5, blur: 0.5, delay: 0.3, duration: 16, driftX: -4, driftY: -5, twinkle: true },
  { left: 16, top: 18, size: 3, blur: 1, delay: 1.9, duration: 13, driftX: 4, driftY: 4 },
  { left: 44, top: 8, size: 2, blur: 0.5, delay: 2.7, duration: 17, driftX: -3, driftY: -3, twinkle: true },
  { left: 62, top: 22, size: 4.5, blur: 1, delay: 0.6, duration: 14, driftX: 5, driftY: 2 },
  { left: 86, top: 38, size: 2.5, blur: 0.5, delay: 1.3, duration: 18, driftX: -6, driftY: 5, twinkle: true },
  { left: 12, top: 38, size: 1.5, blur: 1, delay: 2.5, duration: 15, driftX: 3, driftY: -4 },
  { left: 50, top: 38, size: 3.5, blur: 0.5, delay: 0.9, duration: 16, driftX: -4, driftY: 3, twinkle: true },
  { left: 70, top: 52, size: 2, blur: 1, delay: 1.7, duration: 12, driftX: 6, driftY: -2 },
  { left: 6, top: 88, size: 4, blur: 0.5, delay: 2.2, duration: 17, driftX: -2, driftY: 4, twinkle: true },
  { left: 40, top: 92, size: 2.5, blur: 1, delay: 0.4, duration: 14, driftX: 5, driftY: 3 },
  { left: 64, top: 88, size: 3, blur: 0.5, delay: 1.8, duration: 18, driftX: -5, driftY: -4, twinkle: true },
  { left: 82, top: 92, size: 2, blur: 1, delay: 2.6, duration: 13, driftX: 4, driftY: 5 },
  { left: 24, top: 58, size: 4.5, blur: 0.5, delay: 0.1, duration: 15, driftX: -3, driftY: 2, twinkle: true },
  { left: 54, top: 72, size: 2, blur: 1, delay: 1.2, duration: 16, driftX: 6, driftY: -3 },
  { left: 36, top: 12, size: 3, blur: 0.5, delay: 2.4, duration: 14, driftX: -4, driftY: 6, twinkle: true },
  { left: 94, top: 62, size: 2.5, blur: 1, delay: 0.8, duration: 17, driftX: 3, driftY: -2 },
];

export function SparkleOverlay() {
  return (
    <div
      className="sparkle-overlay"
      aria-hidden
      role="presentation"
    >
      {/* Soft diagonal light shimmer — occasional, slow sweep */}
      <div className="bg-shine" />
      {SPARKLES.slice(0, SPARKLE_COUNT).map((s, i) => (
        <div
          key={i}
          className={`sparkle ${s.twinkle ? "sparkle--twinkle" : ""}`}
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.size,
            height: s.size,
            ["--sparkle-delay" as string]: `${s.delay}s`,
            ["--sparkle-duration" as string]: `${s.duration}s`,
            ["--sparkle-drift-x" as string]: `${s.driftX}px`,
            ["--sparkle-drift-y" as string]: `${s.driftY}px`,
            ["--sparkle-blur" as string]: `${s.blur}px`,
          }}
        />
      ))}
    </div>
  );
}
