"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/i18n";
import styles from "./Road.module.css";

type Light = "red" | "yellow" | "green";
type Mood = "stop" | "caution" | "go" | "angry" | "ticket" | "refuse" | "proud" | "dance" | "jump" | "spin" | "laugh" | "yawn" | "walk" | "salute" | "flex" | "tea";
type Kind = "car" | "bus" | "cng" | "rickshaw";
type Vehicle = { kind: Kind; color: string };
type Car = { s: number; v: number; L: number; k: number; el: SVGSVGElement | null; rogue?: boolean };
type Props = { items: Record<Light, { name: string; meaning: string }>; hint: string; lang: Lang };

const ORDER: Light[] = ["red", "yellow", "green"];
// Bangladesh sequence: red → green → yellow → red. Red is long enough for a pedestrian to cross.
const NEXT: Record<Light, Light> = { red: "green", green: "yellow", yellow: "red" };
const DURATION: Record<Light, number> = { red: 5500, green: 5000, yellow: 1800 };
const BASE: Record<Light, Mood> = { red: "stop", yellow: "caution", green: "go" };

const GAP = 14;
const CROSS_MS = 2800;
/** Length (px) and speed factor; a rickshaw is slow, so a queue builds up behind it. */
const SPEC: Record<Kind, { L: number; k: number }> = { car: { L: 64, k: 1 }, bus: { L: 112, k: 0.85 }, cng: { L: 50, k: 0.92 }, rickshaw: { L: 46, k: 0.5 } };
const EAST: Vehicle[] = [{ kind: "car", color: "#f5b301" }, { kind: "rickshaw", color: "#e11d48" }, { kind: "bus", color: "#d62828" }];
const WEST: Vehicle[] = [{ kind: "cng", color: "#16a34a" }, { kind: "car", color: "#2563eb" }, { kind: "car", color: "#e5e7eb" }];
const newCar = (v: Vehicle): Car => ({ s: 0, v: 0, ...SPEC[v.kind], el: null });

const SAY = {
  bn: { stop: "থামুন!", caution: "সাবধান!", go: "এগিয়ে যান!", red: "এই! লাল বাতি দেখেননি?", red2: "#@%&!! লাল বাতি!", red3: "আরে ভাই! থামেন! #@%&!", ticket: "জরিমানা লিখছি…", bigFine: "১০ লাখ টাকা জরিমানা!", joke: "মজা করলাম! জরিমানা হবে আইন অনুযায়ী", tea: "এক কাপ চা না হলে ডিউটি জমে না!", refuse: "ঘুষ নয়! জরিমানা রসিদে দিন", proud: "শাবাশ! সবাই নিয়ম মানছে", spam: "#@%&! কাজ করতে দিন!", dance: "♪ লা লা লা", jump: "হুপ!", spin: "দেখুন কেমন ঘুরি!", laugh: "হা হা হা!", yawn: "আহ্‌… ঘুম পাচ্ছে", walk: "টহল দিচ্ছি…", salute: "স্যালুট!", flex: "দেখুন কত শক্তি!", cop: "ট্রাফিক পুলিশ — চাপ দিয়ে দেখুন", soundOn: "শব্দ বন্ধ করুন", soundOff: "বাঁশির শব্দ চালু করুন" },
  en: { stop: "Stop!", caution: "Careful!", go: "Go ahead!", red: "Hey! Didn't you see the red light?", red2: "#@%&!! Red light!", red3: "Oi! Stop! #@%&!", ticket: "Writing a fine…", bigFine: "Fine: 10 lakh taka!", joke: "Just kidding! The fine is what the law says.", tea: "Duty needs a cup of tea!", refuse: "No bribes! Pay the fine with a receipt.", proud: "Well done, everyone stopped!", spam: "#@%&! Let me work!", dance: "♪ la la la", jump: "Hup!", spin: "Watch me spin!", laugh: "Ha ha ha!", yawn: "Yawn… so sleepy", walk: "On patrol…", salute: "Salute!", flex: "Look at these muscles!", cop: "Traffic police — tap him", soundOn: "Turn sound off", soundOff: "Turn whistle sound on" },
};

