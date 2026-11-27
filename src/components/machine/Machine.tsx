"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const REELS = ["orlo", "mirra", "halden", "aurea"];

/** The HRVT motion machine: a clear plastic device that swallows raw shapes through its pipes and plays finished work on its screen. Press the yellow button for the next piece. */
export function Machine({ onPiece }: { onPiece?: (i: number) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!, host = cv.parentElement!, mob = matchMedia("(max-width: 820px)").matches, reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: "high-performance" });
    R.setPixelRatio(Math.min(devicePixelRatio, mob ? 1.5 : 2)); R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; R.outputColorSpace = THREE.SRGBColorSpace;
    R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
    const S = new THREE.Scene(), C = new THREE.PerspectiveCamera(30, 1, .1, 100);
    S.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .03).texture;
    const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(-4, 9, 6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 6;
    Object.assign(key.shadow.camera, { left: -9, right: 9, top: 7, bottom: -7, near: 1, far: 30 }); key.shadow.bias = -.0005; S.add(key, new THREE.HemisphereLight(0xffffff, 0xe9e4d8, .9));
    // floor that only receives shadow
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: .13 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -2.15; floor.receiveShadow = true; S.add(floor);

    // materials
    const clear = new THREE.MeshPhysicalMaterial({ color: 0xf6f4ee, roughness: .08, transparent: true, opacity: .26, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 1.4, depthWrite: false, side: THREE.DoubleSide });
    const yellow = new THREE.MeshPhysicalMaterial({ color: 0xf8dd4a, roughness: .28, clearcoat: .8, clearcoatRoughness: .2 });
    const ink = new THREE.MeshPhysicalMaterial({ color: 0x15151a, roughness: .35, clearcoat: .6 });
    const cream = new THREE.MeshPhysicalMaterial({ color: 0xf4f1e8, roughness: .45, clearcoat: .4 });
    const cast = (m: THREE.Mesh) => { m.castShadow = true; m.receiveShadow = true; return m; };

    // machine
    const M = new THREE.Group(); S.add(M);
    const shell = cast(new THREE.Mesh(new RoundedBoxGeometry(3.4, 2.5, 1.8, 8, .32), clear)); shell.position.y = -.35; M.add(shell);
    const base = cast(new THREE.Mesh(new RoundedBoxGeometry(3.6, .28, 2, 6, .12), ink)); base.position.y = -1.48; M.add(base);
    const bezel = cast(new THREE.Mesh(new RoundedBoxGeometry(2.25, 1.38, .22, 6, .1), ink)); bezel.position.set(-.38, -.18, .78); M.add(bezel);
    const vid = document.createElement("video"); vid.muted = true; vid.loop = true; vid.playsInline = true; vid.crossOrigin = "anonymous"; vid.preload = "auto";
    let piece = 0; const setPiece = (i: number) => { piece = (i + REELS.length) % REELS.length; vid.src = `/motion/${REELS[piece]}${mob ? "-m" : ""}.mp4`; vid.play().catch(() => {}); onPiece?.(piece); };
    const tex = new THREE.VideoTexture(vid); tex.colorSpace = THREE.SRGBColorSpace;
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(2.02, 1.136), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); screen.position.set(-.38, -.18, .9); M.add(screen);
    // controls on the right of the face
    const btn = cast(new THREE.Mesh(new THREE.CylinderGeometry(.3, .32, .2, 40), yellow)); btn.rotation.x = Math.PI / 2; btn.position.set(1.22, -.58, .86); M.add(btn);
    const btnRing = cast(new THREE.Mesh(new THREE.TorusGeometry(.36, .04, 12, 48), ink)); btnRing.position.set(1.22, -.58, .82); M.add(btnRing);
    const knobs: THREE.Mesh[] = [];
    [[1.02, .3], [1.42, .3]].forEach(([x, y], i) => { const k = cast(new THREE.Mesh(new THREE.CylinderGeometry(.15, .17, .16, 32), i ? cream : ink)); k.rotation.x = Math.PI / 2; k.position.set(x, y, .86); M.add(k); knobs.push(k);
      const tick = new THREE.Mesh(new THREE.BoxGeometry(.03, .1, .02), i ? ink : cream); tick.position.set(0, .07, .085); tick.rotation.x = -Math.PI / 2; k.add(tick); });
    const slot = cast(new THREE.Mesh(new RoundedBoxGeometry(.7, .1, .1, 4, .04), ink)); slot.position.set(1.22, -.08, .86); M.add(slot);
    const fader = cast(new THREE.Mesh(new RoundedBoxGeometry(.16, .22, .14, 4, .05), yellow)); fader.position.set(1.0, -.08, .92); M.add(fader);
    // hopper on top
    const hop = cast(new THREE.Mesh(new THREE.CylinderGeometry(.62, .32, .7, 40, 1, true), clear)); hop.position.set(-1, 1.3, 0); M.add(hop);
    const hopRim = cast(new THREE.Mesh(new THREE.TorusGeometry(.62, .05, 12, 48), yellow)); hopRim.rotation.x = Math.PI / 2; hopRim.position.set(-1, 1.65, 0); M.add(hopRim);
    // feet
    [[-1.4, .7], [1.4, .7], [-1.4, -.7], [1.4, -.7]].forEach(([x, z]) => { const f = cast(new THREE.Mesh(new THREE.CylinderGeometry(.14, .16, .12, 24), ink)); f.position.set(x, -1.58, z); M.add(f); });

    // pipes: clear tubes with yellow / ink couplings, balls travel through them into the hopper
    const P = new THREE.Group(); S.add(P);
    const W = mob ? .6 : 1;
    const paths = [
      [[-12, 2.6, -2], [-7.5, 2.6, -2], [-5.5, 3.6, -1], [-3, 3.6, 0], [-1, 3.6, 0], [-1, 2.1, 0]],
      [[12, -.8, -3], [7.5, -.8, -3], [6, 1.2, -2], [4.5, 2.8, -1], [2, 2.8, -.2], [-.2, 2.6, 0], [-.85, 2.1, 0]],
      [[3.4, -.2, -.2], [5.2, -.2, .2], [6.4, -1.2, .8], [12, -1.2, .8]],
    ].map((pts) => new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x * W, y, z)), false, "catmullrom", .2));
    paths.forEach((c, i) => {
      const tube = new THREE.Mesh(new THREE.TubeGeometry(c, 160, .2, 24, false), clear); tube.castShadow = true; P.add(tube);
      for (let k = 1; k < 6; k++) { const t = k / 6, p = c.getPointAt(t), tg = c.getTangentAt(t); const cpl = cast(new THREE.Mesh(new THREE.CylinderGeometry(.26, .26, .22, 32), (k + i) % 3 === 0 ? yellow : (k + i) % 3 === 1 ? ink : cream)); cpl.position.copy(p); cpl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tg); P.add(cpl); }
    });
    // a little valve wheel on the first pipe
    const wheel = cast(new THREE.Mesh(new THREE.TorusGeometry(.32, .06, 12, 40), yellow)); const wp = paths[0].getPointAt(.42); wheel.position.set(wp.x, wp.y + .45, wp.z); P.add(wheel);
    const stem = cast(new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .45, 12), ink)); stem.position.set(wp.x, wp.y + .22, wp.z); P.add(stem);

    const ballG = new THREE.SphereGeometry(.13, 24, 16), shapes = [new THREE.BoxGeometry(.2, .2, .2), ballG, new THREE.OctahedronGeometry(.15)];
    type B = { m: THREE.Mesh; c: THREE.CatmullRomCurve3; t: number; v: number };
    const balls: B[] = [];
    for (let i = 0; i < (mob ? 10 : 18); i++) { const c = paths[i % 3]; const m = cast(new THREE.Mesh(shapes[i % 3], [yellow, ink, cream][i % 3])); P.add(m); balls.push({ m, c, t: Math.random(), v: .06 + Math.random() * .04 }); }

    let Wd = 0, Hd = 0;
    const size = () => { Wd = host.clientWidth; Hd = host.clientHeight; R.setSize(Wd, Hd, false); C.aspect = Wd / Hd; C.fov = Wd / Hd < 1 ? 44 : 30; C.updateProjectionMatrix(); };
    size(); const ro = new ResizeObserver(size); ro.observe(host);
    let tx = 0, ty = 0, mx = 0, my = 0, raf = 0, last = performance.now(), tt = 0, press = 0, kick = 0, vis = true;
    const pm = (e: PointerEvent) => { if (e.pointerType === "mouse") { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; } };
    const tilt = (e: DeviceOrientationEvent) => { if (e.gamma != null && e.beta != null) { tx = Math.max(-.5, Math.min(.5, e.gamma / 50)); ty = Math.max(-.5, Math.min(.5, (e.beta - 45) / 60)); } };
    addEventListener("pointermove", pm, { passive: true }); addEventListener("deviceorientation", tilt);
    // pressing: raycast the button (or anywhere on the machine)
    const rc = new THREE.Raycaster(), nv = new THREE.Vector2();
    const hit = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); nv.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); rc.setFromCamera(nv, C); return rc.intersectObjects([btn, btnRing, shell, screen, bezel], false)[0]; };
    const move = (e: PointerEvent) => { cv.style.cursor = hit(e) ? "pointer" : ""; };
    const down = (e: PointerEvent) => { if (hit(e)) { press = 1; kick = 1; setPiece(piece + 1); } };
    cv.addEventListener("pointermove", move); cv.addEventListener("pointerdown", down);
    const next = () => { press = 1; kick = 1; setPiece(piece + 1); };
    addEventListener("machine:next", next);
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) vid.play().catch(() => {}); else vid.pause(); }); io.observe(host);
    setPiece(0);
    const camBase = mob ? new THREE.Vector3(0, 2.6, 17) : new THREE.Vector3(0, 2.4, 15.5);
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000); last = now; if (!vis || document.hidden) return; tt += reduced ? 0 : dt;
      mx += (tx - mx) * .05; my += (ty - my) * .05;
      C.position.set(camBase.x + mx * 2.2, camBase.y - my * 1.2, camBase.z); C.lookAt(0, mob ? 1.6 : 2.0, 0);
      M.rotation.y = -.18 + mx * .35; M.position.y = (mob ? -.6 : -.35) + Math.sin(tt * 1.1) * .04;
      press = Math.max(0, press - dt * 4); kick = Math.max(0, kick - dt * 1.6);
      btn.position.z = .86 - press * .08; M.rotation.z = Math.sin(tt * 40) * .012 * kick;
      knobs[0].rotation.z = tt * .6; knobs[1].rotation.z = -tt * .35; fader.position.x = 1.0 + (Math.sin(tt * .8) * .5 + .5) * .44; wheel.rotation.z = tt * .8;
      balls.forEach((b) => { b.t = (b.t + b.v * dt * (1 + kick * 3)) % 1; if (!(b.t >= 0)) b.t = 0; const p = b.c.getPointAt(Math.min(.999, b.t)); b.m.position.copy(p); b.m.rotation.x += dt * 2; b.m.rotation.y += dt * 1.4; });
      R.render(S, C);
    };
    const frame0 = frame;
    raf = requestAnimationFrame(frame0);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); removeEventListener("pointermove", pm); removeEventListener("deviceorientation", tilt); removeEventListener("machine:next", next); cv.removeEventListener("pointermove", move); cv.removeEventListener("pointerdown", down); vid.pause(); vid.removeAttribute("src"); R.dispose(); };
  }, [onPiece]);
  return <canvas ref={ref} className="machine" aria-label="The HRVT motion machine playing a product video. Press the yellow button for the next piece." role="img" />;
}
