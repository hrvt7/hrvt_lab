"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const BG = `precision highp float;uniform vec2 r;uniform float t;uniform vec2 m;uniform float o;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 uv=gl_FragCoord.xy/r;float a=r.x/r.y;vec2 p=vec2(uv.x*a,uv.y);
float f=n(p*1.6+vec2(t*.03,-t*.02))*.6+n(p*3.1-t*.04)*.4;
float d=distance(p,vec2(m.x*a,m.y));float glow=exp(-d*d*3.)*.16;
float sweep=smoothstep(.0,.6,f)*smoothstep(1.,.35,f);
vec3 c=vec3(.047,.047,.059)+vec3(.97,.87,.29)*(glow+sweep*.045)*(1.-o*.6);
c*=1.-.45*length(uv-.5);c+=(h(gl_FragCoord.xy+fract(t))-.5)*.018;gl_FragColor=vec4(c,1.);}`;

/** The desk the app sits on: a live light field plus solid yellow UI pieces floating in depth. They lean with the cursor (or the phone) and drift apart as the app opens. */
export function Desk() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!, mob = matchMedia("(max-width: 820px)").matches, reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const R = new THREE.WebGLRenderer({ canvas: cv, antialias: !mob, powerPreference: "high-performance" });
    R.setPixelRatio(Math.min(devicePixelRatio, mob ? 1.5 : 2)); R.autoClear = false; R.toneMapping = THREE.ACESFilmicToneMapping; R.outputColorSpace = THREE.SRGBColorSpace;
    // light field
    const bgS = new THREE.Scene(), bgC = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const U = { r: { value: new THREE.Vector2() }, t: { value: 0 }, m: { value: new THREE.Vector2(.7, .6) }, o: { value: 0 } };
    bgS.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ fragmentShader: BG, vertexShader: "void main(){gl_Position=vec4(position,1.);}", uniforms: U, depthWrite: false })));
    // floating pieces
    const S = new THREE.Scene(), C = new THREE.PerspectiveCamera(32, 1, .1, 100);
    S.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture;
    const key = new THREE.DirectionalLight(0xfff3d6, 2.4); key.position.set(-4, 6, 5); S.add(key);
    const rim = new THREE.PointLight(0xf8dd4a, 40, 30); rim.position.set(5, -2, -4); S.add(rim);
    const mat = new THREE.MeshPhysicalMaterial({ color: 0xf8dd4a, roughness: .42, metalness: 0, clearcoat: .7, clearcoatRoughness: .25, sheen: .3 });
    const dark = new THREE.MeshPhysicalMaterial({ color: 0x1c1c22, roughness: .3, clearcoat: 1 });
    const G = {
      card: new RoundedBoxGeometry(1.6, 1, .14, 6, .12), small: new RoundedBoxGeometry(.9, .55, .12, 6, .1),
      pill: new THREE.CapsuleGeometry(.24, .5, 8, 24), knob: new THREE.SphereGeometry(.2, 32, 24), ball: new THREE.SphereGeometry(.28, 40, 28),
      rail: new THREE.CapsuleGeometry(.05, 1.6, 6, 16),
    };
    type P = { o: THREE.Object3D; base: THREE.Vector3; spin: THREE.Vector3; ph: number; out: THREE.Vector3 };
    const P: P[] = [];
    const add = (o: THREE.Object3D, x: number, y: number, z: number, out: [number, number]) => { o.position.set(x, y, z); S.add(o); P.push({ o, base: o.position.clone(), spin: new THREE.Vector3(Math.random() * .3, Math.random() * .4, Math.random() * .2), ph: Math.random() * 6, out: new THREE.Vector3(out[0], out[1], 1.5) }); };
    const toggle = () => { const g = new THREE.Group(); const p = new THREE.Mesh(G.pill, dark); p.rotation.z = Math.PI / 2; const k = new THREE.Mesh(G.knob, mat); k.position.x = .26; g.add(p, k); return g; };
    const slider = () => { const g = new THREE.Group(); const r = new THREE.Mesh(G.rail, mat); r.rotation.z = Math.PI / 2; const k = new THREE.Mesh(G.knob, mat); k.position.x = -.3; k.scale.setScalar(1.15); g.add(r, k); return g; };
    const sx = mob ? .55 : 1;
    add(new THREE.Mesh(G.card, mat), -4.3 * sx, 1.7, -3, [-3, 1]);
    add(new THREE.Mesh(G.small, mat), 4.6 * sx, 2.2, -4, [3, 1.5]);
    add(toggle(), 4.1 * sx, -1.9, -2.5, [3, -2]);
    add(slider(), -4.2 * sx, -2.2, -3.5, [-3, -2]);
    add(new THREE.Mesh(G.ball, mat), 3.2 * sx, .2, -6, [2, 0]);
    add(new THREE.Mesh(G.small, mat), -2.6 * sx, 3.1, -7, [-1, 3]);
    add(new THREE.Mesh(G.ball, mat), -1.4 * sx, -3.2, -5, [0, -3]);
    add(new THREE.Mesh(G.card, mat), 1.8 * sx, 3.4, -9, [1, 3]);
    P.forEach((p) => { p.o.rotation.set(Math.random() * .8 - .4, Math.random() * 1.2 - .6, Math.random() * .6 - .3); });
    C.position.set(0, 0, 8);

    let W = 0, H = 0;
    const size = () => { W = innerWidth; H = innerHeight; R.setSize(W, H, false); C.aspect = W / H; C.updateProjectionMatrix(); U.r.value.set(W * R.getPixelRatio(), H * R.getPixelRatio()); };
    size(); addEventListener("resize", size);
    let tx = .7, ty = .6, mx = tx, my = ty, open = 0, raf = 0, last = performance.now(), tt = 0;
    const pm = (e: PointerEvent) => { if (e.pointerType === "mouse") { tx = e.clientX / W; ty = 1 - e.clientY / H; } };
    const tilt = (e: Event) => { const d = (e as CustomEvent).detail; tx = .5 + d.x * .45; ty = .5 - d.y * .4; };
    const op = (e: Event) => { open = (e as CustomEvent).detail; };
    addEventListener("pointermove", pm, { passive: true }); addEventListener("app:tilt", tilt); addEventListener("app:open", op);
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame); if (document.hidden) { last = now; return; }
      const dt = Math.min(.05, (now - last) / 1000); last = now; tt += reduced ? 0 : dt;
      mx += (tx - mx) * .05; my += (ty - my) * .05;
      U.t.value = tt; U.m.value.set(mx, my); U.o.value = open;
      C.position.x = (mx - .5) * 1.4; C.position.y = (my - .5) * 1; C.position.z = 8 - open * 2.5; C.lookAt(0, 0, -4);
      P.forEach((p, i) => {
        const e = open * open;
        p.o.position.set(p.base.x + p.out.x * e + Math.sin(tt * .5 + p.ph) * .12, p.base.y + p.out.y * e + Math.cos(tt * .4 + p.ph) * .16, p.base.z + p.out.z * e);
        p.o.rotation.x += p.spin.x * dt * .3; p.o.rotation.y += p.spin.y * dt * .3 * (i % 2 ? 1 : -1);
      });
      R.clear(); R.render(bgS, bgC); R.clearDepth(); R.render(S, C);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); removeEventListener("resize", size); removeEventListener("pointermove", pm); removeEventListener("app:tilt", tilt); removeEventListener("app:open", op); R.dispose(); };
  }, []);
  return <canvas ref={ref} className="desk" aria-hidden />;
}
