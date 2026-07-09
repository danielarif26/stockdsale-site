"use client";

import { useEffect, useRef, useState } from "react";

/**
 * ScrubCanvas — scroll-scrubbed frame sequence for THE STOCKING hero.
 * The SSR poster <img> underneath stays the LCP element; frames load lazily
 * after hydration and the canvas fades in on top. Reduced-motion users and
 * no-JS visitors keep the poster still.
 */
export function ScrubCanvas({
  frameCount,
  framePath,
  sectionId,
}: {
  frameCount: number;
  /** e.g. "/cinema/stocking-frames/f-" — index is 1-based, zero-padded to 3 */
  framePath: string;
  sectionId: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const framesRef = useRef<(HTMLImageElement | null)[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cancelled = false;
    const frames: (HTMLImageElement | null)[] = new Array(frameCount).fill(null);
    framesRef.current = frames;
    let loaded = 0;

    for (let i = 0; i < frameCount; i++) {
      const img = new Image();
      img.src = `${framePath}${String(i + 1).padStart(3, "0")}.webp`;
      img.onload = () => {
        if (cancelled) return;
        frames[i] = img;
        loaded++;
        // First frame in → show canvas; rest stream in behind
        if (loaded === 1) setReady(true);
        drawCurrent();
      };
    }

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const section = document.getElementById(sectionId);
    if (!canvas || !ctx || !section) return;

    function resize() {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      drawCurrent();
    }

    let currentIndex = -1;
    function drawFrame(index: number) {
      const img = frames[index] ?? frames.slice(0, index + 1).reverse().find(Boolean);
      if (!img || !ctx || !canvas) return;
      // cover-fit
      const cw = canvas.width;
      const ch = canvas.height;
      const ir = img.width / img.height;
      const cr = cw / ch;
      let dw = cw;
      let dh = ch;
      if (ir > cr) dw = ch * ir;
      else dh = cw / ir;
      ctx.clearRect(0, 0, cw, ch);
      ctx.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
    }

    function progress(): number {
      if (!section) return 0;
      const rect = section.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      if (total <= 0) return 0;
      return Math.min(1, Math.max(0, -rect.top / total));
    }

    function drawCurrent() {
      const idx = Math.min(frameCount - 1, Math.floor(progress() * (frameCount - 1)));
      if (idx !== currentIndex) {
        currentIndex = idx;
        drawFrame(idx);
      }
    }

    let raf = 0;
    function onScroll() {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(drawCurrent);
    }

    resize();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", resize);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", resize);
    };
  }, [frameCount, framePath, sectionId]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={`absolute inset-0 h-full w-full transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}
    />
  );
}
