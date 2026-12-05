"use client";
import { useEffect, useRef, useState } from "react";
import { LOGO_VB, LOGO_D, LOGO_CUR } from "./brand";
import { Field } from "./Field";
import { T, EMAIL, PHONE_TEL, INSTA, type Lang } from "./copy";

type L = (typeof T)["hu"];
type Lines = readonly string[];
const track = (name: string) => (window as unknown as { va?: (...x: unknown[]) => void }).va?.("event", { name });

function useIn<E extends Element>(th = 0.35, once = false) {
  const r = useRef<E>(null); const [on, set] = useState(false);
  useEffect(() => {
    const el = r.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) set(true); else if (!once) set(false); }, { threshold: th });
    io.observe(el); return () => io.disconnect();
  }, [th, once]);
  return [r, on] as const;
}
const reduced = () => typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Logo({ w }: { w: number }) {
  return (<svg className="lg" viewBox={LOGO_VB} width={w} role="img" aria-label="HRVT"><path d={LOGO_D} fill="currentColor" /><rect className="cur" x={LOGO_CUR.x} y={LOGO_CUR.y} width={LOGO_CUR.w} height={LOGO_CUR.h} fill="var(--or)" /></svg>);
}

/* Egy naplósor: az első karakter adja a szerepét */
function LogLine({ l, on, i }: { l: string; on: boolean; i: number }) {
  const k = l[0]; const cls = k === "→" || k === "$" || k === "▶" ? "in" : k === "✓" ? "ok" : k === "!" ? "warn" : k === "»" ? "res" : k === "▌" ? "ap" : "";
  const body = k === "▌" ? <><i className="blk" aria-hidden />{l.slice(2)}</> : <><b aria-hidden>{k}</b>{l.slice(2)}</>;
  return <div className={`ll ${cls}${on ? " on" : ""}`} style={{ ["--i" as string]: i }}>{body}</div>;
}
function useTyped(n: number, key: unknown, on: boolean, step = 420) {
  const [k, setK] = useState(0);
  useEffect(() => {
    if (!on) return; if (reduced()) { setK(n); return; }
    setK(1); let i = 1; const id = setInterval(() => { i++; setK(i); if (i >= n) clearInterval(id); }, step); return () => clearInterval(id);
  }, [n, key, on, step]);
  return k;
}

/* Futási panel: a hero és a zárás közös felülete */
function RunPanel({ t, end = false, onYours }: { t: L; end?: boolean; onYours?: () => void }) {
  const tabs = t.panel as unknown as [string, Lines][];
  const [a, setA] = useState(end ? tabs.length : 0); const [auto, setAuto] = useState(!end);
  const [ref, on] = useIn<HTMLDivElement>(0.3);
  const lines: Lines = a < tabs.length ? tabs[a][1] : [];
  const k = useTyped(lines.length, a, on);
  useEffect(() => { if (!auto || !on || reduced()) return; const id = setTimeout(() => setA((x) => (x + 1) % tabs.length), 7200); return () => clearTimeout(id); }, [a, auto, on, tabs.length]);
  const pick = (i: number) => { setAuto(false); setA(i); };
  return (
    <div ref={ref} className={`panel${end ? " end-p" : ""}`}>
      <div className="p-bar">
        <div className="p-tabs" role="tablist">
          {tabs.map(([h], i) => <button key={i} role="tab" aria-selected={a === i} className={a === i ? "on" : ""} onClick={() => pick(i)}>{h}{a === i && auto && on && <em className="p-prog" key={a} />}</button>)}
          {end && <button role="tab" aria-selected={a === tabs.length} className={`yours${a === tabs.length ? " on" : ""}`} onClick={() => pick(tabs.length)}>{t.yours[0]}</button>}
        </div>
        <span className="p-run">{t.run} · {String(a + 1).padStart(2, "0")}</span>
      </div>
      <div className="p-body" aria-live="polite">
        {a < tabs.length ? lines.map((l, i) => <LogLine key={a + "-" + i} l={l} on={i < k} i={i} />) : (
          <div className="p-empty"><i className="blk big" aria-hidden /><p>{t.yours[1]}</p><button className="btn" onClick={onYours} data-track="end_form_open">{t.yours[2]}</button></div>
        )}
      </div>
      <div className="p-foot"><span>{t.demo}</span><span className="p-dots" aria-hidden>{tabs.map((_, i) => <i key={i} className={a === i ? "on" : ""} />)}</span></div>
    </div>
  );
}

