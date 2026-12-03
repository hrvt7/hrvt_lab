"use client";
import { useEffect, useRef, useState } from "react";
import { T, EMAIL, PHONE_TEL, INSTA, type Lang } from "./copy";

type L = (typeof T)["hu"];

function useIn<E extends Element>(th = 0.35) {
  const r = useRef<E>(null); const [on, set] = useState(false);
  useEffect(() => { const el = r.current; if (!el) return; const io = new IntersectionObserver(([e]) => set(e.isIntersecting), { threshold: th }); io.observe(el); return () => io.disconnect(); }, [th]);
  return [r, on] as const;
}

/* lassú, alig mozgó köd a hero mögött, a kurzor alatt finom fényfolttal */
function Fog() {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = cv.current!; const gl = c.getContext("webgl", { alpha: true, premultipliedAlpha: false }); if (!gl) return;
    const fs = `precision mediump float;uniform vec2 R;uniform float t;uniform vec2 M;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p*=2.02;a*=.5;}return v;}
    void main(){vec2 uv=gl_FragCoord.xy/R;vec2 p=uv*vec2(R.x/R.y,1.)*2.2;
      float f=fb(p+vec2(t*.02,-t*.015)+fb(p*1.3-t*.01));
      float top=smoothstep(.2,1.,uv.y);float spot=1.-smoothstep(0.,.45,distance(uv*vec2(R.x/R.y,1.),M*vec2(R.x/R.y,1.)));
      vec3 c=vec3(.09,.09,.1)*f*top*1.4+vec3(1.,.36,.13)*spot*spot*.07;
      gl_FragColor=vec4(c,1.);}`;
    const sh = (ty: number, s: string) => { const o = gl.createShader(ty)!; gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const pr = gl.createProgram()!; gl.attachShader(pr, sh(gl.VERTEX_SHADER, "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}")); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(pr, "R"), ut = gl.getUniformLocation(pr, "t"), uM = gl.getUniformLocation(pr, "M");
    let m = [0.7, 0.6], tm = [0.7, 0.6], raf = 0, vis = true; const t0 = performance.now();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mv = (e: PointerEvent) => { const r = c.getBoundingClientRect(); tm = [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height]; };
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; }); io.observe(c);
    const loop = () => {
      raf = requestAnimationFrame(loop); if (!vis) return;
      const d = Math.min(1.5, devicePixelRatio || 1); const w = Math.round(c.clientWidth * d * 0.6), hh = Math.round(c.clientHeight * d * 0.6);
      if (c.width !== w || c.height !== hh) { c.width = w; c.height = hh; gl.viewport(0, 0, w, hh); }
      m = [m[0] + (tm[0] - m[0]) * 0.05, m[1] + (tm[1] - m[1]) * 0.05];
      gl.uniform2f(uR, w, hh); gl.uniform1f(ut, reduced ? 10 : (performance.now() - t0) / 1000); gl.uniform2f(uM, m[0], m[1]); gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    addEventListener("pointermove", mv, { passive: true }); raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener("pointermove", mv); };
  }, []);
  return <canvas ref={cv} className="h-fog" aria-hidden />;
}

/* Állapotikon: kör, ami kitöltődik, majd pipává alakul (Lottie-szerű, kódból) */
function StateIcon({ on, done }: { on: boolean; done: boolean }) {
  return (
    <svg className={`si${on ? " on" : ""}${done ? " done" : ""}`} viewBox="0 0 16 16" aria-hidden>
      <circle cx="8" cy="8" r="6.5" className="ring" pathLength={1} />
      <circle cx="8" cy="8" r="3" className="dotc" />
      <path d="M5 8.3 7.1 10.4 11 6" className="tick" pathLength={1} />
    </svg>
  );
}

