"use client";
import { useEffect, useRef, useState } from "react";
import { EaseGlow } from "./EaseGlow";
import { LOGO } from "@/components/motion/logo";
import { WORK, VERT, CALL, WHATSAPP, EMAIL } from "@/components/motion/data";

export function V6({ bare = false }: { bare?: boolean }) {
  const [i, setI] = useState(0), v = useRef<HTMLVideoElement>(null);
  const w = WORK[i];
  useEffect(() => { v.current?.load(); v.current?.play().catch(() => {}); }, [i]);
  const names = [...WORK.map((x) => x.name + ("concept" in x ? " (concept)" : "")), ...VERT.map((x) => x.name)];
  return (
    <div className={bare ? "v6 bare6" : "v6"} id={bare ? "top" : undefined}>
      <EaseGlow />
      {!bare && <nav className="nav6" aria-label="Main">
        <a href="/v6" className="logo6" aria-label="HRVT"><svg viewBox="0 0 492 100" aria-hidden>{LOGO.map((d, k) => <path key={k} d={d} />)}</svg></a>
        <div className="links6"><a href="#work">Work</a><a href="#how">Process</a><a href="#pricing">Pricing</a><a href="#faq">FAQ</a></div>
      </nav>}
      <header className="hero6">
        <p className="eye6"><span aria-hidden>●</span> Motion design studio for SaaS</p>
        <h1>Product videos <span>that make software</span> <span>easy to get.</span></h1>
        <p className="sub6">30–60 second product videos, feature explainers and UI animation for SaaS teams. Scripted, designed and animated in one flow.</p>
        <div className="ctas6">
          <a className="pill6" href={CALL} data-track="call_hero"><i aria-hidden>→</i>Book a free 15-min call</a>
          <a className="chat6" href={WHATSAPP} data-track="whatsapp_hero"><i aria-hidden>✆</i>Chat now</a>
        </div>
        <a className="mail6" href={`mailto:${EMAIL}`}>↳ {EMAIL}</a>
        <button type="button" className="card6" onClick={() => setI((i + 1) % WORK.length)} aria-label={`Featured work: ${w.name}. Show next`}>
          <span className="lab6">Featured work</span>
          <span className="row6">
            <video ref={v} muted playsInline loop autoPlay preload="metadata" poster={`/motion/${w.id}.webp`}><source src={`/motion/${w.id}-m.mp4`} type="video/mp4" /></video>
            <span className="txt6"><b>{w.name}{"concept" in w ? " · concept" : ""}</b><small>{w.len} {w.what}</small></span>
            <span className="nx6" aria-hidden>→</span>
          </span>
        </button>
      </header>
      <div className="strip6" aria-label="Recent work"><div>{[...names, ...names].map((n, k) => <span key={k}>{n}</span>)}</div></div>
    </div>
  );
}