/* A műhely: a nyers kódsor átrendeződik a nagy címkévé */
function Shop({ t }: { t: L }) {
  const [ref, on] = useIn<HTMLDivElement>(0.4, true);
  return (
    <div ref={ref} className={`shop${on ? " on" : ""}`}>
      {(t.shop as unknown as [string, string, string][]).map(([raw, big, sub], i) => (
        <div key={i} className="shop-c" style={{ ["--i" as string]: i }}>
          <code aria-hidden>{raw}</code><b>{big}</b><span>{sub}</span>
        </div>
      ))}
    </div>
  );
}

/* 01 – próba: egyszerű, böngészőben futó kinyerés */
function analyse(txt: string) {
  const low = txt.toLowerCase();
  const type = /(árajánlat|ajánlat|quote|árat|mennyibe)/.test(low) ? "quote" : /(időpont|appointment|foglal|csütörtök|péntek|hétfő|kedd|szerda|monday|tuesday|thursday)/.test(low) ? "appt" : /(rendel|order|vásárol|db\b|darab)/.test(low) ? "order" : "other";
  const phone = txt.match(/(\+?\d[\d\s/-]{7,}\d)/)?.[1] ?? "";
  const email = txt.match(/[\w.+-]+@[\w-]+\.[\w.]+/)?.[0] ?? "";
  const qty = txt.match(/\d+[.,]?\d*\s?(?:m²|m2|nm|db|darab|pcs|kg|m)(?![\wáéíóöőúüű])/i)?.[0] ?? "";
  const dl = txt.match(/(?<![\wáéíóöőúüű])(jövő hét[\wáéíóöőúüű]*(?: folyamán)?|holnap[\wáéíóöőúüű]{0,4}|hétfő[\wáéíóöőúüű]{0,4}|kedd[\wáéíóöőúüű]{0,4}|szerd[\wáéíóöőúüű]{0,4}|csütörtök[\wáéíóöőúüű]{0,4}|péntek[\wáéíóöőúüű]{0,4}|szombat(?:on|ra|ig)?|vasárnap[\wáéíóöőúüű]{0,4}|\d{4}\.\s?\d{1,2}\.\s?\d{1,2}\.?|next week|tomorrow|monday|tuesday|wednesday|thursday|friday)(?![\wáéíóöőúüű])/i)?.[0] ?? "";
  const sig = txt.match(/(?:üdvözlettel|köszönettel|tisztelettel|regards|thanks|best)[,:]?\s*\n?\s*([A-ZÁÉÍÓÖŐÚÜŰ][\wáéíóöőúüű]+\s[A-ZÁÉÍÓÖŐÚÜŰ][\wáéíóöőúüű]+)/i)?.[1] ?? "";
  return { type, name: sig, phone, email, qty, dl };
}
function Try({ t }: { t: L }) {
  const sample = t.mail.body.join("\n");
  const [txt, setTxt] = useState(sample); const [res, setRes] = useState<ReturnType<typeof analyse> | null>(null); const [k, setK] = useState(0);
  const run = () => { setRes(analyse(txt)); setK((x) => x + 1); track("try_analyse"); };
  const rows = res ? [t.tryTypes[res.type as "quote"], res.name, res.phone, res.email, res.qty, res.dl, t.tryNext[res.type as "quote"]] : [];
  return (
    <div className="try">
      <div className="try-in">
        <label htmlFor="try-t">{t.tryLbl}</label>
        <textarea id="try-t" value={txt} onChange={(e) => setTxt(e.target.value)} rows={6} spellCheck={false} />
        <div className="try-b"><button className="btn" onClick={run}>{t.tryBtn}</button><small>{t.tryNote}</small></div>
      </div>
      <div className="try-out" key={k} aria-live="polite">
        {t.tryOut.map((l, i) => (
          <div key={i} className={`to-row${res ? " on" : ""}`} style={{ ["--i" as string]: i }}>
            <span>{l}</span><b className={res && !rows[i] ? "na" : ""}>{res ? rows[i] || t.none : "·"}</b>
          </div>
        ))}
      </div>
    </div>
  );
}