function Letter({ t, marks }: { t: L; marks: boolean }) {
  const body = t.mail.body.join("\n");
  const parts: { s: string; m?: string; k?: number }[] = [];
  let rest = body; const ms = t.mail.marks.map(([s, l], k) => ({ s, l, k, i: body.indexOf(s) })).filter((x) => x.i >= 0).sort((a, b) => a.i - b.i);
  let pos = 0; for (const x of ms) { if (x.i < pos) continue; parts.push({ s: body.slice(pos, x.i) }); parts.push({ s: x.s, m: x.l, k: x.k }); pos = x.i + x.s.length; } parts.push({ s: body.slice(pos) }); rest = "";
  return (
    <div className={`letter${marks ? " marks" : ""}`}>
      <div className="lt-h"><span className="av">{t.mail.from.split(" ").map((w) => w[0]).join("")}</span><div><b>{t.mail.from}</b><span>{t.mail.subj}</span></div></div>
      <p className="lt-b">{parts.map((p, i) => p.m ? <mark key={i} style={{ ["--k" as string]: p.k }} data-l={p.m}>{p.s}</mark> : <span key={i}>{p.s}</span>)}{rest}</p>
    </div>
  );
}

function Draft({ t, typing, sent }: { t: L; typing: boolean; sent: boolean }) {
  const [n, setN] = useState(0);
  useEffect(() => { if (!typing) { setN(0); return; } let i = 0; const id = setInterval(() => { i += 2; setN(i); if (i >= t.mail.draft.length) clearInterval(id); }, 18); return () => clearInterval(id); }, [typing, t.mail.draft]);
  return (
    <div className={`draft${typing ? " on" : ""}`}>
      <div className="dr-l"><i />{t.agentLbl}</div>
      <p>{t.mail.draft.slice(0, n)}<span className="caret" /></p>
      <div className="dr-b"><span className={`pri${sent ? " sent" : ""}`}>{sent ? `✓ ${t.sent}` : t.approve}</span><span className="sec">{t.edit}</span></div>
    </div>
  );
}

/* A hero termékablaka: egy levél végigmegy az állapotokon */
function AgentApp({ t }: { t: L }) {
  const [ref, inView] = useIn<HTMLDivElement>(0.2);
  const [st, setSt] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const dur = [1600, 1600, 2400, 3600, 2600];
    let s = 0; setSt(0); let id = 0;
    const next = () => { id = window.setTimeout(() => { s = (s + 1) % 5; setSt(s); next(); }, dur[s]); };
    next(); return () => clearTimeout(id);
  }, [inView]);
  const card = useRef<HTMLDivElement>(null);
  const spot = (e: React.PointerEvent) => { const r = card.current!.getBoundingClientRect(); card.current!.style.setProperty("--mx", `${e.clientX - r.left}px`); card.current!.style.setProperty("--my", `${e.clientY - r.top}px`); };
  return (
    <div ref={ref} className="app-wrap">
      <div ref={card} className="app" onPointerMove={spot} aria-label="HRVT agent – bemutató felület" role="img">
        <aside className="app-side">
          <div className="ws"><span className="wsl">H</span>HRVT Agent</div>
          {t.side.map((s, i) => <div key={i} className={`si-row${(i === 0 && st < 2) || (i === 1 && st === 2) || (i === 2 && st === 3) || (i === 3 && st === 4) ? " act" : ""}`}><span className="dot" />{s}{i === 2 && st === 3 && <em>1</em>}</div>)}
        </aside>
        <div className="app-list">
          <div className="al-h">{t.side[0]}<span>{st >= 1 ? "4" : "3"}</span></div>
          {t.inbox.map(([f, s, tag], i) => (
            <div key={i} className={`row${i === 0 ? " first" : ""}${i === 0 && st >= 0 ? " in" : ""}${i === 0 ? " sel" : ""}`}>
              <StateIcon on={i === 0 && st >= 1} done={i === 0 ? st >= 3 : i > 1} />
              <div className="rw"><b>{f}</b><span>{s}</span></div>
              <span className={`tag${i === 0 ? (st >= 1 ? " show o" : "") : " show"}`}>{tag}</span>
            </div>
          ))}
        </div>
        <div className="app-det">
          <div className="steps">{t.states.map((s, i) => <span key={i} className={i <= st ? "on" : ""}>{s}</span>)}</div>
          <Letter t={t} marks={st >= 2} />
          <div className={`fields${st >= 2 ? " on" : ""}`}>{t.mail.marks.map(([v, l], k) => <span key={k} style={{ ["--k" as string]: k }}><em>{l}</em>{v}</span>)}</div>
          <Draft t={t} typing={st >= 3} sent={st >= 4} />
          <div className={`inv${st >= 4 ? " on" : ""}`}><StateIcon on done />{t === T.hu ? "Számla · díjbekérő-tervezet kész" : "Invoice · draft ready"}</div>
        </div>
      </div>
      <div className="floor" aria-hidden />
    </div>
  );
}

