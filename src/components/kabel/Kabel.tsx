"use client";
import { useEffect, useRef, useState } from "react";
import { T, EMAIL, PHONE_TEL, INSTA, type Lang } from "./copy";
import { Patch } from "./Patch";

const N = 120;

/* Görgetésre lejátszott képszekvencia, képkocka-áttűnéssel */
function Seq({ driver, onP }: { driver: React.RefObject<HTMLElement | null>; onP: (p: number) => void }) {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = cv.current!, ctx = c.getContext("2d", { alpha: false })!;
    let set = "", imgs: HTMLImageElement[] = [], cur = 0, raf = 0, live = true;
    const load = () => {
      const s = innerWidth < 820 ? "m" : "d"; if (s === set) return; set = s;
      imgs = Array.from({ length: N }, (_, i) => { const im = new Image(); im.decoding = "async"; im.src = `/kabel/${s}/f_${String(i + 1).padStart(4, "0")}.webp`; if (i === 0) im.onload = () => draw(0); return im; });
    };
    const size = () => { const d = Math.min(2, devicePixelRatio || 1); c.width = Math.round(c.clientWidth * d); c.height = Math.round(c.clientHeight * d); load(); draw(cur); };
    const cover = (im: HTMLImageElement) => { const k = Math.max(c.width / im.naturalWidth, c.height / im.naturalHeight); const w = im.naturalWidth * k, h = im.naturalHeight * k; return [(c.width - w) / 2, (c.height - h) / 2, w, h] as const; };
    function draw(f: number) {
      const i = Math.floor(f), a = imgs[i], b = imgs[Math.min(N - 1, i + 1)];
      if (!a || !a.complete || !a.naturalWidth) return;
      ctx.globalAlpha = 1; ctx.drawImage(a, ...cover(a));
      const fr = f - i; if (fr > 0.02 && b && b.complete && b.naturalWidth) { ctx.globalAlpha = fr; ctx.drawImage(b, ...cover(b)); ctx.globalAlpha = 1; }
    }
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tick = () => {
      if (!live) return; raf = requestAnimationFrame(tick);
      const el = driver.current; if (!el) return;
      const r = el.getBoundingClientRect(); const span = r.height - innerHeight;
      const p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
      const t = p * (N - 1); cur += (t - cur) * (reduced ? 1 : 0.14);
      if (r.bottom > 0 && r.top < innerHeight) draw(cur);
      onP(p);
    };
    size(); addEventListener("resize", size); raf = requestAnimationFrame(tick);
    return () => { live = false; cancelAnimationFrame(raf); removeEventListener("resize", size); };
  }, [driver, onP]);
  return <canvas ref={cv} className="k-seq" aria-hidden />;
}

/* Háttér-shader: jel fut a vezetékekben */
function Signal() {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = cv.current!; const gl = c.getContext("webgl", { premultipliedAlpha: false, alpha: true }); if (!gl) return;
    const vs = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
    const fs = `precision mediump float;uniform vec2 R;uniform float t;uniform vec2 M;
    float h(float n){return fract(sin(n*91.7)*43758.5);}
    void main(){vec2 uv=gl_FragCoord.xy/R;float rows=14.;float y=uv.y*rows;float id=floor(y);float f=fract(y)-.5;
      float wob=sin(uv.x*6.+id*1.7+t*.4)*.12;float line=smoothstep(.06,.0,abs(f-wob));
      float sp=.12+h(id)*.25;float x=fract(uv.x*.6-t*sp+h(id+3.));float pulse=smoothstep(.0,.04,x)*smoothstep(.2,.04,x);
      float near=1.-smoothstep(.0,.35,distance(uv,M));
      vec3 base=vec3(.16,.16,.18);vec3 org=vec3(1.,.353,.122);
      vec3 col=base*line*.55+org*line*pulse*(.55+near*.9);
      gl_FragColor=vec4(col,(line*.35+line*pulse)*(.6+near*.6));}`;
    const sh = (ty: number, s: string) => { const o = gl.createShader(ty)!; gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const pr = gl.createProgram()!; gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); gl.useProgram(pr);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(pr, "R"), ut = gl.getUniformLocation(pr, "t"), uM = gl.getUniformLocation(pr, "M");
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    let m = [0.5, 0.5], raf = 0, vis = false; const t0 = performance.now();
    const mv = (e: PointerEvent) => { const r = c.getBoundingClientRect(); m = [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height]; };
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; }); io.observe(c);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const loop = () => {
      raf = requestAnimationFrame(loop); if (!vis) return;
      const d = Math.min(1.5, devicePixelRatio || 1); const w = Math.round(c.clientWidth * d), h = Math.round(c.clientHeight * d);
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; gl.viewport(0, 0, w, h); }
      gl.uniform2f(uR, w, h); gl.uniform1f(ut, reduced ? 2 : (performance.now() - t0) / 1000); gl.uniform2f(uM, m[0], m[1]);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    addEventListener("pointermove", mv, { passive: true }); raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener("pointermove", mv); };
  }, []);
  return <canvas ref={cv} className="k-sig" aria-hidden />;
}