/* 02 – egy tétel végigfut a vonalon */
function Flow({ t, on }: { t: L; on: boolean }) {
  const st = t.flow as unknown as [string, string][];
  const [s, setS] = useState(0); const [n, setN] = useState(0);
  /* egyszer fut végig, utána a kész állapoton áll meg; az újrajátszás gombbal indul újra */
  useEffect(() => { if (!on) return; if (reduced()) { setS(st.length - 1); return; } setS(0); let i = 0; const id = setInterval(() => { i++; setS(Math.min(i, st.length - 1)); if (i >= st.length - 1) clearInterval(id); }, 1100); return () => clearInterval(id); }, [on, st.length, n]);
  return (
    <div className="flow" style={{ ["--p" as string]: s / (st.length - 1) }}>
      <button className="fl-re" onClick={() => setN((x) => x + 1)} aria-label={t.replay}>↻</button>
      <div className="fl-line" aria-hidden><i /></div>
      {st.map(([h, d], i) => <div key={i} className={`fl-st${i <= s ? " done" : ""}${i === s ? " now" : ""}`}><span className="fl-n" aria-hidden /><b>{h}</b><small>{d}</small></div>)}
    </div>
  );
}

/* 03 – három forrás egy pontba fut, ott találat lesz */
function Converge({ t, on }: { t: L; on: boolean }) {
  const [open, setOpen] = useState(false);
  const src = t.srcs as unknown as [string, string][];
  return (
    <div className={`conv${on ? " on" : ""}${open ? " open" : ""}`}>
      <div className="cv-src">{src.map(([h, d], i) => <div key={i} className="cv-row" style={{ ["--i" as string]: i }}><b>{h}</b><span>{d}</span></div>)}</div>
      <svg className="cv-lines" viewBox="0 0 120 180" preserveAspectRatio="none" aria-hidden>
        {[30, 90, 150].map((y, i) => <path key={i} d={`M0 ${y} C60 ${y} 60 90 120 90`} pathLength={1} style={{ ["--i" as string]: i }} />)}
      </svg>
      <button className="cv-find" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)} onClick={() => setOpen((x) => !x)} aria-expanded={open}>
        <i className="blk" aria-hidden /><span>{t.find[0]}</span><b>{t.find[1]}</b>
      </button>
      <small className="cv-hint">{t.findHint} · {t.demo}</small>
    </div>
  );
}

function Level({ t, k, set }: { t: L; k: number; set: (k: number) => void }) {
  const lv = t.lvls[k];
  const [ref, on] = useIn<HTMLDivElement>(0.5);
  const [ref2, vis] = useIn<HTMLDivElement>(0.3, true);
  useEffect(() => { if (on) set(k); }, [on, k, set]);
  return (
    <article id={lv.id} ref={ref} className="lvl">
      <div ref={ref2}>
        <span className="lv-n">{lv.n}</span>
        <h3>{lv.h}</h3><p className="lv-one">{lv.one}</p><p className="lv-p">{lv.p}</p>
        <ul className="lv-ex" aria-label={t.exLbl}>{lv.ex.map((x) => <li key={x}>{x}</li>)}</ul>
        <div className="lv-ui">{k === 0 ? <Try t={t} /> : k === 1 ? <Flow t={t} on={vis} /> : <Converge t={t} on={vis} />}</div>
      </div>
    </article>
  );
}
function Levels({ t }: { t: L }) {
  const [a, setA] = useState(0); const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { const el = box.current; if (!el) return; const r = el.getBoundingClientRect(); const p = Math.min(1, Math.max(0, (innerHeight * 0.45 - r.top) / Math.max(1, r.height - innerHeight * 0.5))); el.style.setProperty("--lp", p.toFixed(4)); }); };
    addEventListener("scroll", on, { passive: true }); addEventListener("resize", on); on();
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", on); removeEventListener("resize", on); };
  }, []);
  return (
    <div className="lvls" ref={box}>
      <aside className="stair" aria-hidden>
        {t.lvls.map((l, i) => <a key={i} href={`#${l.id}`} tabIndex={-1} className={a === i ? "on" : ""}><span>{l.n}</span><em className="st-l">{l.h}</em><em className="st-s">{l.short}</em></a>)}
        <i className="stair-cur" />
      </aside>
      <div className="lv-list">{t.lvls.map((_, i) => <Level key={i} t={t} k={i} set={setA} />)}</div>
    </div>
  );
}

