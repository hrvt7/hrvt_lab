"use client";
import { useEffect, useRef, useState } from "react";
import { Desk } from "./Desk";
import { Typed } from "./Typed";
import { LOGO } from "@/components/motion/logo";
import { WORK, VERT, STEPS, PRICES, FAQ, SERVICES, EMAIL, WHATSAPP, CALL } from "@/components/motion/data";

const CH = [["welcome", "Start here"], ["work", "Selected work"], ["vertical", "9:16 cuts"], ["process", "How it works"], ["pricing", "Pricing"], ["faq", "Questions"]] as const;
const ease = (x: number) => 1 - Math.pow(1 - x, 3);

const Av = ({ me }: { me?: boolean }) => me
  ? <span className="av av-me" aria-hidden><svg viewBox="-20 -30 230 160"><path d={LOGO[0]} /></svg></span>
  : <span className="av av-you" aria-hidden>you</span>;
const Msg = ({ me = true, time, children, first = true }: { me?: boolean; time?: string; children: React.ReactNode; first?: boolean }) => (
  <div className={`msg${first ? "" : " cont"}`} data-in>
    {first ? <Av me={me} /> : <span className="av-gap" />}
    <div className="msg-b">
      {first && <p className="msg-h"><b>{me ? "Ádám" : "You"}</b>{me && <span className="badge mono">HRVT</span>}{time && <span className="msg-t mono">{time}</span>}</p>}
      {children}
    </div>
  </div>
);

