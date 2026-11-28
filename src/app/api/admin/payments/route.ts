import { verifyAdminToken, COOKIE } from "@/lib/jwt";
import { connectDB } from "@/lib/mongodb";
import { Enrollment } from "@/models/Enrollment";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import mongoose from "mongoose";

const MAX_TAKA = 10_000_000;
const bad = (error: string) => NextResponse.json({ error }, { status: 400 });

/** Whole taka, 0 – 1 crore; "" / null → null. */
function taka(v: unknown): number | null | undefined {
  if (v === "" || v === null || v === undefined) return null;
  const n = Number(v);
  return Number.isInteger(n) && n >= 0 && n <= MAX_TAKA ? n : undefined;
}

/**
 * PATCH /api/admin/payments  { id, fee, discount, paid }
 * One small write per save: the agreed fee, the discount and the total received.
 */
export async function PATCH(req: Request) {
  const jar = await cookies();
  if (!await verifyAdminToken(jar.get(COOKIE)?.value ?? "")) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const b = await req.json().catch(() => ({}));
  if (typeof b.id !== "string" || !mongoose.isValidObjectId(b.id)) return bad("আবেদন পাওয়া যায়নি");
  const fee = taka(b.fee), discount = taka(b.discount) ?? 0, paid = taka(b.paid) ?? 0;
  if (fee === undefined || discount === undefined || paid === undefined) return bad("টাকার পরিমাণ সঠিক নয়");
  if (fee !== null && discount > fee) return bad("ছাড় চুক্তির টাকার চেয়ে বেশি হতে পারে না");

  await connectDB();
  const set = { fee, discount: fee === null ? 0 : discount, paid };
  // Return what is really stored, so the panel never shows a save that didn't happen
  const doc = await Enrollment.findOneAndUpdate({ _id: b.id }, { $set: set }, { new: true, projection: "fee discount paid" })
    .lean<{ fee?: number | null; discount?: number; paid?: number }>();
  if (!doc) return bad("আবেদন পাওয়া যায়নি");
  const saved = { fee: doc.fee ?? null, discount: doc.discount ?? 0, paid: doc.paid ?? 0 };
  if (saved.fee !== set.fee || saved.discount !== set.discount || saved.paid !== set.paid)
    return NextResponse.json({ error: "ডাটাবেসে সংরক্ষণ হয়নি — আবার চেষ্টা করুন" }, { status: 500 });
  return NextResponse.json(saved);
}
