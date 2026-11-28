"use client";

import { useEffect, useRef } from "react";
import styles from "./Road.module.css";

/** Thin road under the header; a small car drives along it as the page is read. */
export function RoadProgress() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      ref.current?.style.setProperty("--p", p.toFixed(4));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => { removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
  }, []);

  return (
    <div ref={ref} className={styles.progress} aria-hidden="true">
      <span className={styles.progressDone} />
      <svg className={styles.progressCar} viewBox="0 0 40 20" width="30" height="15">
        <rect x="1" y="2" width="36" height="16" rx="5" fill="#f5b301" />
        <rect x="22" y="4.5" width="9" height="11" rx="2" fill="#0b1324" opacity=".8" />
        <rect x="6" y="4.5" width="6" height="11" rx="2" fill="#0b1324" opacity=".55" />
        <rect x="36" y="4" width="3" height="3" rx="1" fill="#fff7d1" />
        <rect x="36" y="13" width="3" height="3" rx="1" fill="#fff7d1" />
      </svg>
    </div>
  );
}
