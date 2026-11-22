"use client";
import { useEffect, useRef, useState } from "react";
import { isFinePointer } from "@/lib/gsap";
import { tc } from "./data";

/** The cursor is a playhead: a line across the whole screen with the timecode of where it stands (the viewport width is 60 s). */
export function PlayheadCursor() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!isFinePointer()) return;
    const el = ref.current!, lab = el.firstElementChild as HTMLElement;
    let raf = 0, x = 0, y = 0;
    const draw = () => { raf = 0; el.style.transform = `translateX(${x}px)`; lab.style.transform = `translateY(${Math.min(innerHeight - 40, y + 22)}px)`; lab.textContent = tc((x / innerWidth) * 60); };
    const move = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; x = e.clientX; y = e.clientY; el.classList.add("on"); el.classList.toggle("dim", !!(e.target as HTMLElement).closest?.(".dock, .calc, .edit, video, .scrub")); if (!raf) raf = requestAnimationFrame(draw); };
    const out = (e: PointerEvent) => { if (!e.relatedTarget) el.classList.remove("on"); };
    addEventListener("pointermove", move, { passive: true }); document.addEventListener("pointerout", out);
    return () => { removeEventListener("pointermove", move); document.removeEventListener("pointerout", out); cancelAnimationFrame(raf); };
  }, []);
  return <div className="cph" ref={ref} aria-hidden><span className="mono">00:00</span></div>;
}

/** Optional interface sounds, off until the visitor switches them on. Two synthesised ticks, no files. */
export function UiSound() {
  const [on, setOn] = useState(false);
  const ac = useRef<AudioContext | null>(null);
  useEffect(() => { try { if (localStorage.getItem("mo-snd") === "1") setOn(true); } catch {} }, []);
  useEffect(() => {
    if (!on) return;
    const tick = (f: number, d: number, g: number) => {
      const c = (ac.current ??= new AudioContext()); if (c.state === "suspended") c.resume().catch(() => {});
      const o = c.createOscillator(), a = c.createGain(), t = c.currentTime;
      o.type = "triangle"; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.6, t + d);
      a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(a).connect(c.destination); o.start(t); o.stop(t + d + 0.01);
    };
    let last: Element | null = null, lt = 0;
    const over = (e: PointerEvent) => { const t = (e.target as HTMLElement).closest?.("a, button, [role=slider]"); if (!t || t === last) return; last = t; const n = performance.now(); if (n - lt < 60) return; lt = n; tick(2100, 0.035, 0.025); };
    const down = (e: PointerEvent) => { if ((e.target as HTMLElement).closest?.("a, button, [role=slider], .dock-tl")) tick(720, 0.07, 0.06); };
    document.addEventListener("pointerover", over); document.addEventListener("pointerdown", down);
    return () => { document.removeEventListener("pointerover", over); document.removeEventListener("pointerdown", down); };
  }, [on]);
  const toggle = () => { const n = !on; setOn(n); try { localStorage.setItem("mo-snd", n ? "1" : "0"); } catch {} };
  return (
    <button type="button" className="nav-snd" onClick={toggle} aria-pressed={on} aria-label={on ? "Turn interface sounds off" : "Turn interface sounds on"} data-track="ui_sound">
      <i aria-hidden><b /><b /><b /><b /></i><span className="mono">{on ? "On" : "Off"}</span>
    </button>
  );
}