/** Top-down vehicles, drawn facing right; westbound ones are mirrored. */
function VehicleBody({ kind, color }: Vehicle) {
  const brakes = (x: number) => (<><rect className={styles.brake} x={x} y="5" width="3" height="6" rx="1" /><rect className={styles.brake} x={x} y="21" width="3" height="6" rx="1" /></>);
  if (kind === "bus") return (
    <>
      <path className={styles.beam} d="M112 9 168 -2V34L112 23Z" />
      <rect x="1" y="1" width="110" height="30" rx="6" fill={color} />
      <rect x="1" y="13" width="110" height="6" fill="#f8fafc" opacity=".9" />
      <rect x="92" y="4" width="16" height="24" rx="3" fill="#0b1324" opacity=".75" />
      <rect x="22" y="6" width="22" height="20" rx="3" fill="#e2e8f0" />
      <rect x="56" y="6" width="22" height="20" rx="3" fill="#e2e8f0" />
      <rect x="109" y="4" width="3" height="5" rx="1" fill="#fff7d1" /><rect x="109" y="23" width="3" height="5" rx="1" fill="#fff7d1" />
      {brakes(0)}
    </>
  );
  if (kind === "cng") return (
    <>
      <path className={styles.beam} d="M50 12 96 2V30L50 20Z" />
      <path d="M3 5Q3 2 7 2H38Q49 5 49 16Q49 27 38 30H7Q3 30 3 27Z" fill={color} />
      <rect x="10" y="6" width="22" height="20" rx="6" fill="#111827" />
      <path d="M36 9Q43 16 36 23" stroke="#0b1324" strokeWidth="2.5" fill="none" opacity=".6" />
      <circle cx="47" cy="16" r="2.4" fill="#fff7d1" />
      {brakes(1)}
    </>
  );
  if (kind === "rickshaw") return (
    <>
      <rect x="6" y="0" width="10" height="4" rx="2" fill="#1f2937" /><rect x="6" y="28" width="10" height="4" rx="2" fill="#1f2937" />
      <rect x="40" y="14" width="6" height="4" rx="2" fill="#1f2937" />
      <path d="M3 7Q3 3 8 3H22Q27 3 27 9V23Q27 29 22 29H8Q3 29 3 25Z" fill={color} />
      <path d="M7 8H23M7 13H23M7 19H23M7 24H23" stroke="#fde047" strokeWidth="1.6" />
      <path d="M27 14H39M27 18H39" stroke="#64748b" strokeWidth="2" />
      <circle cx="35" cy="16" r="5" fill="#7c3f1d" />
      <circle cx="35" cy="16" r="3" fill="#0b1324" opacity=".55" />
      {brakes(2)}
    </>
  );
  return (
    <>
      <path className={styles.beam} d="M64 9 110 -1V33L64 23Z" />
      <rect x="2" y="3" width="58" height="26" rx="8" fill={color} />
      <rect x="36" y="7" width="14" height="18" rx="3" fill="#0b1324" opacity=".72" />
      <rect x="10" y="7" width="9" height="18" rx="3" fill="#0b1324" opacity=".48" />
      <rect x="59" y="6" width="4" height="5" rx="1.5" fill="#fff7d1" />
      <rect x="59" y="21" width="4" height="5" rx="1.5" fill="#fff7d1" />
      {brakes(0)}
    </>
  );
}

const CarSvg = ({ v, west, ref }: { v: Vehicle; west?: boolean; ref: (el: SVGSVGElement | null) => void }) => {
  const L = SPEC[v.kind].L;
  return (
    <svg ref={ref} className={styles.sceneCar} data-lane={west ? "west" : "east"} data-kind={v.kind} viewBox={`0 0 ${L} 32`} width={L} height="32" aria-hidden="true">
      <g transform={west ? `matrix(-1 0 0 1 ${L} 0)` : undefined}><VehicleBody {...v} /></g>
    </svg>
  );
};

