"use client";
import { useEffect, useRef } from "react";
import { EDIT } from "./edit";
import { tc } from "./data";

const LEN = 30;
/** The edit under the picture: motion energy, audio and the motion peaks of the delivered file, with a playhead that follows the video. */
export function EditView({ id, open }: { id: string; open: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const d = EDIT[id];
  const video = () => document.querySelector<HTMLVideoElement>(`.work video[data-id="${id}"]`);
  useEffect(() => {
    if (!open) return;
    const el = ref.current!, v = video(), t = el.querySelector<HTMLElement>(".ed-tc")!; if (!v) return;
    let raf = 0;
    const loop = () => { const s = v.currentTime % LEN; el.style.setProperty("--t", (s / LEN).toFixed(4)); t.textContent = `${tc(s)}:${String(Math.floor((s % 1) * 30)).padStart(2, "0")}`; raf = requestAnimationFrame(loop); };
    loop();
    return () => cancelAnimationFrame(raf);
  }, [open, id]);
  const seek = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.type === "pointermove" && !e.buttons) return;
    const r = e.currentTarget.getBoundingClientRect(), v = video(); if (!v) return;
    v.currentTime = Math.max(0, Math.min(0.999, (e.clientX - r.left) / r.width)) * LEN;
  };
  const n = d.m.length;
  const area = `M0 1${d.m.map((y, i) => `L${i} ${(1 - y * 0.94).toFixed(3)}`).join("")}L${n - 1} 1Z`;
  return (
    <div className={`edit${open ? " open" : ""}`} ref={ref} id={`edit-${id}`} aria-hidden={!open}>
      <div className="edit-in">
        <div className="ed-head mono"><span>Edit view</span><span className="ed-tc">00:00:00</span><span className="ed-note">Measured from the final file · drag to scrub</span></div>
        <div className="ed-rows">
          <div className="ed-labels mono" aria-hidden><span>Motion</span><span>Peaks</span><span>Audio</span></div>
          <div className="ed-tracks" onPointerDown={seek} onPointerMove={seek}>
            <svg className="ed-m" viewBox={`0 0 ${n - 1} 1`} preserveAspectRatio="none" aria-hidden><path d={area} /></svg>
            <div className="ed-k" aria-hidden>{d.k.map((s) => <i key={s} style={{ left: `${(s / LEN) * 100}%` }}><b>{tc(s)}</b></i>)}</div>
            <div className="ed-a" aria-hidden>{d.a.map((y, i) => <i key={i} style={{ ["--h" as string]: Math.max(0.06, y) }} />)}</div>
            <i className="ed-ph" aria-hidden />
          </div>
        </div>
      </div>
    </div>
  );
}
