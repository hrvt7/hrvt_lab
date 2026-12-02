import * as THREE from "three";

/* Bohó Floor – a 16×16-os LED padló és a fal, egyetlen WebGL jelenetben.
   A DOM szekciói [data-room] attribútummal mondják meg, mit mutasson a terem. */

export type GameMode = "classic" | "time" | "color" | "survival";
export type Shared = {
  mode: GameMode;
  playing: boolean;
  score: number;
  timeLeft: number;
  over: boolean;
  target: number; // Color Match célszín indexe
  step: number;   // „Hogyan játsszatok” aktív lépés 0..4
  price: { game: "led" | "vr"; n: number; dur: number; weekend: boolean };
  faq: number;
  onTick?: () => void;
};

const N = 16;
const LED = [
  [1.0, 0.23, 0.19], // piros
  [0.24, 0.95, 0.42], // zöld
  [0.36, 0.36, 1.0], // kék
  [1.0, 0.86, 0.2], // sárga
  [0.66, 0.36, 1.0], // lila
  [1.0, 0.31, 0.72], // rózsaszín
  [0.18, 0.88, 1.0], // cián
];
const WHITE = [1, 1, 1];
const AMBER = [1.0, 0.62, 0.18];
const hash = (a: number, b: number, c = 0) => {
  const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
  return s - Math.floor(s);
};
const sm = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

type Cam = { p: [number, number, number]; l: [number, number, number] };
const CAM: Record<string, Cam> = {
  hero: { p: [0, 3.1, 13.8], l: [0, 2.3, -6] },
  jatek: { p: [10.5, 12, 11.5], l: [0, 0, -1] },
  lepesek: { p: [-7.5, 7.5, 11], l: [0, 1.2, -4] },
  modok: { p: [0, 21, 4.2], l: [0, 0, 0.2] },
  arak: { p: [9, 10, 13], l: [0, 0, 0] },
  szulinap: { p: [0, 2.3, 9.5], l: [0, 1.6, -8] },
  tarsas: { p: [-11, 5, 7], l: [0, 0.6, -3] },
  ceges: { p: [0, 15, 12.5], l: [0, 0, 0] },
  gyik: { p: [7, 6.5, 10], l: [-1, 0.4, -2] },
  outro: { p: [0, 6.5, 23], l: [0, 2, -6] },
};

const vert = /* glsl */ `
attribute vec3 aCol; attribute float aLvl;
varying vec2 vUv; varying vec3 vCol; varying float vLvl;
void main(){ vUv=uv; vCol=aCol; vLvl=aLvl;
  gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.0); }`;
const tileFrag = /* glsl */ `
varying vec2 vUv; varying vec3 vCol; varying float vLvl; uniform float uT;
float rbox(vec2 p, vec2 b, float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
void main(){
  vec2 p=vUv-.5; float d=rbox(p,vec2(.44),.06);
  float tile=1.-smoothstep(0.,.012,d);
  // LED-diffúzor: a közepe erősebb, a sarkok felé halványul, finom pontrács
  float core=1.-smoothstep(-.44,.02,d);
  vec2 g=fract(vUv*6.)-.5; float dots=.88+.12*smoothstep(.5,.1,length(g));
  vec3 off=vec3(.045,.047,.055)+vec3(.02)*core;
  vec3 lit=vCol*(.55+.75*core)*dots;
  vec3 c=mix(off,lit,clamp(vLvl,0.,1.));
  c+=vCol*max(vLvl-1.,0.)*.6;              // túlvezérelt villanás
  c=mix(vec3(.012),c,tile);                // fekete fuga
  gl_FragColor=vec4(c,1.);
}`;
const haloFrag = /* glsl */ `
varying vec2 vUv; varying vec3 vCol; varying float vLvl;
void main(){ float r=length(vUv-.5)*2.; float a=pow(max(0.,1.-r),2.2);
  gl_FragColor=vec4(vCol*a*vLvl*.42,1.); }`;

