"use client";

import { useEffect, useState } from "react";
import { Check, Download, Link2 } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/Icon";
import { digits, type Lang } from "@/lib/i18n";
import styles from "./Road.module.css";

type Props = { lang: Lang; score: number; total: number; round: number; passed: boolean; badgeName: string };

const W = 1080, H = 1920; // 9:16 — fits WhatsApp / Facebook / Instagram status

const T = {
  bn: {
    brand: "তাহয়াস কার ট্রেনিং সেন্টার", quiz: "রোড সাইন চ্যালেঞ্জ", card: "DRIVER CARD · চালক পরিচয়",
    official: "আমি এখন অফিসিয়ালি", myIq: "আমার স্কোর", level: (r: string) => `লেভেল ${r}/৩`,
    score: "সঠিক", acc: "নির্ভুল", verified: "যাচাইকৃত", lvl: "লেভেল", nameTag: "নাম", nowOfficial: "এখন অফিসিয়ালি",
    vibe: ["সাইন দেখলেই চিনে ফেলি 🚦", "সিগন্যাল বুঝতে এক সেকেন্ডও লাগে না 😎", "রাস্তার সব সাইন আমার মুখস্থ 👑"],
    vibeFail: "পরের বার ফুল মার্ক্স, কথা দিলাম 🔥",
    dare: "তুমি কয়টা পারবে?", dareSub: "৩০ সেকেন্ডের চ্যালেঞ্জ",
    anon: "রোড চ্যাম্পিয়ন",
    pasteHint: "ছবি যাচ্ছে ✓ লেখাটা কপি হয়ে আছে — পোস্টে চেপে ধরে Paste করুন",
    instaHint: "ছবি সেভ হয়েছে ✓ ইনস্টাগ্রাম অ্যাপে স্টোরি/পোস্টে দিন — লেখা কপি করা আছে",
    share: "শেয়ার করুন", save: "ছবি সেভ", copy: "লিংক কপি", copied: "কপি হয়েছে",
    title: "স্ট্যাটাসে দাও — বন্ধুদের চ্যালেঞ্জ করো", nameLabel: "কার্ডে তোমার নাম (ঐচ্ছিক)", namePh: "যেমন: রিয়াদ",
    textPassed: (b: string, s: string, t: string) => `আমি এখন অফিসিয়ালি "${b}" 😎 রোড সাইন চ্যালেঞ্জে ${s}/${t}! তুমি কয়টা পারবে?`,
    textTry: (s: string, t: string) => `রোড সাইন চ্যালেঞ্জে আমি ${s}/${t} পেয়েছি — তুমি কি আমাকে হারাতে পারবে? 🔥`,
  },
  en: {
    brand: "Tahyas Car Training Center", quiz: "Road Sign Challenge", card: "DRIVER CARD",
    official: "Officially a", myIq: "My score", level: (r: string) => `Level ${r}/3`,
    score: "correct", acc: "accuracy", verified: "Verified", lvl: "Level", nameTag: "Name", nowOfficial: "is officially a",
    vibe: ["I spot every sign 🚦", "Signals? Easy mode 😎", "Every sign on the road? Memorised 👑"],
    vibeFail: "Full marks next time, promise 🔥",
    dare: "Can you beat this?", dareSub: "A 30-second challenge",
    anon: "Road Champion",
    pasteHint: "Picture attached ✓ The caption is copied — long-press and Paste it in your post",
    instaHint: "Image saved ✓ Post it from the Instagram app — the caption is copied",
    share: "Share", save: "Save image", copy: "Copy link", copied: "Copied",
    title: "Post it to your status — challenge your friends", nameLabel: "Your name on the card (optional)", namePh: "e.g. Riyad",
    textPassed: (b: string, s: string, t: string) => `Officially a "${b}" 😎 ${s}/${t} in the Road Sign Challenge! How many can you get?`,
    textTry: (s: string, t: string) => `I scored ${s}/${t} in the Road Sign Challenge — can you beat me? 🔥`,
  },
};

