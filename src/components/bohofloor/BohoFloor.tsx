"use client";
import { useEffect, useRef, useState } from "react";
import { createRoom, type GameMode, type Shared } from "./room";

const BOOK = "https://bohofloor.hu/idopontfoglalas/";
const BDAY = "https://bohofloor.hu/szuletesnap/";
const TEL = "+36202480623";
const TEL_TXT = "+36 20 248 0623";
const MAIL = "jatek@bohofloor.hu";
const MAP = "https://www.google.com/maps/search/?api=1&query=Szombathely%2C+K%C5%91szegi+utca+2.";
const LEDHEX = ["#ff3b30", "#3df26b", "#5b5bff", "#ffdb33", "#a85bff", "#ff4fb8", "#2fe0ff"];

const PRICES = {
  small: { 30: [2990, 2990], 60: [3990, 4990], 90: [5990, 7490], 120: [7390, 8690] },
  big: { 30: [2490, 2990], 60: [3290, 3690], 90: [4990, 5290], 120: [6490, 7290] },
  vr: { 30: 2490, 60: 3990, 90: 5990, 120: 6990 },
} as const;
const ft = (n: number) => n.toLocaleString("hu-HU").replace(/\s/g, " ") + " Ft";

const STEPS = [
  ["Válasszatok pályát!", "Minden pálya más feladatot és kihívást tartogat."],
  ["Figyeljétek a fényeket!", "Kövessétek a játék jelzéseit, és lépjetek a megfelelő mezőkre a padlón."],
  ["A falról se feledkezzetek meg!", "A feladatok teljesítéséhez a világító fal megfelelő mezőit is meg kell érintenetek."],
  ["Keressétek a Safe Zone-t!", "Minden pályán van biztonságos zöld zóna, amelynek szerepe az adott játéktól függ."],
  ["Teljesítsétek a kihívást!", "Reagáljatok gyorsan, mozogjatok ügyesen, és kövessétek az aktuális pálya utasításait!"],
];
const MODES: { id: GameMode; name: string; line: string; tag: string; play?: boolean }[] = [
  { id: "classic", name: "Classic", line: "Kövesd a fényeket, és juss el a célba!", tag: "Ügyesség" },
  { id: "time", name: "Time Attack", line: "Teljesítsd a pályát időre!", tag: "Reakcióidő" },
  { id: "color", name: "Color Match", line: "Lépj a megfelelő színre időben!", tag: "Logikai", play: true },
  { id: "survival", name: "Survival", line: "Kerüld a piros mezőket, amíg csak tudod!", tag: "Csapatjáték", play: true },
];
const GAMES = ["Az erdő", "Aranyásó 1", "Azul", "Bang", "Bang Aranyláz", "Bears vs Babies", "Bang Dodge City", "Calico", "Cortex Challenge", "Csaló Molyok", "Csótánypóker", "Dodó", "Dűlőre jutunk", "Fröccs", "Harmónia", "Hive", "Jógi", "Pandemic", "Robbanó cicák", "Skull", "Splendor", "Sushi Go Party Edition", "Táncoló Házak", "The Crew 1", "The Crew 2", "The Mind", "Unikornisok", "Zenit", "Boldog kicsi dínók", "Fogd a szappant!", "Honey Buzz", "Patchwork", "Sushi go!", "Takenoko", "Tick Tack bumm", "Ticket to Ride", "Uno No Mercy", "Cluedo", "Pontsaláta", "Uno Teams!", "Villamos dilemma!"];
const FAQ: [string, string][] = [
  ["Hány fő játszhat egyszerre?", "A LED padlón egyszerre 1–6 fő játszhat. Az árak fejenként értendők: 5–6 fős társaságnak kedvezőbb a fejenkénti ár."],
  ["Mennyi ideig tart egy játékalkalom?", "30, 60, 90 vagy 120 perces időintervallumot tudtok választani – a LED padlónál és a VR-nál is."],
  ["Milyen korosztálynak ajánlott?", "Minden korosztálynak: gyerekeknek, fiataloknak és felnőtteknek egyaránt. A játékok nehézsége a csapathoz igazítható."],
  ["Szükséges előzetes tapasztalat?", "Nem, semmilyen előzetes tapasztalat nem szükséges. A játék elején röviden elmagyarázzuk a szabályokat."],
  ["Mit érdemes hozni?", "Kényelmes ruhát és tiszta zoknit. Cipőben a játéktérre nem szabad felmenni. Érdemes innivalót is hozni, mert garantáltan megmozgat a játék!"],
  ["Van parkolási lehetőség?", "Igen. Utcai parkolás: az Uránia és a Kőszegi utcában 600 Ft/óra. Olcsóbb parkolás: a Kőszegi utcán belüli zárt, sorompós parkolóban."],
  ["Lemondható a foglalás?", "Igen, a foglalás az időpontot megelőző 24 óráig lemondható. A lemondás részletes feltételeiről a visszaigazoló e-mailben tájékozódhatsz."],
  ["Céges rendezvényre is elérhető?", "Igen, örömmel fogadunk céges és csapatépítő rendezvényeket. LED táncpadló, VR-élmények, izgalmas kvízek és társasjátékok – egyedi árajánlattal és rugalmas időpontokkal."],
];

