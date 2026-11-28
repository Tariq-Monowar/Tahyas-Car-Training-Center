import type { Metadata } from "next";
import { site } from "@/config/site";
import type { Lang } from "@/lib/i18n";

/**
 * Shareable result links: /road-rules/badge/1…3 (0 = "try again").
 * Static pages whose only difference is the link preview — a picture of the badge —
 * so a shared result shows a proper card on Facebook / WhatsApp. No server work.
 */
export const BADGE_TIERS = ["0", "1", "2", "3"] as const;

const NAMES: Record<Lang, string[]> = {
  bn: ["", "রোড স্মার্ট", "রোড প্রো", "রোড লেজেন্ড"],
  en: ["", "Road Smart", "Road Pro", "Road Legend"],
};

export function badgeMetadata(lang: Lang, tier: string): Metadata {
  const n = Number(tier);
  const name = NAMES[lang][n] ?? "";
  const title = lang === "bn"
    ? (n ? `আমি এখন অফিসিয়ালি "${name}" 😎 — তুমি কয়টা পারবে?` : "রোড সাইন চ্যালেঞ্জ — তুমি কয়টা পারবে? 🔥")
    : (n ? `Officially a "${name}" 😎 — how many can you get?` : "Road Sign Challenge — how many can you get? 🔥");
  const description = lang === "bn"
    ? "৩ রাউন্ডের রোড সাইন কুইজ খেলে ব্যাজ জেতো — তাহয়াস কার ট্রেনিং সেন্টার"
    : "Play the 3-round road sign quiz and win badges — Tahyas Car Training Center";
  const page = lang === "bn" ? "/road-rules" : "/en/road-rules";
  const image = `/images/share/badge-${n}-${lang}.jpg`;
  return {
    title, description,
    alternates: { canonical: new URL(page, site.url).toString() },
    robots: { index: false, follow: true },
    openGraph: {
      type: "website", url: new URL(`${page}/badge/${n}`, site.url).toString(), title, description,
      siteName: site.name[lang], images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
