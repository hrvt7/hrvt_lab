"use client";
import { useCallback, useState } from "react";
import { Machine } from "./Machine";
import { LOGO } from "@/components/motion/logo";
import { WORK, CALL } from "@/components/motion/data";

export function V5() {
  const [i, setI] = useState(0);
  const onPiece = useCallback((n: number) => setI(n), []);
  const w = WORK[i];
  return (
    <div className="v5">
      <nav className="nav5" aria-label="Main">
        <a href="/v5" className="logo5" aria-label="HRVT"><svg viewBox="0 0 492 100" aria-hidden>{LOGO.map((d, k) => <path key={k} d={d} />)}</svg></a>
        <div className="links5"><a href="#work">Work</a><a href="#how">How it works</a><a href="#pricing">Pricing</a><a href="#faq">FAQ</a></div>
        <a className="pill5" href={CALL} data-track="call_nav">Book a call <span aria-hidden>→</span></a>
      </nav>
      <header className="hero5">
        <div className="copy5">
          <h1>Motion design for SaaS <br />products worth <em>watching.</em></h1>
          <p>30–60 second product videos, feature explainers and UI animation that make complex software easy to understand.</p>
          <div className="ctas5"><a className="pill5 big" href={CALL} data-track="call_hero">Book a free 15-min call <span aria-hidden>→</span></a><a className="ghost5" href="#work">See the work</a></div>
        </div>
        <div className="stage5"><Machine onPiece={onPiece} /></div>
        <button type="button" className="now5" onClick={() => dispatchEvent(new Event("machine:next"))}>
          <span className="dot5" aria-hidden />Now playing <b>{w.name}</b> <span className="mute5">{w.len} {w.what}{"concept" in w ? " · concept" : ""}</span><span className="nx5">Next →</span>
        </button>
      </header>
    </div>
  );
}