/* kinetikus cím: a betűk úgy kapcsolnak fel, mint a mezők */
function LedTitle({ lines }: { lines: string[] }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const letters = Array.from(el.querySelectorAll<HTMLElement>("i"));
    const order = letters.map((_, k) => k).sort((a, b) => ((a * 7919) % 13) - ((b * 7919) % 13) || a - b);
    const timers: number[] = [];
    order.forEach((k, n) => timers.push(window.setTimeout(() => {
      letters[k].style.setProperty("--c", LEDHEX[(k * 5) % LEDHEX.length]);
      letters[k].classList.add("on");
    }, 350 + n * 55)));
    const flick = window.setInterval(() => {
      const k = Math.floor(Math.random() * letters.length);
      letters[k].style.setProperty("--c", LEDHEX[Math.floor(Math.random() * LEDHEX.length)]);
      letters[k].classList.remove("blink"); void letters[k].offsetWidth; letters[k].classList.add("blink");
    }, 420);
    return () => { timers.forEach(clearTimeout); clearInterval(flick); };
  }, []);
  return (
    <h1 ref={ref} className="bf-h1" aria-label={lines.join(" ")}>
      {lines.map((l, li) => (
        <span key={li} className="bf-h1l" aria-hidden>
          {Array.from(l).map((ch, k) => ch === " " ? <b key={k}> </b> : <i key={k}>{ch}</i>)}
        </span>
      ))}
    </h1>
  );
}

function useInView<T extends HTMLElement>(th = 0.3) {
  const ref = useRef<T>(null); const [on, set] = useState(false);
  useEffect(() => { const el = ref.current; if (!el) return; const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { set(true); io.disconnect(); } }, { threshold: th }); io.observe(el); return () => io.disconnect(); }, [th]);
  return [ref, on] as const;
}