/* Egy levél útja – négy állomás, mindegyikhez saját élő felületrészlet */
function Station({ k, t }: { k: number; t: L }) {
  const [ref, on] = useIn<HTMLDivElement>(0.45);
  const [h, p] = t.steps[k];
  const ui = [
    <div key="a" className="frag inbox">{t.inbox.map(([f, s, tag], i) => <div key={i} className={`row${on ? " in" : ""}`} style={{ ["--i" as string]: i }}><StateIcon on={on} done={i > 1} /><div className="rw"><b>{f}</b><span>{s}</span></div><span className={`tag show${i === 0 ? " o" : ""}`}>{tag}</span></div>)}</div>,
    <div key="b" className="frag"><Letter t={t} marks={on} /><div className={`fields${on ? " on" : ""}`}>{t.mail.marks.map(([v, l], i) => <span key={i} style={{ ["--k" as string]: i }}><em>{l}</em>{v}</span>)}</div></div>,
    <div key="c" className="frag"><Draft t={t} typing={on} sent={false} /></div>,
    <div key="d" className="frag acts">{(t === T.hu ? [["08:14", "Válasz elküldve"], ["08:14", "Díjbekérő-tervezet kész"], ["08:15", "Felmérés a naptárban: kedd 10:00"], ["17:00", "Napi összefoglaló neked"]] : [["08:14", "Reply sent"], ["08:14", "Draft invoice ready"], ["08:15", "Site visit in calendar: Tue 10:00"], ["17:00", "Daily summary to you"]]).map(([tm, a], i) => <div key={i} className={`act${on ? " on" : ""}`} style={{ ["--i" as string]: i }}><StateIcon on={on} done={on} /><time>{tm}</time><span>{a}</span></div>)}</div>,
  ][k];
  return (
    <div ref={ref} className={`station${k % 2 ? " flip" : ""}${on ? " on" : ""}`}>
      <div className="st-t"><span className="st-n">{String(k + 1).padStart(2, "0")}</span><h3>{h}</h3><p>{p}</p></div>
      <div className="st-ui">{ui}</div>
    </div>
  );
}

