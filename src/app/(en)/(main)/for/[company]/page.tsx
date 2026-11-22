import type { Metadata } from "next";
import { EMAIL, PHONE_TEL, PRICES, STEPS } from "@/components/motion/data";
import { PITCHES, pitchName } from "@/components/motion/pitches";

type P = { params: Promise<{ company: string }> };
export const generateStaticParams = () => Object.keys(PITCHES).map((company) => ({ company }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const name = pitchName((await params).company);
  return { title: `A product video for ${name} | HRVT`, description: `Motion design for ${name}, by HRVT.`, robots: { index: false, follow: false }, alternates: { canonical: null } };
}

export default async function Page({ params }: P) {
  const slug = (await params).company, name = pitchName(slug), p = PITCHES[slug], src = p?.video ? `/motion/for/${slug}` : "/motion/reel";
  const call = `mailto:${EMAIL}?subject=${encodeURIComponent(`Product video for ${name} — 15-min call`)}`;
  const wa = `https://wa.me/${PHONE_TEL.replace("+", "")}?text=${encodeURIComponent(`Hi Ádám, I saw the page you made for ${name}. Let’s talk.`)}`;
  return (
    <div className="mo intro-go intro-done pitch" lang="en">
      <nav className="nav" aria-label="Main">
        <a href="/" className="nav-logo" aria-label="HRVT — SaaS motion design"><i aria-hidden /><span>Motion</span></a>
        <span className="pitch-for mono">For {name}</span>
        <a href={call} className="nav-cta" data-track="pitch_call_nav">Book a call</a>
      </nav>
      <main className="pitch-main">
        <p className="tag"><i />{p?.video ? `Made for ${name}` : `Prepared for ${name}`}</p>
        <h1 className="pitch-h">{name}, <em>in motion.</em></h1>
        <p className="lede">{p?.note ?? `I make 15–60 second product videos for SaaS teams. This is what that could look like for ${name}.`}</p>
        <div className="pitch-frame">
          <video src={`${src}.mp4`} poster={`${src}.webp`} controls playsInline preload="metadata" aria-label={p?.video ? `Spec video for ${name}` : "HRVT showreel"} />
          <div className="pitch-tl mono" aria-hidden><span>{p?.video ? `${slug}-spec.mp4` : "reel.mp4"}</span><span>{p?.video ? "Spec cut" : "Showreel"}</span></div>
        </div>
        <div className="cta-row">
          <a className="btn btn-main btn-big" href={call} data-track="pitch_call"><span>Book a free 15-min call</span><b aria-hidden>→</b></a>
          <a className="btn btn-ghost btn-big" href={wa} target="_blank" rel="noopener" data-track="pitch_whatsapp"><span>Message me on WhatsApp</span></a>
        </div>
        <ol className="pitch-steps">{STEPS.map(([t, d], i) => <li key={t}><span className="mono">0{i + 1}</span><b>{t}</b><p>{d}</p></li>)}</ol>
        <p className="pitch-price">{PRICES.slice(0, 3).map((x) => `${x.span}s from ${x.price}`).join(" · ")} · Typical turnaround 10–18 days. <a href="/#work">See all work</a></p>
      </main>
    </div>
  );
}
