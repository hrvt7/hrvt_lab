"use client";
import { useRef, useState } from "react";
import { EMAIL, PRICES } from "./data";

const OPTS = PRICES.slice(0, 3), PACK = PRICES[3], SNAP = OPTS.map((o) => o.span);
const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

/** Pricing as a timeline you edit: drag the clip to 15, 30 or 60 seconds, add the cutdown track, and the quote follows. */
export function Calc() {
  const [i, setI] = useState(1), [pack, setPack] = useState(false), [drag, setDrag] = useState(false);
  const tl = useRef<HTMLDivElement>(null);
  const o = OPTS[i], total = o.min + (pack ? PACK.min : 0);
  const fromX = (x: number) => { const r = tl.current!.getBoundingClientRect(), s = ((x - r.left) / r.width) * 60; let b = 0; SNAP.forEach((v, k) => { if (Math.abs(v - s) < Math.abs(SNAP[b] - s)) b = k; }); setI(b); };
  const setup = `${o.span}s ${i === 0 ? "vertical video (9:16)" : i === 1 ? "feature / teaser video" : "product story video"}${pack ? " + social cutdown pack" : ""}`;
  const href = `mailto:${EMAIL}?subject=${encodeURIComponent(`Call about a ${setup}`)}&body=${encodeURIComponent(`Hi Ádám,\n\nI built this setup on your pricing timeline:\n• ${setup}\n• Starting from ${usd(total)}\n\nOur product: `)}`;
  return (
    <div className={`calc${drag ? " drag" : ""}`} style={{ ["--len" as string]: o.span / 60 }}>
      <div className="calc-tl" ref={tl}>
        <div className="calc-ruler" role="radiogroup" aria-label="Video length">
          {OPTS.map((p, k) => <button key={p.span} type="button" role="radio" aria-checked={i === k} style={{ left: `${(p.span / 60) * 100}%` }} onClick={() => setI(k)} className="mono">{p.span}s</button>)}
        </div>
        <div className="calc-trk"><span className="calc-n mono" aria-hidden>V1</span>
          <div className="calc-clip" onPointerDown={(e) => { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); setDrag(true); fromX(e.clientX); }} onPointerMove={(e) => drag && fromX(e.clientX)} onPointerUp={() => setDrag(false)} onPointerCancel={() => setDrag(false)}>
            <span className="mono">{i === 0 ? "9:16" : "16:9"} · {o.span}s</span>
            <i role="slider" tabIndex={0} aria-label="Video length in seconds" aria-valuemin={15} aria-valuemax={60} aria-valuenow={o.span} aria-valuetext={`${o.span} seconds`}
              onKeyDown={(e) => { const d = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0; if (d) { e.preventDefault(); setI(Math.max(0, Math.min(2, i + d))); } }} />
          </div>
        </div>
        <div className={`calc-trk calc-cut${pack ? " on" : ""}`}><span className="calc-n mono" aria-hidden>V2</span>
          <button type="button" className="calc-add" aria-pressed={pack} onClick={() => setPack(!pack)}>
            <span className="calc-cuts" aria-hidden>{Array.from({ length: PACK.cuts }, (_, k) => <i key={k} style={{ ["--k" as string]: k }} />)}</span>
            <b>{pack ? "Cutdown pack added" : "+ Add social cutdown pack"}</b><em>3–5 shorter versions · from {PACK.price}</em>
          </button>
        </div>
      </div>
      <div className="calc-out" aria-live="polite">
        <p className="calc-name">{o.name}{pack && <span> + {PACK.name}</span>}</p>
        <p className="calc-price"><span>Starting from</span><b key={total}>{usd(total)}</b></p>
        {"range" in o && <p className="calc-range">{o.range}{pack ? " for the video" : ""}</p>}
        <a className="btn btn-main" href={href} data-track="call_calc"><span>Book a call with this setup</span><b aria-hidden>→</b></a>
      </div>
    </div>
  );
}