export function BohoFloor() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const S = useRef<Shared>({ mode: "color", playing: false, score: 0, timeLeft: 30, over: false, target: 0, step: 0, price: { game: "led", n: 4, dur: 60, weekend: false }, faq: 0 });
  const room = useRef<ReturnType<typeof createRoom> | null>(null);
  const [, force] = useState(0);
  const [mode, setMode] = useState<GameMode>("color");
  const [step, setStep] = useState(0);
  const [price, setPrice] = useState(S.current.price);
  const [boards, setBoards] = useState(false);
  const [faq, setFaq] = useState(0);
  const [flip, setFlip] = useState(false);
  const stepsRef = useRef<HTMLElement>(null);
  const shelfRef = useRef<HTMLDivElement>(null);
  const [statsRef, statsOn] = useInView<HTMLDivElement>(0.4);

  useEffect(() => {
    if (!canvas.current) return;
    S.current.onTick = () => force((x) => x + 1);
    room.current = createRoom(canvas.current, S.current);
    const sendTrack = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLElement>("[data-track]"); if (!a) return;
      const w = window as unknown as { va?: (...x: unknown[]) => void; gtag?: (...x: unknown[]) => void; plausible?: (n: string) => void };
      const n = a.dataset.track!; w.va?.("event", { name: n }); w.gtag?.("event", n); w.plausible?.(n);
    };
    document.addEventListener("click", sendTrack);
    let tickT = 0;
    const loop = () => { tickT = requestAnimationFrame(loop); if (S.current.playing) force((x) => (x + 1) % 1e6); };
    tickT = requestAnimationFrame(loop);
    return () => { room.current?.destroy(); document.removeEventListener("click", sendTrack); cancelAnimationFrame(tickT); };
  }, []);

  // lépések görgetésre
  useEffect(() => {
    const onScroll = () => {
      const el = stepsRef.current; if (!el) return;
      const r = el.getBoundingClientRect();
      const p = Math.min(0.999, Math.max(0, (innerHeight * 0.5 - r.top) / r.height));
      const s = Math.floor(p * 5);
      if (s !== S.current.step) { S.current.step = s; setStep(s); }
      const sh = shelfRef.current;
      if (sh) { const q = sh.getBoundingClientRect(); const f = Math.min(1, Math.max(0, (innerHeight - q.top) / (innerHeight + q.height))); sh.style.setProperty("--sx", f.toFixed(3)); }
    };
    addEventListener("scroll", onScroll, { passive: true }); onScroll();
    return () => removeEventListener("scroll", onScroll);
  }, []);

  const pickMode = (m: GameMode) => { if (S.current.playing) room.current?.stop(); S.current.mode = m; S.current.over = false; S.current.playing = false; setMode(m); };
  const play = () => { room.current?.start(performance.now() / 1000); force((x) => x + 1); requestAnimationFrame(() => document.getElementById("modok")?.scrollIntoView({ behavior: "smooth", block: "start" })); };
  const updPrice = (p: Partial<Shared["price"]>) => {
    const np = { ...S.current.price, ...p };
    if (np.game === "led" && np.n < 2) np.n = 2;
    S.current.price = np; setPrice(np);
  };
  const g = S.current;
  const perHead = price.game === "vr" ? PRICES.vr[price.dur as 30] : PRICES[price.n >= 5 ? "big" : "small"][price.dur as 30][price.weekend ? 1 : 0];
  const total = perHead * price.n + (boards ? 1500 * price.n : 0);

  return (
    <div className="bf">
      <canvas ref={canvas} className="bf-gl" aria-hidden />
      <div className="bf-vig" aria-hidden />

      <header className="bf-top">
        <a href="#" className="bf-logo" aria-label="Boho Floor – vissza a tetejére"><img src="/bohofloor/logo.webp" alt="Boho Floor" width={360} height={227} /></a>
        <nav className="bf-nav" aria-label="Fő navigáció">
          <a href="#jatek">A játék</a><a href="#modok">Játékmódok</a><a href="#arak">Árak</a><a href="#szulinap">Születésnap</a><a href="#tarsas">Társasjátékok</a><a href="#gyik">GYIK</a>
        </nav>
        <a className="bf-book" href={BOOK} data-track="foglalas">Időpontfoglalás</a>
      </header>

      <main>
        {/* HERO */}
        <section className="bf-sec bf-hero" data-room="hero" aria-labelledby="hero-t">
          <div className="bf-col">
            <p className="bf-eye">Interaktív LED padló és VR élmény · Szombathely</p>
            <div id="hero-t"><LedTitle lines={["Mozogj.", "Játssz.", "Éld át."]} /></div>
            <p className="bf-lead">Egyedülálló LED szőnyeges élmény, ahol a valóság és a játék találkozik.</p>
            <div className="bf-ctas">
              <a className="bf-btn" href={BOOK} data-track="foglalas">Időpontfoglalás</a>
              <a className="bf-ghost" href={`tel:${TEL}`} data-track="hivas">{TEL_TXT}</a>
            </div>
          </div>
        </section>

        {/* A JÁTÉK */}
        <section className="bf-sec bf-game" id="jatek" data-room="jatek" aria-labelledby="jatek-t">
          <div className="bf-col">
            <p className="bf-eye">A játék</p>
            <h2 id="jatek-t" className="bf-h2">Ahol a padló és a fal is a játék része</h2>
            <p className="bf-p">A Boho Floor egy interaktív fényjáték, ahol a padló és a fal is a játék része! A 16×16 mezőből álló, 23&nbsp;m²-es világító padlón kell mozognod, miközben a fal megfelelő mezőit is meg kell érintened a feladatok teljesítéséhez.</p>
            <div ref={statsRef} className={`bf-stats${statsOn ? " on" : ""}`}>
              <div style={{ ["--d" as string]: "0ms" }}><b>16×16</b><span>világító mező</span></div>
              <div style={{ ["--d" as string]: "160ms" }}><b>23 m²</b><span>játékfelület</span></div>
              <div style={{ ["--d" as string]: "320ms" }}><b>Fal + padló</b><span>interaktív</span></div>
              <div style={{ ["--d" as string]: "480ms" }} className="g"><b>Safe Zone</b><span>minden pályán</span></div>
            </div>
            <figure className="bf-live">
              <video src="/bohofloor/elo.mp4" poster="/bohofloor/elo.jpg" muted playsInline loop autoPlay preload="none" />
              <figcaption><i />A terem élőben</figcaption>
            </figure>
          </div>
        </section>

        {/* HOGYAN */}
        <section ref={stepsRef} className="bf-sec bf-steps" data-room="lepesek" aria-labelledby="lep-t">
          <div className="bf-sticky">
            <div className="bf-col">
              <p className="bf-eye">Hogyan játsszatok?</p>
              <h2 id="lep-t" className="bf-h2">Öt egyszerű lépés, és már indulhat is a kihívás.</h2>
              <ol className="bf-ol">
                {STEPS.map(([h, p], k) => (
                  <li key={k} className={k === step ? "act" : k < step ? "done" : ""}>
                    <span className="n">{String(k + 1).padStart(2, "0")}</span>
                    <div><h3>{h}</h3><p>{p}</p></div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* JÁTÉKMÓDOK + MIKROJÁTÉK */}
        <section className={`bf-sec bf-modes${g.playing ? " playing" : ""}`} id="modok" data-room="modok" aria-labelledby="mod-t">
          <div className="bf-col bf-panel" data-ui>
            <p className="bf-eye">Játékmódok</p>
            <h2 id="mod-t" className="bf-h2">Többféle pálya, különböző kihívások</h2>
            <div className="bf-modes-l" role="tablist" aria-label="Játékmódok">
              {MODES.map((m) => (
                <button key={m.id} role="tab" aria-selected={mode === m.id} className={mode === m.id ? "act" : ""} onClick={() => pickMode(m.id)}>
                  <b>{m.name}</b><span>{m.line}</span><em>{m.tag}</em>
                </button>
              ))}
            </div>
            <div className="bf-play" aria-live="polite">
              {MODES.find((m) => m.id === mode)?.play ? (
                g.playing ? (
                  <>{mode === "color" ? (
                    <p className="bf-hud"><span className="sw" style={{ background: LEDHEX[[0, 1, 2, 3][g.target]] }} />Kattints erre a színre! <b>{g.score} pont</b> · {Math.ceil(g.timeLeft)} mp</p>
                  ) : (
                    <p className="bf-hud"><span className="sw" style={{ background: "#fff" }} />Vezesd a fehér mezőt, kerüld a pirosat! <b>{g.score} mp</b></p>
                  )}<button className="bf-stop" onClick={() => { room.current?.stop(); force((x) => x + 1); }}>Kör vége</button></>
                ) : (
                  <>
                    {g.over && <p className="bf-res">{mode === "color" ? `${g.score} pont – ez a padlón a teljes testeddel megy.` : `${g.score} másodpercig bírtad. A padlón a lábaddal kell kitérned.`}</p>}
                    <div className="bf-ctas tight"><button className="bf-btn" onClick={play}>{g.over ? "Még egy kör" : `${mode === "color" ? "Color Match" : "Survival"} kipróbálása`}</button>{g.over && <a className="bf-ghost" href={BOOK} data-track="foglalas">Időpontfoglalás</a>}</div>
                  </>
                )
              ) : (
                <p className="bf-note">Ezt a pályát a teremben, a padlón játszhatjátok. A Color Match és a Survival itt is kipróbálható.</p>
              )}
            </div>
          </div>
        </section>

        {/* ÁRAK */}
        <section className="bf-sec bf-price" id="arak" data-room="arak" aria-labelledby="ar-t">
          <div className="bf-col bf-panel" data-ui>
            <p className="bf-eye">Árak és csomagok</p>
            <h2 id="ar-t" className="bf-h2">Rakd össze a játékot</h2>
            <p className="bf-p">Válaszd ki a játékot, a létszámot és az időtartamot! Az ár játékosonként értendő, hétfőtől csütörtökig kedvezőbb áron játszhattok.</p>
            <div className="bf-calc">
              <fieldset><legend>Játék</legend>
                <div className="seg">
                  <button className={price.game === "led" ? "act" : ""} onClick={() => updPrice({ game: "led" })}>LED padló</button>
                  <button className={price.game === "vr" ? "act" : ""} onClick={() => updPrice({ game: "vr" })}>Oculus Quest 2 VR</button>
                </div>
              </fieldset>
              {price.game === "led" && (
                <fieldset><legend>Nap</legend>
                  <div className="seg">
                    <button className={!price.weekend ? "act" : ""} onClick={() => updPrice({ weekend: false })}>H–Cs</button>
                    <button className={price.weekend ? "act" : ""} onClick={() => updPrice({ weekend: true })}>P–V</button>
                  </div>
                </fieldset>
              )}
              <fieldset><legend>Hányan lesztek?</legend>
                <div className="dots" role="radiogroup" aria-label="Létszám">
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <button key={n} role="radio" aria-checked={price.n === n} disabled={price.game === "led" && n < 2} className={n <= price.n ? "on" : ""} onClick={() => updPrice({ n })}>{n}</button>
                  ))}
                </div>
              </fieldset>
              <fieldset><legend>Időtartam</legend>
                <div className="seg four">
                  {[30, 60, 90, 120].map((d) => <button key={d} className={price.dur === d ? "act" : ""} onClick={() => updPrice({ dur: d })}>{d} perc</button>)}
                </div>
              </fieldset>
              <label className="chk"><input type="checkbox" checked={boards} onChange={(e) => setBoards(e.target.checked)} /> <span>Társasjátékok is (1&nbsp;500&nbsp;Ft/fő, egész nap)</span></label>
              <div className="bf-total">
                <div><small>{ft(perHead)}/fő × {price.n} fő{boards ? " + társasjáték" : ""}</small><b>{ft(total)}</b></div>
                <a className="bf-btn" href={BOOK} data-track="foglalas">Időpontfoglalás</a>
              </div>
              <p className="bf-fine">{price.game === "vr" ? "Az ár szemüvegenként (1 fő) értendő." : price.n >= 5 ? "5–6 fős társaságnak fejenként kedvezőbb ár." : "2–4 fős ár: kisebb társaságoknak, pároknak, családoknak."} A fizetés a helyszínen történik.</p>
            </div>
          </div>
        </section>

        {/* SZÜLINAP */}
        <section className="bf-sec bf-bday" id="szulinap" data-room="szulinap" aria-labelledby="sz-t">
          <div className="bf-col">
            <p className="bf-eye">Születésnap</p>
            <h2 id="sz-t" className="bf-h2">Szülinap, amit sosem felejtetek el</h2>
            <p className="bf-p">Gyerekzsúr, tinibuli vagy felnőtt party: a világító LED padlón mindenki együtt mozog, nevet és versenyez. Válassz csomagot, és foglald le online – fix csomagárakkal, kicsi és nagy társaságnak.</p>
            <div className="bf-ctas">
              <a className="bf-btn" href={BDAY} data-track="foglalas_szulinap">Szülinap foglalása</a>
              <a className="bf-ghost" href={`tel:${TEL}`} data-track="hivas">{TEL_TXT}</a>
            </div>
          </div>
          <div className="bf-photos" aria-label="Fotók egy szülinapról">
            {["party1", "party2", "party3"].map((p, k) => (
              <figure key={p} style={{ ["--k" as string]: k }}><img src={`/bohofloor/${p}.webp`} alt="Gyerekek játszanak a világító LED padlón egy szülinapon" loading="lazy" width={960} height={640} /></figure>
            ))}
          </div>
        </section>

        {/* TÁRSASJÁTÉKOK */}
        <section className="bf-sec bf-shelfsec" id="tarsas" data-room="tarsas" aria-labelledby="ta-t">
          <div className="bf-col">
            <p className="bf-eye">Társasjátékok</p>
            <h2 id="ta-t" className="bf-h2">Ki mondta, hogy a társasjáték csak a gyerekeknek való?</h2>
            <p className="bf-p">A különleges, táncoló LED padlónk gondoskodik az aktív, lendületes élményekről, de tudjuk, hogy néha jó egy kicsit megpihenni, leülni a barátokkal, és elmerülni egy igazán jó társasjátékban.</p>
            <p className="bf-tag">1&nbsp;500&nbsp;Ft/fő · egész nap, időlimit nélkül</p>
          </div>
          <div ref={shelfRef} className="bf-shelves" role="list" aria-label="Társasjáték-kínálat">
            {[GAMES.slice(0, 21), GAMES.slice(21)].map((row, ri) => (
              <div key={ri} className={`bf-shelf r${ri}`}>
                {row.map((n, kk) => { const k = kk + ri * 21; return (
                  <span role="listitem" key={n} className="sp" style={{ ["--h" as string]: `${Math.max(132 + ((k * 37) % 50), n.length * 9 + 30)}px`, ["--w" as string]: `${38 + ((k * 13) % 20)}px`, ["--c" as string]: ["#3a2a18", "#1f2b3b", "#3b1a28", "#1a3324", "#3a3312", "#2b1f3d"][k % 6] }}><b>{n}</b></span>
                ); })}
              </div>
            ))}
          </div>
          <p className="bf-qr">A társasjátékok mellett elhelyezett QR-kódok beolvasásával digitálisan is elérhetők az adott játék szabályai.</p>
        </section>

        {/* CÉGES + AJÁNDÉKKÁRTYA */}
        <section className="bf-sec bf-duo" data-room="ceges" aria-label="Céges rendezvény és ajándékkártya">
          <div className="bf-team">
            <p className="bf-eye">Céges / csapatépítő</p>
            <h2 className="bf-h2">Két csapat, egy padló</h2>
            <p className="bf-p">LED táncpadló, VR-élmények, izgalmas kvízek és társasjátékok – egyedi árajánlattal és rugalmas időpontokkal.</p>
            <a className="bf-btn" href={`mailto:${MAIL}?subject=${encodeURIComponent("Céges rendezvény – ajánlatkérés")}`} data-track="ajanlatkeres">Ajánlatkérés</a>
          </div>
          <div className="bf-gift">
            <button className={`bf-card${flip ? " flip" : ""}`} onClick={() => setFlip((f) => !f)} aria-pressed={flip} aria-label="Ajándékkártya – megfordítás">
              <span className="front"><img src="/bohofloor/logo.webp" alt="" /><b>Ajándékozz élményt!</b><small>Részletek ›</small></span>
              <span className="back">
                <b>Ajándékkártya</b>
                <span>Hétköznapi áron vásárolható meg, az ajándékozott pedig bármelyik napon, akár hétvégén is beválthatja.</span>
                <span>LED padló vagy VR élmény – 30, 60, 90 vagy 120 percre. A létszámot és az időtartamot te választod ki.</span>
                <span>Csak személyesen, a helyszínen vásárolható: 9700 Szombathely, Kőszegi utca 2., II.&nbsp;emelet (TIT épület)</span>
              </span>
            </button>
          </div>
        </section>

        {/* GYIK */}
        <section className="bf-sec bf-faq" id="gyik" data-room="gyik" aria-labelledby="gy-t">
          <div className="bf-col bf-panel" data-ui>
            <p className="bf-eye">Mielőtt jössz</p>
            <h2 id="gy-t" className="bf-h2">Gyakran ismételt kérdések</h2>
            <div className="bf-qgrid" role="tablist" aria-label="Kérdések">
              {FAQ.map(([q], k) => (
                <button key={k} role="tab" aria-selected={faq === k} className={faq === k ? "act" : ""} onClick={() => { setFaq(k); S.current.faq = k; }}>{q}</button>
              ))}
            </div>
            <div className="bf-ans" role="tabpanel" key={faq}>
              <p>{FAQ[faq][1]}</p>
              {faq === 5 && <a href={MAP} target="_blank" rel="noopener" data-track="utvonal">Megnyitás térképen →</a>}
            </div>
            <a className="bf-rules" href="https://bohofloor.hu/wp-content/uploads/2026/11/bohofloor_hazirend.pdf" target="_blank" rel="noopener">Házirend (PDF)</a>
          </div>
        </section>

        {/* ZÁRÁS */}
        <section className="bf-sec bf-out" data-room="outro" aria-labelledby="out-t">
          <div className="bf-col center">
            <h2 id="out-t" className="bf-h2 big">Készen állsz a kihívásra?</h2>
            <p className="bf-lead">Foglalj időpontot, és próbáld ki te is!</p>
            <div className="bf-ctas center"><a className="bf-btn" href={BOOK} data-track="foglalas">Időpontfoglalás</a></div>
          </div>
          <footer className="bf-foot">
            <address>
              <b>Boho Floor</b>
              <a href={MAP} target="_blank" rel="noopener" data-track="utvonal">9700 Szombathely, Kőszegi utca 2., II. emelet (TIT épület)</a>
              <a href={`tel:${TEL}`} data-track="hivas">{TEL_TXT}</a>
              <a href={`mailto:${MAIL}`} data-track="email">{MAIL}</a>
              <span>Nyitvatartás: bejelentkezés alapján</span>
            </address>
            <div className="bf-soc">
              <a href="https://www.instagram.com/bohofloor/" target="_blank" rel="noopener">Instagram</a>
              <a href="https://www.facebook.com/profile.php?id=61595216282523" target="_blank" rel="noopener">Facebook</a>
            </div>
            <p className="bf-made">Koncepcióterv, nem hivatalos oldal · HRVT</p>
          </footer>
        </section>
      </main>

      <div className="bf-bar" aria-label="Gyors elérés">
        <a href={`tel:${TEL}`} data-track="hivas">Hívás</a>
        <a href={BOOK} data-track="foglalas" className="y">Időpontfoglalás</a>
      </div>
      <p className="bf-concept">Koncepcióterv, nem hivatalos oldal</p>
    </div>
  );
}
