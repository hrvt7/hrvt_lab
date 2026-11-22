"use client";
import { useEffect, useRef, useState } from "react";
import { ScrollTrigger, onReady } from "@/lib/gsap";
import { tc } from "./data";

const BEATS = [2.0, 5.5, 10.0, 15.8, 21.8, 28.5];
const STAGES = [
  ["Brief", "Orlo is a scheduling product. The video gets thirty seconds and one line to land: Time, arranged."],
  ["Beats", "Six beats on the timeline. Each one sits on a moment where the picture changes."],
  ["Frames", "The same six beats as still frames, side by side, before they run as one move."],
  ["Final", "The finished thirty seconds."],
] as const;

/** One piece, taken apart: the same six frames are a stack, a beat strip, a frame grid and finally the film. */
export function Case() {
  const root = useRef<HTMLElement>(null);
  const [st, setSt] = useState(0);
  useEffect(() => {
    const el = root.current!; let trig: ScrollTrigger | null = null;
    const off = onReady(() => { trig = ScrollTrigger.create({ trigger: el, start: "top top", end: "bottom bottom", onUpdate: (s) => { setSt(Math.min(3, Math.floor(s.progress * 4))); el.style.setProperty("--cp", s.progress.toFixed(4)); } }); });
    return () => { off(); trig?.kill(); };
  }, []);
  useEffect(() => {
    const v = root.current!.querySelector<HTMLVideoElement>("video")!;
    if (st === 3) { if (!v.src) v.src = `/motion/orlo${matchMedia("(max-width: 820px)").matches ? "-m" : ""}.mp4`; v.play().catch(() => {}); } else v.pause();
  }, [st]);
  return (
    <section className="case" id="case" ref={root} data-st={st} aria-labelledby="case-h">
      <div className="case-pin">
        <div className="case-copy">
          <p className="tag"><i />Case study · Orlo</p>
          <h2 className="h2" id="case-h">One piece, taken <em>apart.</em></h2>
          <ol className="case-steps">
            {STAGES.map(([n, t], i) => <li key={n} className={st === i ? "on" : st > i ? "past" : ""}><span className="mono">0{i + 1}</span><b>{n}</b><p>{t}</p></li>)}
          </ol>
        </div>
        <div className="case-stage">
          <div className="case-board">
            <i className="case-line" aria-hidden />
            {BEATS.map((s, i) => (
              <figure key={s} className="case-f" style={{ ["--i" as string]: i }}>
                <img src={`/motion/case/orlo-${s.toFixed(1)}.webp`} alt={`Orlo frame at ${tc(s)}`} loading="lazy" width={960} height={540} />
                <figcaption className="mono">{tc(s)}</figcaption>
              </figure>
            ))}
            <video muted loop playsInline preload="none" poster="/motion/orlo.webp" aria-label="Orlo — the finished 30s scheduling product video" />
          </div>
        </div>
      </div>
    </section>
  );
}
