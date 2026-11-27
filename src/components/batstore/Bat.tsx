"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import DATA from "./data.json";

type P = (typeof DATA)[number];
const ft = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " Ft";
const N = DATA.length;
const fam = (p: P) => DATA.filter((q) => q.fam === p.fam);

function Hanger() {
  return (
    <svg className="hg" viewBox="0 0 100 44" aria-hidden>
      <path d="M50 19 V14 C50 12 53.5 11 53.5 8.6 C53.5 6.6 51.8 5.6 50 5.6 C48.2 5.6 46.6 6.7 46.6 8.4" fill="none" stroke="#8d8a84" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M14 40 Q50 15 86 40" fill="none" stroke="#c9a77c" strokeWidth="4.5" strokeLinecap="round" />
      <circle cx="50" cy="19.5" r="2.4" fill="#b08e66" />
    </svg>
  );
}

export function Bat() {
  const stage = useRef<HTMLDivElement>(null), line = useRef<SVGPathElement>(null), lineSvg = useRef<SVGSVGElement>(null);
  const pcs = useRef<(HTMLDivElement | null)[]>([]);
  const [sel, setSel] = useState<number | null>(null);
  const [det, setDet] = useState<number | null>(null);
  const [cur, setCur] = useState(0);
  const [bag, setBag] = useState(0);
  const [toast, setToast] = useState("");
  const S = useRef({ off: 0, v: 0, vp: 0, drag: false, lx: 0, lt: 0, moved: 0, W: 0, H: 0, gap: 0, iw: 0, y0: 0, sag: 0, away: 0, awayT: 0, sel: -1, det: -1,
    th: new Float32Array(N), om: new Float32Array(N), tg: new Float32Array(N), tgw: new Float32Array(N), turn: new Float64Array(N).fill(-1e9) });

  const layout = useCallback(() => {
    const s = S.current, W = innerWidth, H = innerHeight, mob = W < 760;
    s.W = W; s.H = H; s.iw = mob ? Math.min(W * .54, 260) : Math.min(330, Math.max(210, W * .2)); s.gap = s.iw * (mob ? 1.02 : 1.12);
    s.y0 = mob ? Math.max(150, H * .2) : Math.max(150, H * .2); s.sag = mob ? 14 : 26;
    lineSvg.current?.setAttribute("viewBox", `0 0 ${W} ${H}`);
    pcs.current.forEach((el) => el && (el.style.width = s.iw + "px"));
  }, []);

  const center = (i: number) => { S.current.awayT = 0; S.current.v = 0; tgt.current = -i * S.current.gap; };
  const tgt = useRef<number | null>(null);

  useEffect(() => {
    const s = S.current; layout();
    s.off = -2 * s.gap; tgt.current = s.off;
    let raf = 0, last = performance.now();
    const yAt = (x: number) => { const u = (x / s.W) * 2 - 1; return s.y0 + s.sag * (1 - u * u); };
    const frame = (now: number) => {
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (!s.drag) {
        if (tgt.current !== null) { s.v = (tgt.current - s.off) * 7; if (Math.abs(tgt.current - s.off) < .5) tgt.current = null; }
        else { s.v *= Math.exp(-dt * 3.2); if (Math.abs(s.v) < 60) { const k = Math.round(-s.off / s.gap); tgt.current = -Math.max(0, Math.min(N - 1, k)) * s.gap; } }
        s.off += s.v * dt;
        const mn = -(N - 1) * s.gap; if (s.off > 0) s.off += (0 - s.off) * .15; if (s.off < mn) s.off += (mn - s.off) * .15;
      }
      const acc = (s.v - s.vp) / Math.max(dt, .001); s.vp = s.v;
      s.away += (s.awayT - s.away) * Math.min(1, dt * 6);
      const hooks: number[] = [];
      for (let i = 0; i < N; i++) {
        const el = pcs.current[i]; if (!el) continue;
        let x = s.W / 2 + i * s.gap + s.off;
        const side = i === s.det ? 0 : Math.sign(i - (s.det < 0 ? 0 : s.det)) || 1;
        x += side * s.away * s.W * .9;
        const y = yAt(x); hooks.push(x);
        const f = -acc * .00011 + Math.sin(now / 900 + i * 1.7) * .02;
        s.om[i] += (-26 * s.th[i] - 2.6 * s.om[i] + f * 26) * dt; s.th[i] += s.om[i] * dt;
        s.tgw[i] += (-14 * (s.tg[i] - s.th[i] * -.6) - 1.6 * s.tgw[i]) * dt; s.tg[i] += s.tgw[i] * dt;
        const tp = (now - s.turn[i]) / 1250; let sx = 1;
        if (tp >= 0 && tp < 1) { const e = tp < .5 ? 4 * tp ** 3 : 1 - (-2 * tp + 2) ** 3 / 2; sx = Math.cos(e * Math.PI * 2); }
        el.style.transform = `translate3d(${x - s.iw / 2}px,${y - s.iw * .056}px,0) rotate(${s.th[i]}rad)`;
        el.style.opacity = i === s.det ? "0" : String(1 - s.away * .9);
        (el.children[1] as HTMLElement).style.transform = `scaleX(${sx})`;
        (el.children[1] as HTMLElement).style.filter = sx < 0 ? "brightness(.84)" : "";
        (el.children[2] as HTMLElement).style.transform = `rotate(${s.tg[i]}rad)`;
      }
      // the rope dips a little at each hook
      let d = "";
      for (let x = -10; x <= s.W + 10; x += 10) {
        let dip = 0; for (const hx of hooks) dip += 5 * Math.exp(-((x - hx) ** 2) / (2 * 60 ** 2));
        d += (d ? "L" : "M") + x + " " + (yAt(x) + dip - 4).toFixed(1);
      }
      line.current?.setAttribute("d", d);
      const c = Math.max(0, Math.min(N - 1, Math.round(-s.off / s.gap))); if (c !== curRef.current) { curRef.current = c; setCur(c); }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    addEventListener("resize", layout);
    return () => { cancelAnimationFrame(raf); removeEventListener("resize", layout); };
  }, [layout]);
  const curRef = useRef(0);

  const tap = (i: number) => {
    const s = S.current;
    if (s.sel === i) { openDet(i); return; }
    s.sel = i; setSel(i); s.turn[i] = performance.now(); s.om[i] += 1.4; center(i);
  };
  const openDet = (i: number) => { const s = S.current; s.det = i; s.awayT = 1; setDet(i); };
  const closeDet = () => { const s = S.current; const i = s.det; s.awayT = 0; s.sel = -1; setSel(null); setTimeout(() => { s.det = -1; setDet(null); }, 380); if (i >= 0) center(i); };

  const onDown = (e: React.PointerEvent) => {
    const s = S.current; if (s.det >= 0) return;
    s.drag = true; s.lx = e.clientX; s.lt = performance.now(); s.moved = 0; tgt.current = null; s.v = 0;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    const s = S.current; if (!s.drag) return;
    const now = performance.now(), dx = e.clientX - s.lx, dt = Math.max(1, now - s.lt) / 1000;
    s.off += dx; s.v = s.v * .6 + (dx / dt) * .4; s.lx = e.clientX; s.lt = now; s.moved += Math.abs(dx);
  };
  const onUp = (e: React.PointerEvent) => {
    const s = S.current; if (!s.drag) return; s.drag = false;
    if (s.moved < 8) {
      let best = -1, bd = 1e9;
      pcs.current.forEach((el, i) => { if (!el) return; const r = el.getBoundingClientRect(); if (e.clientY > r.top && e.clientY < r.bottom + 20) { const dd = Math.abs(e.clientX - (r.left + r.width / 2)); if (dd < bd && dd < s.iw * .6) { bd = dd; best = i; } } });
      if (best >= 0) tap(best);
    }
  };
  useEffect(() => {
    const el = stage.current!;
    const w = (e: WheelEvent) => { const s = S.current; if (s.det >= 0) return; const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; e.preventDefault(); tgt.current = null; s.v = -d * 9; };
    const k = (e: KeyboardEvent) => { const s = S.current; if (e.key === "Escape" && s.det >= 0) closeDet(); if (s.det >= 0) return; if (e.key === "ArrowRight") center(Math.min(N - 1, curRef.current + 1)); if (e.key === "ArrowLeft") center(Math.max(0, curRef.current - 1)); if (e.key === "Enter") tap(curRef.current); };
    el.addEventListener("wheel", w, { passive: false }); addEventListener("keydown", k);
    return () => { el.removeEventListener("wheel", w); removeEventListener("keydown", k); };
  });

  const say = (t: string) => { setToast(t); setTimeout(() => setToast(""), 2600); };

  return (
    <div className={`bat${det !== null ? " is-det" : ""}`}>
      <header className="bt-h">
        <a href="https://batstore.hu" className="bt-logo" aria-label="BAT store"><span /></a>
        <div className="bt-ic">
          <button aria-label="Keresés" onClick={() => say("Koncepcióterv: a keresés a batstore.hu-n működik.")}><svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5 21 21" /></svg></button>
          <button aria-label="Fiók" onClick={() => say("Koncepcióterv: a fiók a batstore.hu-n érhető el.")}><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg></button>
          <button aria-label={`Kosár, ${bag} termék`} className="bt-bag" onClick={() => say(bag ? `${bag} darab a kosárban. A rendelés a batstore.hu-n történik.` : "A kosár még üres.")}><svg viewBox="0 0 24 24"><path d="M5 8h14l-1 13H6z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>{bag > 0 && <b key={bag}>{bag}</b>}</button>
        </div>
      </header>
      <nav className="bt-sub" aria-label="Kategória"><span>Új kollekció</span><i>·</i><span>Pulóverek és garbók</span></nav>

      <div className="bt-stage" ref={stage} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} role="listbox" aria-label="Pulóverek a kötélen" tabIndex={0}>
        <svg className="bt-rope" ref={lineSvg} aria-hidden><path ref={line} /></svg>
        {DATA.map((q, i) => (
          <div key={q.id} className={`pc${sel === i ? " sel" : ""}`} ref={(el) => { pcs.current[i] = el; }} role="option" aria-selected={sel === i} aria-label={`${q.name}, ${ft(q.price)}`}>
            <Hanger />
            <div className="tw"><img src={`/batstore/${q.id}.webp`} alt="" draggable={false} style={{ aspectRatio: `${q.w}/${q.h}` }} /></div>
            <div className="tag"><i /><span><b>BAT</b>{ft(q.price).replace(" Ft", "")}</span></div>
          </div>
        ))}
      </div>

      <footer className="bt-f">
        <div className="bt-hint">
          <p>{sel === null ? <>Koppints egy darabra: megfordul.<br />Még egyszer: jön közelebb.</> : <><b className="bt-n">{DATA[sel].name}</b><br />Koppints újra a részletekhez.</>}</p>
          <div className="bt-prog"><i style={{ width: `${((cur + 1) / N) * 100}%` }} /></div>
          <small>{String(cur + 1).padStart(2, "0")} / {N} darab</small>
        </div>
        <div className="bt-right">
          <p>Pulóverek és garbók a BAT store-tól.<br />48 órán belül nálad.</p>
          <a href="https://batstore.hu/puloverek">Teljes kollekció <span aria-hidden>→</span></a>
        </div>
      </footer>

      {det !== null && <Detail i={det} onClose={closeDet} onAdd={() => setBag((b) => b + 1)} onSwap={(j) => { const s = S.current; s.det = j; s.sel = j; s.off = -j * s.gap; tgt.current = s.off; setDet(j); setSel(j); }} />}
      <p className="bt-concept">Koncepcióterv, nem hivatalos oldal · <a href="/">HRVT</a></p>
      <div className={`bt-toast${toast ? " on" : ""}`} role="status">{toast}</div>
    </div>
  );
}