/* Munkák: fájllista + futási napló */
function Works({ t }: { t: L }) {
  const ws = t.works as unknown as [string, string, string, string, Lines][];
  const [a, setA] = useState(0); const [n, setN] = useState(0);
  const [ref, on] = useIn<HTMLDivElement>(0.3, true);
  const k = useTyped(ws[a][4].length, `${a}-${n}`, on, 380);
  const pick = (i: number) => { setA(i); setN((x) => x + 1); track("work_" + ws[i][0]); };
  return (
    <div ref={ref} className="works">
      <div className="w-files" role="tablist" aria-orientation="vertical">
        <div className="w-head" aria-hidden>~/hrvt/rendszerek</div>
        {ws.map(([f, h], i) => <button key={f} role="tab" aria-selected={a === i} className={a === i ? "on" : ""} onClick={() => pick(i)}><code>{f}</code><span>{h}</span></button>)}
      </div>
      <div className="w-main">
        <h3>{ws[a][1]}</h3>
        <dl className="w-ps"><div><dt>{t.workProb}</dt><dd>{ws[a][2]}</dd></div><div><dt>{t.workSol}</dt><dd>{ws[a][3]}</dd></div></dl>
        <div className="w-log" aria-live="polite">{ws[a][4].map((l, i) => <LogLine key={`${a}-${n}-${i}`} l={l} on={i < k} i={i} />)}</div>
        <div className="w-foot"><button className="ghost sm" onClick={() => setN((x) => x + 1)}><span aria-hidden>↻</span> {t.workRun}</button><span>{t.demo}</span></div>
      </div>
    </div>
  );
}

/* Az elv: AI számol / kód számol kapcsoló */
function Switch({ t }: { t: L }) {
  const [code, setCode] = useState(true); const [n, setN] = useState(0);
  const flip = (c: boolean) => { setCode(c); setN((x) => x + 1); track(c ? "switch_code" : "switch_ai"); };
  return (
    <div className="sw">
      <div className="sw-t" role="group" aria-label={t.swSum}>
        <button aria-pressed={!code} onClick={() => flip(false)}>{t.sw[0]}</button>
        <button aria-pressed={code} onClick={() => flip(true)}>{t.sw[1]}</button>
        <i className={code ? "r" : ""} aria-hidden />
      </div>
      <p className="sw-sum">{t.swSum}</p>
      <div className={`sw-runs${code ? "" : " ai"}`} key={n}>
        {t.swRuns.map((r, i) => <div key={i} className={`sw-r${!code && i > 0 ? " diff" : ""}`} style={{ ["--i" as string]: i }}><span>{r}</span><b>{code ? t.swCode : t.swAi[i]}</b></div>)}
      </div>
      <div className={`sw-ap${code ? " on" : ""}`}><i className="blk" aria-hidden /><span>{t.swApprove}</span></div>
    </div>
  );
}

