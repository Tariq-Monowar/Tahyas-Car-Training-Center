"use client";

import { useEffect } from "react";

/**
 * One tiny observer for the whole page:
 *  • [data-reveal]  → adds .is-visible when scrolled into view (CSS does the animation)
 *  • [data-count]   → animates a number from 0 to its value (keeps Bengali/Latin digits)
 */
const BN = "০১২৩৪৫৬৭৮৯";

function animateCount(el: HTMLElement) {
  const target = Number(el.dataset.count);
  const bn = el.dataset.lang === "bn";
  const format = (n: number) => {
    const s = Math.round(n).toLocaleString("en-IN");
    return bn ? s.replace(/\d/g, (d) => BN[Number(d)]) : s;
  };
  const start = performance.now();
  const dur = 1400;
  const step = (now: number) => {
    const p = Math.min((now - start) / dur, 1);
    el.textContent = format(target * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

export function MotionObserver() {
  useEffect(() => {
    const SELECTOR = "[data-reveal], [data-count]";
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("lite");
    const showNow = (el: HTMLElement) => el.classList.add("is-visible");

    const io = reduce || !("IntersectionObserver" in window)
      ? null
      : new IntersectionObserver(
          (entries) => {
            for (const e of entries) {
              if (!e.isIntersecting) continue;
              const el = e.target as HTMLElement;
              showNow(el);
              if (el.dataset.count) animateCount(el);
              io!.unobserve(el);
            }
          },
          { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
        );

    const watched = new WeakSet<Element>();
    const track = (root: ParentNode) => {
      const found = root instanceof HTMLElement && root.matches(SELECTOR)
        ? [root, ...root.querySelectorAll<HTMLElement>(SELECTOR)]
        : [...root.querySelectorAll<HTMLElement>(SELECTOR)];
      for (const el of found) {
        if (watched.has(el) || el.classList.contains("is-visible")) continue;
        watched.add(el);
        if (io) io.observe(el);
        else showNow(el);
      }
    };
    track(document);

    // Pages swapped in without a reload (bottom nav, links) add new [data-reveal] content later
    const mo = new MutationObserver((records) => {
      for (const r of records) r.addedNodes.forEach((n) => { if (n instanceof HTMLElement) track(n); });
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => { mo.disconnect(); io?.disconnect(); };
  }, []);
  return null;
}
