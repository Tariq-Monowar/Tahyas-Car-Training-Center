import { verifyAdminToken, COOKIE } from "@/lib/jwt";
import { connectDB } from "@/lib/mongodb";
import { sendDueReminder } from "@/lib/mailer";
import { Enrollment } from "@/models/Enrollment";
import { NextResponse, after } from "next/server";
import { cookies } from "next/headers";
import mongoose from "mongoose";

/** At most one reminder per student per day (Bangladesh time) — students aren't pestered, Gmail limits are safe. */
const bdDay = (d: Date | number) => new Date(d).toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });
const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });

/** POST { id, note?, force? } → sends one polite fee reminder email to that student. */
export async function POST(req: Request) {
  const jar = await cookies();
  if (!await verifyAdminToken(jar.get(COOKIE)?.value ?? "")) return bad("Unauthorized", 401);
  const b = await req.json().catch(() => ({}));
  if (typeof b.id !== "string" || !mongoose.isValidObjectId(b.id)) return bad("আবেদন পাওয়া যায়নি");
  const note = typeof b.note === "string" ? b.note.trim().slice(0, 300) : "";

  await connectDB();
  const e = await Enrollment.findById(b.id)
    .select("name email course fee discount paid trainingEnd reminderAt status")
    .lean<{ name: string; email?: string; course: string; fee?: number | null; discount?: number; paid?: number; trainingEnd?: Date | null; reminderAt?: Date | null; status: string }>();
  if (!e) return bad("আবেদন পাওয়া যায়নি");
  if (!e.email) return bad("এই স্টুডেন্টের ইমেইল নেই — WhatsApp-এ মনে করিয়ে দিন");
  const fee = e.fee ?? 0, discount = fee ? e.discount ?? 0 : 0, paid = e.paid ?? 0;
  const due = Math.max(0, fee - discount - paid);
  if (!fee || due <= 0) return bad("কোনো বাকি টাকা নেই");
  // a second send on the same day only when the admin confirms it ("পাঠান")
  if (b.force !== true && e.reminderAt && bdDay(e.reminderAt) === bdDay(Date.now()))
    return bad("আজ ইতিমধ্যে পাঠানো হয়েছে — আগামীকাল আবার পাঠাতে পারবেন", 429);

  // Answer at once; the email goes out in the background (Vercel keeps the function alive for it).
  // The admin never waits on Gmail, and nothing else on the server is held up.
  const reminderAt = new Date();
  const prev = e.reminderAt ?? null;
  const r = await Enrollment.findOneAndUpdate({ _id: b.id }, { $set: { reminderAt }, $inc: { reminderCount: 1 } }, { new: true, projection: "reminderAt reminderCount" })
    .lean<{ reminderAt: Date; reminderCount: number }>();
  const to = e.email;
  after(async () => {
    try {
      await sendDueReminder(to, { name: e.name, course: e.course, fee, discount, paid, due, trainingEnd: e.trainingEnd ?? null, note });
    } catch {
      // not sent → undo the mark so the admin can try again
      await Enrollment.updateOne({ _id: b.id }, { $set: { reminderAt: prev }, $inc: { reminderCount: -1 } }).catch(() => {});
    }
  });
  return NextResponse.json({ reminderAt: r?.reminderAt ?? reminderAt, reminderCount: r?.reminderCount ?? 1 }, { status: 202 });
}
