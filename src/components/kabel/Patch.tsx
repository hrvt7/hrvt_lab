"use client";
import { useEffect, useRef, useState } from "react";

/* Kábelezős mikrojáték: BE → AGENT → KI. Húzás vagy két koppintás köt össze két aljzatot. */
type Jack = { id: string; kind: "in" | "agentIn" | "agentOut" | "out"; idx: number; label: string };
type Wire = { a: string; b: string; col: string };
type G = { ins: readonly string[]; agent: string; outs: readonly string[]; run: string; reset: string; need: string; sample: string; inLog: readonly string[]; agentLog: readonly string[]; outLog: readonly string[]; done: string };
const COLS = ["#ff5a1f", "#2f55d4", "#16161a", "#ff5a1f", "#2f55d4", "#16161a"];

export function Patch({ g }: { g: G }) {
  const box = useRef<HTMLDivElement>(null);
  const [wires, setWires] = useState<Wire[]>([]);
  const [drag, setDrag] = useState<{ from: string; x: number; y: number } | null>(null);
  const [armed, setArmed] = useState<string | null>(null);
  const [pos, setPos] = useState<Record<string, { x: number; y: number }>>({});
  const [log, setLog] = useState<{ t: string; k: string }[]>([]);
  const [run, setRun] = useState<{ step: number } | null>(null);
  const [warn, setWarn] = useState(false);
  const jacks: Jack[] = [
    ...g.ins.map((l, i) => ({ id: `in${i}`, kind: "in" as const, idx: i, label: l })),
    { id: "ai", kind: "agentIn", idx: 0, label: g.agent },
    { id: "ao", kind: "agentOut", idx: 0, label: g.agent },
    ...g.outs.map((l, i) => ({ id: `out${i}`, kind: "out" as const, idx: i, label: l })),
  ];
  const kind = (id: string) => jacks.find((j) => j.id === id)!.kind;
  const valid = (a: string, b: string) => {
    const ka = kind(a), kb = kind(b);
    return (ka === "in" && kb === "agentIn") || (kb === "in" && ka === "agentIn") || (ka === "agentOut" && kb === "out") || (kb === "agentOut" && ka === "out");
  };
  const norm = (a: string, b: string) => (kind(a) === "in" || kind(a) === "agentOut" ? [a, b] : [b, a]) as [string, string];
  const connect = (a: string, b: string) => {
    if (!valid(a, b)) return;
    const [x, y] = norm(a, b);
    setWires((w) => {
      if (w.some((k) => k.a === x && k.b === y)) return w.filter((k) => !(k.a === x && k.b === y));
      // egy bemenet egyszerre egy kábelt fogad
      return [...w, { a: x, b: y, col: COLS[w.length % COLS.length] }];
    });
    setLog([]); setRun(null); setWarn(false);
  };

  const measure = () => {
    const el = box.current; if (!el) return;
    const r = el.getBoundingClientRect(); const o: Record<string, { x: number; y: number }> = {};
    el.querySelectorAll<HTMLElement>("[data-jack]").forEach((j) => { const q = j.getBoundingClientRect(); o[j.dataset.jack!] = { x: q.left + q.width / 2 - r.left, y: q.top + q.height / 2 - r.top }; });
    setPos(o);
  };
  useEffect(() => { measure(); const ro = new ResizeObserver(measure); if (box.current) ro.observe(box.current); addEventListener("resize", measure); return () => { ro.disconnect(); removeEventListener("resize", measure); }; }, []);

  const local = (e: { clientX: number; clientY: number }) => { const r = box.current!.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const down = (id: string) => (e: React.PointerEvent) => {
    e.preventDefault();
    if (armed && armed !== id) { connect(armed, id); setArmed(null); return; }
    (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
    setDrag({ from: id, ...local(e) }); setArmed(id);
  };
  useEffect(() => {
    if (!drag) return;
    const mv = (e: PointerEvent) => setDrag((d) => (d ? { ...d, ...local(e) } : d));
    const up = (e: PointerEvent) => {
      const t = (document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null)?.closest<HTMLElement>("[data-jack]");
      if (t && t.dataset.jack !== drag.from) { connect(drag.from, t.dataset.jack!); setArmed(null); }
      setDrag(null);
    };
    addEventListener("pointermove", mv); addEventListener("pointerup", up, { once: true });
    return () => { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); };
  }, [drag]);

  const sag = (a: { x: number; y: number }, b: { x: number; y: number }) => {
    const d = Math.hypot(b.x - a.x, b.y - a.y); const s = Math.min(140, 30 + d * 0.35);
    return `M${a.x} ${a.y} C ${a.x} ${a.y + s}, ${b.x} ${b.y + s}, ${b.x} ${b.y}`;
  };

  const go = () => {
    const ins = wires.filter((w) => kind(w.a) === "in").map((w) => +w.a.slice(2));
    const outs = wires.filter((w) => w.a === "ao").map((w) => +w.b.slice(3));
    if (!ins.length || !outs.length) { setWarn(true); return; }
    const i0 = ins[0]; const lines = [{ t: g.inLog[i0], k: "in" }, { t: g.agentLog[i0], k: "ai" }, ...outs.sort().map((o) => ({ t: `${g.outs[o]}: ${g.outLog[o]}`, k: "out" })), { t: g.done, k: "ok" }];
    setLog([]); setRun({ step: 0 });
    lines.forEach((l, n) => setTimeout(() => { setLog((x) => [...x, l]); setRun({ step: n + 1 }); }, 450 + n * 750));
    setTimeout(() => setRun(null), 450 + lines.length * 750 + 400);
    (window as unknown as { va?: (...x: unknown[]) => void }).va?.("event", { name: "patch_run" });
  };
  const stage = run ? run.step : -1;
  const live = (w: Wire) => run && ((kind(w.a) === "in" && stage >= 1) || (w.a === "ao" && stage >= 2));
  const lit = (id: string) => wires.some((w) => w.a === id || w.b === id);

  const jk = (j: Jack) => (
    <button key={j.id} data-jack={j.id} className={`kj ${j.kind}${lit(j.id) ? " on" : ""}${armed === j.id ? " armed" : ""}`} onPointerDown={down(j.id)} aria-label={`${j.label} ${j.kind === "agentIn" ? "be" : j.kind === "agentOut" ? "ki" : ""}`}>
      <i />
    </button>
  );

  return (
    <div className="kp" data-ui>
      <div className="kp-board" ref={box} style={{ touchAction: "none" }}>
        <div className="kp-col">
          {jacks.filter((j) => j.kind === "in").map((j) => (<div key={j.id} className="kp-cell"><span>{j.label}</span>{jk(j)}</div>))}
        </div>
        <div className={`kp-agent${run ? " busy" : ""}`}>
          {jk(jacks.find((j) => j.id === "ai")!)}
          <div className="kp-chip"><b>{g.agent}</b><em className={run && stage >= 1 ? "on" : ""} /></div>
          {jk(jacks.find((j) => j.id === "ao")!)}
        </div>
        <div className="kp-col right">
          {jacks.filter((j) => j.kind === "out").map((j) => (<div key={j.id} className="kp-cell">{jk(j)}<span>{j.label}</span></div>))}
        </div>
        <svg className="kp-wires" aria-hidden>
          {wires.map((w, k) => pos[w.a] && pos[w.b] && (
            <g key={k}>
              <path d={sag(pos[w.a], pos[w.b])} stroke={w.col} className="kw" />
              {live(w) && <circle r="7" className="pulse"><animateMotion dur="0.7s" repeatCount="indefinite" path={sag(pos[w.a], pos[w.b])} /></circle>}
            </g>
          ))}
          {drag && pos[drag.from] && <path d={sag(pos[drag.from], drag)} stroke="#ff5a1f" className="kw ghost" />}
        </svg>
      </div>
      <div className="kp-ctl">
        <button className="k-btn" onClick={go} disabled={!!run}>{g.run}</button>
        <button className="k-ghost" onClick={() => { setWires([]); setLog([]); setRun(null); setArmed(null); }}>{g.reset}</button>
        <small>{warn ? g.need : g.sample}</small>
      </div>
      <ol className="kp-log" aria-live="polite">
        {log.length ? log.map((l, k) => <li key={k} className={l.k}>{l.t}</li>) : (<>
          <li className="kp-wait in">IN <b>{wires.filter((w) => kind(w.a) === "in").map((w) => g.ins[+w.a.slice(2)]).join(", ") || "—"}</b></li>
          <li className="kp-wait ai">AGENT <b>{g.agent}</b></li>
          <li className="kp-wait out">OUT <b>{wires.filter((w) => w.a === "ao").map((w) => g.outs[+w.b.slice(3)]).join(", ") || "—"}</b></li>
        </>)}
      </ol>
    </div>
  );
}