export function AppSite() {
  const app = useRef<HTMLDivElement>(null), feed = useRef<HTMLDivElement>(null), spacer = useRef<HTMLDivElement>(null);
  const [act, setAct] = useState("welcome"), [draft, setDraft] = useState("");
  const intro = useRef(0), tops = useRef<number[]>([]);

  useEffect(() => {
    const a = app.current!, f = feed.current!, sp = spacer.current!, view = f.parentElement!;
    const mob = matchMedia("(max-width: 820px)").matches, reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const measure = () => {
      intro.current = reduced ? 0 : innerHeight * (mob ? .55 : .9);
      sp.style.height = `${intro.current + f.scrollHeight - view.clientHeight + innerHeight}px`;
      tops.current = CH.map(([id]) => (f.querySelector<HTMLElement>(`#${id}`)?.offsetTop ?? 0));
    };
    const ro = new ResizeObserver(measure); ro.observe(f); addEventListener("resize", measure); measure();
    let mx = 0, my = 0, tmx = 0, tmy = 0, raf = 0, lastAct = "";
    const pm = (e: PointerEvent) => { if (e.pointerType === "mouse") { tmx = e.clientX / innerWidth - .5; tmy = e.clientY / innerHeight - .5; } };
    const tl = (e: Event) => { const d = (e as CustomEvent).detail; tmx = d.x * .5; tmy = d.y * .5; };
    addEventListener("pointermove", pm, { passive: true }); addEventListener("app:tilt", tl);
    const s0 = mob ? .84 : .62;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const y = scrollY, p = intro.current ? Math.min(1, y / intro.current) : 1, e = ease(p);
      mx += (tmx - mx) * .06; my += (tmy - my) * .06; const k = 1 - e;
      a.style.transform = `perspective(1800px) translate3d(0,${k * (mob ? 4 : 7)}vh,0) scale(${s0 + (1 - s0) * e}) rotateX(${k * (mob ? 6 : 13) - my * 7 * k}deg) rotateY(${k * (mob ? 0 : -9) + mx * 9 * k}deg)`;
      a.style.borderRadius = `${k * 26}px`; a.style.setProperty("--k", k.toFixed(3));
      document.documentElement.style.setProperty("--open", e.toFixed(3));
      dispatchEvent(new CustomEvent("app:open", { detail: e }));
      const cy = Math.max(0, y - intro.current); f.style.transform = `translate3d(0,${-cy}px,0)`;
      let cur: string = CH[0][0]; tops.current.forEach((t, i) => { if (cy + view.clientHeight * .35 >= t) cur = CH[i][0]; });
      if (cur !== lastAct) { lastAct = cur; setAct(cur); }
    };
    raf = requestAnimationFrame(loop);
    // keyboard focus inside the fixed feed scrolls the page to it
    const fin = (ev: FocusEvent) => { const t = ev.target as HTMLElement; if (!f.contains(t)) return; const r = t.getBoundingClientRect(), v = view.getBoundingClientRect(); if (r.top < v.top + 60 || r.bottom > v.bottom - 90) scrollTo({ top: scrollY + r.top - v.top - v.height * .35 }); };
    document.addEventListener("focusin", fin);
    // videos only play on screen
    const vio = new IntersectionObserver((es) => es.forEach((x) => { const v = x.target as HTMLVideoElement; if (x.isIntersecting) { if (!v.src) v.src = v.dataset.src!; if (!reduced) v.play().catch(() => {}); } else v.pause(); }), { threshold: .35 });
    f.querySelectorAll("video[data-src]").forEach((v) => vio.observe(v));
    // messages rise in as they enter the window
    const mio = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { x.target.classList.add("on"); mio.unobserve(x.target); } }), { rootMargin: "0px 0px -8% 0px" });
    f.querySelectorAll("[data-in]").forEach((m) => mio.observe(m));
    // phones: tilt drives the desk and the window
    const ori = (e: DeviceOrientationEvent) => { if (e.gamma == null || e.beta == null) return; dispatchEvent(new CustomEvent("app:tilt", { detail: { x: Math.max(-1, Math.min(1, e.gamma / 28)), y: Math.max(-1, Math.min(1, (e.beta - 45) / 25)) } })); };
    const D = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
    const ask = () => D.requestPermission?.().then((r) => r === "granted" && addEventListener("deviceorientation", ori)).catch(() => {});
    if (matchMedia("(hover: none)").matches && !reduced) { if (D.requestPermission) addEventListener("touchend", ask, { once: true }); else addEventListener("deviceorientation", ori); }
    return () => { cancelAnimationFrame(raf); ro.disconnect(); vio.disconnect(); mio.disconnect(); removeEventListener("resize", measure); removeEventListener("pointermove", pm); removeEventListener("app:tilt", tl); removeEventListener("deviceorientation", ori); removeEventListener("touchend", ask); document.removeEventListener("focusin", fin); };
  }, []);

  const go = (id: string) => { const i = CH.findIndex(([c]) => c === id); const w = window as unknown as { __lenis?: { scrollTo: (n: number, o?: object) => void } }; const y = intro.current + (tops.current[i] ?? 0) - 24; if (w.__lenis) w.__lenis.scrollTo(y, { duration: 1.4 }); else scrollTo({ top: y, behavior: "smooth" }); };
  const send = (e: React.FormEvent) => { e.preventDefault(); location.href = `mailto:${EMAIL}?subject=${encodeURIComponent("Product video — via hrvtmotion.com")}&body=${encodeURIComponent(draft || "Hi Ádám,\n\n")}`; };

  return (
    <div className="v4">
      <Desk />
      <div ref={spacer} aria-hidden />
      <div className="app" ref={app}>
        <aside className="side" aria-label="Channels">
          <a className="ws" href="/" aria-label="HRVT, SaaS motion design"><span className="ws-logo"><svg viewBox="0 0 492 100" aria-hidden>{LOGO.map((d, i) => <path key={i} d={d} />)}</svg></span><span className="ws-n mono">Motion</span></a>
          <p className="side-t mono">Channels</p>
          <nav className="chs">{CH.map(([id]) => <button key={id} type="button" onClick={() => go(id)} aria-current={act === id ? "true" : undefined}><i aria-hidden>#</i>{id}</button>)}</nav>
          <p className="side-t mono">Direct message</p>
          <a className="dm" href={WHATSAPP} target="_blank" rel="noopener" data-track="whatsapp"><Av me /><span>Ádám<small>WhatsApp</small></span></a>
          <a className="side-cta" href={CALL} data-track="call_side">Book a free 15-min call</a>
        </aside>
        <div className="pane">
          <header className="top">
            <p className="top-ch"><i aria-hidden>#</i><b>{act}</b><span>{CH.find(([c]) => c === act)?.[1]}</span></p>
            <nav className="top-mob" aria-label="Channels">{CH.map(([id]) => <button key={id} type="button" onClick={() => go(id)} aria-current={act === id ? "true" : undefined}>#{id}</button>)}</nav>
            <a className="top-cta" href={CALL} data-track="call_top">Book a call</a>
          </header>
          <div className="view">
            <div className="feed" ref={feed}>
              <section id="welcome" className="ch">
                <div className="ch-head"><p className="ch-hash" aria-hidden>#</p><h2 className="ch-title mono">welcome</h2><p className="ch-topic">SaaS motion design by Ádám. Product videos, feature explainers, UI animation.</p></div>
                <Msg time="now">
                  <Typed as="h1" className="hero-t" text="High-end motion design for SaaS products that need to look premium." em="premium." delay={250} />
                </Msg>
                <Msg first={false}>
                  <Typed className="lede" delay={900} text="I create 30–60 second product videos, feature explainers, and UI animations that help SaaS companies explain complex products clearly — and convert better." />
                  <figure className="att att-v"><video data-src="/motion/reel.mp4" poster="/motion/reel.webp" muted playsInline loop preload="none" aria-label="Showreel: Orlo, Mirra and Halden product videos" /><figcaption className="mono"><span>hrvt-showreel.mp4</span><span>1:30</span></figcaption></figure>
                  <div className="acts"><a className="b b-main" href={CALL} data-track="call_hero">Book a free 15-min call</a><button type="button" className="b" onClick={() => go("work")}>View selected work</button></div>
                </Msg>
                <Msg first={false}>
                  <p className="say">What I make for SaaS teams:</p>
                  <ul className="svcs">{SERVICES.map((s, i) => <li key={s.k} style={{ ["--i" as string]: i }}><span className="mono">/{s.k}</span>{s.name}{"note" in s && <small> ({s.note})</small>}</li>)}</ul>
                </Msg>
              </section>

              <section id="work" className="ch">
                <div className="ch-head"><p className="ch-hash" aria-hidden>#</p><h2 className="ch-title mono">work</h2><p className="ch-topic">Four products, thirty seconds each.</p></div>
                {WORK.map((w, i) => (
                  <Msg key={w.id} first={i === 0}>
                    {i === 0 && <p className="say">Shared {WORK.length} files</p>}
                    <figure className="att att-v" style={{ ["--acc" as string]: w.acc }}>
                      <video data-src={`/motion/${w.id}.mp4`} poster={`/motion/${w.id}.webp`} muted playsInline loop preload="none" aria-label={`${w.name} — ${w.len} ${w.what}`} />
                      <figcaption className="mono"><span>{w.id}-{w.len}.mp4</span><span>{w.name} · {w.what}{"concept" in w ? " · concept piece" : ""}</span></figcaption>
                    </figure>
                  </Msg>
                ))}
              </section>

              <section id="vertical" className="ch">
                <div className="ch-head"><p className="ch-hash" aria-hidden>#</p><h2 className="ch-title mono">vertical</h2><p className="ch-topic">15-second 9:16 cuts for social and ads.</p></div>
                <Msg><div className="phones4">{VERT.map((v) => <figure key={v.id}><video data-src={`/motion/${v.id}.mp4`} poster={`/motion/${v.id}.webp`} muted playsInline loop preload="none" aria-label={`${v.name} — 15s vertical video for an ${v.what}`} /><figcaption className="mono">{v.name}</figcaption></figure>)}</div></Msg>
              </section>

              <section id="process" className="ch">
                <div className="ch-head"><p className="ch-hash" aria-hidden>#</p><h2 className="ch-title mono">process</h2><p className="ch-topic">Four steps, typical turnaround 10–18 days.</p></div>
                {STEPS.map(([t, d], i) => <Msg key={t} first={i === 0}><p className="step"><span className="chk" aria-hidden /><b>{t}</b> {d}</p></Msg>)}
              </section>

              <section id="pricing" className="ch">
                <div className="ch-head"><p className="ch-hash" aria-hidden>#</p><h2 className="ch-title mono">pricing</h2><p className="ch-topic">Clear starting prices. Fixed quote up front.</p></div>
                <Msg><ul className="prices">{PRICES.map((p) => <li key={p.name}><span>{p.name}{"sub" in p && <small> {p.sub}</small>}</span><b>{p.from.toLowerCase()} {p.price}</b></li>)}</ul></Msg>
              </section>

              <section id="faq" className="ch">
                <div className="ch-head"><p className="ch-hash" aria-hidden>#</p><h2 className="ch-title mono">faq</h2><p className="ch-topic">What teams usually ask first.</p></div>
                {FAQ.map(([q, a]) => <div key={q} className="qa"><Msg me={false}><p className="say">{q}</p></Msg><Msg><p className="say">{a}</p></Msg></div>)}
              </section>
              <div className="feed-end" />
            </div>
          </div>
          <form className="comp" onSubmit={send}>
            <label htmlFor="comp" className="sr">Message Ádám</label>
            <input id="comp" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Message Ádám about your product video…" autoComplete="off" />
            <button type="submit" data-track="composer_send">Send</button>
          </form>
        </div>
      </div>
    </div>
  );
}
