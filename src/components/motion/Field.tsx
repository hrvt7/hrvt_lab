"use client";
import { useEffect, useRef } from "react";
import { prefersReduced } from "@/lib/gsap";

const FRAG = `precision mediump float;uniform vec2 r;uniform float t;uniform vec2 m;uniform float s;uniform vec3 ac;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return n(p)*.6+n(p*2.1+7.)*.3+n(p*4.3+3.)*.1;}
void main(){vec2 uv=gl_FragCoord.xy/r;float a=r.x/r.y;vec2 p=vec2(uv.x*a,uv.y);
float f=fbm(p*1.2+vec2(t*.025,s*1.5-t*.01));
float x=uv.x+(f-.5)*.55+uv.y*.18;
float e=1.-pow(1.-fract(x-t*.014),2.6);
float band=smoothstep(0.,.1,e)*(1.-e);
float d=distance(p,vec2(m.x*a,m.y));float c=exp(-d*d*7.);
vec3 col=vec3(.047,.047,.059)+ac*(band*.032+c*.07)+ac*c*.05+(f-.5)*.012;
col+=(h(gl_FragCoord.xy+t)-.5)*.012;
gl_FragColor=vec4(col,1.);}`;

/** The page's ground: light that keeps arriving on the logo's ease-out curve, and leans toward the cursor. Stops while a piece of work is on screen. */
export function Field() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!, gl = cv.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" }); if (!gl) return;
    const mo = cv.closest(".mo")!, sh = (type: number, src: string) => { const o = gl.createShader(type)!; gl.shaderSource(o, src); gl.compileShader(o); return o; };
    const pr = gl.createProgram()!; gl.attachShader(pr, sh(gl.VERTEX_SHADER, "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}")); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (n: string) => gl.getUniformLocation(pr, n), ur = U("r"), ut = U("t"), um = U("m"), us = U("s"), uac = U("ac");
    const size = () => { cv.width = Math.round(innerWidth * 0.5); cv.height = Math.round(innerHeight * 0.5); gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(ur, cv.width, cv.height); };
    size(); addEventListener("resize", size);
    let mx = 0.7, my = 0.6, tx = mx, ty = my, raf = 0, t0 = performance.now(), held = 0;
    const move = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; tx = e.clientX / innerWidth; ty = 1 - e.clientY / innerHeight; };
    addEventListener("pointermove", move, { passive: true });
    // phones: the light (and the frames that listen to mo:tilt) follow how the phone is held
    let tilt0: number | null = null;
    const ori = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return; if (tilt0 == null) tilt0 = e.beta;
      const x = Math.max(-1, Math.min(1, e.gamma / 28)), y = Math.max(-1, Math.min(1, (e.beta - tilt0) / 22));
      tx = 0.5 + x * 0.45; ty = 0.55 - y * 0.4; (mo as HTMLElement).style.setProperty("--tx", x.toFixed(3)); (mo as HTMLElement).style.setProperty("--ty", y.toFixed(3));
      dispatchEvent(new CustomEvent("mo:tilt", { detail: { x, y } }));
    };
    const coarse = matchMedia("(hover: none)").matches;
    const askTilt = () => { const D = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> }; if (D.requestPermission) D.requestPermission().then((r) => r === "granted" && addEventListener("deviceorientation", ori)).catch(() => {}); };
    if (coarse && !prefersReduced()) { if ((DeviceOrientationEvent as unknown as { requestPermission?: unknown }).requestPermission) addEventListener("touchend", askTilt, { once: true }); else addEventListener("deviceorientation", ori); }
    // the light takes the colour of whatever piece is playing (set by the ambilight sampler)
    const W = window as unknown as { __amb?: number[] }; const ac = [0.972, 0.867, 0.29];
    const draw = (now: number) => {
      mx += (tx - mx) * 0.06; my += (ty - my) * 0.06; const g = W.__amb || [0.972, 0.867, 0.29]; for (let k = 0; k < 3; k++) ac[k] += (g[k] - ac[k]) * 0.04; gl.uniform3f(uac, ac[0], ac[1], ac[2]);
      gl.uniform1f(ut, (now - t0 - held) / 1000); gl.uniform2f(um, mx, my); gl.uniform1f(us, scrollY / innerHeight * 0.12); gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    let last = performance.now();
    const loop = (now: number) => { raf = requestAnimationFrame(loop); if (mo.classList.contains("hold") || document.hidden) { held += now - last; last = now; return; } last = now; draw(now); };
    if (prefersReduced()) draw(t0 + 4000); else raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); removeEventListener("resize", size); removeEventListener("pointermove", move); removeEventListener("deviceorientation", ori); removeEventListener("touchend", askTilt); };
  }, []);
  return <canvas ref={ref} className="field" aria-hidden />;
}
