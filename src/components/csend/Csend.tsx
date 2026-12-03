"use client";
import { useEffect, useRef, useState } from "react";
import { T, EMAIL, PHONE_TEL, INSTA, type Lang } from "./copy";

/* Hero-ábra: körök, középen az agent. Egy narancs pont fut be a perem egyik bemenetéről a középpontba,
   onnan ki a kurzor irányába; minden beérkezésnél egy naplósor gépelődik ki. */
function Orbit({ rim, onBeat }: { rim: readonly string[]; onBeat: (i: number) => void }) {
  const svg = useRef<SVGSVGElement>(null);
  const dot = useRef<SVGCircleElement>(null);
  const ray = useRef<SVGLineElement>(null);
  const tip = useRef<SVGCircleElement>(null);
  useEffect(() => {
    const C = 260, R = 200;
    const ins = [[C - R, C], [C, C - R], [C + R * Math.cos(-0.5), C + R * Math.sin(-0.5) * -1]];
    let ang = Math.PI / 4, want = ang, raf = 0, t0 = performance.now(), beat = -1;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mv = (e: PointerEvent) => { const r = svg.current!.getBoundingClientRect(); want = Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)); };
    const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
    const loop = () => {
      raf = requestAnimationFrame(loop);
      let d = want - ang; d = Math.atan2(Math.sin(d), Math.cos(d)); ang += d * 0.06;
      const ex = C + Math.cos(ang) * 200, ey = C + Math.sin(ang) * 200;
      ray.current!.setAttribute("x2", String(ex)); ray.current!.setAttribute("y2", String(ey));
      tip.current!.setAttribute("cx", String(ex)); tip.current!.setAttribute("cy", String(ey));
      const T = 3.2, t = reduced ? 0 : ((performance.now() - t0) / 1000) % (T * 3), k = Math.floor(t / T), u = (t % T) / T;
      const src = ins[k];
      let x = C, y = C, o = 1;
      if (u < 0.45) { const e = ease(u / 0.45); x = src[0] + (C - src[0]) * e; y = src[1] + (C - src[1]) * e; }
      else if (u < 0.55) { x = C; y = C; }
      else if (u < 0.95) { const e = ease((u - 0.55) / 0.4); x = C + (ex - C) * e; y = C + (ey - C) * e; }
      else { x = ex; y = ey; o = 1 - (u - 0.95) / 0.05; }
      dot.current!.setAttribute("cx", String(x)); dot.current!.setAttribute("cy", String(y)); dot.current!.style.opacity = String(o);
      const b = k * 2 + (u > 0.5 ? 1 : 0); if (b !== beat) { beat = b; if (u > 0.5) onBeat(k); }
    };
    addEventListener("pointermove", mv, { passive: true }); raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); removeEventListener("pointermove", mv); };
  }, [onBeat]);
  const C = 260;
  const ins = [[60, 260], [260, 60], [260 + 200 * Math.cos(-0.5), 260 - 200 * Math.sin(-0.5)]];
  return (
    <svg ref={svg} className="c-orbit" viewBox="0 0 520 520" aria-hidden>
      <g className="ring"><circle cx={C} cy={C} r={200} /><circle cx={C} cy={C} r={130} /><circle cx={C} cy={C} r={60} className="in" /></g>
      {ins.map(([x, y], i) => (<g key={i}><line x1={x} y1={y} x2={C} y2={C} className="spoke" /><circle cx={x} cy={y} r={4} className="node" /><text x={x} y={y - 14} textAnchor="middle">{rim[i]}</text></g>))}
      <line ref={ray} x1={C} y1={C} x2={C} y2={C} className="ray" />
      <circle ref={tip} r={4} className="tip" />
      <circle cx={C} cy={C} r={6} className="core" />
      <circle ref={dot} r={5} className="dot" />
    </svg>
  );
}

function Typed({ a, b, show }: { a: string; b: string; show: boolean }) {
  const [n, setN] = useState(0); const full = a + " " + b;
  useEffect(() => { if (!show) return; setN(0); let i = 0; const id = setInterval(() => { i++; setN(i); if (i >= full.length) clearInterval(id); }, 22); return () => clearInterval(id); }, [show, full]);
  const s = full.slice(0, n);
  return <>{s.slice(0, a.length)}{s.length > a.length && <b>{s.slice(a.length)}</b>}</>;
}

function useIn<T extends Element>(th = 0.4, once = false) {
  const r = useRef<T>(null); const [on, set] = useState(false);
  useEffect(() => { const el = r.current; if (!el) return; const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { set(true); if (once) io.disconnect(); } else if (!once) set(false); }, { threshold: th }); io.observe(el); return () => io.disconnect(); }, [th, once]);
  return [r, on] as const;
}