/* Integrációk: sodródó sor, rámutatásra egy mondat */
function Ints({ t }: { t: L }) {
  const it = t.ints as unknown as [string, string][];
  const [h, setH] = useState(-1); const [paused, setPaused] = useState(false); const pz = useRef(false);
  const row = useRef<HTMLDivElement>(null); const tr = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const el = tr.current, rw = row.current; if (!el || !rw) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { rw.classList.add("still"); return; }
    let x = 0, v = 0, sk = 0, last = scrollY, raf = 0, vis = false, hover = false;
    const onScroll = () => { const dy = scrollY - last; last = scrollY; v = Math.max(-60, Math.min(60, v + dy * 0.35)); };
    const loop = () => {
      v *= 0.92; const stop = hover || pz.current; const speed = stop ? 0 : 0.45 + Math.abs(v) * 0.12; x -= speed;
      const half = el.scrollWidth / 2; if (-x >= half) x += half;
      sk += ((stop ? 0 : Math.max(-5, Math.min(5, v * 0.12))) - sk) * 0.1;
      el.style.transform = `translate3d(${x.toFixed(2)}px,0,0) skewX(${(-sk).toFixed(2)}deg)`;
      if (vis) raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; cancelAnimationFrame(raf); if (vis) raf = requestAnimationFrame(loop); });
    const en = () => { hover = true; }, lv = () => { hover = false; };
    io.observe(rw); addEventListener("scroll", onScroll, { passive: true }); rw.addEventListener("pointerenter", en); rw.addEventListener("pointerleave", lv); rw.addEventListener("focusin", en); rw.addEventListener("focusout", lv);
    return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener("scroll", onScroll); rw.removeEventListener("pointerenter", en); rw.removeEventListener("pointerleave", lv); rw.removeEventListener("focusin", en); rw.removeEventListener("focusout", lv); };
  }, []);
  return (
    <div className="ints">
      <div className="int-row" ref={row}>
        <ul className="int-track" ref={tr}>{[...it, ...it].map(([n], i) => <li key={i} aria-hidden={i >= it.length || undefined}><button tabIndex={i >= it.length ? -1 : 0} onMouseEnter={() => setH(i % it.length)} onFocus={() => setH(i % it.length)} onClick={() => setH(i % it.length)} className={h === i % it.length ? "on" : ""}>{n}</button></li>)}</ul>
      </div>
      <button className="int-pz" aria-pressed={paused} onClick={() => { pz.current = !pz.current; setPaused(pz.current); }}>{paused ? t.play : t.pause}</button>
      <p className="int-d" aria-live="polite">{h < 0 ? <span className="muted">{t.intHint}</span> : <><b>{it[h][0]}</b><span>→ {it[h][1]}</span></>}</p>
    </div>
  );
}

/* Folyamat: idővonal, a kurzor görgetésre halad */
function Process({ t }: { t: L }) {
  const box = useRef<HTMLDivElement>(null); const [p, setP] = useState(0);
  const ps = t.proc as unknown as [string, string, string, string][];
  useEffect(() => { const on = () => { const el = box.current; if (!el) return; const r = el.getBoundingClientRect(); setP(Math.min(1, Math.max(0, (innerHeight * 0.8 - r.top) / (r.height + innerHeight * 0.2)))); }; addEventListener("scroll", on, { passive: true }); on(); return () => removeEventListener("scroll", on); }, []);
  const act = Math.min(ps.length - 1, Math.floor(p * ps.length * 0.999));
  return (
    <div ref={box} className="tl" style={{ ["--p" as string]: p }}>
      <div className="tl-line" aria-hidden><i /><b className="blk" /></div>
      <ol>{ps.map(([h, m, d, g], i) => (
        <li key={i} className={i <= act ? "on" : ""}>
          <span className="tl-n">{String(i + 1).padStart(2, "0")}</span>
          <h3>{h}</h3><em>{m}</em><p>{d}</p>
          <div className="tl-get"><small>{t.procGet}</small><span>{g}</span></div>
        </li>))}
      </ol>
    </div>
  );
}

