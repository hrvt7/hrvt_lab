"use client";
import { useEffect } from "react";
import { gsap, isFinePointer, prefersReduced } from "@/lib/gsap";

const MAG = ".btn, .nav-cta, .scrub-cta, .scrub-wa, .snd, .nav-snd, .h-bar button, .calc-ruler button, .calc-add, .mark, .curve-presets button";

/** Controls lean toward the cursor, squash when pressed and spring back; display words condense as the cursor passes over them. */
export function Magnet() {
  useEffect(() => {
    if (!isFinePointer() || prefersReduced()) return;
    let cur: HTMLElement | null = null, qx: gsap.QuickToFunc | null = null, qy: gsap.QuickToFunc | null = null;
    const over = (e: PointerEvent) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>(MAG); if (t === cur) return;
      if (cur) gsap.to(cur, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1,0.38)", overwrite: "auto" });
      cur = t; if (!t) return;
      qx = gsap.quickTo(t, "x", { duration: 0.45, ease: "power3" }); qy = gsap.quickTo(t, "y", { duration: 0.45, ease: "power3" });
    };
    const move = (e: PointerEvent) => {
      if (!cur || !qx || !qy) return; const r = cur.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), k = Math.min(0.32, 26 / Math.max(r.width, 40));
      qx(Math.max(-14, Math.min(14, dx * k))); qy(Math.max(-9, Math.min(9, dy * k * 1.2)));
    };
    const down = (e: PointerEvent) => { const t = (e.target as HTMLElement).closest<HTMLElement>(MAG); if (t) gsap.to(t, { scaleX: 1.05, scaleY: 0.9, duration: 0.12, ease: "power2.out", overwrite: "auto" }); };
    const up = () => { document.querySelectorAll<HTMLElement>(MAG).forEach((t) => { if (gsap.getProperty(t, "scaleY") !== 1) gsap.to(t, { scaleX: 1, scaleY: 1, duration: 0.8, ease: "elastic.out(1.1,0.32)" }); }); };

    // width lens on the display headings
    const kins = [...document.querySelectorAll<HTMLElement>(".mo .kin")], vis = new Set<HTMLElement>();
    const io = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? vis.add(e.target as HTMLElement) : vis.delete(e.target as HTMLElement))));
    kins.forEach((k) => io.observe(k));
    const lv = new Map<HTMLElement, number>(); let px = -999, py = -999, raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      vis.forEach((k) => k.querySelectorAll<HTMLElement>(".kwi").forEach((w) => {
        const r = w.getBoundingClientRect(), d = Math.hypot(px - (r.left + r.width / 2), (py - (r.top + r.height / 2)) * 1.6);
        const target = Math.max(0, 1 - d / 230), v = lv.get(w) ?? 0, n = v + (target - v) * 0.14;
        if (Math.abs(n - v) > 0.002 || (n === 0 && v !== 0)) { lv.set(w, n < 0.004 ? 0 : n); w.style.setProperty("--ln", (n < 0.004 ? 0 : n).toFixed(3)); }
      }));
    };
    const pm = (e: PointerEvent) => { if (e.pointerType === "mouse") { px = e.clientX; py = e.clientY; } };
    raf = requestAnimationFrame(tick);
    document.addEventListener("pointerover", over); addEventListener("pointermove", move, { passive: true }); addEventListener("pointermove", pm, { passive: true });
    document.addEventListener("pointerdown", down); addEventListener("pointerup", up);
    return () => { cancelAnimationFrame(raf); io.disconnect(); document.removeEventListener("pointerover", over); removeEventListener("pointermove", move); removeEventListener("pointermove", pm); document.removeEventListener("pointerdown", down); removeEventListener("pointerup", up); };
  }, []);
  return null;
}

/** Ambilight: every playing piece spills its own colours around its frame, and hands its dominant colour to the background light. */
export function Ambilight() {
  useEffect(() => {
    if (prefersReduced()) return;
    const srcs = [...document.querySelectorAll<HTMLElement>(".amb-src")].map((f) => {
      const v = f.querySelector("video")!, c = f.parentElement!.querySelector<HTMLCanvasElement>(":scope > canvas.amb") || f.querySelector<HTMLCanvasElement>("canvas.amb")!;
      c.width = 48; c.height = 27; return { f, v, c, x: c.getContext("2d")!, on: false };
    });
    const tiny = document.createElement("canvas"); tiny.width = 8; tiny.height = 5; const tx = tiny.getContext("2d", { willReadFrequently: true })!;
    const io = new IntersectionObserver((es) => es.forEach((e) => { const s = srcs.find((q) => q.f === e.target); if (s) s.on = e.isIntersecting; }), { threshold: 0.15 });
    srcs.forEach((s) => io.observe(s.f));
    const W = window as unknown as { __amb?: number[] };
    let raf = 0, n = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop); n++;
      let best: (typeof srcs)[0] | null = null, ba = 0;
      srcs.forEach((s) => {
        if (!s.on || s.v.readyState < 2 || s.v.paused) return;
        s.x.drawImage(s.v, 0, 0, 48, 27); s.c.classList.add("live");
        const r = s.f.getBoundingClientRect(), vis = Math.max(0, Math.min(innerHeight, r.bottom) - Math.max(0, r.top));
        if (vis > ba) { ba = vis; best = s; }
      });
      if (n % 6) return;
      if (!best) { W.__amb = undefined; return; }
      tx.drawImage((best as (typeof srcs)[0]).v, 0, 0, 8, 5);
      const d = tx.getImageData(0, 0, 8, 5).data; let r = 0, g = 0, b = 0, w = 0;
      for (let i = 0; i < d.length; i += 4) { const mx = Math.max(d[i], d[i + 1], d[i + 2]), mn = Math.min(d[i], d[i + 1], d[i + 2]), s = (mx - mn) / 255 + 0.04; r += d[i] * s; g += d[i + 1] * s; b += d[i + 2] * s; w += s; }
      const c = [r / w / 255, g / w / 255, b / w / 255], m = Math.max(...c, 0.01); W.__amb = c.map((v) => Math.min(1, (v / m) * 0.95));
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); io.disconnect(); W.__amb = undefined; };
  }, []);
  return null;
}
