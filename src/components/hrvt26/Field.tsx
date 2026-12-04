"use client";
import { useEffect, useRef } from "react";

/* Élő adatrács: halvány pontháló, amin lime adatcsomagok futnak a célpanel felé.
   Egy WebGL-vászon; leáll, ha nem látszik; csökkentett mozgásnál egy állókép. */
const VS = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
const FS = `precision mediump float;
uniform vec2 R;uniform float T;uniform vec2 M;uniform vec2 G;uniform float D;
float h(float n){return fract(sin(n*127.1)*43758.5453);}
void main(){
  vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);
  float s=24.*D; vec2 cell=floor(p/s); vec2 f=p-(cell+.5)*s;
  float row=cell.y; float r=h(row+3.);
  float near=exp(-pow((p.y-G.y)/(260.*D),2.));
  float lane=step(.8-.22*near,r);
  float sp=.035+.06*h(row+7.);
  float px=fract(T*sp+h(row+11.))*1.5-.25;
  float x=p.x/R.x; float dx=x-px;
  float streak=lane*smoothstep(-.2,0.,dx)*smoothstep(.01,0.,dx);
  float toG=1.-smoothstep(0.,.55,abs(p.x-G.x)/R.x);
  streak*=.55+.45*toG;
  float md=length(p-M)/(180.*D); float mg=exp(-md*md*2.);
  float rad=(1.6+streak*1.5+mg*1.1)*D; float dt=smoothstep(rad,rad-1.1*D,length(f));
  vec3 lime=vec3(.784,.941,.298); vec3 base=vec3(.9,.91,.92);
  float a=dt*(.07+streak*.95+mg*.6);
  vec3 col=mix(base,lime,clamp(streak*1.4+mg*1.3,0.,1.));
  gl_FragColor=vec4(col*a,a);
}`;

export function Field({ target }: { target: React.RefObject<HTMLElement | null> }) {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = cv.current; if (!c) return;
    const EV = ["pointermove", "pointerdown", "scroll", "keydown", "touchstart"];
    let stop: (() => void) | null = null;
    const boot = () => { EV.forEach((ev) => removeEventListener(ev, boot)); if (!stop) stop = init(c) || (() => {}); };
    EV.forEach((ev) => addEventListener(ev, boot, { passive: true }));
    return () => { EV.forEach((ev) => removeEventListener(ev, boot)); stop?.(); };
  }, [target]);
  function init(c: HTMLCanvasElement) {
    const gl = c.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) return;
    const sh = (t: number, src: string) => { const s = gl.createShader(t)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram()!; gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (n: string) => gl.getUniformLocation(pr, n);
    const uR = U("R"), uT = U("T"), uM = U("M"), uG = U("G"), uD = U("D");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let d = 1, raf = 0, vis = false, live = true, lt = 0, mx = -1e5, my = -1e5, sx = -1e5, sy = -1e5;
    const t0 = performance.now();
    const size = () => { d = Math.min(devicePixelRatio || 1, 1.5) * 0.75; const r = c.getBoundingClientRect(); c.width = Math.max(1, Math.round(r.width * d)); c.height = Math.max(1, Math.round(r.height * d)); gl.viewport(0, 0, c.width, c.height); };
    const draw = () => {
      const r = c.getBoundingClientRect(); const g = target.current?.getBoundingClientRect();
      const gx = g ? (g.left + g.width * 0.35 - r.left) * d : c.width * 0.75, gy = g ? (g.top + g.height / 2 - r.top) * d : c.height / 2;
      sx += (mx - sx) * 0.12; sy += (my - sy) * 0.12;
      gl.uniform2f(uR, c.width, c.height); gl.uniform1f(uT, reduced ? 12 : (performance.now() - t0) / 1000);
      gl.uniform2f(uM, (sx - r.left) * d, (sy - r.top) * d); gl.uniform2f(uG, gx, gy); gl.uniform1f(uD, d);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = (now: number) => { if (now - lt > 32) { lt = now; draw(); } if (vis && live && !reduced && !document.hidden) raf = requestAnimationFrame(loop); };
    const start = () => { cancelAnimationFrame(raf); if (live) raf = requestAnimationFrame(loop); };

    const mv = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; mx = e.clientX; my = e.clientY; if (sx < -1e4) { sx = mx; sy = my; } };
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) start(); }, { threshold: 0 });
    const ro = new ResizeObserver(() => { size(); draw(); });
    const onVis = () => { if (!document.hidden && vis) start(); };
    size(); draw(); io.observe(c); ro.observe(c);
    addEventListener("pointermove", mv, { passive: true }); document.addEventListener("visibilitychange", onVis);
    c.classList.add("live");
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); removeEventListener("pointermove", mv); document.removeEventListener("visibilitychange", onVis); };
  }
  return <canvas ref={cv} className="field" aria-hidden />;
}
