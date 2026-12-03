"use client";
import { useEffect, useRef, useState } from "react";
import { LOGO_VB, LOGO_D, LOGO_CUR } from "./brand";
import { T, EMAIL, PHONE_TEL, INSTA, type Lang } from "./copy";

type L = (typeof T)["hu"];

function useIn<E extends Element>(th = 0.35) {
  const r = useRef<E>(null); const [on, set] = useState(false);
  useEffect(() => { const el = r.current; if (!el) return; const io = new IntersectionObserver(([e]) => set(e.isIntersecting), { threshold: th }); io.observe(el); return () => io.disconnect(); }, [th]);
  return [r, on] as const;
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


/* Döntött terminál a hero mögött: az agent naplója gépelődik, görgetésre tovább fut */
function Terminal({ lines }: { lines: readonly string[] }) {
  const [n, setN] = useState(0); const wrap = useRef<HTMLDivElement>(null);
  useEffect(() => { let i = 0; const id = setInterval(() => { i++; setN(i); if (i >= lines.length) clearInterval(id); }, 520); return () => clearInterval(id); }, [lines]);
  useEffect(() => { const on = () => { const el = wrap.current; if (!el) return; el.style.setProperty("--sy", String(Math.min(1, scrollY / innerHeight))); }; addEventListener("scroll", on, { passive: true }); on(); return () => removeEventListener("scroll", on); }, []);
  return (
    <div className="term" ref={wrap} aria-hidden>
      <div className="term-p">
        <div className="term-bar"><i /><i /><i /><span>hrvt · agent</span></div>
        {lines.map((l, i) => <div key={i} className={`tl${i < n ? " on" : ""}${l.startsWith("✓") ? " ok" : l.startsWith("→") ? " go" : " cmd"}`}>{i === 0 ? <><b>$</b> {l}</> : l}</div>)}
      </div>
    </div>
  );
}

/* minimális szintaxisszínező a kódpanelhez */
function hl(code: string) {
  const re = /(\/\/[^\n]*)|("(?:[^"\\]|\\.)*")|\b(export|const|await|async|return|new)\b|\b(agent|claude|crm|tablazat|szamlazo|naptar|emlekezteto|naplo|ertesites|sheet|invoicing|calendar|reminder|log|notify)\b|(\.[a-zA-Zőűáéíóöú]+(?=\())|(\b\d+\b)/g;
  const out: React.ReactNode[] = []; let last = 0, m: RegExpExecArray | null, k = 0;
  while ((m = re.exec(code))) {
    if (m.index > last) out.push(code.slice(last, m.index));
    const cls = m[1] ? "c" : m[2] ? "s" : m[3] ? "k" : m[4] ? "o" : m[5] ? "f" : "n";
    out.push(<span key={k++} className={`tk-${cls}`}>{m[0]}</span>); last = m.index + m[0].length;
  }
  out.push(code.slice(last)); return out;
}
function CodeTabs({ t }: { t: L }) {
  const [a, setA] = useState(0); const [ref, on] = useIn<HTMLDivElement>(0.3);
  const icons = ["var(--or)", "#9c9af2", "#e888f8", "#afec73"];
  const code = t.tabs[a][2];
  const [n, setN] = useState(0);
  useEffect(() => { if (!on) return; setN(0); let i = 0; const id = setInterval(() => { i += 6; setN(i); if (i >= code.length) clearInterval(id); }, 16); return () => clearInterval(id); }, [a, on, code]);
  return (
    <div ref={ref} className="tabs">
      <div className="tab-pills" role="tablist">{t.tabs.map(([h], i) => <button key={i} role="tab" aria-selected={a === i} className={a === i ? "on" : ""} onClick={() => setA(i)}><i style={{ background: icons[i] }} />{h}</button>)}</div>
      <div className="tab-body">
        <pre className="code"><code>{hl(code.slice(0, n))}<span className="caret" /></code></pre>
        <div className="tab-t"><p>{t.tabs[a][1]}</p><small>{t.codeNote}</small></div>
      </div>
    </div>
  );
}

