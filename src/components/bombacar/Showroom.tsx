"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type ShowAPI = { paint: (hex: string) => void; swap: (hex: string) => void; view: (k: string | null) => void };
export const HOTS = [
  { k: "front", label: "Fényszóró", p: [2.05, .78, .55] },
  { k: "wheel", label: "Felni", p: [1.35, .38, .98] },
  { k: "cabin", label: "Belső tér", p: [-.1, 1.05, .2] },
] as const;

/** Turntable studio: the visitor walks around the car by dragging. */
export function Showroom({ onAngle, onReady, api, hotEls }: { onAngle: (deg: number) => void; onReady: () => void; api: React.MutableRefObject<ShowAPI | null>; hotEls: React.MutableRefObject<(HTMLButtonElement | null)[]> }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = host.current!, mob = innerWidth < 760;
    const R = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    R.setPixelRatio(Math.min(devicePixelRatio, mob ? 1.75 : 2)); R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
    R.outputColorSpace = THREE.SRGBColorSpace; el.appendChild(R.domElement);
    const S = new THREE.Scene(); const pm = new THREE.PMREMGenerator(R);
    S.environment = pm.fromScene(new RoomEnvironment(), .04).texture; S.environmentIntensity = .9;
    const C = new THREE.PerspectiveCamera(mob ? 38 : 30, 1, .1, 100);
    const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(3, 8, 4); S.add(key);
    const rim = new THREE.DirectionalLight(0xfff1b0, 1.2); rim.position.set(-6, 3, -5); S.add(rim);

    // turntable: dark glossy disc, a yellow ring with ticks, soft contact shadow
    const TT = new THREE.Group(); S.add(TT);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.7, .08, 128), new THREE.MeshStandardMaterial({ color: 0x0c0d10, roughness: .55, metalness: .1, envMapIntensity: .12 }));
    disc.position.y = -.04; TT.add(disc);
    const ring = new THREE.Mesh(new THREE.RingGeometry(3.42, 3.46, 128), new THREE.MeshBasicMaterial({ color: 0xfedc00 })); ring.rotation.x = -Math.PI / 2; ring.position.y = .002; TT.add(ring);
    const tickG = new THREE.PlaneGeometry(.025, .16), tickM = new THREE.MeshBasicMaterial({ color: 0x8a8a86 });
    for (let i = 0; i < 72; i++) { const t = new THREE.Mesh(tickG, i % 18 === 0 ? ring.material : tickM); const a = (i / 72) * Math.PI * 2; t.rotation.x = -Math.PI / 2; t.rotation.z = -a; t.position.set(Math.sin(a) * 3.25, .003, Math.cos(a) * 3.25); if (i % 18 === 0) t.scale.set(1.6, 1.8, 1); TT.add(t); }
    const sc = document.createElement("canvas"); sc.width = sc.height = 256; const sx = sc.getContext("2d")!; const gr = sx.createRadialGradient(128, 128, 10, 128, 128, 128);
    gr.addColorStop(0, "rgba(0,0,0,.85)"); gr.addColorStop(.55, "rgba(0,0,0,.45)"); gr.addColorStop(1, "rgba(0,0,0,0)"); sx.fillStyle = gr; sx.fillRect(0, 0, 256, 256);
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.9), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = .006; TT.add(shadow);
    const glow = new THREE.Mesh(new THREE.CircleGeometry(9, 64), new THREE.MeshBasicMaterial({ color: 0x0f1013, transparent: true, opacity: .0 })); glow.rotation.x = -Math.PI / 2; glow.position.y = -.08; S.add(glow);

    const CAR = new THREE.Group(); TT.add(CAR);
    const paints: THREE.MeshPhysicalMaterial[] = []; const wheels: THREE.Object3D[] = [];
    let ready = false, drive = 0, driveV = 0, pitch = 0, pitchV = 0, pending: string | null = null;
    const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder);
    L.load("/bombacar/car.glb", (g) => {
      const m = g.scene;
      ["License Plate", "InteriorSteeringEmblem"].forEach((n) => { const o = m.getObjectByName(n); if (o) o.visible = false; });
      m.traverse((o) => {
        const me = o as THREE.Mesh; if (!me.isMesh) return;
        const mats = Array.isArray(me.material) ? me.material : [me.material];
        mats.forEach((mt) => { const p = mt as THREE.MeshPhysicalMaterial; if (/^Paint/.test(p.name) && !paints.includes(p)) paints.push(p); if (p.name === "License") me.visible = false; });
      });
      paints.forEach((p) => { p.map = null; p.iridescence = 0; p.metalness = .55; p.roughness = .32; p.clearcoat = 1; p.clearcoatRoughness = .04; p.needsUpdate = true; });
      const box = new THREE.Box3().setFromObject(m), size = box.getSize(new THREE.Vector3()), ctr = box.getCenter(new THREE.Vector3());
      const s = 4.5 / Math.max(size.x, size.z); m.scale.setScalar(s); m.position.set(-ctr.x * s, -box.min.y * s, -ctr.z * s);
      if (size.z > size.x) m.rotation.y = Math.PI / 2;
      const wrap = new THREE.Group(); wrap.add(m); CAR.add(wrap); wrap.updateMatrixWorld(true);
      // wheel pivots, so the car can drive on and off the turntable
      ["WheelFrontL", "WheelFrontR", "WheelRearL", "WheelRearR"].forEach((w) => {
        const parts: THREE.Object3D[] = []; m.traverse((o) => { if (o.name.startsWith(w) && !/Brake/.test(o.name)) parts.push(o); });
        if (!parts.length) return; const b = new THREE.Box3(); parts.forEach((p) => b.expandByObject(p));
        CAR.updateWorldMatrix(true, false); const piv = new THREE.Group(); CAR.add(piv); piv.position.copy(CAR.worldToLocal(b.getCenter(new THREE.Vector3()))); piv.updateMatrixWorld(true); parts.forEach((p) => piv.attach(p)); wheels.push(piv);
      });
      ready = true; if (pending) setPaint(pending); onReady();
    });
    const setPaint = (hex: string) => { if (!paints.length) { pending = hex; return; } paints.forEach((p) => { p.color.set(hex); const l = p.color.getHSL({ h: 0, s: 0, l: 0 }).l; p.metalness = l > .7 ? .25 : .55; }); };
    api.current = {
      paint: setPaint,
      swap: (hex) => { if (!ready) { setPaint(hex); return; } pending = hex; driveV = 0; viewK = null; mode = "align"; },
      view: (k) => { viewK = k; idleT = 0; },
    };
    let mode: "in" | "out" | "still" | "align" = "in"; drive = -9;

    // input: drag turns the table, with inertia; idle slowly turns it
    let rot = mob ? -.55 : -.7, rv = 0, drag = false, lx = 0, idleT = 0, viewK: string | null = null;
    const cam = { r: mob ? 16.5 : 9.4, el: .2, tgt: new THREE.Vector3(0, .62, 0), yaw: 0 };
    const views: Record<string, { r: number; el: number; yaw: number; ty: number }> = { front: { r: 5.2, el: .16, yaw: 1.25, ty: .7 }, wheel: { r: 4.6, el: .06, yaw: .55, ty: .45 }, cabin: { r: 4.2, el: .62, yaw: .3, ty: .9 } };
    const down = (e: PointerEvent) => { drag = true; lx = e.clientX; rv = 0; idleT = 0; viewK = null; el.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => { if (!drag) return; const dx = e.clientX - lx; lx = e.clientX; rot += dx * .0085; rv = dx * .0085 * 60; };
    const up = () => { drag = false; };
    el.addEventListener("pointerdown", down); el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);

    const size = () => { const w = el.clientWidth, h = el.clientHeight; R.setSize(w, h, false); C.aspect = w / h; if (w >= 760) C.setViewOffset(w, h, -w * .1, 0, w, h); else C.setViewOffset(w, h, 0, -h * .1, w, h); C.updateProjectionMatrix(); };
    size(); addEventListener("resize", size);
    const v = new THREE.Vector3();
    let raf = 0, last = performance.now(), lastDeg = -1, on = true;
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) { last = performance.now(); raf = requestAnimationFrame(frame); } }); io.observe(el);
    function frame(now: number) {
      const dt = Math.min(.05, (now - last) / 1000); last = now; idleT += dt;
      if (!drag && mode !== "align") { rv *= Math.exp(-dt * 2.4); rot += rv * dt; if (idleT > 3.5 && !viewK && mode === "still") rot += dt * .12; }
      TT.rotation.y = rot;
      // drive on / off
      if (mode === "align") { const want = Math.round(rot / Math.PI) * Math.PI; rv = 0; rot += (want - rot) * Math.min(1, dt * 5); if (Math.abs(want - rot) < .02) { rot = want; mode = "out"; } }
      else if (mode === "out") { driveV = Math.min(driveV + dt * 22, 16); drive += driveV * dt; if (drive > 9) { if (pending) setPaint(pending); pending = null; drive = -9; driveV = 14; mode = "in"; } }
      else if (mode === "in") { const k = -drive; driveV = Math.max(.0, Math.min(14, k * 3.2)); drive += driveV * dt; if (Math.abs(drive) < .01) { drive = 0; mode = "still"; pitchV -= 1.6; } }
      CAR.position.x = drive * (Math.cos(rot) >= 0 ? 1 : -1); wheels.forEach((w) => (w.rotation.z -= (Math.cos(rot) >= 0 ? 1 : -1) * driveV * dt / .36));
      pitchV += (-60 * pitch - 7 * pitchV) * dt; pitch += pitchV * dt; if (mode === "in" && driveV > 2) pitch += (-.012 - pitch) * .1; CAR.rotation.z = pitch * .5;
      // camera eases to a hotspot view or the orbit
      const V = viewK ? views[viewK] : null, tr = V ? V.r * (mob ? 1.5 : 1) : (mob ? 16.5 : 9.4), tel = V ? V.el : .2, ty = V ? V.ty : .62;
      if (V) { const want = V.yaw - Math.PI / 2; let d = want - rot; d = Math.atan2(Math.sin(d), Math.cos(d)); rot += d * Math.min(1, dt * 3); rv = 0; }
      cam.r += (tr - cam.r) * Math.min(1, dt * 2.6); cam.el += (tel - cam.el) * Math.min(1, dt * 2.6); cam.tgt.y += (ty - cam.tgt.y) * Math.min(1, dt * 2.6);
      C.position.set(0, cam.tgt.y + Math.sin(cam.el) * cam.r, Math.cos(cam.el) * cam.r); C.lookAt(cam.tgt);
      if (mob) C.position.y += .0;
      R.render(S, C);
      // hotspot dots follow the car
      HOTS.forEach((h, i) => {
        const b = hotEls.current[i]; if (!b) return;
        v.set(h.p[0] + CAR.position.x, h.p[1], h.p[2]).applyAxisAngle(new THREE.Vector3(0, 1, 0), rot); 
        const facing = v.z > -.2; v.project(C);
        b.style.transform = `translate(${(v.x * .5 + .5) * el.clientWidth}px,${(-v.y * .5 + .5) * el.clientHeight}px)`;
        b.style.opacity = ready && mode === "still" && facing && !viewK ? "1" : viewK === h.k ? "1" : "0";
        b.style.pointerEvents = ready && mode === "still" && facing ? "auto" : "none";
      });
      const deg = Math.round((((-rot * 180) / Math.PI) % 360 + 360) % 360); if (deg !== lastDeg) { lastDeg = deg; onAngle(deg); }
      if (on) raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return () => { on = false; cancelAnimationFrame(raf); io.disconnect(); removeEventListener("resize", size); R.dispose(); pm.dispose(); el.innerHTML = ""; };
  }, [api, hotEls, onAngle, onReady]);
  return <div ref={host} className="bc-gl" aria-label="Az autó 3D-ben. Húzd oldalra a körbejáráshoz." role="img" />;
}
