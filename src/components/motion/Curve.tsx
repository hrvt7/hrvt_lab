"use client";
import { useEffect, useRef, useState } from "react";
import { prefersReduced } from "@/lib/gsap";

type P = [number, number, number, number];
const PRESETS: [string, P][] = [["Linear", [0, 0, 1, 1]], ["Ease-out", [0.16, 1, 0.3, 1]], ["Overshoot", [0.3, 1.6, 0.5, 1]], ["Anticipate", [0.6, -0.55, 0.3, 1.2]]];
const WORD = "premium.";
const DUR = 1.1, STAG = 0.06;

/** cubic-bezier(x1,y1,x2,y2) evaluated at time x */
const bez = ([a, b, c, d]: P, x: number) => {
  if (x <= 0) return 0; if (x >= 1) return 1;
  const X = (t: number) => 3 * a * t * (1 - t) ** 2 + 3 * c * t * t * (1 - t) + t ** 3;
  let lo = 0, hi = 1, t = x; for (let i = 0; i < 22; i++) { t = (lo + hi) / 2; if (X(t) < x) lo = t; else hi = t; }
  return 3 * b * t * (1 - t) ** 2 + 3 * d * t * t * (1 - t) + t ** 3;
};
const G = { l: 30, t: 70, s: 260 }; // graph box: y range -0.6 … 1.6 maps over 260 * 2.2
const toPx = (x: number, y: number) => [G.l + x * G.s, G.t + (1.6 - y) * (G.s / 2.2) * 1] as const;
const fromPx = (px: number, py: number) => [Math.max(0, Math.min(1, (px - G.l) / G.s)), Math.max(-0.6, Math.min(1.6, 1.6 - (py - G.t) / (G.s / 2.2)))] as const;

