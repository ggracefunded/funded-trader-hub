import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

interface Candle {
  o: number;
  h: number;
  l: number;
  c: number;
}

const STEP = 26;
const CANDLE_MS = 1300;

/**
 * Decorative moving chart behind the home hero: candles form and scroll left like a live feed.
 * Drawn in code on top of the film clip, seeded so it always plays the same, and still for visitors
 * who prefer reduced motion. It shows no symbol or price, so it never reads as market data.
 */
export function HeroChart({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const css = getComputedStyle(document.documentElement);
    const token = (name: string) => css.getPropertyValue(name).trim();
    const up = token("--success");
    const down = token("--danger");
    const line = token("--primary-soft");
    const glow = token("--primary");
    const accent = token("--orange");

    let seed = 20261217;
    const rand = () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };

    let price = 100;
    const next = (): Candle => {
      const o = price;
      const c = o + (rand() - 0.4) * 2.6;
      price = c;
      return { o, c, h: Math.max(o, c) + rand() * 1.2, l: Math.min(o, c) - rand() * 1.2 };
    };
    const candles: Candle[] = Array.from({ length: 120 }, next);
    let forming = next();

    let width = 0;
    let height = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    let lo = 0;
    let hi = 0;
    let scaled = false;

    const draw = (t: number, pulse: number) => {
      ctx.clearRect(0, 0, width, height);
      const xr = width - 96;
      const count = Math.min(candles.length, Math.ceil(xr / STEP) + 2);
      const visible = candles.slice(-count);
      const eased = t * t * (3 - 2 * t);
      const live: Candle = {
        o: forming.o,
        c: forming.o + (forming.c - forming.o) * eased,
        h: forming.o + (forming.h - forming.o) * Math.min(1, t * 1.6),
        l: forming.o + (forming.l - forming.o) * Math.min(1, t * 1.6),
      };
      live.h = Math.max(live.h, live.o, live.c);
      live.l = Math.min(live.l, live.o, live.c);

      const all = [...visible, live];
      const min = Math.min(...all.map((c) => c.l));
      const max = Math.max(...all.map((c) => c.h));
      if (!scaled) {
        lo = min;
        hi = max;
        scaled = true;
      } else {
        lo += (min - lo) * 0.06;
        hi += (max - hi) * 0.06;
      }
      const pad = height * 0.16;
      const y = (v: number) => height - pad - ((v - lo) / Math.max(0.001, hi - lo)) * (height - pad * 2);
      const x = (fromRight: number) => xr - (fromRight + t) * STEP;
      const liveX = xr + STEP * (1 - t);

      // Soft area and line through the closes.
      const points: [number, number][] = visible.map((c, i) => [x(visible.length - 1 - i), y(c.c)]);
      points.push([liveX, y(live.c)]);
      const first = points[0];
      if (!first) return;
      ctx.beginPath();
      ctx.moveTo(first[0], first[1]);
      for (const [px, py] of points) ctx.lineTo(px, py);
      ctx.lineTo(liveX, height);
      ctx.lineTo(first[0], height);
      ctx.closePath();
      const fill = ctx.createLinearGradient(0, 0, 0, height);
      fill.addColorStop(0, glow);
      fill.addColorStop(1, "transparent");
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = fill;
      ctx.fill();

      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.moveTo(first[0], first[1]);
      for (const [px, py] of points) ctx.lineTo(px, py);
      ctx.strokeStyle = line;
      ctx.lineWidth = 2;
      ctx.lineJoin = "round";
      ctx.shadowColor = glow;
      ctx.shadowBlur = 18;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Candles.
      const body = STEP * 0.5;
      const candle = (c: Candle, cx: number) => {
        ctx.fillStyle = ctx.strokeStyle = c.c >= c.o ? up : down;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cx, y(c.h));
        ctx.lineTo(cx, y(c.l));
        ctx.stroke();
        const top = y(Math.max(c.o, c.c));
        ctx.beginPath();
        ctx.roundRect(cx - body / 2, top, body, Math.max(2, y(Math.min(c.o, c.c)) - top), 2);
        ctx.fill();
      };
      ctx.globalAlpha = 0.75;
      visible.forEach((c, i) => candle(c, x(visible.length - 1 - i)));
      ctx.globalAlpha = 1;
      candle(live, liveX);

      // Live price marker.
      const ly = y(live.c);
      ctx.globalAlpha = 0.5;
      ctx.setLineDash([4, 6]);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, ly);
      ctx.lineTo(width, ly);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 0.25 * (1 - pulse);
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(liveX, ly, 6 + pulse * 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(liveX, ly, 4.5, 0, Math.PI * 2);
      ctx.fill();
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      draw(1, 0);
      return () => observer.disconnect();
    }

    let frame = 0;
    let start = performance.now();
    const tick = (now: number) => {
      let t = (now - start) / CANDLE_MS;
      if (t >= 1) {
        candles.push(forming);
        candles.shift();
        forming = next();
        start = now;
        t = 0;
      }
      draw(t, (now % 1600) / 1600);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  return <canvas ref={ref} aria-hidden className={cn("pointer-events-none w-full", className)} />;
}
