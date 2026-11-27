"use client";
import { useEffect, useRef } from "react";

/** A message that arrives like the brand curve: a typing indicator first, then the words sharpen in one after another. */
export function Typed({ text, as: Tag = "p", className, delay = 0, em }: { text: string; as?: "p" | "h1" | "h2"; className?: string; delay?: number; em?: string }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current!, reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) { el.classList.add("in"); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); setTimeout(() => el.classList.add("in"), delay); } }, { threshold: 0.3 });
    io.observe(el); return () => io.disconnect();
  }, [delay]);
  const words = text.split(" ");
  return (
    <Tag ref={ref as never} className={`typed ${className ?? ""}`} aria-label={text}>
      {words.map((w, i) => <span key={i} aria-hidden style={{ ["--i" as string]: i }} className={em && w === em ? "em" : undefined}>{w}</span>).flatMap((el, i) => (i ? [" ", el] : [el]))}
    </Tag>
  );
}
