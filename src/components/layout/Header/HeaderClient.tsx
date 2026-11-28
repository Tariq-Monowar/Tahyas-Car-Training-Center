"use client";

import { Languages, LayoutDashboard, Menu, Moon, Phone, Sun, X } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/Icon";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import styles from "./Header.module.css";

/** Sticky header that gets a solid glass background once the page scrolls. */
export function HeaderShell({ className, children }: { className: string; children: React.ReactNode }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <header className={className} data-scrolled={scrolled || undefined}>
      {children}
    </header>
  );
}

/** Sun/moon toggle. The initial theme is set by the inline script in <head>. */
export function ThemeToggle({ label, className }: { label: string; className: string }) {
  const toggle = () => {
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    const apply = () => {
      root.dataset.theme = next;
      try { localStorage.setItem("theme", next); } catch {}
    };
    // Smooth crossfade where the View Transitions API exists; instant elsewhere
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
    if (doc.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) doc.startViewTransition(apply);
    else apply();
  };
  return (
    <button type="button" className={`${className} ${styles.theme}`} onClick={toggle} aria-label={label} title={label}>
      <Sun className={styles.sun} aria-hidden="true" />
      <Moon className={styles.moon} aria-hidden="true" />
    </button>
  );
}

/** BN ⇄ EN link that also remembers the choice. */
export function LangSwitch({ to, href, label, className }: { to: string; href: string; label: string; className: string }) {
  return (
    <a
      href={href}
      hrefLang={to}
      className={`${className} ${styles.lang}`}
      aria-label={label}
      title={label}
      onClick={() => { try { localStorage.setItem("lang", to); } catch {} }}
    >
      <Languages aria-hidden="true" />
      <span>{to === "en" ? "EN" : "বাং"}</span>
    </a>
  );
}

/* Professional SVG icons for each nav item (order matches nav array in copy.ts) */
const NAV_SVG_ICONS = [
  /* 0 Courses — graduation cap */
  <svg key="courses" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" width="18" height="18"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>,
  /* 1 Why us — award / star shield */
  <svg key="why" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" width="18" height="18"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>,
  /* 2 Road rules — traffic light */
  <svg key="road" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" width="18" height="18"><rect x="7" y="2" width="10" height="20" rx="2"/><circle cx="12" cy="7" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="17" r="1.5" fill="currentColor" stroke="none"/></svg>,
  /* 3 Licence — id card */
  <svg key="license" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" width="18" height="18"><rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="12" r="2"/><path d="M14 10h4M14 14h3"/></svg>,
  /* 4 Enrol — clipboard with pencil */
  <svg key="enroll" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" width="18" height="18"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M12 12v6M9 15h6"/></svg>,
  /* 5 FAQ — speech bubble with ? */
  <svg key="faq" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" width="18" height="18"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01"/></svg>,
  /* 6 Location — map pin */
  <svg key="loc" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" width="18" height="18"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/><circle cx="12" cy="9" r="2.5"/></svg>,
];

type MenuProps = {
  items: { href: string; label: string }[];
  menuLabel: string;
  closeLabel: string;
  className: string;
  lang: "bn" | "en";
};

/** Same page and same #section as the current URL. */
function isCurrent(href: string, path: string, hash: string) {
  const [p, h] = href.split("#");
  if ((p || path) !== path) return false;
  return h ? hash === `#${h}` : !hash;
}