/* GYIK: parancssor, a kérdés begépelődik, a válasz alatta jelenik meg */
function Faq({ t }: { t: L }) {
  const qs = t.faq as unknown as [string, string][];
  const [q, setQ] = useState(""); const [ans, setAns] = useState<number | -1 | null>(null); const [typing, setTyping] = useState(false);
  const ask = (i: number) => {
    track("faq_" + i); if (reduced()) { setQ(qs[i][0]); setAns(i); return; }
    setAns(null); setTyping(true); let n = 0; const s = qs[i][0];
    const id = setInterval(() => { n += 2; setQ(s.slice(0, n)); if (n >= s.length) { clearInterval(id); setTyping(false); setAns(i); } }, 22);
  };
  const submit = (e: React.FormEvent) => {
    e.preventDefault(); const w = q.toLowerCase().split(/[^\p{L}\d]+/u).filter((x) => x.length > 3);
    let best = -1, sc = 0; qs.forEach(([qq, aa], i) => { const s = w.filter((x) => (qq + " " + aa).toLowerCase().includes(x)).length; if (s > sc) { sc = s; best = i; } });
    setAns(sc >= 2 || (sc === 1 && w.length <= 2) ? best : -1); track("faq_custom");
  };
  return (
    <div className="faq">
      <form className="fq-in" onSubmit={submit}>
        <span aria-hidden>?</span>
        <span className="fq-f"><input value={q} onChange={(e) => { setQ(e.target.value); setAns(null); }} aria-label={t.faqPh} readOnly={typing} />{!q && <span className="fq-ph" aria-hidden><i className="blk" />{t.faqPh}</span>}</span>
      </form>
      <div className="fq-ans" aria-live="polite">
        {ans !== null && ans >= 0 && <p key={ans}><span aria-hidden>→</span>{qs[ans][1]}</p>}
        {ans === -1 && <p className="no"><span aria-hidden>→</span>{t.faqNo} <a href={`mailto:${EMAIL}?subject=${encodeURIComponent(t.faqEye)}&body=${encodeURIComponent(q)}`} data-track="faq_email">{t.faqAsk}</a></p>}
      </div>
      <ul className="fq-sug">{qs.map(([qq], i) => <li key={i}><button className={ans === i ? "on" : ""} onClick={() => ask(i)} disabled={typing}>{qq}</button></li>)}</ul>
      <dl className="sr-only">{qs.map(([qq, aa], i) => <div key={i}><dt>{qq}</dt><dd>{aa}</dd></div>)}</dl>
    </div>
  );
}

/* Záró űrlap: kitöltött levelet nyit */
function EndForm({ t }: { t: L }) {
  const [v, setV] = useState({ name: "", co: "", what: "" });
  const href = `mailto:${EMAIL}?subject=${encodeURIComponent(t.form.subj + (v.co ? " – " + v.co : ""))}&body=${encodeURIComponent(`${v.what}\n\n${v.name}${v.co ? ", " + v.co : ""}`)}`;
  return (
    <form className="ef" onSubmit={(e) => { e.preventDefault(); track("end_form_send"); location.href = href; }}>
      <label>{t.form.name}<input value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} autoComplete="name" required /></label>
      <label>{t.form.co}<input value={v.co} onChange={(e) => setV({ ...v, co: e.target.value })} autoComplete="organization" /></label>
      <label className="w">{t.form.what}<textarea value={v.what} onChange={(e) => setV({ ...v, what: e.target.value })} rows={4} required /></label>
      <div className="ef-b"><button className="btn" type="submit">{t.form.send}</button><small>{t.form.note}</small></div>
    </form>
  );
}

