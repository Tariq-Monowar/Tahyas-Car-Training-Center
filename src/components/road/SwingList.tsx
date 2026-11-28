"use client";

import styles from "./Road.module.css";

/** A list whose sign cards sway like a sign on a pole when tapped (hover does it on desktop via CSS). */
export function SwingList({ className, children }: { className?: string; children: React.ReactNode }) {
  const swing = (e: React.PointerEvent<HTMLUListElement>) => {
    const card = (e.target as HTMLElement).closest("li");
    if (!card) return;
    card.classList.remove(styles.swing);
    void card.offsetWidth; // restart the animation on every tap
    card.classList.add(styles.swing);
  };
  return <ul className={className} onPointerDown={swing}>{children}</ul>;
}