/** Hamburger + bottom-sheet drawer (mobile) / slide-in (tablet+). Swipe-down closes on mobile. */
export function MobileMenu({ items, menuLabel, className, lang }: MenuProps) {
  const [open, setOpen] = useState(false);
  const [where, setWhere] = useState({ path: "", hash: "" });
  const [mounted, setMounted] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dragStartY = useRef<number | null>(null);
  const dragDelta = useRef(0);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    setWhere({ path: location.pathname, hash: location.hash });
    const html = document.documentElement;
    const prev = document.body.style.overflow;
    const prevHtml = html.style.overflow;
    document.body.style.overflow = "hidden";
    html.style.overflow = "hidden";
    // overflow:hidden doesn't stop finger scrolling on phones, so block touch-moves that would reach the page
    const panel = panelRef.current;
    const blockPageScroll = (e: TouchEvent) => {
      if (!panel || !panel.contains(e.target as Node)) { e.preventDefault(); return; }
      const listScrolls = panel.scrollHeight > panel.clientHeight + 1;
      if (!listScrolls || dragDelta.current > 0) e.preventDefault();
    };
    document.addEventListener("touchmove", blockPageScroll, { passive: false });
    panelRef.current?.querySelector<HTMLElement>("a,button")?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "Tab" && panelRef.current) {
        const f = panelRef.current.querySelectorAll<HTMLElement>("a,button");
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      html.style.overflow = prevHtml;
      document.removeEventListener("touchmove", blockPageScroll);
      document.removeEventListener("keydown", onKey);
      triggerRef.current?.focus({ preventScroll: true });
    };
  }, [open]);

  /* Swipe-down to dismiss (mobile bottom sheet) */
  function onTouchStart(e: React.TouchEvent) {
    dragStartY.current = e.touches[0].clientY;
    dragDelta.current = 0;
  }
  function onTouchMove(e: React.TouchEvent) {
    if (dragStartY.current === null) return;
    const dy = e.touches[0].clientY - dragStartY.current;
    // Only drag the sheet down when its own list is already at the top
    if (dy > 0 && panelRef.current && panelRef.current.scrollTop <= 0) {
      dragDelta.current = dy;
      panelRef.current.style.transform = `translateY(${dy}px)`;
      panelRef.current.style.transition = "none";
    }
  }
  function onTouchEnd() {
    if (panelRef.current) {
      panelRef.current.style.transform = "";
      panelRef.current.style.transition = "";
    }
    if (dragDelta.current > 80) setOpen(false);
    dragStartY.current = null;
    dragDelta.current = 0;
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={`${className} ${styles.burger}`}
        aria-label={menuLabel}
        aria-expanded={open}
        aria-controls="mobile-drawer"
        onClick={() => setOpen(true)}
      >
        <Menu aria-hidden="true" />
      </button>

      {mounted &&
        createPortal(
          <div className={styles.drawerRoot} data-open={open || undefined} aria-hidden={!open}>
            <div className={styles.backdrop} onClick={() => setOpen(false)} />
            <div
              ref={panelRef}
              id="mobile-drawer"
              className={styles.drawer}
              role="dialog"
              aria-modal="true"
              aria-label={menuLabel}
              inert={!open}
              onTouchStart={onTouchStart}
              onTouchMove={onTouchMove}
              onTouchEnd={onTouchEnd}
            >
              <div className={styles.drawerHandle} aria-hidden="true" />
              <nav className={styles.sheetGroup}>
                {items.map((i, idx) => (
                  <a
                    key={i.href}
                    href={i.href}
                    className={styles.row}
                    aria-current={isCurrent(i.href, where.path, where.hash) ? "page" : undefined}
                    onClick={() => setOpen(false)}
                    style={{ "--i": idx } as React.CSSProperties}
                  >
                    <span className={styles.rowIcon} aria-hidden="true">{NAV_SVG_ICONS[idx]}</span>
                    <span className={styles.rowLabel}>{i.label}</span>
                  </a>
                ))}
              </nav>
              <div className={styles.drawerActions}>
                <a
                  href="https://wa.me/8801320381356"
                  className={`${styles.drawerActionBtn} ${styles.drawerActionWa}`}
                  target="_blank" rel="noopener noreferrer"
                  onClick={() => setOpen(false)}
                >
                  <WhatsAppIcon size={20} aria-hidden="true" /> WhatsApp
                </a>
                <a
                  href="tel:+8801320381356"
                  className={`${styles.drawerActionBtn} ${styles.drawerActionCall}`}
                  onClick={() => setOpen(false)}
                >
                  <Phone aria-hidden="true" /> {lang === "bn" ? "কল করুন" : "Call"}
                </a>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

/**
 * "Admin" shortcut, shown only on the device where the admin is signed in.
 * Reads a localStorage mark (set by the panel) plus a readable flag cookie that expires/clears
 * with the session — no server request, so it costs nothing on the free plan.
 */
export function AdminSwitch({ label, className }: { label: string; className: string }) {
  const [on, setOn] = useState(false);
  const [tip, setTip] = useState(true);
  const [hover, setHover] = useState(false);
  const first = useRef(true);
  const wrap = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    try {
      const flag = document.cookie.split("; ").includes("tahyas_is_admin=1");
      if (!flag) localStorage.removeItem("tahyas-admin");
      const yes = flag && localStorage.getItem("tahyas-admin") === "1";
      setOn(yes);
    } catch {}
  }, []);
  // shown on every visit, then hides by itself — no button to press
  // stays while the pointer is on the button or the note; hovering the button brings it back
  useEffect(() => {
    if (!on) return;
    if (hover) { setTip(true); first.current = false; return; }
    const t = setTimeout(() => { setTip(false); first.current = false; }, first.current ? 6000 : 1500);
    return () => clearTimeout(t);
  }, [on, hover]);
  // a click/tap anywhere else closes it at once
  useEffect(() => {
    if (!on || !tip) return;
    const away = (e: PointerEvent) => { if (!wrap.current?.contains(e.target as Node)) { setTip(false); setHover(false); first.current = false; } };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [on, tip]);
  if (!on) return null;
  return (
    <span ref={wrap} className={styles.adminWrap} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <a href="/admin" className={`${className} ${styles.admin}`} aria-label={label}
        title="অ্যাডমিন প্যানেলে যান — এই বোতাম শুধু আপনি দেখছেন">
        <LayoutDashboard aria-hidden="true" />
        <span>{label}</span>
      </a>
      <span className={styles.adminTip} role="note" data-hide={!tip || undefined}>
        <b>এই বোতামটি শুধু আপনি দেখছেন</b>
        আপনি অ্যাডমিন হিসেবে লগইন আছেন, তাই এখান থেকে এক চাপে অ্যাডমিন প্যানেলে যেতে পারবেন। সাধারণ ভিজিটর বা ছাত্ররা এটি কখনো দেখবে না।
      </span>
    </span>
  );
}
