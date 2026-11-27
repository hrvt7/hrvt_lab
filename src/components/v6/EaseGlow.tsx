"use client";
import { useEffect, useRef } from "react";

/** One big ease-out curve of light (cubic-bezier(.16,1,.3,1)), the HRVT logo idea at hero scale. */
export function EaseGlow() {
  const glow = useRef<HTMLCanvasElement>(null), line = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const G = glow.current!, L = line.current!, g = G.getContext("2d")!, l = L.getContext("2d")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, H = 0, raf = 0, on = true, mx = .5, my = .5, sx = .5, sy = .5, mob = false;
    const size = () => {
      const r = L.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; mob = W < 760;
      L.width = W * d; L.height = H * d; l.setTransform(d, 0, 0, d, 0, 0);
      G.width = W / 4; G.height = H / 4; g.setTransform(.25, 0, 0, .25, 0, 0);
    };
    // cubic bezier (0,0)(x1,y1)(x2,y2)(1,1)
    const bz = (t: number, a: number, b: number) => 3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t * t * b + t ** 3;
    const pts = (tt: number) => {
      const x1 = .16 + Math.sin(tt * .31) * .03 + (sx - .5) * .06, y1 = 1 + Math.sin(tt * .23) * .05, x2 = .3 + Math.cos(tt * .27) * .04, y2 = 1;
      const ox = mob ? -.25 * W : -.06 * W, sw = mob ? 1.5 * W : 1.14 * W;
      const oy = mob ? .78 * H : .97 * H, rise = (mob ? .5 : .78) * H * (1 + (.5 - sy) * .08);
      const out: [number, number][] = [];
      for (let i = 0; i <= 120; i++) { const t = i / 120; out.push([ox + bz(t, x1, x2) * sw, oy - bz(t, y1, y2) * rise]); }
      return out;
    };
    const path = (c: CanvasRenderingContext2D, p: [number, number][], a = 0, b = p.length - 1) => { c.beginPath(); c.moveTo(...p[a]); for (let i = a + 1; i <= b; i++) c.lineTo(...p[i]); };
    const frame = (now: number) => {
      const tt = reduced ? 0 : now / 1000; sx += (mx - sx) * .05; sy += (my - sy) * .05;
      const p = pts(tt), sc = Math.min(W, H);
      g.clearRect(0, 0, W, H); g.lineCap = "round";
      path(g, p); g.strokeStyle = "rgba(248,221,74,.42)"; g.lineWidth = sc * .2; g.stroke();
      path(g, p); g.strokeStyle = "rgba(255,226,90,.95)"; g.lineWidth = sc * .05; g.stroke();
      l.clearRect(0, 0, W, H); l.lineCap = "round";
      path(l, p); l.strokeStyle = "rgba(255,246,205,.6)"; l.lineWidth = 1.2; l.stroke();
      // playhead: linear in time along t → shows the easing
      const u = reduced ? .62 : (tt / 5.5) % 1, k = Math.floor(u * 120), tail = Math.max(0, k - 16);
      const gr = l.createLinearGradient(...p[tail], ...p[k]); gr.addColorStop(0, "rgba(248,221,74,0)"); gr.addColorStop(1, "#f8dd4a");
      path(l, p, tail, k); l.strokeStyle = gr; l.lineWidth = 3; l.stroke();
      l.beginPath(); l.arc(p[k][0], p[k][1], 5, 0, 7); l.fillStyle = "#fff8d6"; l.shadowColor = "#f8dd4a"; l.shadowBlur = 24; l.fill(); l.shadowBlur = 0;
      if (on && !reduced) raf = requestAnimationFrame(frame);
    };
    const mv = (e: PointerEvent) => { mx = e.clientX / innerWidth; my = e.clientY / innerHeight; };
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; cancelAnimationFrame(raf); if (on) raf = requestAnimationFrame(frame); });
    size(); io.observe(L); addEventListener("resize", size); addEventListener("pointermove", mv, { passive: true });
    raf = requestAnimationFrame(frame);
    return () => { on = false; cancelAnimationFrame(raf); io.disconnect(); removeEventListener("resize", size); removeEventListener("pointermove", mv); };
  }, []);
  return <div className="glow6" aria-hidden><canvas ref={glow} className="g6" /><canvas ref={line} className="l6" /></div>;
}
