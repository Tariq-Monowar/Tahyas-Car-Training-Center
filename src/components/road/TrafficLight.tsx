"use client";

import { useEffect, useRef, useState } from "react";
import { TrafficLightSvg } from "./Signs";
import styles from "./Road.module.css";

type Light = "red" | "yellow" | "green";
type Props = {
  items: Record<Light, { name: string; meaning: string }>;
  hint: string;
  /** Shown to resume the automatic cycle after the visitor picked a light. */
  playLabel?: string;
};

const ORDER: Light[] = ["red", "yellow", "green"];
// Bangladesh sequence: red → green → yellow → red
const NEXT: Record<Light, Light> = { red: "green", green: "yellow", yellow: "red" };
const DURATION: Record<Light, number> = { red: 4000, green: 4000, yellow: 1800 };

/** Cycles on its own while on screen; tapping a lamp stops it on that light. */
export function TrafficLight({ items, hint, playLabel }: Props) {
  const [on, setOn] = useState<Light>("red");
  const [auto, setAuto] = useState(true);
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setAuto(false); return; }
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const running = auto && visible;
  useEffect(() => {
    if (!running) return;
    const id = setTimeout(() => setOn((l) => NEXT[l]), DURATION[on]);
    return () => clearTimeout(id);
  }, [running, on]);

  const choose = (l: Light) => { setAuto(false); setOn(l); };

  return (
    <div ref={ref} className={styles.light} data-on={on}>
      <div className={styles.lightPole}>
        <TrafficLightSvg on={on} size={190} />
        <div className={styles.lampButtons} role="group" aria-label={hint}>
          {ORDER.map((l) => (
            <button key={l} type="button" data-light={l} aria-pressed={on === l} onClick={() => choose(l)}>
              <span className="sr-only">{items[l].name}</span>
            </button>
          ))}
        </div>
      </div>
      <div className={styles.lightText}>
        <p className={styles.lightHint}>{hint}</p>
        <div className={styles.lightTabs}>
          {ORDER.map((l) => (
            <button key={l} type="button" data-light={l} aria-pressed={on === l} onClick={() => choose(l)}>
              {items[l].name}
            </button>
          ))}
          {!auto && playLabel && (
            <button type="button" className={styles.lightPlay} onClick={() => setAuto(true)}>▶ {playLabel}</button>
          )}
        </div>
        <p className={styles.lightMeaning} data-light={on} aria-live={auto ? "off" : "polite"}>
          <strong>{items[on].name}:</strong> {items[on].meaning}
          {running && <span key={on} className={styles.lightTimer} style={{ animationDuration: `${DURATION[on]}ms` }} />}
        </p>
      </div>
    </div>
  );
}
