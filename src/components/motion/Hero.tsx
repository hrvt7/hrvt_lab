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
    const el = root.current!, mo = el.closest<HTMLElement>(".mo")!, v = el.querySelector("video")!, bar = el.querySelector<HTMLElement>(".h-bar")!, segs = [...bar.querySelectorAll("button")], frame = el.querySelector<HTMLElement>(".h-frame")!;
    const reduced = prefersReduced(), mobile = matchMedia("(max-width: 820px)").matches;
    v.src = `/motion/reel${mobile ? "-m" : ""}.mp4`;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { if (!reduced) v.play().catch(() => {}); } else v.pause(); }, { threshold: 0.2 });
    io.observe(frame);
    let now = -1;
    const onTime = () => { const t = v.currentTime, i = Math.min(2, Math.floor(t / 30)); bar.style.setProperty("--t", (t / 90).toFixed(4)); if (i !== now) { now = i; segs.forEach((s, k) => s.classList.toggle("now", k === i)); } };
    v.addEventListener("timeupdate", onTime);
    const tilt = (e: PointerEvent) => { const r = el.getBoundingClientRect(); frame.style.setProperty("--ry", (((e.clientX - r.left) / r.width - 0.5) * 9).toFixed(2)); frame.style.setProperty("--rx", ((0.5 - (e.clientY - r.top) / r.height) * 6).toFixed(2)); };
    if (isFinePointer() && !reduced) el.addEventListener("pointermove", tilt);

    let tl: gsap.core.Timeline | null = null, raf = 0;
    const finish = () => mo.classList.add("intro-go", "intro-done");
    const off = onReady(() => { raf = requestAnimationFrame(() => {
      const ws = el.querySelectorAll(".h1 .kwi"), intro = el.querySelector<HTMLElement>(".h-intro")!, paths = intro.querySelectorAll("path");
      if (reduced || location.hash) { gsap.set(ws, { "--wd": 1, opacity: 1 }); return finish(); }
      const a = intro.getBoundingClientRect(), b = mo.querySelector<HTMLElement>(".nav-logo i")!.getBoundingClientRect();
      gsap.set(ws, { "--wd": 0, opacity: 0 });
      tl = gsap.timeline({ onComplete: finish })
        .fromTo(paths, { x: (i: number) => 300 + i * 260, opacity: 0 }, { x: 0, opacity: 1, duration: 1.05, ease: "expo.out", stagger: 0.1 })
        .add(() => mo.classList.add("intro-go"), 1.3)
        .to(intro, { x: b.left - a.left, y: b.top - a.top, scale: b.width / a.width, transformOrigin: "0 0", duration: 0.9, ease: "expo.inOut" }, 1.3)
        .fromTo(ws, { "--wd": 0, opacity: 0 }, { "--wd": 1, opacity: 1, duration: 1.15, ease: "expo.out", stagger: 0.045 }, 1.4)
        .fromTo(frame, { clipPath: "inset(0% 50% 0% 50% round 18px)" }, { clipPath: "inset(0% 0% 0% 0% round 18px)", duration: 1.2, ease: "expo.out" }, 1.45);
    }); });
    return () => { off(); cancelAnimationFrame(raf); tl?.kill(); io.disconnect(); v.removeEventListener("timeupdate", onTime); el.removeEventListener("pointermove", tilt); v.pause(); };
  }, []);

  return (
    <header className="hero" id="top" ref={root}>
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
          <div className="h-frame"><video muted playsInline loop preload="none" poster="/motion/reel.webp" aria-label="Showreel: Orlo, Mirra and Halden product videos" /></div>
          <div className="h-bar">
            {REEL.map((w, k) => <button key={w.id} type="button" onClick={(e) => { const v = e.currentTarget.closest(".h-reel")!.querySelector("video")!; v.currentTime = k * 30; v.play().catch(() => {}); }} aria-label={`Play ${w.name}`}><span>{w.name}</span><i className="mono">{w.len}</i></button>)}
            <i className="h-ph" aria-hidden />
          </div>
        </div>
      </div>
    </header>
  );
}
