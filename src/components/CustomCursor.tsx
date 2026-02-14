"use client";

import { useEffect, useRef, useState } from "react";

const CURSOR_LERP = 0.18;
const CURSOR_LERP_REDUCED_MOTION = 0.45;
const SPARKLE_INTERVAL_MS = 28;
const SPARKLE_MAX = 14;
const SPARKLE_LIFESPAN_MS = 420;

/* Soft glow trail: only while moving, fades 0.6–1.2s */
const TRAIL_INTERVAL_MS = 36;
const TRAIL_MIN_DISTANCE = 5;
const TRAIL_MAX = 28;
const TRAIL_LIFESPAN_MIN_MS = 600;
const TRAIL_LIFESPAN_MAX_MS = 1200;

type Sparkle = {
  id: number;
  x: number;
  y: number;
  size: number;
  opacity: number;
  createdAt: number;
};

type TrailParticle = {
  id: number;
  x: number;
  y: number;
  size: number;
  opacity: number;
  lifespanMs: number;
  createdAt: number;
};

export function CustomCursor() {
  const [visible, setVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [hoverCard, setHoverCard] = useState(false);
  const [hoverInteractive, setHoverInteractive] = useState(false);
  const [sparkles, setSparkles] = useState<Sparkle[]>([]);
  const [trailParticles, setTrailParticles] = useState<TrailParticle[]>([]);
  const targetRef = useRef({ x: 0, y: 0 });
  const currentRef = useRef({ x: 0, y: 0 });
  const lastSparkleRef = useRef(0);
  const lastTrailRef = useRef({ t: 0, x: 0, y: 0 });
  const sparkleIdRef = useRef(0);
  const trailIdRef = useRef(0);
  const rafRef = useRef<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const isTouch =
      typeof window !== "undefined" &&
      (window.matchMedia("(pointer: coarse)").matches || "ontouchstart" in window);
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReducedMotion(prefersReduced);
    if (isTouch) return;

    setVisible(true);
    document.body.setAttribute("data-custom-cursor", "true");

    return () => {
      document.body.removeAttribute("data-custom-cursor");
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useEffect(() => {
    if (!visible) return;

    const lerp = reducedMotion ? CURSOR_LERP_REDUCED_MOTION : CURSOR_LERP;

    const onMove = (e: MouseEvent) => {
      targetRef.current = { x: e.clientX, y: e.clientY };

      const el = document.elementFromPoint(e.clientX, e.clientY);
      setHoverCard(!!el?.closest(".glass-login-card"));
      setHoverInteractive(
        !!el?.closest("button") || !!el?.closest("input") || !!el?.closest("textarea")
      );

      const now = performance.now();

      if (!reducedMotion && sparkles.length < SPARKLE_MAX) {
        if (now - lastSparkleRef.current >= SPARKLE_INTERVAL_MS) {
          lastSparkleRef.current = now;
          setSparkles((prev) => {
            const next = prev.slice(-(SPARKLE_MAX - 1));
            next.push({
              id: ++sparkleIdRef.current,
              x: e.clientX,
              y: e.clientY,
              size: 2.5 + Math.random() * 2.5,
              opacity: 0.35 + Math.random() * 0.4,
              createdAt: now,
            });
            return next;
          });
        }
      }

      /* Soft glow trail: only while moving, spaced by time and distance */
      if (!reducedMotion) {
        const last = lastTrailRef.current;
        const dt = now - last.t;
        const dx = e.clientX - last.x;
        const dy = e.clientY - last.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dt >= TRAIL_INTERVAL_MS && dist >= TRAIL_MIN_DISTANCE) {
          lastTrailRef.current = { t: now, x: e.clientX, y: e.clientY };
          const lifespan =
            TRAIL_LIFESPAN_MIN_MS +
            Math.random() * (TRAIL_LIFESPAN_MAX_MS - TRAIL_LIFESPAN_MIN_MS);
          setTrailParticles((prev) => {
            const next = prev.slice(-(TRAIL_MAX - 1));
            next.push({
              id: ++trailIdRef.current,
              x: e.clientX,
              y: e.clientY,
              size: 8 + Math.random() * 6,
              opacity: 0.25 + Math.random() * 0.2,
              lifespanMs: lifespan,
              createdAt: now,
            });
            return next;
          });
        }
      }
    };

    const tick = () => {
      const target = targetRef.current;
      const current = currentRef.current;
      current.x += (target.x - current.x) * lerp;
      current.y += (target.y - current.y) * lerp;

      const container = containerRef.current;
      if (container) {
        const pointer = container.querySelector("[data-cursor-pointer]") as HTMLElement;
        if (pointer) {
          const scale = pointer.classList.contains("custom-cursor-pointer--interactive") ? 1.08 : 1;
          pointer.style.transform = `translate(${current.x}px, ${current.y}px) scale(${scale})`;
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("mousemove", onMove);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [visible, reducedMotion, sparkles.length]);

  if (!visible) return null;

  return (
    <div
      ref={containerRef}
      className="custom-cursor-container"
      aria-hidden
    >
      {/* Soft glow trail (behind cursor) */}
      {!reducedMotion && (
        <div className="custom-cursor-trail-layer">
          {trailParticles.map((p) => (
            <TrailParticleDot
              key={p.id}
              x={p.x}
              y={p.y}
              size={p.size}
              opacity={p.opacity}
              lifespanMs={p.lifespanMs}
            />
          ))}
        </div>
      )}

      {/* Sparkle trail */}
      {!reducedMotion &&
        sparkles.map((s) => (
          <SparkleDot
            key={s.id}
            id={s.id}
            x={s.x}
            y={s.y}
            size={s.size}
            opacity={s.opacity}
            createdAt={s.createdAt}
            lifespan={SPARKLE_LIFESPAN_MS}
          />
        ))}

      {/* Pointer shape: tip at (0,0) so position = mouse coords */}
      <div
        data-cursor-pointer
        className={`custom-cursor-pointer ${hoverCard ? "custom-cursor-pointer--card" : ""} ${hoverInteractive ? "custom-cursor-pointer--interactive" : ""}`}
        style={{ left: 0, top: 0 }}
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="custom-cursor-pointer-svg"
        >
          <defs>
            <linearGradient
              id="cursor-pointer-inner"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="rgba(255,255,255,0.28)" />
              <stop offset="50%" stopColor="rgba(255,255,255,0.12)" />
              <stop offset="100%" stopColor="rgba(255,248,252,0.06)" />
            </linearGradient>
          </defs>
          {/* Outlined pointer: rounded stroke, light translucent fill, tip at (0,0) */}
          <path
            className="custom-cursor-pointer-path"
            d="M 0 0 L 0 20 L 7 14 L 11 18 L 15 16 L 9 6 L 15 0 Z"
            fill="url(#cursor-pointer-inner)"
            stroke="#ff4d8d"
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
}

function TrailParticleDot({
  x,
  y,
  size,
  opacity,
  lifespanMs,
}: {
  x: number;
  y: number;
  size: number;
  opacity: number;
  lifespanMs: number;
}) {
  return (
    <div
      className="custom-cursor-trail-dot"
      style={
        {
          left: x,
          top: y,
          width: size,
          height: size,
          "--trail-opacity": opacity,
          "--trail-duration": `${lifespanMs}ms`,
          transform: "translate(-50%, -50%)",
        } as React.CSSProperties
      }
    />
  );
}

function SparkleDot({
  x,
  y,
  size,
  opacity,
  lifespan,
}: Sparkle & { lifespan: number }) {
  return (
    <div
      className="custom-cursor-sparkle"
      style={
        {
          left: x,
          top: y,
          width: size,
          height: size,
          "--sparkle-opacity": opacity,
          "--sparkle-duration": `${lifespan}ms`,
          transform: "translate(-50%, -50%)",
        } as React.CSSProperties
      }
    />
  );
}
