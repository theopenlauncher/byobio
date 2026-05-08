"use client";

import { useEffect, useRef } from "react";
import { BgAnimation } from "@/lib/firebase";

interface Props {
  animation: BgAnimation;
  bgColor: string;
  accentColor: string;
}

export default function AnimatedBackground({ animation, bgColor, accentColor }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);

  useEffect(() => {
    if (animation === "none") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    let t = 0;

    // Parse hex color to rgb
    const hexToRgb = (hex: string) => {
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);
      return { r, g, b };
    };

    const accent = hexToRgb(accentColor.startsWith("#") ? accentColor : "#6e5af0");

    if (animation === "bubbles") {
      const bubbles = Array.from({ length: 12 }, (_, i) => ({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: 40 + Math.random() * 120,
        speed: 0.2 + Math.random() * 0.4,
        offset: Math.random() * Math.PI * 2,
        opacity: 0.04 + Math.random() * 0.06,
      }));

      const draw = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        t += 0.005;
        bubbles.forEach((b) => {
          const y = b.y + Math.sin(t * b.speed + b.offset) * 30;
          const x = b.x + Math.cos(t * b.speed * 0.7 + b.offset) * 20;
          const grad = ctx.createRadialGradient(x, y, 0, x, y, b.r);
          grad.addColorStop(0, `rgba(${accent.r},${accent.g},${accent.b},${b.opacity})`);
          grad.addColorStop(1, "transparent");
          ctx.beginPath();
          ctx.arc(x, y, b.r, 0, Math.PI * 2);
          ctx.fillStyle = grad;
          ctx.fill();
        });
        animRef.current = requestAnimationFrame(draw);
      };
      draw();
    }

    if (animation === "gradient") {
      const draw = () => {
        t += 0.003;
        const w = canvas.width, h = canvas.height;
        const x1 = w * (0.5 + 0.4 * Math.sin(t));
        const y1 = h * (0.3 + 0.3 * Math.cos(t * 0.7));
        const x2 = w * (0.5 + 0.4 * Math.cos(t * 1.3));
        const y2 = h * (0.7 + 0.2 * Math.sin(t * 0.9));

        const grad = ctx.createLinearGradient(x1, y1, x2, y2);
        grad.addColorStop(0, `rgba(${accent.r},${accent.g},${accent.b},0.12)`);
        grad.addColorStop(0.5, "rgba(255,255,255,0)");
        grad.addColorStop(1, `rgba(${accent.r},${accent.g},${accent.b},0.08)`);

        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
        animRef.current = requestAnimationFrame(draw);
      };
      draw();
    }

    if (animation === "mesh") {
      const points = Array.from({ length: 6 }, (_, i) => ({
        x: (i % 3) * (window.innerWidth / 2),
        y: Math.floor(i / 3) * window.innerHeight,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        r: 200 + Math.random() * 200,
        opacity: 0.06 + Math.random() * 0.08,
      }));

      const draw = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        points.forEach((p) => {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < -p.r || p.x > canvas.width + p.r) p.vx *= -1;
          if (p.y < -p.r || p.y > canvas.height + p.r) p.vy *= -1;

          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
          grad.addColorStop(0, `rgba(${accent.r},${accent.g},${accent.b},${p.opacity})`);
          grad.addColorStop(1, "transparent");
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = grad;
          ctx.fill();
        });
        animRef.current = requestAnimationFrame(draw);
      };
      draw();
    }

    if (animation === "wave") {
      const draw = () => {
        t += 0.008;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const w = canvas.width, h = canvas.height;

        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.moveTo(0, h * 0.6);
          for (let x = 0; x <= w; x += 4) {
            const y = h * 0.6 + Math.sin((x / w) * Math.PI * 4 + t + i * 1.2) * (20 + i * 10);
            ctx.lineTo(x, y);
          }
          ctx.lineTo(w, h);
          ctx.lineTo(0, h);
          ctx.closePath();
          ctx.fillStyle = `rgba(${accent.r},${accent.g},${accent.b},${0.04 - i * 0.01})`;
          ctx.fill();
        }
        animRef.current = requestAnimationFrame(draw);
      };
      draw();
    }

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(animRef.current);
    };
  }, [animation, accentColor]);

  if (animation === "none") return null;

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 0,
      }}
    />
  );
}