/** Short police-whistle trill, synthesised (no audio file). */
function whistle(ms = 450) {
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    const osc = ctx.createOscillator(), lfo = ctx.createOscillator(), depth = ctx.createGain(), gain = ctx.createGain();
    osc.frequency.value = 2900; lfo.frequency.value = 32; depth.gain.value = 140;
    lfo.connect(depth).connect(osc.frequency); osc.connect(gain).connect(ctx.destination);
    const t = ctx.currentTime, d = ms / 1000;
    gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(0.07, t + 0.03);
    gain.gain.setValueAtTime(0.07, t + d - 0.06); gain.gain.linearRampToValueAtTime(0, t + d);
    osc.start(t); lfo.start(t); osc.stop(t + d); lfo.stop(t + d);
    osc.onended = () => ctx.close();
  } catch {}
}

/** Cartoon traffic policeman: white gloves, hi-vis vest, cap and a proud moustache. Poses come from CSS via data-mood. */
function Cop() {
  return (
    <svg viewBox="0 0 80 130" width="92" height="150" aria-hidden="true">
      <ellipse cx="40" cy="126" rx="19" ry="3.5" fill="rgb(0 0 0 / .28)" />
      <g className={styles.copAll}>
        <g className={styles.copLegL}><rect x="31" y="82" width="8" height="38" rx="3" fill="#1e293b" /><ellipse cx="34" cy="121" rx="6.5" ry="3.2" fill="#0b0f19" /></g>
        <g className={styles.copLegR}><rect x="41" y="82" width="8" height="38" rx="3" fill="#1e293b" /><ellipse cx="46" cy="121" rx="6.5" ry="3.2" fill="#0b0f19" /></g>
        <g className={styles.copBody}>
          <rect x="26" y="46" width="28" height="40" rx="7" fill="#f8fafc" />
          <path d="M27 50 L37 48 L40 62 L43 48 L53 50 L53 83 L27 83 Z" fill="#c6f432" />
          <rect x="27" y="66" width="26" height="3" fill="#e2e8f0" />
          <rect x="27" y="74" width="26" height="3" fill="#e2e8f0" />
          <rect x="26" y="82" width="28" height="4.5" rx="1" fill="#0f172a" />
          <rect x="37.5" y="82.5" width="5" height="3.5" rx="1" fill="#f5b301" />
          <circle cx="47" cy="56" r="2.6" fill="#f5b301" />
        </g>
        <g className={styles.copArmL}>
          <rect x="23" y="49" width="7.5" height="30" rx="3.5" fill="#f8fafc" />
          <circle cx="26.7" cy="81" r="5" fill="#fff" stroke="#cbd5e1" strokeWidth="1.2" />
          <g className={styles.copTea}>
            <path className={styles.teaSteam} d="M24 70q-2-3 0-6M28 70q-2-3 0-6" stroke="#e2e8f0" strokeWidth="1.2" fill="none" strokeLinecap="round" />
            <path d="M21 73h11l-1.5 9h-8z" fill="#fff" stroke="#cbd5e1" strokeWidth=".8" />
            <path d="M21.6 74.5h9.8" stroke="#9a5b2e" strokeWidth="2" />
            <path d="M32 75.5q3 .5 1.5 4-1 1.5-2.4 1" stroke="#cbd5e1" strokeWidth="1.2" fill="none" />
          </g>
          <g className={styles.copPad}><rect x="17" y="80" width="15" height="18" rx="1.5" fill="#fefce8" stroke="#a16207" strokeWidth="1" /><path d="M19.5 85h10M19.5 89h10M19.5 93h7" stroke="#94a3b8" strokeWidth="1" /></g>
        </g>
        <g className={styles.copArmR}>
          <rect x="49.5" y="49" width="7.5" height="30" rx="3.5" fill="#f8fafc" />
          <circle cx="53.3" cy="81" r="5" fill="#fff" stroke="#cbd5e1" strokeWidth="1.2" />
        </g>
        <rect x="36" y="40" width="8" height="8" fill="#b9794d" />
        <g className={styles.copHead}>
          <circle cx="27.5" cy="31" r="3" fill="#b9794d" />
          <circle cx="52.5" cy="31" r="3" fill="#b9794d" />
          <circle cx="40" cy="30" r="13" fill="#c68a5b" />
          <circle className={styles.copCheeks} cx="32.5" cy="34" r="3.2" fill="#ef4444" />
          <circle className={styles.copCheeks} cx="47.5" cy="34" r="3.2" fill="#ef4444" />
          <g className={styles.copEyes}>
            <circle cx="35" cy="29" r="3" fill="#fff" /><circle cx="45" cy="29" r="3" fill="#fff" />
            <g className={styles.copPupils}><circle cx="35" cy="29.3" r="1.7" fill="#0b1324" /><circle cx="45" cy="29.3" r="1.7" fill="#0b1324" /></g>
          </g>
          <path className={styles.copBrowL} d="M32 25.2h6" stroke="#1f2937" strokeWidth="1.7" strokeLinecap="round" />
          <path className={styles.copBrowR} d="M42 25.2h6" stroke="#1f2937" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M33 34.6q3.5-2.6 7 0q3.5-2.6 7 0q-3.5 2.4-7 .6q-3.5 1.8-7-.6z" fill="#1f2937" />
          <path className={styles.copMouthSmile} d="M37 38.2q3 2.4 6 0" stroke="#7c2d12" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          <ellipse className={styles.copMouthO} cx="40" cy="38.6" rx="2" ry="2.3" fill="#7c2d12" />
          <path className={styles.copMouthAngry} d="M36.5 39.4q3.5-2.4 7 0" stroke="#7c2d12" strokeWidth="1.6" fill="none" strokeLinecap="round" />
          <g className={styles.copWhistle}>
            <rect x="40.5" y="37" width="8" height="3.4" rx="1.5" fill="#cbd5e1" />
            <path className={styles.copSound} d="M51 34q2 3 0 6M54 32.5q3 4.5 0 9" stroke="#f8fafc" strokeWidth="1.3" fill="none" strokeLinecap="round" />
          </g>
          <path d="M26 22Q40 5 54 22Z" fill="#f8fafc" />
          <rect x="26.5" y="19.5" width="27" height="4.2" fill="#0b1324" />
          <ellipse cx="41" cy="24" rx="15" ry="2.8" fill="#0b1324" />
          <circle cx="40" cy="14.5" r="3" fill="#f5b301" />
        </g>
        <g className={styles.copNote}>
          <rect x="60" y="64" width="19" height="11" rx="1.5" fill="#86efac" stroke="#15803d" strokeWidth="1" />
          <text x="69.5" y="72.5" textAnchor="middle" fontSize="8" fontWeight="700" fill="#14532d">৳</text>
        </g>
        <g className={styles.copSteam}>
          <circle cx="28" cy="10" r="3.5" fill="#cbd5e1" /><circle cx="52" cy="10" r="3.5" fill="#cbd5e1" />
        </g>
      </g>
    </svg>
  );
}

