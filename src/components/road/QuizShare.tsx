"use client";

import { useEffect, useState } from "react";
import { Check, Download, Link2, Share2 } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/Icon";
import { digits, type Lang } from "@/lib/i18n";
import styles from "./Road.module.css";

type Props = { lang: Lang; score: number; total: number; round: number; passed: boolean; badgeName: string };

const SIZE = 1080;

const T = {
  bn: {
    brand: "তাহয়াস কার ট্রেনিং সেন্টার", quiz: "রোড সাইন কুইজ", got: "আমি পেয়েছি", myScore: "আমার স্কোর",
    line: (r: string, s: string, t: string) => `রাউন্ড ${r} · ${t}টির মধ্যে ${s}টি সঠিক`,
    cta: "আপনিও খেলুন", share: "শেয়ার করুন", save: "ছবি সেভ", copy: "লিংক কপি", copied: "কপি হয়েছে",
    title: "আপনার ফলাফল শেয়ার করুন",
    textPassed: (b: string, s: string, t: string) => `আমি তাহয়াস কার ট্রেনিং সেন্টারের রোড সাইন কুইজে "${b}" ব্যাজ পেয়েছি! (${s}/${t}) আপনি কোনটা পাবেন?`,
    textTry: (s: string, t: string) => `রোড সাইন কুইজে আমি ${s}/${t} পেয়েছি — আপনি কি আমাকে হারাতে পারবেন?`,
  },
  en: {
    brand: "Tahyas Car Training Center", quiz: "Road sign quiz", got: "I earned", myScore: "My score",
    line: (r: string, s: string, t: string) => `Round ${r} · ${s} of ${t} correct`,
    cta: "Play too", share: "Share", save: "Save image", copy: "Copy link", copied: "Copied",
    title: "Share your result",
    textPassed: (b: string, s: string, t: string) => `I earned the "${b}" badge in the Tahyas Car Training Center road sign quiz! (${s}/${t}) Which one will you get?`,
    textTry: (s: string, t: string) => `I scored ${s}/${t} in the road sign quiz — can you beat me?`,
  },
};

const fontVar = (name: string, fallback: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;

function svgImage(svg: SVGSVGElement, size: number): Promise<HTMLImageElement> {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute("width", String(size));
  clone.setAttribute("height", String(Math.round(size * (svg.viewBox.baseVal.height / svg.viewBox.baseVal.width || 1))));
  const src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(clone));
  return new Promise((ok, fail) => { const img = new Image(); img.onload = () => ok(img); img.onerror = fail; img.src = src; });
}

/** Draws the square share card in the browser, so Bengali text is shaped correctly. */
async function drawCard(p: Props, url: string): Promise<Blob> {
  const t = T[p.lang];
  const head = fontVar("--font-anek", "sans-serif");
  const body = fontVar("--font-hind", "sans-serif");
  const badgeLine = p.passed ? p.badgeName : `${digits(p.score, p.lang)}/${digits(p.total, p.lang)}`;
  await Promise.all([
    document.fonts.load(`800 80px ${head}`, badgeLine + t.brand),
    document.fonts.load(`600 40px ${body}`, t.line("1", "1", "1") + t.cta),
  ]).catch(() => {});

  const c = document.createElement("canvas");
  c.width = SIZE; c.height = SIZE;
  const g = c.getContext("2d")!;
  const center = (text: string, y: number, font: string, color: string) => { g.font = font; g.fillStyle = color; g.textAlign = "center"; g.fillText(text, SIZE / 2, y); };

  // Night sky
  const bg = g.createLinearGradient(0, 0, 0, SIZE);
  bg.addColorStop(0, "#0b1324"); bg.addColorStop(1, "#1d2e4f");
  g.fillStyle = bg; g.fillRect(0, 0, SIZE, SIZE);
  const glow = g.createRadialGradient(SIZE / 2, 400, 40, SIZE / 2, 400, 460);
  glow.addColorStop(0, "rgba(255,197,49,0.22)"); glow.addColorStop(1, "rgba(255,197,49,0)");
  g.fillStyle = glow; g.fillRect(0, 0, SIZE, SIZE);

  // Header
  center(t.brand, 104, `800 42px ${head}`, "#ffc531");
  center(t.quiz, 158, `600 30px ${body}`, "rgba(255,255,255,0.6)");

  // Medal (or score ring)
  const medal = document.querySelector<SVGSVGElement>('#quiz [class*="quizMedal"] svg');
  if (p.passed && medal) {
    const img = await svgImage(medal, 300);
    g.drawImage(img, SIZE / 2 - 150, 196);
    center(t.got, 590, `600 34px ${body}`, "rgba(255,255,255,0.75)");
  } else {
    g.lineWidth = 26; g.lineCap = "round";
    g.strokeStyle = "rgba(255,255,255,0.12)"; g.beginPath(); g.arc(SIZE / 2, 380, 150, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = "#ffc531"; g.beginPath(); g.arc(SIZE / 2, 380, 150, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * p.score) / p.total); g.stroke();
    center(digits(p.score, p.lang), 420, `800 120px ${head}`, "#ffffff");
    center(t.myScore, 590, `600 34px ${body}`, "rgba(255,255,255,0.75)");
  }
  center(badgeLine, 676, `800 80px ${head}`, p.passed ? "#ffc531" : "#ffffff");
  center(t.line(digits(p.round, p.lang), digits(p.score, p.lang), digits(p.total, p.lang)), 742, `600 38px ${body}`, "#e2e8f0");

  // A row of real signs from the page
  const signs = [...document.querySelectorAll<SVGSVGElement>('#signs [role="tabpanel"] li svg')];
  const pick = [0, 2, 10, 16, 24].map((i) => signs[i]).filter(Boolean);
  const imgs = await Promise.all(pick.map((s) => svgImage(s, 84).catch(() => null)));
  const gap = 34, w = 84, row = imgs.length * w + (imgs.length - 1) * gap;
  imgs.forEach((img, i) => { if (img) g.drawImage(img, SIZE / 2 - row / 2 + i * (w + gap), 784); });

  // Road with the link on it
  g.fillStyle = "#3a404d"; g.fillRect(0, 908, SIZE, SIZE - 908);
  g.fillStyle = "#e9ecef"; g.fillRect(0, 908, SIZE, 6);
  g.fillStyle = "#ffd43b";
  for (let x = -10; x < SIZE; x += 70) g.fillRect(x, 1046, 40, 8);
  center(`${t.cta}  ›  ${url.replace(/^https?:\/\//, "").replace(/#.*$/, "")}`, 996, `700 40px ${body}`, "#ffffff");

  return new Promise((ok) => c.toBlob((b) => ok(b!), "image/png"));
}