/* Szolgáltatás-modul: kódból rajzolt kábelek, amelyek a kurzor felé hajlanak */
function RackFlow({ n, active }: { n: number; active: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  const [m, setM] = useState<{ x: number; y: number } | null>(null);
  const W = 420, H = 120;
  const nodes = [
    [[40, 60], [210, 60], [380, 30], [380, 90]],
    [[40, 30], [40, 90], [210, 60], [380, 60]],
    [[40, 60], [150, 30], [270, 90], [380, 60]],
    [[40, 60], [210, 30], [210, 90], [380, 60]],
  ][n];
  const edges = [[[0, 1], [1, 2], [1, 3]], [[0, 2], [1, 2], [2, 3]], [[0, 1], [1, 2], [2, 3]], [[0, 1], [0, 2], [1, 3], [2, 3]]][n];
  const pull = (x: number, y: number) => { if (!m) return [x, y + 34]; const d = Math.hypot(m.x - x, m.y - y); const k = Math.max(0, 1 - d / 220); return [x + (m.x - x) * k * 0.6, y + 34 + (m.y - y) * k * 0.6]; };
  return (
    <svg ref={ref} className={`k-flow${active ? " on" : ""}`} viewBox={`0 0 ${W} ${H + 40}`} onPointerMove={(e) => { const r = ref.current!.getBoundingClientRect(); setM({ x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * (H + 40) }); }} onPointerLeave={() => setM(null)} aria-hidden>
      {edges.map(([a, b], k) => { const A = nodes[a], B = nodes[b]; const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2; const [cx, cy] = pull(mx, my);
        const d = `M${A[0]} ${A[1]} Q ${cx} ${cy} ${B[0]} ${B[1]}`;
        return (<g key={k}><path d={d} className="fl" pathLength={1} style={{ ["--d" as string]: `${k * 120}ms` }} />{active && <circle r="4.5" className="fp"><animateMotion dur={`${1.6 + k * 0.3}s`} repeatCount="indefinite" path={d} /></circle>}</g>);
      })}
      {nodes.map(([x, y], k) => (<g key={k} transform={`translate(${x} ${y})`}><circle r="13" className="fj" /><circle r="5" className="fh" /></g>))}
    </svg>
  );
}

function useIn<T extends Element>(th = 0.35) {
  const r = useRef<T>(null); const [on, set] = useState(false);
  useEffect(() => { const el = r.current; if (!el) return; const io = new IntersectionObserver(([e]) => set(e.isIntersecting), { threshold: th }); io.observe(el); return () => io.disconnect(); }, [th]);
  return [r, on] as const;
}

function Rack({ t }: { t: (typeof T)[Lang]["svc"] }) {
  return (
    <div className="k-rack">
      {t.items.map(([h, p], k) => <RackRow key={k} k={k} h={h} p={p} />)}
    </div>
  );
}
function RackRow({ k, h, p }: { k: number; h: string; p: string }) {
  const [r, on] = useIn<HTMLDivElement>(0.5);
  return (
    <div ref={r} className={`k-ru${on ? " on" : ""}`}>
      <span className="k-screw" /><span className="k-ru-n">{String(k + 1).padStart(2, "0")}</span>
      <div className="k-ru-t"><h3>{h}</h3><p>{p}</p></div>
      <RackFlow n={k} active={on} />
      <span className="k-led" /><span className="k-screw r" />
    </div>
  );
}

function Path({ t }: { t: (typeof T)[Lang]["proc"] }) {
  const sec = useRef<HTMLDivElement>(null); const [p, setP] = useState(0);
  useEffect(() => {
    const on = () => { const el = sec.current; if (!el) return; const r = el.getBoundingClientRect(); setP(Math.min(1, Math.max(0, (innerHeight * 0.75 - r.top) / (r.height)))); };
    addEventListener("scroll", on, { passive: true }); on(); return () => removeEventListener("scroll", on);
  }, []);
  const act = Math.min(4, Math.floor(p * 5.2));
  return (
    <div ref={sec} className="k-path" style={{ ["--p" as string]: p.toFixed(3) }}>
      <svg className="k-path-line" viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden>
        <path d="M0 20 H1000" className="bg" /><path d="M0 20 H1000" className="fg" pathLength={1} style={{ strokeDashoffset: 1 - p }} />
      </svg>
      <ol>
        {t.steps.map(([h, d], k) => (
          <li key={k} className={k <= act ? "on" : ""}>
            <span className="jk"><i /></span><span className="led" />
            <span className="plate">{String(k + 1).padStart(2, "0")}</span><b>{h}</b><p>{d}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Switches({ t }: { t: (typeof T)[Lang]["pain"] }) {
  const [on, setOn] = useState<boolean[]>(() => t.items.map(() => false));
  const [warn, setWarn] = useState(false);
  const chosen = t.items.filter((_, k) => on[k]);
  const href = `mailto:${EMAIL}?subject=${encodeURIComponent(t.mailSubj)}&body=${encodeURIComponent(chosen.map((c) => "• " + c).join("\n"))}`;
  return (
    <div className="k-sw">
      <ul>
        {t.items.map((it, k) => (
          <li key={k}>
            <button role="switch" aria-checked={on[k]} className={on[k] ? "on" : ""} onClick={() => { setOn((o) => o.map((v, i) => (i === k ? !v : v))); setWarn(false); }}>
              <span className="tg"><i /></span><span className="led" /><span className="lb">{it}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="k-sum"><b>{chosen.length}/{t.items.length}</b><p>{chosen.length ? chosen.join(" · ") : t.none}</p>
        <a className="k-btn" href={chosen.length ? href : "#"} data-track="email" onClick={(e) => { if (!chosen.length) { e.preventDefault(); setWarn(true); } }}>{t.cta}</a>
        {warn && <small className="k-warn">{t.none}</small>}</div>
    </div>
  );
}

export function Kabel() {
  const [lang, setLang] = useState<Lang>("hu");
  useEffect(() => { try { const q = new URLSearchParams(location.search).get("lang"); const s = q || localStorage.getItem("hrvt-lang"); if (s === "en" || s === "hu") setLang(s); } catch {} }, []);
  useEffect(() => { document.documentElement.lang = lang; try { localStorage.setItem("hrvt-lang", lang); } catch {} }, [lang]);
  const t = T[lang];
  const heroRef = useRef<HTMLElement>(null);
  const [cap, setCap] = useState(-1);
  const onP = useRef((p: number) => { const c = p < 0.18 ? -1 : p < 0.45 ? 0 : p < 0.72 ? 1 : 2; setCap((o) => (o === c ? o : c)); }).current;
  const WA = `https://wa.me/${PHONE_TEL.replace("+", "")}?text=${encodeURIComponent(lang === "hu" ? "Szia Ádám, automatizálásról beszélnék." : "Hi Ádám, I’d like to talk about automation.")}`;
  const MAIL = `mailto:${EMAIL}?subject=${encodeURIComponent(lang === "hu" ? "AI agent / automatizálás" : "AI agent / automation")}`;
  useEffect(() => {
    const h = (e: MouseEvent) => { const a = (e.target as HTMLElement).closest<HTMLElement>("[data-track]"); if (!a) return; (window as unknown as { va?: (...x: unknown[]) => void }).va?.("event", { name: a.dataset.track }); };
    document.addEventListener("click", h); return () => document.removeEventListener("click", h);
  }, []);

  return (
    <div className="k">
      <header className="k-top">
        <a href="#top" className="k-logo" aria-label="HRVT"><img src="/kabel/logo.svg" alt="HRVT" width={130} height={57} /></a>
        <nav className="k-nav" aria-label={lang === "hu" ? "Fő navigáció" : "Main navigation"}>
          <a href="#probald">{t.nav[0]}</a><a href="#modulok">{t.nav[1]}</a><a href="#folyamat">{t.nav[2]}</a><a href="#kapcsolat">{t.nav[3]}</a>
        </nav>
        <div className="k-lang" role="group" aria-label="Language">
          <button aria-pressed={lang === "hu"} onClick={() => setLang("hu")}>HU</button><button aria-pressed={lang === "en"} onClick={() => setLang("en")}>EN</button>
        </div>
        <a className="k-btn sm" href={MAIL} data-track="email">{t.talk}</a>
      </header>

      <main id="top">
        <section ref={heroRef} className="k-hero" aria-labelledby="k-h1">
          <div className="k-hero-stick">
            <Seq driver={heroRef} onP={onP} />
            <div className="k-hero-txt">
              <p className="k-eye">{t.eye}</p>
              <h1 id="k-h1" className="k-h1">{t.h1.map((l, i) => <span key={i}>{l}</span>)}</h1>
              <p className="k-lead">{t.lead}</p>
              <div className="k-ctas"><a className="k-btn" href={MAIL} data-track="email">{t.talk}</a><a className="k-ghost" href="#probald">{t.tryIt}</a></div>
            </div>
            <ol className="k-caps" aria-hidden>{t.caps.map((c, i) => <li key={i} className={i === cap ? "on" : i < cap ? "past" : ""}><span>{String(i + 1).padStart(2, "0")}</span>{c}</li>)}</ol>
          </div>
        </section>

        <section id="probald" className="k-sec k-dark k-game" aria-labelledby="k-game-h">
          <div className="k-head"><p className="k-eye">{t.game.eye}</p><h2 id="k-game-h" className="k-h2">{t.game.h}</h2><p className="k-p">{t.game.p}</p></div>
          <Patch key={lang} g={t.game} />
        </section>

        <section id="modulok" className="k-sec" aria-labelledby="k-svc-h">
          <div className="k-head"><p className="k-eye">{t.svc.eye}</p><h2 id="k-svc-h" className="k-h2">{t.svc.h}</h2></div>
          <Rack t={t.svc} />
        </section>

        <section id="folyamat" className="k-sec k-proc" aria-labelledby="k-proc-h">
          <div className="k-head"><p className="k-eye">{t.proc.eye}</p><h2 id="k-proc-h" className="k-h2">{t.proc.h}</h2></div>
          <Path t={t.proc} />
          <div className="k-stack"><p className="k-eye">{t.stack.eye}</p><ul>{["Claude API", "n8n", "Make", "Supabase", "Vercel", "Next.js"].map((s) => <li key={s}><span className="led" />{s}</li>)}</ul></div>
        </section>

        <section className="k-sec k-pain" aria-labelledby="k-pain-h">
          <div className="k-head"><p className="k-eye">{t.pain.eye}</p><h2 id="k-pain-h" className="k-h2">{t.pain.h}</h2></div>
          <Switches key={lang} t={t.pain} />
        </section>

        <section id="kapcsolat" className="k-sec k-dark k-end" aria-labelledby="k-end-h">
          <Signal />
          <div className="k-end-in">
            <h2 id="k-end-h" className="k-mega">{t.end.h}</h2>
            <p className="k-p">{t.end.p}</p>
            <div className="k-ctas"><a className="k-btn" href={MAIL} data-track="email">{t.end.mail}: {EMAIL}</a><a className="k-ghost" href={WA} data-track="whatsapp" target="_blank" rel="noopener">{t.end.wa}</a></div>
          </div>
          <footer className="k-foot"><img src="/kabel/logo-dark.svg" alt="HRVT" width={110} height={49} /><a href={INSTA} target="_blank" rel="noopener">Instagram @hrvt.7</a><span>© 2026 HRVT</span></footer>
        </section>
      </main>
    </div>
  );
}
