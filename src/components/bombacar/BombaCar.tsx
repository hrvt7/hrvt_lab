"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Showroom, HOTS, type ShowAPI } from "./Showroom";

// Kitalált példaautók: a valódi oldalon a kereskedés saját hirdetései kerülnek ide.
const CARS = [
  { name: "Kupé 2.0 benzin", year: 2021, km: "48 000", fuel: "Benzin", hp: 184, gear: "Automata", price: "9 490 000", col: "#2c2f35", colName: "Grafitszürke" },
  { name: "Kupé 2.0 benzin Sport", year: 2022, km: "31 500", fuel: "Benzin", hp: 245, gear: "Automata", price: "11 290 000", col: "#e2c400", colName: "Citromsárga" },
  { name: "Kupé 1.6 hibrid", year: 2020, km: "72 300", fuel: "Hibrid", hp: 141, gear: "Automata", price: "7 790 000", col: "#ebe7de", colName: "Gyöngyházfehér" },
  { name: "Kupé 2.0 dízel", year: 2019, km: "118 000", fuel: "Dízel", hp: 150, gear: "Manuális", price: "5 990 000", col: "#6e0d12", colName: "Mélyvörös" },
  { name: "Kupé 2.0 benzin", year: 2023, km: "12 900", fuel: "Benzin", hp: 184, gear: "Automata", price: "12 450 000", col: "#16233f", colName: "Éjkék" },
];
const HOT_TXT: Record<string, string> = { front: "LED fényszóró, kanyarfény", wheel: "19\" könnyűfém felni, téli gumi", cabin: "Fűthető bőrülések, digitális műszerfal" };
const TEL = "+36301812100";

function sideOf(deg: number) {
  const d = (deg + 360) % 360;
  if (d < 22 || d >= 338) return "Oldalról"; if (d < 68) return "Félprofil elölről"; if (d < 112) return "Elölről"; if (d < 158) return "Félprofil elölről";
  if (d < 202) return "Oldalról"; if (d < 248) return "Félprofil hátulról"; if (d < 292) return "Hátulról"; return "Félprofil hátulról";
}

export function BombaCar() {
  const api = useRef<ShowAPI | null>(null), hotEls = useRef<(HTMLButtonElement | null)[]>([]);
  const [i, setI] = useState(0), [deg, setDeg] = useState(0), [ready, setReady] = useState(false), [hot, setHot] = useState<string | null>(null), [busy, setBusy] = useState(false);
  const onAngle = useCallback((d: number) => setDeg(d), []), onReady = useCallback(() => setReady(true), []);
  const c = CARS[i];
  useEffect(() => { api.current?.paint(CARS[0].col); }, []);
  const pick = (j: number) => { if (j === i || busy) return; setHot(null); api.current?.view(null); api.current?.swap(CARS[j].col); setBusy(true); setTimeout(() => { setI(j); }, 650); setTimeout(() => setBusy(false), 1700); };
  const showHot = (k: string) => { const n = hot === k ? null : k; setHot(n); api.current?.view(n); };
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === "Escape") { setHot(null); api.current?.view(null); } }; addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, []);

  return (
    <div className={`bc${ready ? " on" : ""}`}>
      <Showroom onAngle={onAngle} onReady={onReady} api={api} hotEls={hotEls} />
      {HOTS.map((h, k) => (
        <button key={h.k} ref={(e) => { hotEls.current[k] = e; }} className={`bc-hot${hot === h.k ? " act" : ""}`} onClick={() => showHot(h.k)} aria-label={h.label}>
          <i /><span>{h.label}</span>
        </button>
      ))}

      <header className="bc-top">
        <a href="#" className="bc-word" aria-label="Bomba Car"><b>BOMBA</b><b>CAR</b><small>Autókereskedés · Szombathely</small></a>
        <nav className="bc-nav" aria-label="Fő menü"><a href="#keszlet">Készlet</a><a href="#beszamitas">Beszámítás</a><a href="#kapcsolat">Kapcsolat</a></nav>
        <a className="bc-call" href={`tel:${TEL}`} data-track="hivas"><span aria-hidden>☏</span>30 181 2100</a>
      </header>

      <section className="bc-card" aria-live="polite">
        <p className="bc-eye"><span>{String(i + 1).padStart(2, "0")}</span> / {String(CARS.length).padStart(2, "0")} · Példaautó</p>
        <h1 key={i}>{c.name}</h1>
        <dl className="bc-spec" key={"s" + i}>
          <div><dt>Évjárat</dt><dd>{c.year}</dd></div>
          <div><dt>Futott</dt><dd>{c.km} km</dd></div>
          <div><dt>Üzemanyag</dt><dd>{c.fuel}</dd></div>
          <div><dt>Teljesítmény</dt><dd>{c.hp} LE</dd></div>
          <div><dt>Váltó</dt><dd>{c.gear}</dd></div>
        </dl>
        <p className="bc-price" key={"p" + i}>{c.price} <small>Ft · példaár</small></p>
        <div className="bc-cta">
          <a className="bc-btn" href={`tel:${TEL}`} data-track="hivas">Megnézem élőben</a>
          <a className="bc-ghost" href={`sms:${TEL}?body=${encodeURIComponent(`Érdeklődöm: ${c.name}, ${c.year}`)}`} data-track="sms">Kérdezek róla</a>
        </div>
      </section>

      <div className="bc-dial" aria-hidden>
        <svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="88" /><g style={{ transform: `rotate(${-deg}deg)`, transformOrigin: "100px 100px" }}>{Array.from({ length: 36 }, (_, k) => <line key={k} x1="100" y1="14" x2="100" y2={k % 9 === 0 ? 26 : 20} transform={`rotate(${k * 10} 100 100)`} className={k % 9 === 0 ? "maj" : ""} />)}</g><path d="M100 4 l6 10 h-12z" /></svg>
        <p><b>{deg}°</b><span>{sideOf(deg)}</span></p>
      </div>
      <p className="bc-hint">{hot ? HOT_TXT[hot] : "Húzd oldalra, és járd körbe az autót"}</p>

      <nav className="bc-stock" id="keszlet" aria-label="Készlet">
        <p>Készlet · {CARS.length} autó</p>
        <div>
          {CARS.map((x, j) => (
            <button key={j} className={j === i ? "on" : ""} onClick={() => pick(j)} aria-pressed={j === i} disabled={busy && j !== i}>
              <i style={{ background: x.col }} /><span><b>{x.name}</b><small>{x.year} · {x.km} km · {x.price} Ft</small></span>
            </button>
          ))}
        </div>
      </nav>

      <footer className="bc-foot" id="kapcsolat">
        <span>9700 Szombathely, Farkas Károly u. 8.</span><span>H–P 10–17 · Szo 9–12</span>
      </footer>
      <p className="bc-concept">Koncepcióterv, nem hivatalos oldal · kitalált példaautók · 3D modell: Car Concept (Khronos glTF Sample Assets, CC BY 4.0) · <a href="/">HRVT</a></p>
      {!ready && <div className="bc-load" aria-hidden><span /></div>}
    </div>
  );
}
