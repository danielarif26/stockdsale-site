"use client";

import { useEffect, useRef, useState } from "react";

/**
 * TrustTriptych — pinned over THE VAULT, revealing one line at a time
 * as the visitor scrolls through the tall section. Copy is SSR'd
 * (passed as static strings) so crawlers always see all three lines.
 */
const LINES = [
  {
    k: "01",
    title: "Free escrow protection",
    body: "Your money sits in escrow — card, crypto, or PayPal — until you confirm delivery. Always free, on every order.",
  },
  {
    k: "02",
    title: "24-hour dispute response",
    body: "Something wrong? A human answers within 24 hours, or your account is credited automatically.",
  },
  {
    k: "03",
    title: "Verified-purchase reviews only",
    body: "Only buyers who actually paid can review. No planted ratings, no fabricated scarcity.",
  },
] as const;

export function TrustTriptych({ sectionId }: { sectionId: string }) {
  const [step, setStep] = useState(0);
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced.current) {
      setStep(LINES.length);
      return;
    }
    const section = document.getElementById(sectionId);
    if (!section) return;
    let raf = 0;
    function onScroll() {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (!section) return;
        const rect = section.getBoundingClientRect();
        const total = rect.height - window.innerHeight;
        const p = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 1;
        setStep(Math.min(LINES.length, Math.floor(p * (LINES.length + 0.6)) + (p > 0.02 ? 1 : 0)));
      });
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, [sectionId]);

  return (
    <ol className="space-y-8 sm:space-y-10">
      {LINES.map((line, i) => {
        const on = i < step;
        return (
          <li
            key={line.k}
            className={`border-l-2 pl-6 transition-all duration-700 motion-reduce:transition-none ${
              on ? "translate-y-0 border-acid opacity-100" : "translate-y-4 border-white/10 opacity-25"
            }`}
          >
            <span className="font-mono text-xs tracking-[0.25em] text-acid">{line.k}</span>
            <h3 className="mega mt-2 text-2xl text-white sm:text-4xl">{line.title}</h3>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-zinc-400 sm:text-base">{line.body}</p>
          </li>
        );
      })}
    </ol>
  );
}