/**
 * The whole traffic-light lesson in one scene: a signal on the pavement (tap its lamps),
 * cars that obey it, a pedestrian who crosses on red, and a traffic policeman who reacts.
 */
export function TrafficScene({ items, hint, lang }: Props) {
  const say = SAY[lang];
  const [on, setOn] = useState<Light>("red");
  // Always cycles on its own; a tap just jumps to that light (it then runs its full time)
  const [auto, setAuto] = useState(true);
  const [nonce, setNonce] = useState(0);
  const [visible, setVisible] = useState(false);
  const [override, setOverride] = useState<{ mood: Mood; text: string } | null>(null);
  const [bubble, setBubble] = useState<{ text: string; key: number } | null>(null);

  const lightRef = useRef<Light>("red");
  const sceneRef = useRef<HTMLDivElement>(null);
  const walkerRef = useRef<HTMLDivElement>(null);
  const east = useRef<Car[]>(EAST.map(newCar));
  const west = useRef<Car[]>(WEST.map(newCar));
  const copRef = useRef<HTMLButtonElement>(null);
  const [sound, setSound] = useState(false);
  const soundRef = useRef(false);
  const proudRed = useRef(false);
  const overrideTimer = useRef(0);
  const chainTimer = useRef(0);
  const lastAngry = useRef(0);
  const lastSilly = useRef(0);
  const taps = useRef<number[]>([]);

  lightRef.current = on;
  const mood: Mood = override?.mood ?? BASE[on];

  const act = useCallback((m: Mood, text: string, ms: number) => {
    clearTimeout(overrideTimer.current);
    clearTimeout(chainTimer.current);
    setOverride({ mood: m, text });
    overrideTimer.current = window.setTimeout(() => setOverride(null), ms);
  }, []);

  useEffect(() => {
    soundRef.current = sound;
    try { localStorage.setItem("rr-sound", sound ? "1" : "0"); } catch {}
  }, [sound]);
  useEffect(() => { try { setSound(localStorage.getItem("rr-sound") === "1"); } catch {} }, []);

  // Whistle when the light turns red (only if the visitor switched sound on)
  useEffect(() => { if (on === "red" && soundRef.current && visible) whistle(380); proudRed.current = false; }, [on, visible]);

  // Speech bubble on every change of mood
  const sayText = override?.text ?? say[BASE[on] as "stop" | "caution" | "go"];
  useEffect(() => {
    if (!visible) return;
    const key = Date.now();
    setBubble({ text: sayText, key });
    const id = setTimeout(() => setBubble((b) => (b?.key === key ? null : b)), 2200);
    return () => clearTimeout(id);
  }, [sayText, visible]);

  // Reduced motion: no auto cycle
  useEffect(() => { if (matchMedia("(prefers-reduced-motion: reduce)").matches) setAuto(false); }, []);

  // Light cycle (only while the scene is on screen)
  useEffect(() => {
    if (!auto || !visible) return;
    const id = setTimeout(() => setOn((l) => NEXT[l]), DURATION[on]);
    return () => clearTimeout(id);
  }, [auto, visible, on, nonce]);

  // Now and then on green, the policeman gets bored
  useEffect(() => {
    if (!visible) return;
    const id = setInterval(() => {
      const now = Date.now();
      if (lightRef.current !== "green" || now - lastSilly.current < 9000) return;
      lastSilly.current = now;
      setOverride((cur) => {
        if (cur) return cur;
        const pool: Mood[] = ["dance", "walk", "walk", "yawn", "salute", "tea", "tea"];
        const pick = pool[Math.floor(Math.random() * pool.length)] as "dance" | "walk" | "yawn" | "salute" | "tea";
        clearTimeout(overrideTimer.current);
        overrideTimer.current = window.setTimeout(() => setOverride(null), pick === "walk" ? 3400 : pick === "tea" ? 3600 : 2600);
        return { mood: pick, text: say[pick] };
      });
    }, 1000);
    return () => clearInterval(id);
  }, [visible, say]);

  const choose = (l: Light) => { setOn(l); setNonce((n) => n + 1); setOverride(null); };

  const tapCop = () => {
    const now = Date.now();
    taps.current = [...taps.current.filter((t) => now - t < 1600), now];
    if (taps.current.length >= 3) { taps.current = []; act("angry", say.spam, 1900); if (soundRef.current) whistle(700); return; }
    const options: Mood[] = ["dance", "jump", "spin", "laugh", "salute", "flex", "tea"];
    let m = options[Math.floor(Math.random() * options.length)];
    if (m === override?.mood) m = options[(options.indexOf(m) + 1) % options.length];
    act(m, say[m as "dance"], m === "jump" ? 1000 : 1800);
    if (soundRef.current && (m === "salute" || m === "jump")) whistle(220);
  };

  // Traffic simulation
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = scene.clientWidth;
    const geo = () => {
      const cx = Math.round(W * 0.64);
      return {
        cx,
        cruise: Math.min(150, Math.max(70, W / 8)),
        stop: { east: cx - 32, west: W - cx - 32 },
        zebra: { east: [cx - 20, cx + 20], west: [W - cx - 20, W - cx + 20] },
      };
    };
    let G = geo();
    scene.style.setProperty("--cx", `${G.cx}px`);
    const seed = (cars: Car[]) => {
      let s = W * 0.85;
      for (const c of cars) { c.s = s; c.v = G.cruise * c.k * 0.7; s -= c.L + Math.max(GAP + 20, W * 0.22); }
    };
    seed(east.current); seed(west.current);
    const walker = { active: false, t0: 0, last: -1e9 };

    const draw = () => {
      for (const c of east.current) if (c.el) c.el.style.transform = `translate3d(${c.s}px,0,0)`;
      for (const c of west.current) if (c.el) c.el.style.transform = `translate3d(${W - c.s - c.L}px,0,0)`;
    };
    /** Zebra is safe to step onto: nothing between the stop line and the far side, and nobody too fast to stop. */
    const zebraSafe = (cars: Car[], stopFront: number, [, zEnd]: number[]) => cars.every((c) => {
      const front = c.s + c.L;
      if (front > stopFront + 1) return c.s >= zEnd; // past the line: must already be beyond the zebra
      return c.v < 1 || stopFront - front >= (c.v * c.v) / (2 * 320) + 4; // waiting, or able to stop in time
    });

    const stepLane = (cars: Car[], stopFront: number, zStart: number, dt: number, blocked: boolean, walking: boolean) => {
      const order = [...cars].sort((x, y) => y.s - x.s);
      order.forEach((c, i) => {
        const front = c.s + c.L;
        const leader = order[i - 1];
        let room = leader ? leader.s - front - GAP : Infinity;
        const toLine = stopFront - front;
        const canStop = toLine >= (c.v * c.v) / (2 * 320) - 2;
        // A rule-breaker ignores the light — but even he stops for a pedestrian
        const mustStop = c.rogue ? walking : blocked;
        if (mustStop && toLine >= -0.5 && canStop) room = Math.min(room, toLine);
        if (c.rogue && toLine < -c.L) c.rogue = false;
        // Past the line but short of the zebra while someone is crossing → wait at the zebra
        if (walking && toLine < -0.5 && front <= zStart) room = Math.min(room, zStart - front - 1);
        const target = Math.min(G.cruise * c.k, Math.sqrt(2 * 260 * Math.max(0, room - 1)));
        const dv = target - c.v;
        c.v = Math.max(0, c.v + Math.max(-640 * dt, Math.min(150 * dt, dv)));
        c.s += c.v * dt;
        // Ran the red light → the policeman is not amused
        if (lightRef.current === "red" && front < stopFront && c.s + c.L >= stopFront && performance.now() - lastAngry.current > 4500) {
          lastAngry.current = performance.now();
          const S = SAY[lang];
          act("angry", [S.red, S.red2, S.red3][Math.floor(Math.random() * 3)], 1800);
          if (soundRef.current) whistle(750);
          chainTimer.current = window.setTimeout(() => {
            if (Math.random() < 0.4) {
              // Shouts a silly fine, then owns up that it's a joke
              act("ticket", S.bigFine, 2000);
              chainTimer.current = window.setTimeout(() => act("laugh", S.joke, 2600), 2000);
              return;
            }
            act("ticket", S.ticket, 2200);
            // Sometimes the driver tries to slip him money — he refuses
            if (Math.random() < 0.5) chainTimer.current = window.setTimeout(() => act("refuse", S.refuse, 2600), 2200);
          }, 1800);
        }
        c.el?.classList.toggle(styles.braking, dv < -4 * dt * 60 || (c.v < 3 && room < 40));
      });
      for (const c of cars) {
        if (c.s > W + 20) {
          const last = Math.min(...cars.map((x) => x.s));
          c.s = Math.min(-c.L - 20, last - c.L - 40 - Math.random() * 140);
          c.v = G.cruise * c.k * 0.85;
        }
      }
    };

    let raf = 0, prev = 0, running = false;
    let prevLight: Light = lightRef.current;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000 || 0);
      prev = now;
      const l = lightRef.current;
      if (!walker.active && l === "red" && now - walker.last > 4200
        && zebraSafe(east.current, G.stop.east, G.zebra.east) && zebraSafe(west.current, G.stop.west, G.zebra.west)
        && ![...east.current, ...west.current].some((c) => c.rogue)) {
        walker.active = true; walker.t0 = now; walker.last = now;
      }
      let p = 0;
      if (walker.active) { p = (now - walker.t0) / CROSS_MS; if (p >= 1) { walker.active = false; p = 1; } }
      const w = walkerRef.current;
      if (w) {
        w.style.transform = `translate3d(0,${(p * 112).toFixed(2)}px,0)`;
        w.style.opacity = walker.active ? "1" : "0";
        w.dataset.walking = walker.active ? "1" : "";
      }
      // Now and then, someone tries to beat the red light
      if (l === "red" && prevLight !== "red" && Math.random() < 0.5) {
        const cands = [
          ...east.current.map((c) => ({ c, d: G.stop.east - c.s - c.L })),
          ...west.current.map((c) => ({ c, d: G.stop.west - c.s - c.L })),
        ].filter((x) => x.d > 30 && x.d < 320 && x.c.v > 15 && x.c.k >= 0.85);
        if (cands.length) cands[Math.floor(Math.random() * cands.length)].c.rogue = true;
      }
      prevLight = l;
      const blocked = l !== "green" || walker.active;
      stepLane(east.current, G.stop.east, G.zebra.east[0], dt, blocked, walker.active);
      stepLane(west.current, G.stop.west, G.zebra.west[0], dt, blocked, walker.active);
      draw();

      // The policeman's eyes follow the nearest moving vehicle
      const copX = G.cx - 140;
      let best = Infinity, look = 0;
      for (const c of east.current) if (c.v > 5) { const dx = c.s + c.L / 2 - copX; if (Math.abs(dx) < Math.abs(best)) best = dx; }
      for (const c of west.current) if (c.v > 5) { const dx = W - c.s - c.L / 2 - copX; if (Math.abs(dx) < Math.abs(best)) best = dx; }
      if (best !== Infinity) look = Math.max(-1, Math.min(1, best / 160));
      copRef.current?.style.setProperty("--look", look.toFixed(2));

      // Everyone waiting nicely at the red light while someone crosses → praise
      if (l === "red" && walker.active && !proudRed.current && p > 0.35) {
        const stoppedAll = [...east.current, ...west.current].every((c) => c.v < 2 || c.s > W * 0.5 + 200);
        if (stoppedAll) { proudRed.current = true; act("proud", SAY[lang].proud, 2000); }
      }
      if (running) raf = requestAnimationFrame(frame);
    };
    const start = () => { if (running || reduce) return; running = true; prev = performance.now(); raf = requestAnimationFrame(frame); };
    const stop = () => { running = false; cancelAnimationFrame(raf); };

    if (reduce) {
      for (const cars of [east.current, west.current]) {
        let front = cars === east.current ? G.stop.east : G.stop.west;
        for (const c of cars) { c.s = front - c.L; front = c.s - GAP; }
      }
    }
    draw();
    scene.dataset.ready = "1";

    const io = new IntersectionObserver(([e]) => { setVisible(e.isIntersecting); if (e.isIntersecting && !document.hidden) start(); else stop(); });
    io.observe(scene);
    const onVis = () => { if (document.hidden) stop(); else if (scene.getBoundingClientRect().bottom > 0 && scene.getBoundingClientRect().top < innerHeight) start(); };
    document.addEventListener("visibilitychange", onVis);
    const ro = new ResizeObserver(() => {
      const nw = scene.clientWidth;
      if (Math.abs(nw - W) < 2) return;
      W = nw; G = geo(); scene.style.setProperty("--cx", `${G.cx}px`);
      seed(east.current); seed(west.current); draw();
    });
    ro.observe(scene);
    return () => { stop(); io.disconnect(); ro.disconnect(); document.removeEventListener("visibilitychange", onVis); clearTimeout(overrideTimer.current); };
  }, [act, lang]);

  return (
    <div className={styles.tsWrap}>
      <div ref={sceneRef} className={styles.tscene} data-light={on}>
        <div className={styles.tsTrees} aria-hidden="true"><i /><i /><i /></div>
        <div className={styles.tsLamps} aria-hidden="true"><i /><i /></div>
        <button type="button" className={styles.tsSound} aria-pressed={sound} onClick={() => { setSound((x) => !x); if (!sound) whistle(260); }} aria-label={sound ? say.soundOn : say.soundOff} title={sound ? say.soundOn : say.soundOff}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M11 5 6 9H2v6h4l5 4z" fill="currentColor" />
            {sound ? <path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" /> : <path d="m22 9-6 6M16 9l6 6" />}
          </svg>
        </button>
        <div className={styles.tsWalkTop} />
        <div className={styles.sceneRoad}>
          <div className={styles.sceneZebra} />
          <div className={`${styles.sceneStop} ${styles.sceneStopEast}`} />
          <div className={`${styles.sceneStop} ${styles.sceneStopWest}`} />
          <div className={styles.sceneLaneEast}>
            {EAST.map((v, i) => <CarSvg key={i} v={v} ref={(el) => { east.current[i].el = el; }} />)}
          </div>
          <div className={styles.sceneLaneWest}>
            {WEST.map((v, i) => <CarSvg key={i} v={v} west ref={(el) => { west.current[i].el = el; }} />)}
          </div>
        </div>
        <div className={styles.tsWalkBottom} />

        {/* The signal itself — its lamps are buttons */}
        <div className={styles.tsSignal}>
          <div className={styles.tsSignalHead} role="group" aria-label={hint}>
            {ORDER.map((l) => (
              <button key={l} type="button" data-lamp={l} aria-pressed={on === l} onClick={() => choose(l)}>
                <span className="sr-only">{items[l].name}</span>
              </button>
            ))}
          </div>
          <span className={styles.tsSignalPole} />
        </div>

        <button ref={copRef} type="button" className={styles.cop} data-mood={mood} onClick={tapCop} aria-label={say.cop}>
          <Cop />
        </button>
        {bubble && <p key={bubble.key} className={styles.copBubble} data-mood={mood} aria-live="polite">{bubble.text}</p>}

        <div ref={walkerRef} className={styles.sceneWalker} aria-hidden="true">
          <svg viewBox="0 0 16 28" width="16" height="28">
            <circle cx="8" cy="4" r="3.4" fill="#f8fafc" />
            <path d="M8 8v9" stroke="#f8fafc" strokeWidth="3.2" strokeLinecap="round" />
            <path className={styles.armA} d="M8 10l-4.5 5" stroke="#f8fafc" strokeWidth="2.4" strokeLinecap="round" />
            <path className={styles.armB} d="M8 10l4.5 5" stroke="#f8fafc" strokeWidth="2.4" strokeLinecap="round" />
            <path className={styles.legA} d="M8 17l-4 9" stroke="#f8fafc" strokeWidth="2.8" strokeLinecap="round" />
            <path className={styles.legB} d="M8 17l4 9" stroke="#f8fafc" strokeWidth="2.8" strokeLinecap="round" />
          </svg>
        </div>
      </div>

      <div className={styles.tsLegend} role="group" aria-label={hint}>
        {ORDER.map((l) => (
          <button key={l} type="button" data-light={l} aria-pressed={on === l} onClick={() => choose(l)}>
            <span className={styles.legendLamp} aria-hidden="true" />
            <span className={styles.legendText}>
              <b>{items[l].name}</b>
              <span>{items[l].meaning}</span>
            </span>
            {on === l && auto && visible && (
              <span key={`${on}-${nonce}`} className={styles.legendTimer} style={{ animationDuration: `${DURATION[l]}ms` }} aria-hidden="true" />
            )}
          </button>
        ))}
        <p key={on} className={styles.legendNow} data-light={on} aria-hidden="true">
          <b>{items[on].name}:</b> {items[on].meaning}
          {auto && visible && <span key={`${on}-${nonce}`} className={styles.legendTimer} style={{ animationDuration: `${DURATION[on]}ms` }} />}
        </p>
      </div>
    </div>
  );
}