export function createRoom(canvas: HTMLCanvasElement, S: Shared) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x050507, 1);
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x050507, 26, 60);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 120);
  const uT = { value: 0 };
  const t0 = performance.now() / 1000;
  const rel = () => performance.now() / 1000 - t0;

  // ---- padló: 256 mező + fényudvar
  const geo = new THREE.PlaneGeometry(1, 1);
  const mk = (count: number, frag: string, add = false) => {
    const g = geo.clone();
    g.setAttribute("aCol", new THREE.InstancedBufferAttribute(new Float32Array(count * 3), 3));
    g.setAttribute("aLvl", new THREE.InstancedBufferAttribute(new Float32Array(count), 1));
    const m = new THREE.ShaderMaterial({
      vertexShader: vert, fragmentShader: frag, uniforms: { uT },
      transparent: add, depthWrite: !add, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
    return new THREE.InstancedMesh(g, m, count);
  };
  const floor = mk(N * N, tileFrag);
  const fHalo = mk(N * N, haloFrag, true);
  const WR = 4; // fal: 2 sor alul, 2 sor felül
  const wall = mk(N * WR, tileFrag);
  const wHalo = mk(N * WR, haloFrag, true);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), SC = new THREE.Vector3();
  const flat = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = j * N + i;
    P.set(i - N / 2 + 0.5, 0, j - N / 2 + 0.5); SC.set(1, 1, 1);
    floor.setMatrixAt(k, M.compose(P, flat, SC));
    P.y = 0.004; SC.set(2.6, 2.6, 1);
    fHalo.setMatrixAt(k, M.compose(P, flat, SC));
  }
  const WZ = -N / 2 - 0.02;
  const wallY = (r: number) => (r < 2 ? r + 0.5 : r + 0.5 + 1.5); // sáv a 2. és 3. sor között
  for (let r = 0; r < WR; r++) for (let i = 0; i < N; i++) {
    const k = r * N + i;
    P.set(i - N / 2 + 0.5, wallY(r), WZ); SC.set(1, 1, 1);
    wall.setMatrixAt(k, M.compose(P, Q.identity(), SC));
    P.z = WZ + 0.01; SC.set(2.4, 2.4, 1);
    wHalo.setMatrixAt(k, M.compose(P, Q.identity(), SC));
  }
  scene.add(floor, fHalo, wall, wHalo);

  // fekete sáv a logóval, mint a valódi teremben
  const band = new THREE.Mesh(new THREE.PlaneGeometry(N, 1.5), new THREE.MeshBasicMaterial({ color: 0x050506 }));
  band.position.set(0, 2.75, WZ + 0.005); scene.add(band);
  const logoMat = new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.95 });
  new THREE.TextureLoader().load("/bohofloor/logo.webp", (t) => { t.colorSpace = THREE.SRGBColorSpace; logoMat.map = t; logoMat.needsUpdate = true; });
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.45), logoMat);
  logo.position.set(0, 2.75, WZ + 0.03); scene.add(logo);
  // sötét oldalfalak és plafon, hogy legyen tér
  const dark = new THREE.MeshBasicMaterial({ color: 0x0b0b0e, side: THREE.DoubleSide });
  const side = new THREE.PlaneGeometry(N + 0.4, 7);
  const sl = new THREE.Mesh(side, dark); sl.rotation.y = Math.PI / 2; sl.position.set(-N / 2 - 0.2, 3.5, 0);
  const sr = sl.clone(); sr.position.x = N / 2 + 0.2;
  const base = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshBasicMaterial({ color: 0x060608 }));
  base.rotation.x = -Math.PI / 2; base.position.y = -0.01;
  scene.add(sl, sr, base);

  const fCol = floor.geometry.getAttribute("aCol") as THREE.InstancedBufferAttribute;
  const fLvl = floor.geometry.getAttribute("aLvl") as THREE.InstancedBufferAttribute;
  const wCol = wall.geometry.getAttribute("aCol") as THREE.InstancedBufferAttribute;
  const wLvl = wall.geometry.getAttribute("aLvl") as THREE.InstancedBufferAttribute;
  const fhC = fHalo.geometry.getAttribute("aCol") as THREE.InstancedBufferAttribute;
  const fhL = fHalo.geometry.getAttribute("aLvl") as THREE.InstancedBufferAttribute;
  const whC = wHalo.geometry.getAttribute("aCol") as THREE.InstancedBufferAttribute;
  const whL = wHalo.geometry.getAttribute("aLvl") as THREE.InstancedBufferAttribute;
  // aktuális (lerpelt) értékek
  const cur = new Float32Array(N * N * 4), wcur = new Float32Array(N * WR * 4);
  const tgt = new Float32Array(N * N * 4), wtgt = new Float32Array(N * WR * 4);

  // ---- pointer → mező
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), hit = new THREE.Vector3();
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const ripples: { x: number; z: number; t: number; c: number[] }[] = [];
  let hover: [number, number] | null = null;
  let lastRip = 0;
  const pick = (cx: number, cy: number) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    if (!ray.ray.intersectPlane(plane, hit)) return null;
    const i = Math.floor(hit.x + N / 2), j = Math.floor(hit.z + N / 2);
    if (i < 0 || j < 0 || i >= N || j >= N) return null;
    return [i, j] as [number, number];
  };

  // ---- játékállapot
  let board = new Uint8Array(N * N); // Color Match: színek; Survival: 1 = piros
  let flash = new Float32Array(N * N);
  let gameT0 = 0, lastSwap = 0, lastSpread = 0;
  let player: [number, number] = [8, 8];
  const startGame = (t: number) => {
    S.playing = true; S.over = false; S.score = 0; gameT0 = t; lastSwap = -99; lastSpread = t;
    board = new Uint8Array(N * N); flash = new Float32Array(N * N);
    if (S.mode === "survival") { S.timeLeft = 0; player = [8, 8]; }
    else S.timeLeft = 30;
  };
  const stopGame = () => { S.playing = false; S.over = true; S.onTick?.(); };
  const clickTile = (ij: [number, number], t: number) => {
    const k = ij[1] * N + ij[0];
    if (S.playing && S.mode === "color") {
      if (board[k] === S.target) { S.score++; flash[k] = 2; lastSwap = -99; }
      else { flash[k] = -1; }
      S.onTick?.();
    }
    ripples.push({ x: ij[0], z: ij[1], t, c: LED[Math.floor(hash(ij[0], ij[1], t) * LED.length)] });
  };

  // ---- állapot a DOM-ból
  let sections: HTMLElement[] = [];
  const refresh = () => { sections = Array.from(document.querySelectorAll<HTMLElement>("[data-room]")); };
  refresh();
  let active = "hero", localP = 0, nextKey = "hero", blend = 0;
  const readScroll = () => {
    const vh = innerHeight, mid = vh * 0.55;
    let idx = 0;
    for (let i = 0; i < sections.length; i++) if (sections[i].getBoundingClientRect().top <= mid) idx = i;
    const s = sections[idx]; if (!s) return;
    const r = s.getBoundingClientRect();
    active = s.dataset.room!;
    localP = Math.min(1, Math.max(0, (mid - r.top) / Math.max(1, r.height)));
    const n = sections[idx + 1];
    nextKey = n ? n.dataset.room! : active;
    // a kamera a szekció utolsó harmadában indul a következő felé
    blend = n ? sm(0.62, 1, localP) : 0;
    if (S.playing) { active = "modok"; nextKey = "modok"; blend = 0; }
  };

  // ---- mintázatok
  const set = (a: Float32Array, k: number, c: number[], l: number) => { a[k * 4] = c[0]; a[k * 4 + 1] = c[1]; a[k * 4 + 2] = c[2]; a[k * 4 + 3] = l; };
  const disco = (i: number, j: number, t: number, amt: number) => {
    const beat = Math.floor(t * 1.6);
    const h = hash(i, j, beat);
    const wave = 0.5 + 0.5 * Math.sin(i * 0.55 + j * 0.35 - t * 1.7);
    const on = h > 0.42 ? 1 : 0.06;
    return { c: LED[Math.floor(hash(i + 3, j, beat) * LED.length)], l: on * (0.35 + 0.65 * wave) * amt };
  };
  const safe = (i: number, j: number) => i >= 6 && i <= 9 && j >= 6 && j <= 9;
  const path = (k: number) => { // kígyózó út a padlón
    const row = Math.floor(k / N), col = k % N;
    return [row % 2 ? N - 1 - col : col, row] as [number, number];
  };

  const pattern = (key: string, t: number, p: number, out: Float32Array, wout: Float32Array) => {
    const wake = sm(0.2, 2.2, t);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const k = j * N + i;
      let c: number[] = LED[2], l = 0;
      switch (key) {
        case "hero": {
          const d = disco(i, j, t, 1); c = d.c;
          l = d.l * (hash(i, j) < wake ? 1 : 0);
          break;
        }
        case "jatek": {
          const n = j * N + i, lit = n < p * 1.35 * N * N;
          c = safe(i, j) && p > 0.55 ? LED[1] : LED[(Math.floor(n / 16) + 2) % LED.length];
          l = lit ? (safe(i, j) && p > 0.55 ? 1.15 : 0.62 + 0.2 * Math.sin(t * 3 + n * 0.3)) : 0.03;
          break;
        }
        case "lepesek": {
          const st = S.step;
          if (st === 0) { const q = (i < 8 ? 0 : 1) + (j < 8 ? 0 : 2); c = [LED[0], LED[1], LED[2], LED[3]][q]; l = 0.55 + 0.3 * Math.sin(t * 2.4 + q); }
          else if (st === 1) {
            const head = (t * 9) % (N * N);
            let best = 99; for (let s = 0; s < 14; s++) { const [pi, pj] = path((Math.floor(head) - s + N * N) % (N * N)); if (pi === i && pj === j) best = s; }
            c = LED[6]; l = best < 99 ? 1.1 - best * 0.07 : 0.04;
          } else if (st === 2) { c = LED[4]; l = 0.08; }
          else if (st === 3) { c = safe(i, j) ? LED[1] : LED[0]; l = safe(i, j) ? 1.2 : 0.18 + 0.12 * Math.sin(t * 4 + i + j); }
          else { const r = Math.hypot(i - 7.5, j - 7.5); const ph = (r - t * 7) % 5; c = LED[Math.floor(((r - t * 7) / 5 % 7 + 7) % 7)]; l = ph > -1.2 && ph < 0 ? 1.1 : 0.12; }
          break;
        }
        case "modok": {
          if (S.playing || S.over) {
            if (S.mode === "color") { c = LED[[0, 1, 2, 3][board[k] % 4]]; l = 0.85; }
            else { c = board[k] ? LED[0] : [0.09, 0.09, 0.12]; l = board[k] ? 1 : 0.35; if (safe(i, j) && !board[k]) { c = LED[1]; l = 0.5; } }
            if (S.mode === "survival" && player[0] === i && player[1] === j) { c = S.over ? LED[0] : WHITE; l = 1.6; }
            if (flash[k] > 0) { c = WHITE; l = 1 + flash[k]; } else if (flash[k] < 0) { c = LED[0]; l = 1.4; }
          } else {
            const m = S.mode;
            if (m === "classic") { const head = (t * 6) % 40; let on = false; for (let s = 0; s < 40; s++) { const pi = Math.min(15, Math.floor(s * 0.4)), pj = 15 - Math.floor(s * 0.38); if (pi === i && pj === j && s < head) on = true; } c = i === 15 && j === 0 ? LED[3] : LED[6]; l = on || (i === 15 && j === 0) ? 1 : 0.05; }
            else if (m === "time") { const f = (t * 0.35) % 1; const lit = (i + j * N) < f * N * N; c = lit ? LED[3] : LED[2]; l = lit ? 0.75 : 0.06; }
            else if (m === "color") { const b = Math.floor(t * 0.9); c = LED[Math.floor(hash(Math.floor(i / 2), Math.floor(j / 2), b) * 4)]; l = 0.7; }
            else { const blob = Math.sin(i * 0.7 + t) + Math.cos(j * 0.6 - t * 0.8); c = blob > 1 ? LED[0] : [0.1, 0.1, 0.13]; l = blob > 1 ? 1 : 0.3; if (safe(i, j)) { c = LED[1]; l = 0.6; } }
          }
          break;
        }
        case "arak": {
          const pr = S.price, frac = pr.dur / 120;
          const order = (i + j) / (2 * N - 2); // átlós feltöltés
          const filled = order <= frac;
          c = pr.weekend ? LED[5] : LED[2];
          l = filled ? 0.55 + 0.15 * Math.sin(t * 2 + i * 0.4) : 0.04;
          const spots = pr.n; // játékosok lábnyoma
          for (let s = 0; s < spots; s++) { const a = (s / spots) * Math.PI * 2 + t * 0.25; const pi = Math.round(7.5 + Math.cos(a) * 3.2), pj = Math.round(7.5 + Math.sin(a) * 3.2); if (pi === i && pj === j) { c = WHITE; l = 1.4; } }
          break;
        }
        case "szulinap": {
          const h = hash(i, j, Math.floor(t * 5));
          c = LED[Math.floor(hash(j, i, Math.floor(t * 5)) * LED.length)];
          l = h > 0.7 ? 1.05 : 0.1;
          break;
        }
        case "tarsas": { c = AMBER; l = 0.12 + 0.12 * (0.5 + 0.5 * Math.sin(i * 0.4 - t * 0.8 + j * 0.2)); break; }
        case "ceges": { const left = i < 8; const pulse = 0.5 + 0.5 * Math.sin(t * 3 + (left ? 0 : Math.PI)); c = left ? LED[2] : LED[0]; l = 0.25 + 0.6 * pulse; if (i === 7 || i === 8) { c = WHITE; l = 0.15; } break; }
        case "gyik": { c = safe(i, j) ? LED[1] : LED[2]; l = safe(i, j) ? 0.95 : 0.05 + 0.05 * Math.sin(t + i * 0.3); break; }
        case "outro": {
          const onPath = i === 7 || i === 8; const ph = ((N - j) * 0.6 + t * 3) % 4;
          c = onPath ? LED[3] : LED[4]; l = onPath ? (ph < 1 ? 1.1 : 0.3) : 0.04 + 0.04 * hash(i, j, Math.floor(t * 2));
          break;
        }
      }
      // pointer-hullámok
      if (key !== "modok") for (const r of ripples) {
        const age = t - r.t, rad = age * 6, dd = Math.hypot(i - r.x, j - r.z);
        const ring = Math.max(0, 1 - Math.abs(dd - rad) / 0.9) * Math.max(0, 1 - age / 1.6);
        if (ring > 0.05 && ring * 1.3 > l) { c = r.c; l = ring * 1.3; }
      }
      if (hover && key !== "modok" && hover[0] === i && hover[1] === j) { c = WHITE; l = Math.max(l, 1.2); }
      set(out, k, c, l);
    }
    // fal
    for (let r = 0; r < WR; r++) for (let i = 0; i < N; i++) {
      const k = r * N + i;
      let c: number[] = LED[2], l = 0.05;
      if (key === "hero") { const h = 0.5 + 0.5 * Math.sin(t * 2.2 + i * 0.6) * Math.sin(t * 1.3 + i * 0.25); const bars = r < 2 ? h * 2 > r + 0.3 : (1 - h) * 2 > r - 2 + 0.3; c = LED[Math.floor(hash(i, 1, Math.floor(t * 1.6)) * LED.length)]; l = bars ? 0.9 * wake : 0.04; }
      else if (key === "lepesek" && S.step === 2) { const s = Math.floor(t * 3) % (N * WR); const hit2 = Math.floor(hash(s, 9) * N * WR) === k || (k + Math.floor(t * 3)) % 7 === 0; c = LED[4]; l = hit2 ? 1.3 : 0.15; }
      else if (key === "modok" && S.mode === "color") { c = LED[[0, 1, 2, 3][S.target]]; l = S.playing ? 1 : 0.6; }
      else if (key === "modok" && S.mode === "survival") { c = S.over ? LED[0] : LED[1]; l = 0.5; }
      else if (key === "gyik") { c = k % 8 === S.faq % 8 ? LED[1] : LED[2]; l = k % 8 === S.faq % 8 ? 1 : 0.1; }
      else if (key === "tarsas") { c = AMBER; l = 0.2; }
      else if (key === "szulinap") { c = LED[Math.floor(hash(i, r, Math.floor(t * 4)) * LED.length)]; l = hash(r, i, Math.floor(t * 4)) > 0.55 ? 1 : 0.1; }
      else if (key === "outro") { c = LED[3]; l = 0.35 + 0.3 * Math.sin(t * 2 + i * 0.4); }
      else { const sweep = (Math.sin(t * 1.2 + i * 0.4 + r) + 1) / 2; c = LED[(i + r) % LED.length]; l = 0.15 + 0.45 * sweep; }
      set(wout, k, c, l);
    }
  };

  // ---- méret, nézet-eltolás
  let W = 1, H = 1, mobile = false;
  const resize = () => {
    W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight;
    mobile = W < 820;
    renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.fov = mobile ? 54 : 42;
    camera.updateProjectionMatrix();
  };
  resize();
  addEventListener("resize", resize);

  const cp = new THREE.Vector3(...CAM.hero.p), cl = new THREE.Vector3(...CAM.hero.l);
  const tp = new THREE.Vector3(), tl = new THREE.Vector3(), tp2 = new THREE.Vector3(), tl2 = new THREE.Vector3();
  let off = 0;

  // ---- pointer
  const onMove = (e: PointerEvent) => {
    const ij = pick(e.clientX, e.clientY); hover = ij;
    const t = rel();
    if (S.playing && S.mode === "survival" && ij && active === "modok") player = ij;
    if (ij && t - lastRip > 0.35 && active !== "modok" && e.pointerType === "mouse") { lastRip = t; ripples.push({ x: ij[0], z: ij[1], t, c: LED[Math.floor(hash(ij[0], ij[1], t) * LED.length)] }); }
  };
  const onDown = (e: PointerEvent) => {
    const tEl = e.target as HTMLElement;
    if (tEl.closest("a,button,input,label,[data-ui]")) return;
    const ij = pick(e.clientX, e.clientY); if (!ij) return;
    if (S.playing && S.mode === "survival" && active === "modok") { player = ij; return; }
    clickTile(ij, rel());
  };
  addEventListener("pointermove", onMove, { passive: true });
  addEventListener("pointerdown", onDown, { passive: true });

  // ---- render-ciklus
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let raf = 0, visible = true, prev = performance.now() / 1000;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
  io.observe(canvas);
  const ext = { start: startGame, stop: stopGame };

  const frame = () => {
    raf = requestAnimationFrame(frame);
    const now = performance.now() / 1000; const dt = Math.min(0.05, now - prev); prev = now;
    if (!visible || document.hidden) return;
    const t = reduced ? 3 : now - t0; uT.value = t;
    readScroll();

    // játék léptetése
    if (S.playing) {
      const gt = now - gameT0;
      if (S.mode === "color") {
        S.timeLeft = Math.max(0, 30 - gt);
        if (now - lastSwap > 2.6) {
          lastSwap = now; S.target = Math.floor(Math.random() * 4);
          for (let k = 0; k < N * N; k++) board[k] = Math.floor(hash(k % N >> 1, (k / N | 0) >> 1, now) * 4);
          S.onTick?.();
        }
        if (S.timeLeft <= 0) stopGame();
      } else if (S.mode === "survival") {
        S.timeLeft = gt; S.score = Math.floor(gt);
        const rate = Math.max(0.12, 0.6 - gt * 0.02);
        if (now - lastSpread > rate) {
          lastSpread = now;
          const seeds = 2 + Math.floor(gt / 6);
          for (let s = 0; s < seeds; s++) { const k = Math.floor(Math.random() * N * N); if (!safe(k % N, k / N | 0) || gt > 14) board[k] = 1; }
          const nb = board.slice();
          for (let k = 0; k < N * N; k++) if (board[k]) { const i = k % N, j = k / N | 0; const d = [[1, 0], [-1, 0], [0, 1], [0, -1]][Math.floor(Math.random() * 4)]; const ni = i + d[0], nj = j + d[1]; if (ni >= 0 && nj >= 0 && ni < N && nj < N && Math.random() < 0.35) nb[nj * N + ni] = 1; if (Math.random() < 0.18) nb[k] = 0; }
          board = nb;
          S.onTick?.();
        }
        if (board[player[1] * N + player[0]]) stopGame();
      }
      for (let k = 0; k < N * N; k++) if (flash[k] !== 0) flash[k] = flash[k] > 0 ? Math.max(0, flash[k] - dt * 4) : Math.min(0, flash[k] + dt * 3);
    }
    while (ripples.length && t - ripples[0].t > 2) ripples.shift();

    // mintázat → célértékek, majd lerp
    pattern(active, t, localP, tgt, wtgt);
    const kf = S.playing ? 1 : 1 - Math.pow(0.0008, dt);
    for (let k = 0; k < N * N * 4; k++) cur[k] += (tgt[k] - cur[k]) * kf;
    for (let k = 0; k < N * WR * 4; k++) wcur[k] += (wtgt[k] - wcur[k]) * kf;
    for (let k = 0; k < N * N; k++) {
      fCol.setXYZ(k, cur[k * 4], cur[k * 4 + 1], cur[k * 4 + 2]); fLvl.setX(k, cur[k * 4 + 3]);
      fhC.setXYZ(k, cur[k * 4], cur[k * 4 + 1], cur[k * 4 + 2]); fhL.setX(k, cur[k * 4 + 3]);
    }
    for (let k = 0; k < N * WR; k++) {
      wCol.setXYZ(k, wcur[k * 4], wcur[k * 4 + 1], wcur[k * 4 + 2]); wLvl.setX(k, wcur[k * 4 + 3]);
      whC.setXYZ(k, wcur[k * 4], wcur[k * 4 + 1], wcur[k * 4 + 2]); whL.setX(k, wcur[k * 4 + 3]);
    }
    [fCol, fLvl, wCol, wLvl, fhC, fhL, whC, whL].forEach((a) => (a.needsUpdate = true));

    // kamera
    const a = CAM[active] || CAM.hero, b = CAM[nextKey] || a;
    tp.set(...a.p); tl.set(...a.l); tp2.set(...b.p); tl2.set(...b.l);
    tp.lerp(tp2, blend); tl.lerp(tl2, blend);
    if (mobile) { const dir = tp.clone().sub(tl); dir.multiplyScalar(active === "modok" || nextKey === "modok" ? 1.25 : 1.32); tp.copy(tl).add(dir); }
    if (!S.playing) { tp.x += Math.sin(t * 0.25) * 0.35; tp.y += Math.sin(t * 0.31) * 0.15; }
    const ease = reduced ? 1 : 1 - Math.pow(0.02, dt);
    cp.lerp(tp, ease); cl.lerp(tl, ease);
    camera.position.copy(cp); camera.lookAt(cl);
    // asztalin a terem jobbra tolódik, mobilon felfelé (a szöveg alatta/mellette fut)
    const wantOff = mobile ? (active === "modok" ? 0.1 : 0.16) : 0.16;
    off += (wantOff - off) * ease;
    if (mobile) camera.setViewOffset(W, H, 0, H * off, W, H); else camera.setViewOffset(W, H, -W * off, 0, W, H);
    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(frame);

  return {
    ...ext,
    refresh,
    destroy() {
      cancelAnimationFrame(raf); io.disconnect();
      removeEventListener("resize", resize); removeEventListener("pointermove", onMove); removeEventListener("pointerdown", onDown);
      renderer.dispose();
    },
  };
}
