"use client";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/i18n";
import styles from "./BottomNav.module.css";

const svg = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

const IconHome = () => (
  <svg {...svg}><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" /></svg>
);
const IconCourses = () => (
  <svg {...svg}><path d="M22 10 12 5 2 10l10 5 10-5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" /></svg>
);
const IconApply = () => (
  <svg {...svg}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M12 12v6M9 15h6" /></svg>
);
const IconLocation = () => (
  <svg {...svg}><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" /><circle cx="12" cy="9" r="2.5" /></svg>
);
const IconChat = () => (
  <svg {...svg}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /><path d="M8 10h.01M12 10h.01M16 10h.01" strokeWidth={2.6} /></svg>
);

const HOME = 0, COURSES = 1, APPLY = 2, LOCATION = 3, CHAT = 4;

const LABELS = {
  bn: ["হোম", "কোর্স", "আবেদন", "ঠিকানা", "চ্যাট"],
  en: ["Home", "Courses", "Enrol", "Location", "Chat"],
};

function itemsFor(lang: Lang) {
  const home = lang === "en" ? "/en" : "/";
  const hrefs = [home, `${home}#courses`, lang === "en" ? "/en/enroll" : "/enroll", `${home}#location`, undefined];
  const icons = [IconHome, IconCourses, IconApply, IconLocation, IconChat];
  return LABELS[lang].map((label, i) => ({ label, href: hrefs[i], Icon: icons[i] }));
}

// Matches the bubble slide duration in BottomNav.module.css (--dur)
const SLIDE_MS = 420;

// Tab chosen on the previous page; the next page's nav starts there instead of guessing from the URL
let pendingIndex: number | null = null;

const HASH_INDEX: Record<string, number> = { "#courses": COURSES, "#location": LOCATION };

export function BottomNav({ lang = "bn" }: { lang?: Lang }) {
  const items = itemsFor(lang);
  const pathname = usePathname();
  const router = useRouter();
  const isHome = pathname === "/" || pathname === "/en";
  const navTimer = useRef(0);
  const [active, setActive] = useState(-1);
  const [chatOpen, setChatOpen] = useState(false);
  // Transitions stay off until the bubble has been placed once, so it never flies in from the left
  const [ready, setReady] = useState(false);
  const lastShown = useRef(0);

  // Set once per page from the URL; after that only a tap moves the bubble (scrolling never does)
  useLayoutEffect(() => {
    if (pendingIndex !== null) {
      // Arrived via a tab: open the new page at its top (or its #section), not at the old page's scroll
      setActive(pendingIndex);
      pendingIndex = null;
      const target = location.hash ? document.getElementById(location.hash.slice(1)) : null;
      if (target) target.scrollIntoView({ behavior: "instant" });
      else window.scrollTo({ top: 0, behavior: "instant" });
    }
    else if (pathname.includes("/enroll")) setActive(APPLY);
    else if (isHome) setActive(HASH_INDEX[location.hash] ?? HOME);
    else setActive(-1);
    let r2 = 0;
    const r1 = requestAnimationFrame(() => { r2 = requestAnimationFrame(() => setReady(true)); });
    return () => { cancelAnimationFrame(r1); cancelAnimationFrame(r2); };
  }, [pathname, isHome]);

  // Pages the nav can jump to are fetched ahead so the switch after the slide is instant
  useEffect(() => {
    router.prefetch(lang === "en" ? "/en" : "/");
    router.prefetch(lang === "en" ? "/en/enroll" : "/enroll");
    return () => clearTimeout(navTimer.current);
  }, [router, lang]);

  /** Slide first, then move: same-page targets smooth-scroll, other pages swap client-side once the slide is done. */
  function go(e: React.MouseEvent<HTMLAnchorElement>, idx: number, href: string) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    setActive(idx);
    const [path, hash] = href.split("#");
    const samePage = (path || "/") === pathname;
    if (samePage) {
      const target = hash ? document.getElementById(hash) : null;
      if (target) target.scrollIntoView({ behavior: "smooth" });
      else window.scrollTo({ top: 0, behavior: "smooth" });
      history.replaceState(history.state, "", hash ? `#${hash}` : path);
      return;
    }
    clearTimeout(navTimer.current);
    navTimer.current = window.setTimeout(() => { pendingIndex = idx; router.push(href, { scroll: false }); }, SLIDE_MS);
  }

  useEffect(() => {
    const onClose = () => setChatOpen(false);
    window.addEventListener("chat-closed", onClose);
    return () => window.removeEventListener("chat-closed", onClose);
  }, []);

  const current = chatOpen ? CHAT : active;
  // When nothing is active, keep the bubble where it was so it shrinks in place instead of sliding left
  if (current >= 0) lastShown.current = current;

  return (
    <nav
      className={styles.nav}
      aria-label="Quick navigation"
      style={{ "--i": lastShown.current } as React.CSSProperties}
      data-has-active={current >= 0 || undefined}
      data-ready={ready || undefined}
    >
      <span className={styles.track} aria-hidden="true"><span className={styles.bubble} /></span>
      {items.map(({ label, href, Icon }, idx) => {
        const cls = `${styles.item} ${idx === current ? styles.activeItem : ""}`;
        const inner = (
          <>
            <span className={styles.icon}><Icon /></span>
            <span className={styles.label}>{label}</span>
          </>
        );
        if (!href) {
          return (
            <button
              key={label}
              type="button"
              className={cls}
              onClick={() => {
                setChatOpen(true);
                clearTimeout(navTimer.current);
                navTimer.current = window.setTimeout(() => window.dispatchEvent(new CustomEvent("open-chat")), SLIDE_MS);
              }}
            >
              {inner}
            </button>
          );
        }
        return (
          <a
            key={label}
            href={href}
            className={cls}
            aria-current={idx === current ? "page" : undefined}
            onClick={(e) => go(e, idx, href)}
          >
            {inner}
          </a>
        );
      })}
    </nav>
  );
}