/* Próbáld ki: egyszerű, böngészőben futó kinyerés */
function analyse(txt: string, lang: Lang) {
  const low = txt.toLowerCase();
  const type = /(árajánlat|ajánlat|quote|árat|mennyibe)/.test(low) ? "quote" : /(időpont|appointment|foglal|csütörtök|péntek|hétfő|kedd|szerda|monday|tuesday|thursday)/.test(low) ? "appt" : /(rendel|order|vásárol|db\b|darab)/.test(low) ? "order" : "other";
  const phone = txt.match(/(\+?\d[\d\s/-]{7,}\d)/)?.[1] ?? "";
  const email = txt.match(/[\w.+-]+@[\w-]+\.[\w.]+/)?.[0] ?? "";
  const qty = txt.match(/\d+[.,]?\d*\s?(?:m²|m2|nm|db|darab|pcs|kg|m)(?![\wáéíóöőúüű])/i)?.[0] ?? "";
  const dl = txt.match(/(?<![\wáéíóöőúüű])(jövő hét[\wáéíóöőúüű]*(?: folyamán)?|holnap[\wáéíóöőúüű]{0,4}|hétfő[\wáéíóöőúüű]{0,4}|kedd[\wáéíóöőúüű]{0,4}|szerd[\wáéíóöőúüű]{0,4}|csütörtök[\wáéíóöőúüű]{0,4}|péntek[\wáéíóöőúüű]{0,4}|szombat(?:on|ra|ig)?|vasárnap[\wáéíóöőúüű]{0,4}|\d{4}\.\s?\d{1,2}\.\s?\d{1,2}\.?|next week|tomorrow|monday|tuesday|wednesday|thursday|friday)(?![\wáéíóöőúüű])/i)?.[0] ?? "";
  const sig = txt.match(/(?:üdvözlettel|köszönettel|tisztelettel|regards|thanks|best)[,:]?\s*\n?\s*([A-ZÁÉÍÓÖŐÚÜŰ][\wáéíóöőúüű]+\s[A-ZÁÉÍÓÖŐÚÜŰ][\wáéíóöőúüű]+)/i)?.[1] ?? "";
  void lang; return { type, name: sig, phone, email, qty, dl };
}
function Try({ t, lang }: { t: L; lang: Lang }) {
  const sample = t.mail.body.join("\n");
  const [txt, setTxt] = useState(sample); const [res, setRes] = useState<ReturnType<typeof analyse> | null>(null); const [k, setK] = useState(0);
  useEffect(() => { setTxt(sample); setRes(null); }, [sample]);
  const run = () => { setRes(analyse(txt, lang)); setK((x) => x + 1); (window as unknown as { va?: (...x: unknown[]) => void }).va?.("event", { name: "try_analyse" }); };
  const rows = res ? [t.tryTypes[res.type as "quote"], res.name, res.phone, res.email, res.qty, res.dl, t.tryNext[res.type as "quote"]] : [];
  return (
    <div className="try">
      <div className="try-in">
        <textarea value={txt} onChange={(e) => setTxt(e.target.value)} rows={8} aria-label={t.tryH} spellCheck={false} />
        <div className="try-b"><button className="btn" onClick={run}>{t.tryBtn}</button><small>{t.tryNote}</small></div>
      </div>
      <div className="try-out" key={k} aria-live="polite">
        {t.tryOut.map((l, i) => (
          <div key={i} className={`to-row${res ? " on" : ""}`} style={{ ["--i" as string]: i }}>
            <span>{l}</span><b className={res && !rows[i] ? "na" : ""}>{res ? rows[i] || t.none : "—"}</b>
          </div>
        ))}
      </div>
    </div>
  );
}

function Services({ t }: { t: L }) {
  const [a, setA] = useState(0);
  return (
    <div className="svc">
      {t.svc.map(([h, p], i) => (
        <button key={i} className={`svc-r${a === i ? " on" : ""}`} onMouseEnter={() => setA(i)} onFocus={() => setA(i)} onClick={() => setA(i)} aria-expanded={a === i}>
          <span className="n">{String(i + 1).padStart(2, "0")}</span><h3>{h}</h3><p>{p}</p><span className="arr" aria-hidden>→</span>
        </button>
      ))}
    </div>
  );
}

function Process({ t }: { t: L }) {
  const box = useRef<HTMLDivElement>(null); const [p, setP] = useState(0);
  useEffect(() => { const on = () => { const el = box.current; if (!el) return; const r = el.getBoundingClientRect(); setP(Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35)))); }; addEventListener("scroll", on, { passive: true }); on(); return () => removeEventListener("scroll", on); }, []);
  const spans = [[0, 0.18], [0.12, 0.34], [0.3, 0.72], [0.66, 0.86], [0.82, 1]];
  return (
    <div className="gantt" ref={box}>
      <div className="g-scale" aria-hidden>{["01", "02", "03", "04", "05", "06", "07", "08"].map((w) => <span key={w}>{w}</span>)}</div>
      {t.proc.map(([h, d], i) => {
        const [s, e] = spans[i]; const f = Math.min(1, Math.max(0, (p * 1.15 - s) / (e - s)));
        return (
          <div key={i} className="g-row">
            <div className="g-l"><StateIcon on={f > 0} done={f >= 1} /><b>{h}</b><span>{d}</span></div>
            <div className="g-track"><i style={{ left: `${s * 100}%`, width: `${(e - s) * 100}%` }}><em style={{ transform: `scaleX(${f})` }} /></i></div>
          </div>
        );
      })}
    </div>
  );
}

