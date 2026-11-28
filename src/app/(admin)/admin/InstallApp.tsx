"use client";
/**
 * "Install as an app" button for the admin panel.
 * - Android / desktop Chrome: shows the browser's own install prompt.
 * - iPhone / iPad (no install prompt exists on iOS): shows simple Bangla steps
 *   for Share → "Add to Home Screen".
 * Hidden once the panel is already running as an installed app.
 */
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Download, Share, SquarePlus, Check, X, Smartphone } from "lucide-react";
import styles from "./admin.module.css";

type PromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

export function InstallApp() {
  const [installed, setInstalled] = useState(true); // assume installed until checked → no flash
  const [prompt, setPrompt] = useState<PromptEvent | null>(null);
  const [open, setOpen] = useState(false);
  const [ios, setIos] = useState(false);
  const [iosChrome, setIosChrome] = useState(false);

  useEffect(() => {
    const nav = navigator as Navigator & { standalone?: boolean };
    const standalone = window.matchMedia("(display-mode: standalone)").matches || nav.standalone === true;
    setInstalled(standalone);
    const ua = navigator.userAgent;
    const isIos = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    setIos(isIos);
    setIosChrome(isIos && /CriOS|FxiOS|EdgiOS/.test(ua));
    const onPrompt = (e: Event) => { e.preventDefault(); setPrompt(e as PromptEvent); };
    const onInstalled = () => { setInstalled(true); setOpen(false); };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => { window.removeEventListener("beforeinstallprompt", onPrompt); window.removeEventListener("appinstalled", onInstalled); };
  }, []);

  if (installed) return null;

  async function click() {
    if (prompt) {
      await prompt.prompt();
      const { outcome } = await prompt.userChoice.catch(() => ({ outcome: "" }));
      if (outcome === "accepted") setInstalled(true);
      setPrompt(null);
      return;
    }
    setOpen(true);
  }

  return (
    <>
      <button className={`${styles.iconBtn} ${styles.installBtn}`} onClick={click} title="অ্যাপ হিসেবে ইনস্টল করুন" aria-label="অ্যাপ হিসেবে ইনস্টল করুন">
        <Download size={16} />
        <i className={styles.installDot} />
      </button>

      {/* portal: the top bar's backdrop blur would otherwise trap this fixed sheet inside the bar */}
      {open && createPortal(
        <div className={styles.layout} style={{ minHeight: 0 }}>
        <div className={styles.installOverlay} onClick={() => setOpen(false)}>
          <div className={styles.installSheet} role="dialog" aria-label="অ্যাপ ইনস্টল" onClick={(e) => e.stopPropagation()}>
            <button className={styles.installClose} onClick={() => setOpen(false)} aria-label="বন্ধ করুন"><X size={18} /></button>
            <div className={styles.installHead}>
              <span className={styles.installIcon}><Smartphone size={22} /></span>
              <div>
                <b>ফোনে অ্যাপ হিসেবে রাখুন</b>
                <p>হোম স্ক্রিন থেকে এক চাপে অ্যাডমিন প্যানেল খুলবে — আলাদা অ্যাপের মতো।</p>
              </div>
            </div>

            {ios ? (
              <ol className={styles.installSteps}>
                <li>
                  <span className={styles.stepNum}>১</span>
                  <span>
                    {iosChrome ? <>উপরে ঠিকানার পাশে <b>Share</b> বোতাম চাপুন</> : <>Safari-র নিচের বারে <b>Share</b> বোতাম চাপুন</>}
                    <em className={styles.stepIcon}><Share size={16} /></em>
                  </span>
                </li>
                <li>
                  <span className={styles.stepNum}>২</span>
                  <span>
                    একটু নিচে স্ক্রল করে <b>Add to Home Screen</b> চাপুন
                    <em className={styles.stepIcon}><SquarePlus size={16} /></em>
                  </span>
                </li>
                <li>
                  <span className={styles.stepNum}>৩</span>
                  <span>উপরে ডানদিকে <b>Add</b> চাপুন <em className={styles.stepIcon}><Check size={16} /></em></span>
                </li>
              </ol>
            ) : (
              <ol className={styles.installSteps}>
                <li>
                  <span className={styles.stepNum}>১</span>
                  <span>ব্রাউজারের <b>⋮ মেনু</b> খুলুন</span>
                </li>
                <li>
                  <span className={styles.stepNum}>২</span>
                  <span><b>Install app</b> বা <b>Add to Home screen</b> চাপুন</span>
                </li>
              </ol>
            )}

            <p className={styles.installNote}>
              ইনস্টলের পর হোম স্ক্রিনে <b>Tahyas Admin</b> আইকন আসবে।
              {ios ? " অ্যাপটা প্রথমবার খুলে একবার লগইন করুন — তারপর অনেক দিন লগইন থাকবে।" : " লগইন থাকবে, বারবার পাসওয়ার্ড লাগবে না।"}
            </p>
          </div>
        </div>
        </div>,
        document.body,
      )}
    </>
  );
}