/* Szolgáltatások: görgetésre a középre érő sor világosodik ki, a leírása jobbra áll be */
function Services({ items }: { items: readonly (readonly [string, string])[] }) {
  const refs = useRef<(HTMLLIElement | null)[]>([]); const [act, setAct] = useState(0);
  useEffect(() => {
    const on = () => { let best = 0, bd = 1e9; refs.current.forEach((el, i) => { if (!el) return; const r = el.getBoundingClientRect(); const d = Math.abs(r.top + r.height / 2 - innerHeight * 0.5); if (d < bd) { bd = d; best = i; } }); setAct(best); };
    addEventListener("scroll", on, { passive: true }); on(); return () => removeEventListener("scroll", on);
  }, []);
  return (
    <div className="c-svc">
      <ol>
        {items.map(([h, p], i) => (
          <li key={i} ref={(el) => { refs.current[i] = el; }} className={i === act ? "on" : ""} onMouseEnter={() => setAct(i)}>
            <span className="n">{String(i + 1).padStart(2, "0")}</span><h3>{h}</h3><p className="m">{p}</p>
          </li>
        ))}
      </ol>
      <div className="c-svc-d" aria-hidden><span className="n">{String(act + 1).padStart(2, "0")}</span><p key={act}>{items[act][1]}</p></div>
    </div>
  );
}

/* Egy nap: a sorok görgetésre jelennek meg, az óra a legutolsó látható sor idejét mutatja */
function Day({ rows, note }: { rows: readonly (readonly [string, string, string])[]; note: string }) {
  const box = useRef<HTMLDivElement>(null); const [n, setN] = useState(0);
  useEffect(() => {
    const on = () => { const el = box.current; if (!el) return; const r = el.getBoundingClientRect(); const p = (innerHeight * 0.7 - r.top) / r.height; setN(Math.max(0, Math.min(rows.length, Math.ceil(p * rows.length * 1.1)))); };
    addEventListener("scroll", on, { passive: true }); on(); return () => removeEventListener("scroll", on);
  }, [rows.length]);
  return (
    <div className="c-day" ref={box}>
      <div className="c-clock" aria-hidden>{n ? rows[n - 1][0] : "07:00"}</div>
      <ol>
        {rows.map(([t, a, b], i) => (<li key={i} className={i < n ? "on" : ""}><time>{t}</time><span>{a}</span><b>{b}</b></li>))}
      </ol>
      <p className="c-note">{note}</p>
    </div>
  );
}

function Process({ steps }: { steps: readonly (readonly [string, string])[] }) {
  const box = useRef<HTMLDivElement>(null); const [p, setP] = useState(0);
  useEffect(() => { const on = () => { const el = box.current; if (!el) return; const r = el.getBoundingClientRect(); setP(Math.min(1, Math.max(0, (innerHeight * 0.8 - r.top) / (r.height + innerHeight * 0.2)))); }; addEventListener("scroll", on, { passive: true }); on(); return () => removeEventListener("scroll", on); }, []);
  const act = Math.min(steps.length - 1, Math.floor(p * steps.length));
  return (
    <div className="c-proc" ref={box} style={{ ["--p" as string]: p.toFixed(3) }}>
      <div className="c-proc-line" aria-hidden><i /></div>
      <ol>{steps.map(([h, d], i) => (<li key={i} className={i <= act ? "on" : ""}><span className="n">{String(i + 1).padStart(2, "0")}</span><h3>{h}</h3><p>{d}</p></li>))}</ol>
    </div>
  );
}