export function Site() {
  const [lang, setLang] = useState<Lang>("hu");
  useEffect(() => { try { const q = new URLSearchParams(location.search).get("lang"); const s = q || localStorage.getItem("hrvt-lang"); if (s === "en" || s === "hu") setLang(s); } catch {} }, []);
  useEffect(() => { document.documentElement.lang = lang; try { localStorage.setItem("hrvt-lang", lang); } catch {} }, [lang]);
  useEffect(() => { const h = (e: MouseEvent) => { const a = (e.target as HTMLElement).closest<HTMLElement>("[data-track]"); if (a) (window as unknown as { va?: (...x: unknown[]) => void }).va?.("event", { name: a.dataset.track }); }; document.addEventListener("click", h); return () => document.removeEventListener("click", h); }, []);
  const t = T[lang];
  const MAIL = `mailto:${EMAIL}?subject=${encodeURIComponent(lang === "hu" ? "AI agent / automatizálás" : "AI agent / automation")}`;
  const WA = `https://wa.me/${PHONE_TEL.replace("+", "")}?text=${encodeURIComponent(lang === "hu" ? "Szia Ádám, automatizálásról beszélnék." : "Hi Ádám, I’d like to talk about automation.")}`;
  return (
    <div className="x">
      <header className="nav">
        <a href="#top" className="logo"><img src="/kabel/logo-dark.svg" alt="HRVT" width={96} height={42} /></a>
        <nav aria-label={lang === "hu" ? "Fő navigáció" : "Main navigation"}>
          <a href="#ut">{t.nav[0]}</a><a href="#probald">{t.nav[1]}</a><a href="#szolgaltatasok">{t.nav[2]}</a><a href="#folyamat">{t.nav[3]}</a>
        </nav>
        <div className="lang" role="group" aria-label="Language"><button aria-pressed={lang === "hu"} onClick={() => setLang("hu")}>HU</button><button aria-pressed={lang === "en"} onClick={() => setLang("en")}>EN</button></div>
        <a className="pill" href={MAIL} data-track="email">{t.talk}</a>
      </header>

      <main id="top">
        <section className="hero">
          <Fog />
          <div className="wrap hero-t">
            <h1>{t.h1.split(" ").map((w, i) => <span key={i} style={{ ["--i" as string]: i }}>{w} </span>)}</h1>
            <div className="hero-r">
              <p>{t.lead}</p>
              <div className="ctas"><a className="btn" href={MAIL} data-track="email">{t.talk}</a><a className="ghost" href="#probald">{t.try}</a></div>
            </div>
          </div>
          <div className="wrap"><AgentApp t={t} /></div>
          <div className="wrap tools"><span>{t.toolsLbl}</span><ul>{t.tools.map((x) => <li key={x}>{x}</li>)}</ul></div>
        </section>

        <section id="ut" className="sec">
          <div className="wrap">
            <p className="eye">{t.pathEye}</p><h2>{t.pathH}</h2>
            <div className="path">{[0, 1, 2, 3].map((k) => <Station key={k} k={k} t={t} />)}</div>
          </div>
        </section>

        <section id="probald" className="sec">
          <div className="wrap"><p className="eye">{t.tryEye}</p><h2>{t.tryH}</h2><p className="sub">{t.tryP}</p><Try t={t} lang={lang} /></div>
        </section>

        <section id="szolgaltatasok" className="sec">
          <div className="wrap two"><div><p className="eye">{t.svcEye}</p><h2>{t.svcH}</h2></div><Services t={t} /></div>
        </section>

        <section id="folyamat" className="sec">
          <div className="wrap"><p className="eye">{t.procEye}</p><h2>{t.procH}</h2><Process t={t} /></div>
        </section>

        <section id="kapcsolat" className="sec end">
          <div className="wrap">
            <h2 className="big">{t.endH}</h2><p className="sub">{t.endP}</p>
            <div className="ctas"><a className="btn" href={MAIL} data-track="email">{EMAIL}</a><a className="ghost" href={WA} target="_blank" rel="noopener" data-track="whatsapp">{t.wa}</a></div>
          </div>
          <footer className="wrap foot"><img src="/kabel/logo-dark.svg" alt="HRVT" width={76} height={33} /><a href={INSTA} target="_blank" rel="noopener">Instagram @hrvt.7</a><span>© 2026 HRVT</span></footer>
        </section>
      </main>
    </div>
  );
}