function Detail({ i, onClose, onAdd, onSwap }: { i: number; onClose: () => void; onAdd: () => void; onSwap: (j: number) => void }) {
  const p = DATA[i];
  const [g, setG] = useState(0), [size, setSize] = useState<string | null>(null), [st, setSt] = useState<"idle" | "adding" | "done" | "need">("idle");
  const piece = useRef<HTMLDivElement>(null), sx = useRef(0);
  useEffect(() => { setG(0); setSize(null); setSt("idle"); }, [i]);
  useEffect(() => { // a gentle swing when it arrives on its own hanger
    let raf = 0, th = .16, om = 0, last = performance.now();
    const f = (n: number) => { const dt = Math.min(.05, (n - last) / 1000); last = n; om += (-22 * th - 1.5 * om) * dt; th += om * dt + Math.sin(n / 1100) * .0004; if (piece.current) piece.current.style.transform = `rotate(${th}rad)`; raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf);
  }, [i]);
  const add = () => {
    if (!size) { setSt("need"); setTimeout(() => setSt("idle"), 900); return; }
    setSt("adding"); setTimeout(() => { setSt("done"); onAdd(); }, 850);
  };
  const imgs = [`/batstore/${p.id}.webp`, `/batstore/${p.id}-m1.webp`, `/batstore/${p.id}-m2.webp`, `/batstore/${p.id}-m3.webp`];
  return (
    <section className="det" aria-label={p.name}>
      <button className="det-back" onClick={onClose} aria-label="Vissza a kötélhez"><svg viewBox="0 0 24 24"><path d="M15 5 8 12l7 7" /></svg></button>
      <div className="det-vis" onPointerDown={(e) => { sx.current = e.clientX; }} onPointerUp={(e) => { const d = e.clientX - sx.current; if (Math.abs(d) > 40) setG((x) => Math.max(0, Math.min(3, x + (d < 0 ? 1 : -1)))); }}>
        <div className={`det-hang${g ? " off" : ""}`} ref={piece}><Hanger /><img src={imgs[0]} alt={`${p.name} elölről`} draggable={false} /></div>
        {[1, 2, 3].map((k) => <img key={k} className={`det-ph${g === k ? " on" : ""}`} src={imgs[k]} alt={`${p.name} viselve, ${k}. fotó`} draggable={false} loading="lazy" />)}
        <div className="det-dots" role="tablist" aria-label="Fotók">{imgs.map((_, k) => <button key={k} role="tab" aria-selected={g === k} aria-label={k ? `${k}. fotó` : "Termék"} className={g === k ? "on" : ""} onClick={() => setG(k)} />)}</div>
        {fam(p).length > 1 && (
          <div className="det-col" aria-label="Színek">
            {fam(p).map((q) => { const j = DATA.indexOf(q); return <button key={q.id} aria-label={q.name} className={j === i ? "on" : ""} style={{ background: q.col }} onClick={() => onSwap(j)} />; })}
            <small>{p.name.split(" ")[0]}</small>
          </div>
        )}
      </div>
      <div className="det-info">
        <p className="det-ix">{String(i + 1).padStart(2, "0")} / {N}</p>
        <h1>{p.name}</h1>
        <p className="det-pr">{ft(p.price)}</p>
        <p className="det-hint"><svg viewBox="0 0 24 24"><path d="M7 12h10M13 8l4 4-4 4" /></svg>{g ? `Viselve · ${g}/3` : "Elöl · húzd oldalra a fotókhoz"}</p>
        <div className="det-sz-h"><span>Méret</span><a href="https://batstore.hu/merettabla">Mérettáblázat ↗</a></div>
        <div className={`det-sz${st === "need" ? " shake" : ""}`} role="radiogroup" aria-label="Méret">
          {p.sizes.map((z) => <button key={z} role="radio" aria-checked={size === z} className={size === z ? "on" : ""} onClick={() => { setSize(z); if (st === "done") setSt("idle"); }}>{z}</button>)}
        </div>
        <button className={`det-add ${st}`} onClick={add} disabled={st === "adding"}>
          <svg viewBox="0 0 24 24"><path d="M5 8h14l-1 13H6z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>
          <span>{st === "adding" ? "Hozzáadás…" : st === "done" ? `Kosárban · ${size}` : st === "need" ? "Előbb válassz méretet" : `Kosárba · ${ft(p.price)}`}</span>
        </button>
        <p className="det-desc">{p.desc}</p>
        <a className="det-link" href={p.url}>Megnézem a batstore.hu-n ↗</a>
      </div>
    </section>
  );
}
