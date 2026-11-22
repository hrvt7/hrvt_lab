"use client";
import { useEffect, useRef } from "react";
import { gsap, onReady, prefersReduced, isFinePointer } from "@/lib/gsap";
import { CALL, WORK } from "./data";
import { LOGO } from "./logo";

const REEL = WORK.slice(0, 3);

/** Opening: the wordmark arrives on its own ease-out curve, settles into the nav, and the headline and the reel open with the same curve. */
export function Hero() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = root.current!, mo = el.closest<HTMLElement>(".mo")!, v = el.querySelector<HTMLVideoElement>(".h-frame video")!, bar = el.querySelector<HTMLElement>(".h-bar")!, segs = [...bar.querySelectorAll("button")], frame = el.querySelector<HTMLElement>(".h-frame")!;
    const reduced = prefersReduced(), mobile = matchMedia("(max-width: 820px)").matches;
    v.src = `/motion/reel${mobile ? "-m" : ""}.mp4`;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { if (!reduced) v.play().catch(() => {}); } else v.pause(); }, { threshold: 0.2 });
    io.observe(frame);
    let now = -1;
    const onTime = () => { const t = v.currentTime, i = Math.min(2, Math.floor(t / 30)); bar.style.setProperty("--t", (t / 90).toFixed(4)); if (i !== now) { now = i; segs.forEach((s, k) => s.classList.toggle("now", k === i)); } };
    v.addEventListener("timeupdate", onTime);
    const tilt = (e: PointerEvent) => { const r = el.getBoundingClientRect(); frame.style.setProperty("--ry", (((e.clientX - r.left) / r.width - 0.5) * 9).toFixed(2)); frame.style.setProperty("--rx", ((0.5 - (e.clientY - r.top) / r.height) * 6).toFixed(2)); };
    if (isFinePointer() && !reduced) el.addEventListener("pointermove", tilt);
    const otilt = (e: Event) => { const d = (e as CustomEvent).detail; frame.style.setProperty("--ry", (d.x * 10).toFixed(2)); frame.style.setProperty("--rx", (-d.y * 7).toFixed(2)); };
    addEventListener("mo:tilt", otilt);

    let tl: gsap.core.Timeline | null = null, raf = 0, failT = 0;
    const film = el.querySelector<HTMLElement>(".h-film")!, fv = film.querySelector("video")!, skip = el.querySelector<HTMLButtonElement>(".intro-skip")!;
    const finish = () => { mo.classList.add("intro-go", "intro-done"); fv.pause(); };
    // where the settled logo sits inside the 1920x1080 film (measured on the last frame)
    const SRC = { w: 1920, h: 1080, lx: 418, ly: 430, lw: 1083 };
    const fit = () => {
      const vw = innerWidth, vh = innerHeight, sc = vw >= vh ? Math.max(vw / SRC.w, vh / SRC.h) : (0.86 * vw) / SRC.lw;
      const w = SRC.w * sc, h = SRC.h * sc, x = (vw - w) / 2, y = (vh - h) / 2;
      Object.assign(fv.style, { width: `${w}px`, height: `${h}px`, left: `${x}px`, top: `${y}px` });
      return { left: x + SRC.lx * sc, top: y + SRC.ly * sc, width: SRC.lw * sc };
    };
    const off = onReady(() => { raf = requestAnimationFrame(() => {
      const ws = el.querySelectorAll(".h1 .kwi"), intro = el.querySelector<HTMLElement>(".h-intro")!, paths = intro.querySelectorAll("path"), navI = mo.querySelector<HTMLElement>(".nav-logo i")!;
      if (reduced || location.hash) { gsap.set(ws, { "--wd": 1, opacity: 1 }); return finish(); }
      gsap.set(ws, { "--wd": 0, opacity: 0 });
      // the page opens behind the logo, on the same ease-out
      const reveal = (t: gsap.core.Timeline, at: number) => t
        .add(() => mo.classList.add("intro-go"), at)
        .fromTo(ws, { "--wd": 0, opacity: 0 }, { "--wd": 1, opacity: 1, duration: 1.15, ease: "expo.out", stagger: 0.045 }, at + 0.1)
        .fromTo(frame, { clipPath: "inset(0% 50% 0% 50% round 18px)" }, { clipPath: "inset(0% 0% 0% 0% round 18px)", duration: 1.2, ease: "expo.out", clearProps: "clipPath" }, at + 0.15);
      const toNav = (t: gsap.core.Timeline, at: number) => {
        const a = intro.getBoundingClientRect(), b = navI.getBoundingClientRect();
        t.to(intro, { x: b.left - a.left, y: b.top - a.top, scale: b.width / a.width, transformOrigin: "0 0", duration: 0.9, ease: "expo.inOut" }, at);
      };
      const svgIntro = () => {
        film.remove(); tl?.kill(); gsap.set(intro, { clearProps: "all" }); intro.style.opacity = "1";
        tl = gsap.timeline({ onComplete: finish }).fromTo(paths, { x: (i: number) => 300 + i * 260, opacity: 0 }, { x: 0, opacity: 1, duration: 1.05, ease: "expo.out", stagger: 0.1 });
        toNav(tl, 1.3); reveal(tl, 1.3);
      };
      let seen = false; try { seen = sessionStorage.getItem("mo-film") === "1"; } catch {}
      if (seen) return svgIntro();
      // first visit of the session: the logo film plays full screen, then its last frame hands over to the vector logo, which flies into the nav
      mo.classList.add("film-on"); const r = fit(); fv.src = `/motion/logo-intro${mobile ? "-m" : ""}.mp4`;
      Object.assign(intro.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, margin: "0", opacity: "0" });
      failT = window.setTimeout(() => { if (fv.currentTime < 0.05) svgIntro(); }, 2500);
      // the handover is driven by the film's own clock, so a slow start never cuts it short
      let handed = false;
      const hand = () => {
        if (handed) return; handed = true; clearTimeout(failT);
        tl = gsap.timeline({ onComplete: finish });
        tl.add(() => { intro.style.opacity = "1"; }, 0).to(film, { opacity: 0, duration: 0.35, ease: "power2.out" }, 0.02);
        toNav(tl, 0.1); reveal(tl, 0.15);
      };
      const watch = () => { if (handed) return; if (fv.currentTime >= 4.6 || fv.ended) hand(); else raf = requestAnimationFrame(watch); };
      fv.play().then(() => { try { sessionStorage.setItem("mo-film", "1"); } catch {} watch(); }).catch(svgIntro);
      const onSkip = () => { clearTimeout(failT); if (fv.currentTime > 0.05) { fv.currentTime = 4.6; hand(); } else svgIntro(); };
      skip.addEventListener("click", onSkip, { once: true });
      const onResize = () => { if (!mo.classList.contains("intro-go")) { const q = fit(); Object.assign(intro.style, { left: `${q.left}px`, top: `${q.top}px`, width: `${q.width}px` }); } };
      addEventListener("resize", onResize);
    }); });
    return () => { off(); cancelAnimationFrame(raf); clearTimeout(failT); tl?.kill(); io.disconnect(); v.removeEventListener("timeupdate", onTime); el.removeEventListener("pointermove", tilt); removeEventListener("mo:tilt", otilt); v.pause(); };
  }, []);

  return (
    <header className="hero" id="top" ref={root}>
      <div className="h-film" aria-hidden><video muted playsInline preload="auto" tabIndex={-1} /></div>
      <button type="button" className="intro-skip mono">Skip intro</button>
      <div className="h-intro" aria-hidden><svg viewBox="0 0 492 100">{LOGO.map((d, i) => <path key={i} d={d} />)}</svg></div>
      <div className="hero-in">
        <div className="hero-copy">
          <p className="tag"><i />SaaS motion design<b className="pr">Ease-out</b></p>
          <h1 className="h1 kin">High-end motion design for SaaS products that need to look <em>premium.</em></h1>
          <p className="lede">I create 30–60 second product videos, feature explainers, and UI animations that help SaaS companies explain complex products clearly — and convert better.</p>
          <div className="cta-row">
            <a className="btn btn-main" href={CALL} data-track="call_hero"><span>Book a free 15-min call</span><b aria-hidden>→</b></a>
            <a className="btn btn-ghost" href="#work"><span>View selected work</span></a>
          </div>
        </div>
        <div className="h-reel">
          <div className="h-frame amb-src"><canvas className="amb" aria-hidden /><video muted playsInline loop preload="none" poster="/motion/reel.webp" aria-label="Showreel: Orlo, Mirra and Halden product videos" /></div>
          <div className="h-bar">
            {REEL.map((w, k) => <button key={w.id} type="button" onClick={(e) => { const v = e.currentTarget.closest(".h-reel")!.querySelector("video")!; v.currentTime = k * 30; v.play().catch(() => {}); }} aria-label={`Play ${w.name}`}><span>{w.name}</span><i className="mono">{w.len}</i></button>)}
            <i className="h-ph" aria-hidden />
          </div>
        </div>
      </div>
    </header>
  );
}