/** Try it: drag the two handles of an easing curve and the same word arrives with a different feeling. */
export function Curve() {
  const [p, setP] = useState<P>(PRESETS[1][1]);
  const pr = useRef(p); pr.current = p;
  const sec = useRef<HTMLElement>(null), svg = useRef<SVGSVGElement>(null), word = useRef<HTMLDivElement>(null), dot = useRef<SVGCircleElement>(null), bar = useRef<HTMLDivElement>(null);
  const start = useRef(0), drag = useRef<0 | 1 | 2>(0), seen = useRef(false);
  const replay = () => { start.current = performance.now(); };

  useEffect(() => {
    const ls = [...word.current!.querySelectorAll<HTMLElement>("span")], reduced = prefersReduced();
    let raf = 0, on = false;
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !seen.current) { seen.current = true; replay(); } }, { threshold: 0.4 });
    io.observe(sec.current!);
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame); if (!on) return;
      let t = (now - start.current) / 1000; const total = DUR + STAG * (ls.length - 1);
      if (t > total + 1.4) { replay(); t = 0; }
      if (reduced) t = total;
      ls.forEach((l, i) => { const y = bez(pr.current, Math.min(1, Math.max(0, (t - i * STAG) / DUR))); l.style.transform = `translateX(${(1 - y) * 110}%)`; l.style.opacity = String(Math.min(1, Math.max(0, y * 3))); });
      const x = Math.min(1, t / DUR), y = bez(pr.current, x), [cx, cy] = toPx(x, y);
      dot.current!.setAttribute("cx", String(cx)); dot.current!.setAttribute("cy", String(cy)); bar.current!.style.setProperty("--y", String(y));
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, []);

  const pt = (e: React.PointerEvent) => { const r = svg.current!.getBoundingClientRect(), k = 360 / r.width; return fromPx((e.clientX - r.left) * k, (e.clientY - r.top) * k); };
  const onMove = (e: React.PointerEvent) => { if (!drag.current) return; const [x, y] = pt(e); setP((q) => (drag.current === 1 ? [x, y, q[2], q[3]] : [q[0], q[1], x, y])); };
  const onUp = () => { if (drag.current) { drag.current = 0; replay(); } };
  const nudge = (h: 1 | 2) => (e: React.KeyboardEvent) => {
    const d: Record<string, [number, number]> = { ArrowLeft: [-0.05, 0], ArrowRight: [0.05, 0], ArrowUp: [0, 0.05], ArrowDown: [0, -0.05] }; const m = d[e.key]; if (!m) return; e.preventDefault();
    setP((q) => { const n = [...q] as P, i = h === 1 ? 0 : 2; n[i] = Math.max(0, Math.min(1, n[i] + m[0])); n[i + 1] = Math.max(-0.6, Math.min(1.6, n[i + 1] + m[1])); return n; }); replay();
  };
  const [x0, y0] = toPx(0, 0), [x1, y1] = toPx(1, 1), [h1x, h1y] = toPx(p[0], p[1]), [h2x, h2y] = toPx(p[2], p[3]);
  const name = PRESETS.find(([, q]) => q.every((v, i) => Math.abs(v - p[i]) < 0.001))?.[0];

  return (
    <section className="sec curve-sec" ref={sec} aria-labelledby="curve-h">
      <div className="curve-copy">
        <p className="tag"><i />Try it<b className="pr">Easing</b></p>
        <h2 className="h2" id="curve-h">Same word. Different <em>feeling.</em></h2>
        <p className="lede">Drag the two handles. Timing is most of what makes motion feel cheap or expensive.</p>
        <div className="curve-presets" role="group" aria-label="Easing presets">
          {PRESETS.map(([n, q]) => <button key={n} type="button" aria-pressed={name === n} onClick={() => { setP(q); replay(); }}>{n}</button>)}
        </div>
        <p className="curve-code mono">cubic-bezier({p.map((v) => v.toFixed(2)).join(", ")})</p>
      </div>
      <div className="curve-play">
        <svg ref={svg} className="curve-svg" viewBox="0 0 360 400" onPointerMove={onMove} onPointerUp={onUp} onPointerLeave={onUp} aria-label="Easing curve editor">
          <rect x={G.l} y={toPx(0, 1)[1]} width={G.s} height={x0 && y0 - toPx(0, 1)[1]} className="cv-box" />
          <line x1={G.l} x2={G.l + G.s} y1={y0} y2={y0} className="cv-ax" /><line x1={G.l} x2={G.l + G.s} y1={y1} y2={y1} className="cv-ax" />
          <text x={G.l} y={y0 + 22} className="cv-t">time</text><text x={G.l + G.s} y={y1 - 12} className="cv-t" textAnchor="end">value</text>
          <line x1={x0} y1={y0} x2={h1x} y2={h1y} className="cv-arm" /><line x1={x1} y1={y1} x2={h2x} y2={h2y} className="cv-arm" />
          <path d={`M${x0} ${y0}C${h1x} ${h1y} ${h2x} ${h2y} ${x1} ${y1}`} className="cv-path" />
          <circle ref={dot} r="7" className="cv-dot" cx={x0} cy={y0} />
          {[[h1x, h1y, 1], [h2x, h2y, 2]].map(([x, y, h]) => (
            <g key={h} className="cv-h" tabIndex={0} role="slider" aria-label={`Handle ${h}`} aria-valuetext={`x ${p[h === 1 ? 0 : 2].toFixed(2)}, y ${p[h === 1 ? 1 : 3].toFixed(2)}`}
              onPointerDown={(e) => { (e.target as Element).setPointerCapture?.(e.pointerId); drag.current = h as 1 | 2; }} onKeyDown={nudge(h as 1 | 2)}>
              <circle cx={x} cy={y} r="22" className="cv-hit" /><circle cx={x} cy={y} r="9" className="cv-hd" />
            </g>
          ))}
        </svg>
        <div className="curve-stage">
          <div className="curve-word" ref={word} aria-hidden>{[...WORD].map((c, i) => <span key={i}>{c}</span>)}</div>
          <div className="curve-bar" ref={bar} aria-hidden><i /></div>
          <span className="curve-name mono">{name ?? "Your curve"}</span>
        </div>
      </div>
    </section>
  );
}