/* Szolgáltatás-ábrák: dobozos folyamatrajzok, rajtuk futó jellel */
function Diagram({ kind, on }: { kind: string; on: boolean }) {
  const B = ({ x, y, w = 70, t, c = "#3a3d44" }: { x: number; y: number; w?: number; t: string; c?: string }) => (<g><rect x={x} y={y} width={w} height={22} rx={2} fill="#111216" stroke={c} /><text x={x + w / 2} y={y + 14.5} textAnchor="middle">{t}</text></g>);
  const P = ({ d, c = "#3a3d44", pulse = false, dur = 2 }: { d: string; c?: string; pulse?: boolean; dur?: number }) => (<g><path d={d} stroke={c} fill="none" />{pulse && on && <circle r="2.6" fill="var(--or)"><animateMotion dur={`${dur}s`} repeatCount="indefinite" path={d} /></circle>}</g>);
  return (
    <svg className="diag" viewBox="0 0 300 120" aria-hidden>
      {kind === "agent" && <>
        <B x={10} y={49} t="TE" c="#afec73" /><B x={115} y={49} t="AGENT" c="var(--or)" /><B x={220} y={49} t="ESZKÖZÖK" c="#9c9af2" />
        <P d="M80 60 H115" pulse dur={1.6} /><P d="M185 60 H220" pulse dur={1.4} />
        <P d="M255 49 V22 H150 V49" c="#3a3d44" pulse dur={2.2} /><P d="M150 71 V98 H45 V71" c="#3a3d44" pulse dur={2.6} />
        <text x={202} y={16} className="sm">EREDMÉNY</text><text x={58} y={110} className="sm">JÓVÁHAGYÁS</text>
      </>}
      {kind === "chain" && <>
        <B x={4} y={49} w={44} t="BE" /><B x={66} y={49} w={60} t="LÉPÉS 1" c="#9c9af2" /><B x={144} y={49} w={44} t="FELT." c="#e888f8" /><B x={206} y={20} w={60} t="LÉPÉS 2" c="#9c9af2" /><B x={206} y={78} w={60} t="KÉZI" c="#3a3d44" /><B x={276} y={49} w={22} t="KI" c="#afec73" />
        <P d="M48 60 H66" pulse dur={1.2} /><P d="M126 60 H144" pulse dur={1.2} /><P d="M188 60 H196 V31 H206" pulse dur={1.4} /><P d="M196 60 V89 H206" /><P d="M266 31 H287 V49" pulse dur={1.3} />
      </>}
      {kind === "hub" && <>
        <B x={115} y={49} t="KÖZPONT" c="var(--or)" /><B x={10} y={14} t="E-MAIL" /><B x={10} y={84} t="TÁBLÁZAT" /><B x={220} y={14} t="SZÁMLÁZÓ" /><B x={220} y={84} t="CRM" />
        <P d="M80 25 H98 V55 H115" c="#9c9af2" pulse dur={1.8} /><P d="M80 95 H98 V65 H115" c="#9c9af2" pulse dur={2.1} /><P d="M185 55 H202 V25 H220" c="#e888f8" pulse dur={1.7} /><P d="M185 65 H202 V95 H220" c="#e888f8" pulse dur={2.3} />
      </>}
      {kind === "tool" && <>
        <B x={10} y={49} t="ADATOK" /><B x={115} y={49} t="WEBAPP" c="var(--or)" />
        <P d="M80 60 H115" pulse dur={1.4} />
        <rect x={210} y={18} width={80} height={84} rx={2} fill="#111216" stroke="#3a3d44" />
        {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={218 + i * 11.5} y={94 - [30, 52, 38, 64, 44, 70][i]} width={7} height={[30, 52, 38, 64, 44, 70][i]} fill="url(#hatch)" stroke="var(--or)" strokeWidth={0.6} className={on ? "bar on" : "bar"} style={{ animationDelay: `${i * 90}ms` }} />)}
        <P d="M185 60 H210" pulse dur={1.2} />
        <defs><pattern id="hatch" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="var(--or)" strokeWidth="1" /></pattern></defs>
      </>}
    </svg>
  );
}
function Patterns({ t }: { t: L }) {
  return <div className="pats">{t.pats.map(([h, p, k], i) => <Pat key={i} h={h} p={p} k={k} />)}</div>;
}
function Pat({ h, p, k }: { h: string; p: string; k: string }) {
  const [ref, on] = useIn<HTMLDivElement>(0.4);
  return (<div ref={ref} className={`pat${on ? " on" : ""}`}><Diagram kind={k} on={on} /><h3>{h}</h3><p>{p}</p></div>);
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

export const LOGO = "/brand/hrvt-logo.svg";
function Logo({ w }: { w: number }) {
  return (<svg className="lg" viewBox={LOGO_VB} width={w} role="img" aria-label="HRVT"><path d={LOGO_D} fill="currentColor" /><rect className="cur" x={LOGO_CUR.x} y={LOGO_CUR.y} width={LOGO_CUR.w} height={LOGO_CUR.h} fill="var(--or)" /></svg>);
}
export function Site({ lang = "hu" }: { lang?: Lang }) {
  useEffect(() => { const h = (e: MouseEvent) => { const a = (e.target as HTMLElement).closest<HTMLElement>("[data-track]"); if (a) (window as unknown as { va?: (...x: unknown[]) => void }).va?.("event", { name: a.dataset.track }); }; document.addEventListener("click", h); return () => document.removeEventListener("click", h); }, []);
  const t = T[lang];
  const MAIL = `mailto:${EMAIL}?subject=${encodeURIComponent(lang === "hu" ? "AI agent / automatizálás" : "AI agent / automation")}`;
  const WA = `https://wa.me/${PHONE_TEL.replace("+", "")}?text=${encodeURIComponent(lang === "hu" ? "Szia Ádám, automatizálásról beszélnék." : "Hi Ádám, I’d like to talk about automation.")}`;
  return (
    <div className="x">
      <div className="frame" aria-hidden />
      <header className="nav">
        <a href="#top" className="logo"><Logo w={78} /></a>
        <nav aria-label={lang === "hu" ? "Fő navigáció" : "Main navigation"}>
          <a href="#hogyan">{t.nav[0]}</a><a href="#ut">{t.nav[1]}</a><a href="#szolgaltatasok">{t.nav[2]}</a><a href="#folyamat">{t.nav[3]}</a>
        </nav>
        <div className="lang" role="group" aria-label="Language"><a href="/" hrefLang="hu" lang="hu" aria-current={lang === "hu" ? "page" : undefined}>HU</a><a href="/en" hrefLang="en" lang="en" aria-current={lang === "en" ? "page" : undefined}>EN</a></div>
        <a className="btn sm" href={MAIL} data-track="email">{t.talk} ›</a>
      </header>

      <main id="top">
        <section className="hero">
          <Terminal lines={t.term} />
          <div className="wrap hero-c">
            <a className="pill" href="#probald"><i />{t.pill} ›</a>
            <h1>{t.h1b[0]} <em>{t.h1b[1]}</em> {t.h1b[2]}</h1>
            <p>{t.lead}</p>
            <div className="ctas"><a className="btn" href={MAIL} data-track="email">{t.talk} ›</a><a className="ghost" href="#probald">{t.try}</a></div>
          </div>
        </section>

        <section id="hogyan" className="sec band">
          <div className="wrap"><p className="eye">{t.hogyEye}</p><h2 className="mb">{t.hogyH}</h2><CodeTabs t={t} /></div>
          <div className="wrap tools"><span>{t.toolsLbl}</span><ul>{t.tools.map((x) => <li key={x}>{x}</li>)}</ul></div>
        </section>

        <section id="ut" className="sec">
          <div className="wrap">
            <p className="eye">{t.pathEye}</p><h2>{t.pathH}</h2>
            <div className="path">{[0, 1, 2, 3].map((k) => <Station key={k} k={k} t={t} />)}</div>
          </div>
        </section>

        <section id="szolgaltatasok" className="sec band">
          <div className="wrap"><p className="eye">{t.patEye}</p><h2>{t.patH}</h2><Patterns t={t} /></div>
        </section>

        <section id="probald" className="sec">
          <div className="wrap"><p className="eye">{t.tryEye}</p><h2>{t.tryH}</h2><p className="sub">{t.tryP}</p><Try t={t} lang={lang} /></div>
        </section>

        <section id="folyamat" className="sec band">
          <div className="wrap"><p className="eye">{t.procEye}</p><h2>{t.procH}</h2><Process t={t} /></div>
        </section>

        <section id="gyik" className="sec">
          <div className="wrap"><p className="eye">{t.faqEye}</p><h2>{t.faqH}</h2>
            <dl className="faq">{t.faq.map(([q, a], i) => <div key={i} className="faq-r"><dt><span aria-hidden>?</span>{q}</dt><dd><span aria-hidden>→</span>{a}</dd></div>)}</dl>
          </div>
        </section>

        <section id="kapcsolat" className="sec end">
          <div className="wrap center">
            <h2 className="big">{t.endH}</h2><p className="sub">{t.endP}</p>
            <div className="ctas"><a className="btn" href={MAIL} data-track="email">{EMAIL}</a><a className="ghost" href={WA} target="_blank" rel="noopener" data-track="whatsapp">{t.wa}</a></div>
          </div>
          <footer className="wrap foot"><Logo w={64} /><a href={INSTA} target="_blank" rel="noopener">Instagram @hrvt.7</a><span>© 2026 HRVT</span></footer>
        </section>
      </main>
    </div>
  );
}