export function Site({ lang = "hu" }: { lang?: Lang }) {
  const t = T[lang] as L;
  const [sec, setSec] = useState(""); const [scrolled, setScrolled] = useState(false); const [form, setForm] = useState(false); const [menu, setMenu] = useState(false);
  useEffect(() => { if (!menu) return; const k = (e: KeyboardEvent) => { if (e.key === "Escape") setMenu(false); }; addEventListener("keydown", k); document.documentElement.classList.add("menu-open"); return () => { removeEventListener("keydown", k); document.documentElement.classList.remove("menu-open"); }; }, [menu]);
  const root = useRef<HTMLDivElement>(null); const heroP = useRef<HTMLDivElement>(null); const endP = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current; if (!el) return; let raf = 0;
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { const H = document.documentElement.scrollHeight; const prog = Math.min(1, scrollY / Math.max(1, H - innerHeight)); const fr = Math.min(1, (scrollY + innerHeight * (0.82 + 0.18 * prog)) / el.offsetHeight); el.style.setProperty("--prog", prog.toFixed(4)); el.style.setProperty("--fr", fr.toFixed(4)); }); };
    addEventListener("scroll", on, { passive: true }); addEventListener("resize", on); on();
    const hs = [...el.querySelectorAll<HTMLElement>("h2")]; hs.forEach((h) => h.classList.add("wipe"));
    const lines = [...el.querySelectorAll<HTMLElement>(".sec, .hero")];
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add(e.target.tagName === "H2" ? "in" : "drawn"); io.unobserve(e.target); } }), { threshold: 0.2, rootMargin: "0px 0px -8% 0px" });
    hs.forEach((h) => io.observe(h)); lines.forEach((l) => io.observe(l));
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", on); removeEventListener("resize", on); io.disconnect(); };
  }, []);
  useEffect(() => { const h = (e: MouseEvent) => { const a = (e.target as HTMLElement).closest<HTMLElement>("[data-track]"); if (a) track(a.dataset.track!); }; document.addEventListener("click", h); return () => document.removeEventListener("click", h); }, []);
  useEffect(() => { const on = () => setScrolled(scrollY > 8); addEventListener("scroll", on, { passive: true }); on(); return () => removeEventListener("scroll", on); }, []);
  useEffect(() => {
    const ids = t.nav.map(([, h]) => h.slice(1)); const els = ids.map((i) => document.getElementById(i)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setSec(e.target.id); }), { rootMargin: "-45% 0px -50% 0px" });
    els.forEach((e) => io.observe(e)); return () => io.disconnect();
  }, [t.nav]);
  const WA = `https://wa.me/${PHONE_TEL.replace("+", "")}?text=${encodeURIComponent(lang === "hu" ? "Szia Ádám, az ingyenes felmérésről írnék." : "Hi Ádám, I’m writing about the free audit.")}`;
  const openForm = () => { setForm(true); setTimeout(() => document.querySelector<HTMLInputElement>(".ef input")?.focus(), 60); };
  return (
    <div className="x" ref={root}>
      <div className="frame" aria-hidden><i className="fl l" /><i className="fl r" /><b className="ft l" /><b className="ft r" /></div>
      <div className="grain2" aria-hidden />
      <a className="skip" href="#top">{t.skip}</a>
      <header className={`nav${scrolled || menu ? " sc" : ""}`}>
        <a href="#top" className="logo" aria-label={t.logoLbl}><Logo w={78} /></a>
        <nav aria-label={lang === "hu" ? "Fő navigáció" : "Main navigation"}>
          {t.nav.map(([l, h]) => <a key={h} href={h} className={sec === h.slice(1) ? "on" : ""} aria-current={sec === h.slice(1) ? "true" : undefined}><i className="blk" aria-hidden />{l}</a>)}
        </nav>
        <div className="lang" role="group" aria-label="Language"><a href="/" hrefLang="hu" lang="hu" aria-current={lang === "hu" ? "page" : undefined}>HU</a><a href="/en" hrefLang="en" lang="en" aria-current={lang === "en" ? "page" : undefined}>EN</a></div>
        <a className="btn sm" href="#kapcsolat" data-track="nav_audit"><span className="cta-l">{t.cta}</span><span className="cta-s">{t.ctaShort}</span> ›</a>
        <button className="menu-t" aria-expanded={menu} aria-controls="m-menu" onClick={() => setMenu((x) => !x)}><span aria-hidden className="mt-ic"><i /><i /></span><span className="sr-only">{menu ? t.menuClose : t.menuOpen}</span></button>
      </header>
      <div id="m-menu" className={`m-menu${menu ? " open" : ""}`} hidden={!menu}>
        <nav aria-label={t.menuOpen}>{t.nav.map(([l, h], i) => <a key={h} href={h} onClick={() => setMenu(false)} style={{ ["--i" as string]: i }}><span className="mono">{String(i + 1).padStart(2, "0")}</span>{l}</a>)}</nav>
        <a className="btn" href="#kapcsolat" onClick={() => setMenu(false)}>{t.cta} ›</a>
      </div>

      <main id="top">
        <section className="hero">
          <Field target={heroP} />
          <div className="wrap hero-g">
            <div className="hero-c">
              <p className="eye mono">{t.eyebrow}</p>
              <h1>{t.h1[0]} <span>{t.h1[1]} <em>{t.h1[2]}</em></span></h1>
              <p className="lead">{t.lead}</p>
              <div className="ctas"><a className="btn" href="#kapcsolat" data-track="hero_audit">{t.cta} ›</a><a className="ghost" href="#munkak">{t.cta2}</a></div>
            </div>
            <div ref={heroP} className="pw"><RunPanel t={t} /></div>
          </div>
        </section>

        <section className="sec band shop-s" aria-labelledby="shop-h">
          <div className="wrap"><p className="eye">{t.shopEye}</p><h2 id="shop-h">{t.shopH}</h2><Shop t={t} /></div>
        </section>

        <section className="sec" aria-labelledby="lvl-h">
          <div className="wrap"><p className="eye">{t.lvlEye}</p><h2 id="lvl-h">{t.lvlH}</h2><p className="sub">{t.lvlP}</p><Levels t={t} /></div>
        </section>

        <section id="munkak" className="sec band" aria-labelledby="w-h">
          <div className="wrap"><p className="eye">{t.workEye}</p><h2 id="w-h">{t.workH}</h2><p className="sub">{t.workP}</p><Works t={t} /></div>
        </section>

        <section className="sec" aria-labelledby="pr-h">
          <div className="wrap prin">
            <div><p className="eye">{t.prinEye}</p><h2 id="pr-h">{t.prinH}</h2><p className="sub">{t.prinP}</p>
              <ul className="pr-l">{(t.prins as unknown as [string, string][]).map(([a, b]) => <li key={a}><b>{a}</b> {b}</li>)}</ul></div>
            <Switch t={t} />
          </div>
        </section>

        <section className="sec band" aria-labelledby="int-h">
          <div className="wrap"><p className="eye">{t.intEye}</p><h2 id="int-h">{t.intH}</h2></div>
          <Ints t={t} />
        </section>

        <section id="folyamat" className="sec" aria-labelledby="pc-h">
          <div className="wrap"><p className="eye">{t.procEye}</p><h2 id="pc-h">{t.procH}</h2><Process t={t} /></div>
        </section>

        <section id="gyik" className="sec band" aria-labelledby="fq-h">
          <div className="wrap"><p className="eye">{t.faqEye}</p><h2 id="fq-h">{t.faqH}</h2><Faq t={t} /></div>
        </section>

        <section id="kapcsolat" className="sec end" aria-labelledby="end-h">
          <div className="end-f"><Field target={endP} /></div>
          <div className="wrap end-g">
            <div><h2 id="end-h" className="big">{t.endH}</h2><p className="sub">{t.endP}</p>
              <div className="ctas"><button className="btn" onClick={openForm} data-track="end_audit">{t.cta} ›</button><a className="ghost" href={WA} target="_blank" rel="noopener" data-track="whatsapp">{t.wa}</a></div></div>
            <div ref={endP} className="pw">{form ? <EndForm t={t} /> : <RunPanel t={t} end onYours={openForm} />}</div>
          </div>
          <footer className="wrap foot">
            <Logo w={64} /><span>{t.foot}</span>
            <a href={`mailto:${EMAIL}`} data-track="email">{EMAIL}</a><a href={WA} target="_blank" rel="noopener" data-track="whatsapp">WhatsApp</a><a href={INSTA} target="_blank" rel="noopener">Instagram</a>
            <span className="f-lang"><a href="/" hrefLang="hu">HU</a> / <a href="/en" hrefLang="en">EN</a></span><span>© 2026 HRVT</span>
          </footer>
        </section>
      </main>
    </div>
  );
}