export function QuizShare(props: Props) {
  const t = T[props.lang];
  const [blob, setBlob] = useState<Blob | null>(null);
  const [preview, setPreview] = useState("");
  const [copied, setCopied] = useState(false);
  const [url, setUrl] = useState("");

  const s = digits(props.score, props.lang), tot = digits(props.total, props.lang);
  const text = props.passed ? t.textPassed(props.badgeName, s, tot) : t.textTry(s, tot);

  useEffect(() => {
    const link = `${location.origin}${props.lang === "bn" ? "/road-rules" : "/en/road-rules"}#quiz`;
    setUrl(link);
    let objectUrl = "";
    // wait a frame so the result medal is on the page
    const id = requestAnimationFrame(() => {
      drawCard(props, link).then((b) => { setBlob(b); objectUrl = URL.createObjectURL(b); setPreview(objectUrl); }).catch(() => {});
    });
    return () => { cancelAnimationFrame(id); if (objectUrl) URL.revokeObjectURL(objectUrl); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.score, props.total, props.round, props.passed, props.lang]);

  const file = blob ? new File([blob], "tahyas-road-quiz.png", { type: "image/png" }) : null;
  const canNative = typeof navigator !== "undefined" && !!file && !!navigator.canShare?.({ files: [file] });

  const share = async () => {
    if (!file) return;
    try { await navigator.share({ files: [file], title: t.quiz, text: `${text} ${url}` }); } catch {}
  };
  const save = () => {
    if (!preview) return;
    const a = document.createElement("a"); a.href = preview; a.download = "tahyas-road-quiz.png"; a.click();
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(`${text} ${url}`); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch {}
  };

  return (
    <div className={styles.share}>
      <p className={styles.shareTitle}>{t.title}</p>
      <div className={styles.sharePreview}>
        {preview ? <img src={preview} alt="" width={180} height={180} /> : <span className={styles.shareLoading} />}
      </div>
      {canNative && (
        <button type="button" className={styles.sharePrimary} onClick={share}><Share2 aria-hidden="true" /> {t.share}</button>
      )}
      <div className={styles.shareRow}>
        <a className={styles.shareBtn} data-kind="facebook" href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M14 8.5V6.8c0-.8.5-1 .9-1H17V2.1L14.1 2C10.9 2 10.2 4.4 10.2 6v2.5H8v3.8h2.2V22H14v-9.7h2.9l.4-3.8z" /></svg>
          <span>Facebook</span>
        </a>
        <a className={styles.shareBtn} data-kind="whatsapp" href={`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`} target="_blank" rel="noopener noreferrer">
          <WhatsAppIcon size={20} aria-hidden="true" /><span>WhatsApp</span>
        </a>
        <button type="button" className={styles.shareBtn} onClick={save} disabled={!preview}><Download aria-hidden="true" /><span>{t.save}</span></button>
        <button type="button" className={styles.shareBtn} onClick={copy}>{copied ? <Check aria-hidden="true" /> : <Link2 aria-hidden="true" />}<span>{copied ? t.copied : t.copy}</span></button>
      </div>
    </div>
  );
}