export function Csend() {
  const [lang, setLang] = useState<Lang>("hu");
  useEffect(() => { try { const q = new URLSearchParams(location.search).get("lang"); const s = q || localStorage.getItem("hrvt-lang"); if (s === "en" || s === "hu") setLang(s); } catch {} }, []);
  useEffect(() => { document.documentElement.lang = lang; try { localStorage.setItem("hrvt-lang", lang); } catch {} }, [lang]);
  const t = T[lang];
  const [beats, setBeats] = useState<number[]>([]);
  const onBeat = useRef((k: number) => setBeats((b) => (b.includes(k) ? b : [...b, k]))).current;
  const MAIL = `mailto:${EMAIL}?subject=${encodeURIComponent(lang === "hu" ? "AI agent / automatizálás" : "AI agent / automation")}`;
  const WA = `https://wa.me/${PHONE_TEL.replace("+", "")}?text=${encodeURIComponent(lang === "hu" ? "Szia Ádám, automatizálásról beszélnék." : "Hi Ádám, I’d like to talk about automation.")}`;
  const [stackRef, stackOn] = useIn<HTMLDivElement>(0.5, true);
  useEffect(() => {
    const h = (e: MouseEvent) => { const a = (e.target as HTMLElement).closest<HTMLElement>("[data-track]"); if (a) (window as unknown as { va?: (...x: unknown[]) => void }).va?.("event", { name: a.dataset.track }); };
    document.addEventListener("click", h); return () => document.removeEventListener("click", h);
  }, []);
  const hh = (i: number) => ["09:41", "09:41", "09:42"][i];

  return (
    <div className="c">
      <header className="c-top">
        <a href="#top" className="c-logo"><img src="/kabel/logo-dark.svg" alt="HRVT" width={104} height={46} /></a>
        <nav className="c-nav" aria-label={lang === "hu" ? "Fő navigáció" : "Main navigation"}>
          <a href="#szolgaltatasok">{t.nav[0]}</a><a href="#egy-nap">{t.nav[1]}</a><a href="#folyamat">{t.nav[2]}</a>
          <span className="c-lang" role="group" aria-label="Language"><button aria-pressed={lang === "hu"} onClick={() => setLang("hu")}>HU</button><i>/</i><button aria-pressed={lang === "en"} onClick={() => setLang("en")}>EN</button></span>
          <a href="#kapcsolat" className="c-navc">{t.contact}</a>
        </nav>
      </header>

      <main id="top">
        <section className="c-hero" aria-labelledby="c-h1">
          <div className="c-hero-t">
            <p className="c-eye">{t.eye}</p>
            <h1 id="c-h1" className="c-h1">{t.h1a.map((l, i) => <span key={i} style={{ ["--i" as string]: i }}>{l}</span>)}<span className="dim" style={{ ["--i" as string]: 2 }}>{t.h1b}</span></h1>
            <p className="c-lead">{t.lead}</p>
            <div className="c-ctas"><a className="c-btn" href={MAIL} data-track="email">{t.talk}</a><a className="c-link" href="#folyamat">{t.how}</a></div>
          </div>
          <Orbit rim={t.rim} onBeat={onBeat} />
          <ol className="c-log" aria-hidden>
            {t.log.map(([a, b], i) => (<li key={i} className={beats.includes(i) ? "on" : ""}><span className="tm">{hh(i)} · </span><Typed a={a} b={b} show={beats.includes(i)} /></li>))}
          </ol>
        </section>

        <section id="szolgaltatasok" className="c-sec" aria-label={t.svcEye}>
          <p className="c-eye">{t.svcEye}</p>
          <Services items={t.svc} />
        </section>

        <section id="egy-nap" className="c-sec" aria-labelledby="c-day-h">
          <p className="c-eye">{t.dayEye}</p>
          <h2 id="c-day-h" className="c-h2">{t.dayH}</h2>
          <Day rows={t.day} note={t.dayNote} />
        </section>

        <section id="folyamat" className="c-sec" aria-labelledby="c-proc-h">
          <p className="c-eye">{t.procEye}</p>
          <h2 id="c-proc-h" className="c-h2">{t.procH}</h2>
          <Process steps={t.proc} />
          <div ref={stackRef} className={`c-stack${stackOn ? " on" : ""}`}>
            <p className="c-eye">{t.stackEye}</p>
            <p className="c-stack-l">{["Claude API", "n8n", "Make", "Supabase", "Vercel", "Next.js"].map((s, i) => <span key={s} style={{ ["--i" as string]: i }}>{s}</span>)}</p>
          </div>
        </section>

        <section id="kapcsolat" className="c-sec c-end" aria-labelledby="c-end-h">
          <p className="c-eye">{t.endEye}</p>
          <h2 id="c-end-h"><a className="c-mega" href={MAIL} data-track="email">{t.endH}</a></h2>
          <p className="c-lead">{t.endP}</p>
          <div className="c-ctas"><a className="c-btn" href={MAIL} data-track="email">{EMAIL}</a><a className="c-link" href={WA} target="_blank" rel="noopener" data-track="whatsapp">{t.wa}</a></div>
          <footer className="c-foot"><img src="/kabel/logo-dark.svg" alt="HRVT" width={84} height={37} /><a href={INSTA} target="_blank" rel="noopener">Instagram @hrvt.7</a><span>© 2026 HRVT</span></footer>
        </section>
      </main>
    </div>
  );
}
