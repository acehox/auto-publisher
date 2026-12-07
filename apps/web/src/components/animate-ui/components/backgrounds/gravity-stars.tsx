'use client';

import { useReducedMotion } from 'motion/react';
import { type ComponentProps, useEffect, useRef } from 'react';
import { useVisibleAnimationFrame } from '@/lib/use-visible-animation-frame';
import { cn } from '@/lib/utils';

// Adapted from animate-ui's Gravity Stars: no glow, no star collisions, and the drift relaxes back
// to each star's own heading, so the pointer bends the field instead of collecting it.

type GravityStarsProps = {
  /** Canvas area per star in px², so a narrow screen gets proportionally fewer. */
  areaPerStar?: number;
  maxStarSize?: number;
  starOpacity?: number;
  /** Drift speed in px per 60 Hz frame. */
  speed?: number;
  mouseRadius?: number;
  gravity?: number;
} & ComponentProps<'div'>;

type Star = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  driftX: number;
  driftY: number;
  size: number;
  opacity: number;
};

type CanvasSize = { width: number; height: number; dpr: number; color: string };

const FRAME_MS = 1000 / 60;

function drawStars(canvas: HTMLCanvasElement | null, size: CanvasSize, stars: Star[]) {
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);
  ctx.clearRect(0, 0, size.width, size.height);
  ctx.fillStyle = size.color;
  for (const star of stars) {
    ctx.globalAlpha = star.opacity;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

function GravityStars({
  areaPerStar = 20_000,
  maxStarSize = 1.5,
  starOpacity = 0.3,
  speed = 0.12,
  mouseRadius = 160,
  gravity = 0.012,
  className,
  ...props
}: GravityStarsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const starsRef = useRef<Star[]>([]);
  const sizeRef = useRef<CanvasSize>({ width: 0, height: 0, dpr: 1, color: '' });
  // Client coordinates, read from the window: the canvas sits behind content and gets no events.
  const pointerRef = useRef<{ x: number; y: number } | null>(null);
  const lastFrameRef = useRef(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const resize = () => {
      const { width, height } = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      sizeRef.current = { width, height, dpr, color: getComputedStyle(container).color };
      starsRef.current = Array.from({ length: Math.round((width * height) / areaPerStar) }, () => {
        const angle = Math.random() * Math.PI * 2;
        const drift = speed * (0.5 + Math.random() * 0.5);
        const driftX = Math.cos(angle) * drift;
        const driftY = Math.sin(angle) * drift;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: driftX,
          vy: driftY,
          driftX,
          driftY,
          size: 0.5 + Math.random() * maxStarSize,
          opacity: starOpacity,
        };
      });
      drawStars(canvas, sizeRef.current, starsRef.current);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    return () => observer.disconnect();
  }, [areaPerStar, maxStarSize, starOpacity, speed]);

  useEffect(() => {
    if (reduceMotion) return;
    const move = (event: PointerEvent) => {
      pointerRef.current = { x: event.clientX, y: event.clientY };
    };
    const leave = () => {
      pointerRef.current = null;
    };
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    return () => {
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', leave);
    };
  }, [reduceMotion]);

  useVisibleAnimationFrame(
    containerRef,
    now => {
      // Clamped so a frame after a pause does not teleport the stars.
      const dt = Math.min((now - (lastFrameRef.current || now)) / FRAME_MS, 3);
      lastFrameRef.current = now;
      const { width, height } = sizeRef.current;
      const rect = canvasRef.current?.getBoundingClientRect();
      const pointer = pointerRef.current;
      const mouse = rect && pointer ? { x: pointer.x - rect.left, y: pointer.y - rect.top } : null;

      for (const star of starsRef.current) {
        let pull = 0;
        if (mouse) {
          const dx = mouse.x - star.x;
          const dy = mouse.y - star.y;
          const distance = Math.hypot(dx, dy);
          if (distance > 0 && distance < mouseRadius) {
            pull = 1 - distance / mouseRadius;
            star.vx += (dx / distance) * pull * gravity * dt;
            star.vy += (dy / distance) * pull * gravity * dt;
          }
        }
        star.vx += (star.driftX - star.vx) * 0.02 * dt;
        star.vy += (star.driftY - star.vy) * 0.02 * dt;
        star.x = (star.x + star.vx * dt + width) % width;
        star.y = (star.y + star.vy * dt + height) % height;
        star.opacity += (starOpacity * (1 + pull) - star.opacity) * 0.1;
      }
      drawStars(canvasRef.current, sizeRef.current, starsRef.current);
    },
    reduceMotion === false
  );

  return (
    <div
      ref={containerRef}
      data-slot="gravity-stars"
      className={cn('relative size-full overflow-hidden', className)}
      {...props}
    >
      <canvas ref={canvasRef} className="block size-full" />
    </div>
  );
}

export { GravityStars, type GravityStarsProps };
