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
      for (let i = stars.length - 1; i >= 0; i--) {
        const star = stars[i];
        star.life++;
        star.x += star.vx;
        star.y += star.vy;
        star.vy += 0.02 * dprRef.current;
        star.vx *= 0.99;
        star.rotation += star.rotationSpeed;

        const progress = star.life / star.maxLife;
        const fadeIn = Math.min(star.life / 5, 1);
        const fadeOut = 1 - progress;
        star.opacity = fadeIn * fadeOut * 0.9;
        const sizeScale = 1 - progress * 0.4;

        if (star.life >= star.maxLife || star.opacity <= 0.01) {
          stars.splice(i, 1);
          continue;
        }

        const currentSize = star.size * sizeScale;
        const innerRatio = star.points === 4 ? 0.3 : 0.38;

        ctx.save();
        ctx.globalAlpha = star.opacity;

        ctx.shadowColor = "rgba(126, 207, 255, 0.6)";
        ctx.shadowBlur = currentSize * 1.5;

        drawStarShape(
          ctx,
          star.x,
          star.y,
          currentSize,
          currentSize * innerRatio,
          star.points,
          star.rotation
        );

        const gradient = ctx.createRadialGradient(
          star.x,
          star.y,
          0,
          star.x,
          star.y,
          currentSize
        );
        gradient.addColorStop(0, "rgba(220, 240, 255, 1)");
        gradient.addColorStop(0.3, "rgba(160, 220, 255, 0.9)");
        gradient.addColorStop(0.7, "rgba(126, 207, 255, 0.7)");
        gradient.addColorStop(1, "rgba(100, 180, 255, 0.3)");
        ctx.fillStyle = gradient;
        ctx.fill();

        ctx.restore();
      }

      if (stars.length > 200) {
        stars.splice(0, stars.length - 200);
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
      }}
    />
  );
}
