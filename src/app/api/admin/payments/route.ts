import { verifyAdminToken, COOKIE } from "@/lib/jwt";
import { connectDB } from "@/lib/mongodb";
import { Enrollment, type IPayment } from "@/models/Enrollment";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import mongoose from "mongoose";

const METHODS = ["cash", "bkash", "nagad", "rocket", "bank"] as const;
const MAX_TAKA = 10_000_000;

const unauthorized = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });
const bad = (error: string) => NextResponse.json({ error }, { status: 400 });

async function isAdmin() {
  const jar = await cookies();
  return verifyAdminToken(jar.get(COOKIE)?.value ?? "");
}

/** Whole taka between 0 and 1 crore. */
function taka(v: unknown, { allowZero = true } = {}): number | undefined {
  const n = typeof v === "string" && v.trim() !== "" ? Number(v) : v;
  if (typeof n !== "number" || !Number.isFinite(n) || !Number.isInteger(n)) return undefined;
  if (n < (allowZero ? 0 : 1) || n > MAX_TAKA) return undefined;
  return n;
}

function money(doc: { fee?: number | null; discount?: number; payments?: IPayment[] }) {
  const payments = [...(doc.payments ?? [])].sort((a, b) => +new Date(b.date) - +new Date(a.date));
  const paid = payments.reduce((s, p) => s + p.amount, 0);
  return { fee: doc.fee ?? null, discount: doc.discount ?? 0, paid, payments };
}

async function load(id: unknown) {
  if (typeof id !== "string" || !mongoose.isValidObjectId(id)) return null;
  await connectDB();
  return Enrollment.findById(id);
}

/**
 * PATCH /api/admin/payments  { id, fee, discount } — set the agreed fee and discount.
 * fee "" / null clears it.
 */
export async function PATCH(req: Request) {
  if (!await isAdmin()) return unauthorized();
  const b = await req.json().catch(() => ({}));
  const doc = await load(b.id);
  if (!doc) return bad("আবেদন পাওয়া যায়নি");

  const fee = b.fee === "" || b.fee === null ? null : taka(b.fee);
  const discount = b.discount === "" || b.discount == null ? 0 : taka(b.discount);
  if (fee === undefined) return bad("চুক্তির টাকা সঠিক নয়");
  if (discount === undefined) return bad("ছাড়ের পরিমাণ সঠিক নয়");
  if (fee !== null && discount > fee) return bad("ছাড় চুক্তির টাকার চেয়ে বেশি হতে পারে না");

  doc.fee = fee;
  doc.discount = fee === null ? 0 : discount;
  await doc.save();
  return NextResponse.json(money(doc));
}

/** POST /api/admin/payments  { id, amount, date: "YYYY-MM-DD", method, note? } — record a payment. */
export async function POST(req: Request) {
  if (!await isAdmin()) return unauthorized();
  const b = await req.json().catch(() => ({}));
  const doc = await load(b.id);
  if (!doc) return bad("আবেদন পাওয়া যায়নি");

  const amount = taka(b.amount, { allowZero: false });
  if (amount === undefined) return bad("টাকার পরিমাণ সঠিক নয়");
  if (typeof b.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(b.date)) return bad("তারিখ সঠিক নয়");
  const date = new Date(b.date + "T00:00:00Z");
  if (isNaN(date.getTime())) return bad("তারিখ সঠিক নয়");
  const method = (METHODS as readonly string[]).includes(b.method) ? b.method : "cash";
  const note = typeof b.note === "string" ? b.note.trim().slice(0, 200) : "";

  doc.payments = [...(doc.payments ?? []), { amount, date, method, note } as IPayment];
  doc.paid = doc.payments.reduce((s: number, p: IPayment) => s + p.amount, 0);
  await doc.save();
  return NextResponse.json(money(doc));
}

/** DELETE /api/admin/payments  { id, paymentId } — remove a payment recorded by mistake. */
export async function DELETE(req: Request) {
  if (!await isAdmin()) return unauthorized();
  const b = await req.json().catch(() => ({}));
  const doc = await load(b.id);
  if (!doc) return bad("আবেদন পাওয়া যায়নি");
  if (typeof b.paymentId !== "string") return bad("পেমেন্ট পাওয়া যায়নি");

  const before = doc.payments?.length ?? 0;
  doc.payments = (doc.payments ?? []).filter((p: IPayment) => String(p._id) !== b.paymentId);
  if (doc.payments.length === before) return bad("পেমেন্ট পাওয়া যায়নি");
  doc.paid = doc.payments.reduce((s: number, p: IPayment) => s + p.amount, 0);
  await doc.save();
  return NextResponse.json(money(doc));
}