/* Metal of each medal (bronze, silver, gold) and a cool steel for "try again" */
type Metal = { ring: string[]; core: [string, string]; ink: string; glow: string; tint: string };
const METAL: Metal[] = [
  { ring: ["#6e3f1c", "#e8ad74", "#8c5428", "#f6c995", "#6e3f1c"], core: ["#3a2213", "#1a0f08"], ink: "#f0b37e", glow: "rgba(232,150,90,0.30)", tint: "#1a0f0a" },
  { ring: ["#5b6472", "#f8fafc", "#8d97a6", "#ffffff", "#5b6472"], core: ["#2a303a", "#12161c"], ink: "#e6ebf2", glow: "rgba(210,222,240,0.26)", tint: "#0d1118" },
  { ring: ["#7a5600", "#ffe08a", "#b07d00", "#fff3c4", "#7a5600"], core: ["#3a2a05", "#1a1203"], ink: "#ffd66b", glow: "rgba(255,200,70,0.32)", tint: "#151003" },
];
const STEEL: Metal = { ring: ["#334155", "#94a3b8", "#475569", "#cbd5e1", "#334155"], core: ["#1e293b", "#0f172a"], ink: "#cbd5e1", glow: "rgba(148,163,184,0.22)", tint: "#0b1020" };

const fontVar = (name: string, fallback: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;

/* Same medal as on the page, drawn from code so the card never depends on the DOM */
const MEDAL: Record<number, [string, string]> = { 1: ["#cd7f32", "#a0582a"], 2: ["#e2e8f0", "#94a3b8"], 3: ["#ffd75e", "#f5b301"] };
function medalImage(level: number, size: number): Promise<HTMLImageElement | null> {
  const [a, b] = MEDAL[level] ?? MEDAL[1];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 72" width="${size}" height="${Math.round(size * 1.125)}">
    <path d="M20 2h10l6 22H26zM34 2h10l-6 22H28z" fill="#1f5fbf"/><circle cx="32" cy="44" r="24" fill="${b}"/>
    <circle cx="32" cy="44" r="19" fill="${a}"/>
    <path d="M32 32l3.6 7.4 8.1 1.2-5.9 5.7 1.4 8.1L32 50.6l-7.2 3.8 1.4-8.1-5.9-5.7 8.1-1.2z" fill="#fff" opacity=".92"/></svg>`;
  return new Promise((ok) => { const img = new Image(); img.onload = () => ok(img); img.onerror = () => ok(null); img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); });
}

/** Draws the 1080×1920 story card in the browser, so Bangla text is shaped correctly. */
async function drawCard(p: Props, name: string, link: string): Promise<Blob> {
  const t = T[p.lang];
  const head = fontVar("--font-anek", "sans-serif");
  const body = fontVar("--font-hind", "sans-serif");
  const lvl = Math.max(1, Math.min(3, p.round));
  const m = p.passed ? METAL[lvl - 1] : STEEL;
  const s = digits(p.score, p.lang), tot = digits(p.total, p.lang);
  const pct = Math.round((p.score / p.total) * 100);
  const who = name.trim();
  const year = digits(new Date().getFullYear(), p.lang);
  const stats = [`${s}/${tot} ${t.score}`, `${digits(pct, p.lang)}% ${t.acc}`, ...(p.passed ? [`${t.lvl} ${digits(lvl, p.lang)}/${digits(3, p.lang)}`] : [])].join("   ·   ");
  const lead = who ? t.nowOfficial : p.passed ? t.official : t.myIq;
  const big = p.passed ? p.badgeName : `${s}/${tot}`;
  await Promise.all([
    document.fonts.load(`800 150px ${head}`, big + who + t.dare),
    document.fonts.load(`500 40px ${body}`, lead + stats + t.dareSub + t.quiz + t.brand + link + year),
  ]).catch(() => {});

  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d")!;
  let seed = 5 + lvl * 31;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const center = (text: string, y: number, font: (n: number) => string, size: number, fill: string | CanvasGradient, maxW = W - 180) => {
    let n = size; g.font = font(n);
    while (g.measureText(text).width > maxW && n > 18) { n -= 2; g.font = font(n); }
    g.textAlign = "center"; g.fillStyle = fill; g.fillText(text, W / 2, y);
  };

  /* ── background: near-black, faintly tinted by the metal, with fine grain ── */
  g.fillStyle = "#07080b"; g.fillRect(0, 0, W, H);
  const wash = g.createRadialGradient(W / 2, 760, 40, W / 2, 760, 1100);
  wash.addColorStop(0, m.tint); wash.addColorStop(1, "#07080b");
  g.fillStyle = wash; g.fillRect(0, 0, W, H);
  const glow = g.createRadialGradient(W / 2, 760, 120, W / 2, 760, 560);
  glow.addColorStop(0, m.glow); glow.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = glow; g.fillRect(0, 0, W, H);
  for (let k = 0; k < 16000; k++) { g.fillStyle = `rgba(255,255,255,${0.012 + rnd() * 0.03})`; g.fillRect(rnd() * W, rnd() * H, 1.5, 1.5); }

  /* ── top line ── */
  center(`${t.quiz}  ·  ${year}`, 170, (n) => `500 ${n}px ${body}`, 32, "rgba(255,255,255,0.55)");

  /* ── the medallion ── */
  const cx = W / 2, cy = 760, R = 270;
  // soft reflection under it
  const fl = g.createRadialGradient(cx, cy + R + 40, 10, cx, cy + R + 40, 300);
  fl.addColorStop(0, m.glow); fl.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = fl; g.fillRect(cx - 360, cy + R - 280, 720, 640);
  // metal ring
  const ring = g.createConicGradient(-Math.PI / 3, cx, cy);
  m.ring.forEach((col, i) => ring.addColorStop(i / (m.ring.length - 1), col));
  g.save(); g.shadowColor = "rgba(0,0,0,0.6)"; g.shadowBlur = 60; g.shadowOffsetY = 30;
  g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fillStyle = ring; g.fill(); g.restore();
  // fine milled edge
  g.strokeStyle = "rgba(0,0,0,0.25)"; g.lineWidth = 2;
  for (let a = 0; a < 180; a++) { const th = (a / 180) * Math.PI * 2; g.beginPath(); g.moveTo(cx + Math.cos(th) * (R - 10), cy + Math.sin(th) * (R - 10)); g.lineTo(cx + Math.cos(th) * (R - 2), cy + Math.sin(th) * (R - 2)); g.stroke(); }
  // inner face
  const face = g.createRadialGradient(cx - 60, cy - 80, 20, cx, cy, R - 34);
  face.addColorStop(0, m.core[0]); face.addColorStop(1, m.core[1]);
  g.beginPath(); g.arc(cx, cy, R - 34, 0, Math.PI * 2); g.fillStyle = face; g.fill();
  g.beginPath(); g.arc(cx, cy, R - 34, 0, Math.PI * 2); g.strokeStyle = ring; g.lineWidth = 4; g.stroke();
  g.beginPath(); g.arc(cx, cy, R - 58, 0, Math.PI * 2); g.strokeStyle = "rgba(255,255,255,0.10)"; g.lineWidth = 2; g.stroke();
  // engraved road vanishing to the horizon
  g.save();
  g.beginPath(); g.arc(cx, cy, R - 60, 0, Math.PI * 2); g.clip();
  const hy = cy - 20;
  g.fillStyle = ring; g.globalAlpha = 0.9;
  g.beginPath(); g.moveTo(cx - 8, hy); g.lineTo(cx + 8, hy); g.lineTo(cx + 170, cy + R); g.lineTo(cx - 170, cy + R); g.closePath(); g.fill();
  g.globalAlpha = 1; g.fillStyle = m.core[1];
  for (let k = 0; k < 5; k++) {
    const a = Math.pow(k / 5, 1.6), b = Math.pow((k + 0.45) / 5, 1.6);
    const y0 = hy + (cy + R - hy) * a, y1 = hy + (cy + R - hy) * b, w0 = 2 + 16 * a, w1 = 2 + 16 * b;
    g.beginPath(); g.moveTo(cx - w0 / 2, y0); g.lineTo(cx + w0 / 2, y0); g.lineTo(cx + w1 / 2, y1); g.lineTo(cx - w1 / 2, y1); g.fill();
  }
  g.restore();
  // stars = level reached (or the score for "try again")
  if (p.passed) {
    const star = (x: number, y: number, r: number, on: boolean) => {
      g.beginPath();
      for (let k = 0; k < 10; k++) { const rr = k % 2 ? r * 0.45 : r; const th = -Math.PI / 2 + (k * Math.PI) / 5; g.lineTo(x + Math.cos(th) * rr, y + Math.sin(th) * rr); }
      g.closePath(); g.fillStyle = on ? ring : "rgba(255,255,255,0.12)"; g.fill();
    };
    [-1, 0, 1].forEach((d, i) => star(cx + d * 70, cy - 120 + (d ? 14 : 0), d ? 26 : 34, i < lvl));
  } else {
    g.textAlign = "center"; g.fillStyle = m.ink; g.font = `800 96px ${head}`; g.fillText(`${s}/${tot}`, cx, cy - 70);
  }

  /* ── who + title ── */
  let y = 1200;
  if (who) { center(who, y, (n) => `700 ${n}px ${head}`, 64, "#ffffff"); y += 62; }
  center(lead, y, (n) => `500 ${n}px ${body}`, 38, "rgba(255,255,255,0.6)");
  y += 150;
  const tg = g.createLinearGradient(0, y - 130, 0, y);
  tg.addColorStop(0, "#ffffff"); tg.addColorStop(1, m.ink);
  center(big, y, (n) => `800 ${n}px ${head}`, 150, tg);
  y += 80;
  center(stats, y, (n) => `500 ${n}px ${body}`, 34, "rgba(255,255,255,0.7)");

  /* ── quiet call to action ── */
  g.fillStyle = m.ink; g.globalAlpha = 0.7; g.fillRect(W / 2 - 50, 1610, 100, 3); g.globalAlpha = 1;
  center(t.dare, 1700, (n) => `700 ${n}px ${head}`, 54, "#ffffff");
  center(`${t.dareSub}  →  ${link.replace(/^https?:\/\//, "")}`, 1760, (n) => `500 ${n}px ${body}`, 32, m.ink, W - 140);
  center(t.brand, 1860, (n) => `600 ${n}px ${body}`, 26, "rgba(255,255,255,0.4)");

  return new Promise((ok) => c.toBlob((b) => ok(b!), "image/png"));
}

export function QuizShare(props: Props) {
  const t = T[props.lang];
  const [blob, setBlob] = useState<Blob | null>(null);
  const [preview, setPreview] = useState("");
  const [copied, setCopied] = useState(false);
  const [url, setUrl] = useState("");
  const [name, setName] = useState("");
  useEffect(() => { try { setName(localStorage.getItem("rr-quiz-name") ?? ""); } catch {} }, []);

  const s = digits(props.score, props.lang), tot = digits(props.total, props.lang);
  const text = props.passed ? t.textPassed(props.badgeName, s, tot) : t.textTry(s, tot);

  useEffect(() => {
    // each badge has its own link, whose preview on Facebook/WhatsApp is the badge card
    const tier = props.passed ? props.round : 0;
    const link = `${location.origin}${props.lang === "bn" ? "/road-rules" : "/en/road-rules"}/badge/${tier}#quiz`;
    setUrl(link);
    let objectUrl = "";
    let alive = true;
    // short pause: lets the result medal reach the page, and waits for typing to stop
    const id = setTimeout(() => {
      drawCard(props, name, `${location.host}${props.lang === "bn" ? "/road-rules" : "/en/road-rules"}`).then((b) => {
        if (!alive) return;
        setBlob(b); objectUrl = URL.createObjectURL(b);
        setPreview((old) => { if (old) URL.revokeObjectURL(old); return objectUrl; });
      }).catch(() => {});
    }, 250);
    return () => { alive = false; clearTimeout(id); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.score, props.total, props.round, props.passed, props.lang, name]);
  const onName = (v: string) => { setName(v); try { localStorage.setItem("rr-quiz-name", v); } catch {} };

  const file = blob ? new File([blob], "tahyas-road-quiz.png", { type: "image/png" }) : null;
  const canNative = typeof navigator !== "undefined" && !!file && !!navigator.canShare?.({ files: [file] });

  const caption = `${text} ${url}`;
  const [hint, setHint] = useState("");
  const flash = (msg: string) => { setHint(msg); setTimeout(() => setHint(""), 4000); };
  const copyCaption = async () => { try { await navigator.clipboard.writeText(caption); return true; } catch { return false; } };
  const save = () => {
    if (!preview) return;
    const a = document.createElement("a"); a.href = preview; a.download = "tahyas-road-quiz.png"; a.click();
  };

  /**
   * Phones: the share sheet sends the picture straight into Facebook / Instagram / WhatsApp.
   * Facebook and Instagram drop any pre-filled text, so the caption is copied first — just paste it.
   */
  const shareTo = async (app: "facebook" | "instagram" | "whatsapp") => {
    const copiedOk = await copyCaption();
    if (canNative && file) {
      if (app !== "whatsapp" && copiedOk) flash(t.pasteHint);
      try { await navigator.share({ files: [file], text: caption }); } catch {}
      return;
    }
    // computers: links (the badge picture appears as the link preview)
    if (app === "facebook") { window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, "_blank", "noopener"); if (copiedOk) flash(t.pasteHint); }
    else if (app === "whatsapp") window.open(`https://wa.me/?text=${encodeURIComponent(caption)}`, "_blank", "noopener");
    else { save(); flash(t.instaHint); }
  };
  const copy = async () => {
    if (await copyCaption()) { setCopied(true); setTimeout(() => setCopied(false), 1800); }
  };

  return (
    <div className={styles.share}>
      <p className={styles.shareTitle}>{t.title}</p>
      <label className={styles.shareName}>
        <span>{t.nameLabel}</span>
        <input value={name} onChange={(e) => onName(e.target.value.slice(0, 24))} placeholder={t.namePh} maxLength={24} />
      </label>
      <div className={styles.sharePreview}>
        {preview ? <img src={preview} alt="" width={180} height={320} /> : <span className={styles.shareLoading} />}
      </div>
      {/* one quiet row, like a phone's share sheet */}
      <div className={styles.shareSheet}>
        <button type="button" data-kind="facebook" onClick={() => shareTo("facebook")} disabled={!file}>
          <span><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M14 8.5V6.8c0-.8.5-1 .9-1H17V2.1L14.1 2C10.9 2 10.2 4.4 10.2 6v2.5H8v3.8h2.2V22H14v-9.7h2.9l.4-3.8z" /></svg></span>
          Facebook
        </button>
        <button type="button" data-kind="instagram" onClick={() => shareTo("instagram")} disabled={!file}>
          <span><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="12" cy="12" r="3.8" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="17" cy="7" r="1.1" fill="currentColor" /></svg></span>
          Instagram
        </button>
        <button type="button" data-kind="whatsapp" onClick={() => shareTo("whatsapp")} disabled={!file}>
          <span><WhatsAppIcon size={22} aria-hidden="true" /></span>
          WhatsApp
        </button>
        <button type="button" onClick={save} disabled={!preview}>
          <span><Download aria-hidden="true" /></span>
          {t.save}
        </button>
        <button type="button" onClick={copy}>
          <span>{copied ? <Check aria-hidden="true" /> : <Link2 aria-hidden="true" />}</span>
          {copied ? t.copied : t.copy}
        </button>
      </div>
      {hint && <p className={styles.shareHint} role="status">{hint}</p>}
    </div>
  );
}
