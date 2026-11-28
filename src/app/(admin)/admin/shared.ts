/* Shared types + helpers for the admin panel. */

export type Status = "pending" | "confirmed" | "cancelled";

export interface Certificate {
  code: string;
  no: string;
  name: string;
  course: string;
  line?: string;
  issuedAt: string;
}

export interface Enrollment {
  _id: string;
  name: string;
  phone: string;
  email?: string;
  course: string;
  age?: string;
  gender?: string;
  message?: string;
  adminNote?: string;
  status: Status;
  trainingStart?: string | null;
  trainingEnd?: string | null;
  certificate?: Certificate | null;
  fee?: number | null;
  discount?: number;
  paid?: number;
  reminderAt?: string | null;
  reminderCount?: number;
  source?: string;
  createdAt: string;
}

export interface Finance { collected: number; due: number; discount: number; contracted: number; dueCount: number }

/** "৳১০,০০০" */
export const tk = (n: number) => "৳" + Math.round(n).toLocaleString("bn-BD");
/** Short taka for tight spaces: ৳৮৫,০০০ · ৳১২.৩ লাখ · ৳২.৫ কোটি */
export function tkShort(n: number) {
  const r = (x: number) => (Math.round(x * 10) / 10).toLocaleString("bn-BD", { maximumFractionDigits: 1 });
  if (n >= 1e7) return `৳${r(n / 1e7)} কোটি`;
  if (n >= 1e5) return `৳${r(n / 1e5)} লাখ`;
  return tk(n);
}

/** Money summary for one student. state: nofee = fee not set yet. */
export function money(e: Pick<Enrollment, "fee" | "discount" | "paid">) {
  const fee = e.fee ?? 0;
  const discount = fee ? e.discount ?? 0 : 0;
  const paid = e.paid ?? 0;
  const net = Math.max(0, fee - discount);
  const due = Math.max(0, net - paid);
  const state: "nofee" | "due" | "paid" = !fee ? "nofee" : due > 0 ? "due" : "paid";
  return { fee, discount, paid, net, due, state, progress: net ? Math.min(1, paid / net) : 0 };
}

export const STATUS_LABEL: Record<Status, string> = { pending: "অপেক্ষমান", confirmed: "নিশ্চিত", cancelled: "বাতিল" };
export const GENDER_LABEL: Record<string, string> = { male: "পুরুষ", female: "নারী", other: "অন্যান্য" };

export const DAY = 86_400_000;
export const bn = (n: number) => n.toLocaleString("bn-BD");

/** Certificates are English-only — the certificate fonts have no Bengali glyphs. */
export const hasBengali = (s: string) => /[\u0980-\u09FF]/.test(s);

export function waNumber(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("880")) return digits;
  if (digits.startsWith("0")) return "88" + digits;
  return digits;
}

/* ── Training dates ────────────────────────────────────────────────────────
   Stored as UTC-midnight dates; handled here as plain calendar days.        */

/** ISO date → "YYYY-MM-DD" (for <input type="date">). */
export const dayStr = (iso?: string | null) => (iso ? iso.slice(0, 10) : "");

/** "YYYY-MM-DD" (or ISO) → local-midnight timestamp. */
function dayTs(s: string) {
  const [y, m, d] = s.slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d).getTime();
}

export function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function addDays(s: string, n: number) {
  const d = new Date(dayTs(s) + n * DAY + 12 * 3_600_000); // noon avoids DST edge cases
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export const fmtDay = (iso: string) =>
  new Date(dayTs(iso)).toLocaleDateString("bn-BD", { day: "numeric", month: "short", year: "numeric" });

export type TrainingState = "upcoming" | "ongoing" | "lastDay" | "ended";

export interface TrainingInfo {
  state: TrainingState;
  label: string;          // e.g. "১২ দিন বাকি"
  progress: number | null; // 0..1 when both dates are known
  totalDays: number | null;
}

export function trainingInfo(start?: string | null, end?: string | null): TrainingInfo | null {
  if (!start && !end) return null;
  const today = dayTs(todayStr());
  const s = start ? dayTs(start) : null;
  const e = end ? dayTs(end) : null;
  const diff = (a: number, b: number) => Math.round((a - b) / DAY);
  const totalDays = s !== null && e !== null ? diff(e, s) + 1 : null;

  if (s !== null && today < s) {
    const n = diff(s, today);
    return { state: "upcoming", label: n === 1 ? "আগামীকাল শুরু" : `${bn(n)} দিন পর শুরু`, progress: 0, totalDays };
  }
  if (e !== null && today > e) {
    return { state: "ended", label: "ট্রেনিং শেষ", progress: 1, totalDays };
  }
  if (e === null) return { state: "ongoing", label: "চলমান", progress: null, totalDays };

  const left = diff(e, today);
  const progress = totalDays && s !== null ? Math.min(1, (diff(today, s) + 1) / totalDays) : null;
  if (left === 0) return { state: "lastDay", label: "আজ শেষ দিন", progress, totalDays };
  return { state: "ongoing", label: `${bn(left)} দিন বাকি`, progress, totalDays };
}

/** WhatsApp message sent along with the certificate image. */
export function certificateMessage(e: Pick<Enrollment, "name" | "course">, cert: Certificate) {
  return [
    `আসসালামু আলাইকুম ${e.name},`,
    ``,
    `🎉 অভিনন্দন! আপনি সফলভাবে "${e.course}" সম্পন্ন করেছেন।`,
    ``,
    `আপনার সার্টিফিকেট এই মেসেজের সাথে পাঠানো হলো।`,
    `সার্টিফিকেট নং: ${cert.no}`,
    `— তাহয়াস কার ট্রেনিং সেন্টার`,
  ].join("\n");
}

/** Calendar day in Bangladesh time (YYYY-MM-DD) — "today" for the once-a-day reminder rule. */
export const bdDay = (d: string | number | Date) => new Date(d).toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });
export const sentToday = (iso?: string | null) => !!iso && bdDay(iso) === bdDay(Date.now());
/** e.g. "২৯ নভেম্বর, রাত ১:৫৫" */
export const whenBn = (iso: string) => {
  const d = new Date(iso);
  const date = d.toLocaleDateString("bn-BD", { day: "numeric", month: "long", timeZone: "Asia/Dhaka" });
  const h = Number(d.toLocaleString("en-GB", { hour: "numeric", hour12: false, timeZone: "Asia/Dhaka" }));
  const part = h < 5 ? "রাত" : h < 12 ? "সকাল" : h < 16 ? "দুপুর" : h < 18 ? "বিকেল" : h < 20 ? "সন্ধ্যা" : "রাত";
  const time = d.toLocaleTimeString("bn-BD", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Dhaka" }).replace(/\s?(AM|PM|পূর্বাহ্ণ|অপরাহ্ণ)/g, "");
  return `${date}, ${part} ${time}`;
};
