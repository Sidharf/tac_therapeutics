"use client";

import { useRef, useEffect, useCallback } from "react";

interface Star {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  rotationSpeed: number;
  opacity: number;
  life: number;
  maxLife: number;
  points: number;
}

function drawStarShape(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  outerRadius: number,
  innerRadius: number,
  points: number,
  rotation: number
) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerRadius : innerRadius;
    const angle = (i * Math.PI) / points + rotation - Math.PI / 2;
    const px = x + Math.cos(angle) * r;
    const py = y + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

interface SpriteKey {
  points: number;
  size: number;
}

const SPRITE_SIZES = [6, 10, 16, 24];

function buildSpriteCache(dpr: number): Map<string, HTMLCanvasElement> {
  const cache = new Map<string, HTMLCanvasElement>();

  for (const pts of [4, 5]) {
    for (const baseSize of SPRITE_SIZES) {
      const size = baseSize * dpr;
      const padding = size * 2;
      const dim = Math.ceil(size * 2 + padding * 2);
      const offscreen = document.createElement("canvas");
      offscreen.width = dim;
      offscreen.height = dim;
      const ctx = offscreen.getContext("2d")!;

      const cx = dim / 2;
      const cy = dim / 2;
      const innerRatio = pts === 4 ? 0.3 : 0.38;

      ctx.shadowColor = "rgba(126, 207, 255, 0.6)";
      ctx.shadowBlur = size * 1.5;

      drawStarShape(ctx, cx, cy, size, size * innerRatio, pts, 0);

      const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, size);
      gradient.addColorStop(0, "rgba(220, 240, 255, 1)");
      gradient.addColorStop(0.3, "rgba(160, 220, 255, 0.9)");
      gradient.addColorStop(0.7, "rgba(126, 207, 255, 0.7)");
      gradient.addColorStop(1, "rgba(100, 180, 255, 0.3)");
      ctx.fillStyle = gradient;
      ctx.fill();

      cache.set(`${pts}-${baseSize}`, offscreen);
    }
  }

  return cache;
}

function closestSpriteSize(rawSize: number, dpr: number): number {
  const logical = rawSize / dpr;
  let best = SPRITE_SIZES[0];
  let bestDist = Math.abs(logical - best);
  for (let i = 1; i < SPRITE_SIZES.length; i++) {
    const d = Math.abs(logical - SPRITE_SIZES[i]);
    if (d < bestDist) {
      best = SPRITE_SIZES[i];
      bestDist = d;
    }
  }
  return best;
}

export default function StarryCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const starsRef = useRef<Star[]>([]);
  const mouseRef = useRef({ x: -1000, y: -1000, moving: false });
  const prevMouseRef = useRef({ x: -1000, y: -1000 });
  const animRef = useRef<number>(0);
  const throttleRef = useRef(0);
  const dprRef = useRef(1);

  const spawnStars = useCallback((mx: number, my: number) => {
    const dpr = dprRef.current;
    const cx = mx * dpr;
    const cy = my * dpr;

    const count = 1 + Math.floor(Math.random() * 3);
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (0.3 + Math.random() * 1.5) * dpr;
      const size = (4 + Math.random() * 10) * dpr;
      const points = Math.random() > 0.4 ? 4 : 5;
      starsRef.current.push({
        x: cx + (Math.random() - 0.5) * 16 * dpr,
        y: cy + (Math.random() - 0.5) * 16 * dpr,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.3 * dpr,
        size,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.08,
        opacity: 0.8 + Math.random() * 0.2,
        life: 0,
        maxLife: 35 + Math.random() * 35,
        points,
      });
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    performance.mark("stars-ready");

    const ctx = canvas.getContext("2d")!;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      dprRef.current = dpr;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = window.innerWidth + "px";
      canvas.style.height = window.innerHeight + "px";
    };
    resize();
    window.addEventListener("resize", resize);

    const sprites = buildSpriteCache(dprRef.current);

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY, moving: true };

      const now = performance.now();
      if (now - throttleRef.current > 32) {
        throttleRef.current = now;

        const dx = e.clientX - prevMouseRef.current.x;
        const dy = e.clientY - prevMouseRef.current.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist > 3) {
          const steps = Math.min(Math.floor(dist / 8), 5);
          for (let s = 0; s <= steps; s++) {
            const t = steps === 0 ? 1 : s / steps;
            spawnStars(
              prevMouseRef.current.x + dx * t,
              prevMouseRef.current.y + dy * t
            );
          }
        }

        prevMouseRef.current = { x: e.clientX, y: e.clientY };
      }
    };

    window.addEventListener("mousemove", handleMouseMove);

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const stars = starsRef.current;
      const dpr = dprRef.current;

      for (let i = stars.length - 1; i >= 0; i--) {
        const star = stars[i];
        star.life++;
        star.x += star.vx;
        star.y += star.vy;
        star.vy += 0.02 * dpr;
        star.vx *= 0.99;
        star.rotation += star.rotationSpeed;

        const progress = star.life / star.maxLife;
        const fadeIn = Math.min(star.life / 5, 1);
        const fadeOut = 1 - progress;
        star.opacity = fadeIn * fadeOut * 0.9;
        const sizeScale = 1 - progress * 0.4;

        if (star.life >= star.maxLife || star.opacity <= 0.01) {
          stars[i] = stars[stars.length - 1];
          stars.pop();
          continue;
        }

        const currentSize = star.size * sizeScale;
        const bucketSize = closestSpriteSize(currentSize, dpr);
        const sprite = sprites.get(`${star.points}-${bucketSize}`);
        if (!sprite) continue;

        const scale = currentSize / (bucketSize * dpr);
        const drawW = sprite.width * scale;
        const drawH = sprite.height * scale;

        ctx.save();
        ctx.globalAlpha = star.opacity;
        ctx.translate(star.x, star.y);
        ctx.rotate(star.rotation);
        ctx.drawImage(sprite, -drawW / 2, -drawH / 2, drawW, drawH);
        ctx.restore();
      }

      if (stars.length > 200) {
        stars.length = 200;
      }

      animRef.current = requestAnimationFrame(animate);
    };

    animRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouseMove);
      cancelAnimationFrame(animRef.current);
    };
  }, [spawnStars]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        pointerEvents: "none",
        willChange: "transform",
      }}
    />
  );
}
