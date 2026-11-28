"use client";

import { useEffect, useState } from "react";
import { MessageCircle } from "lucide-react";
import { finalPrice, site } from "@/config/site";
import styles from "./admin.module.css";
import { bn, money, tk, waNumber, type Enrollment } from "./shared";

type Saved = { fee: number | null; discount: number; paid: number };
type Props = { e: Enrollment; onSaved: (s: Saved) => void; toast: (t: string, k?: "ok" | "err") => void };

const str = (n?: number | null) => (n ? String(n) : "");

/** Three numbers — fee, discount, paid — and one save. */
export function PaymentPanel({ e, onSaved, toast }: Props) {
  const [fee, setFee] = useState(str(e.fee));
  const [disc, setDisc] = useState(str(e.discount));
  const [paid, setPaid] = useState(str(e.paid));
  const [busy, setBusy] = useState(false);

  useEffect(() => { setFee(str(e.fee)); setDisc(str(e.discount)); setPaid(str(e.paid)); }, [e._id, e.fee, e.discount, e.paid]);

  // live numbers from what's typed
  const m = money({ fee: Number(fee) || 0, discount: Number(disc) || 0, paid: Number(paid) || 0 });
  const changed = fee !== str(e.fee) || disc !== str(e.discount) || paid !== str(e.paid);
  const addPaid = (n: number) => setPaid(String(Math.max(0, (Number(paid) || 0) + n)));
  // paid more than the net price (e.g. fee lowered later)
  const extra = m.state === "paid" ? Math.max(0, m.paid - m.net) : 0;
  const heroState = extra ? "extra" : m.state;

  async function save() {
    if (m.discount > m.fee && m.fee) { toast("ছাড় চুক্তির টাকার চেয়ে বেশি হতে পারে না", "err"); return; }
    setBusy(true);
    try {
      const r = await fetch("/api/admin/payments", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: e._id, fee: fee === "" ? null : Number(fee), discount: Number(disc) || 0, paid: Number(paid) || 0 }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error);
      onSaved(d as Saved);
      toast("পেমেন্ট সংরক্ষিত হয়েছে");
    } catch (err) {
      toast(err instanceof Error && err.message ? err.message : "সংরক্ষণ ব্যর্থ", "err");
    } finally {
      setBusy(false);
    }
  }

  const saved = money(e);
  const receipt = `https://wa.me/${waNumber(e.phone)}?text=${encodeURIComponent([
    `প্রিয় ${e.name},`,
    `কোর্স: ${e.course}`,
    saved.fee ? `মোট: ${tk(saved.net)}${saved.discount ? ` (${tk(saved.discount)} ছাড়সহ)` : ""}` : "",
    `পরিশোধিত: ${tk(saved.paid)}`,
    saved.fee ? (saved.due ? `বাকি: ${tk(saved.due)}` : "সম্পূর্ণ পরিশোধিত ✓") : "",
    `ধন্যবাদ — ${site.name.bn}`,
  ].filter(Boolean).join("\n"))}`;

  return (
    <div className={styles.payBox}>
      <div className={styles.payHero} data-state={heroState}>
        <span className={styles.payHeroLabel}>{m.state === "nofee" ? "চুক্তি ঠিক হয়নি" : extra ? "বেশি জমা হয়েছে" : m.state === "paid" ? "সম্পূর্ণ পরিশোধিত" : "বাকি"}</span>
        <b className={styles.payHeroNum}>{m.state === "nofee" ? "—" : extra ? `+${tk(extra)}` : m.state === "paid" ? "✓" : tk(m.due)}</b>
        {m.state !== "nofee" && (
          <small className={styles.payHeroSub}>দিতে হবে {tk(m.net)}{m.discount ? ` · ছাড় ${bn(Math.round((m.discount / m.fee) * 100))}%` : ""}</small>
        )}
      </div>
      {m.state !== "nofee" && <span className={styles.payBar}><span style={{ width: `${Math.round(m.progress * 100)}%` }} /></span>}

      <div className={styles.payInputs}>
        <label className={styles.fField}><span>চুক্তি</span>
          <input type="number" inputMode="numeric" min={0} value={fee} placeholder={String(finalPrice)} onChange={(ev) => setFee(ev.target.value)} />
        </label>
        <label className={styles.fField}><span>ছাড়</span>
          <input type="number" inputMode="numeric" min={0} value={disc} placeholder="0" onChange={(ev) => setDisc(ev.target.value)} />
        </label>
        <label className={styles.fField}><span>পরিশোধিত</span>
          <input type="number" inputMode="numeric" min={0} value={paid} placeholder="0" onChange={(ev) => setPaid(ev.target.value)} />
        </label>
      </div>

      <div className={styles.chips}>
        {!fee && <button type="button" className={styles.chip} onClick={() => setFee(String(finalPrice))}>{tk(finalPrice)} অফার</button>}
        {[1000, 2000, 5000].map((n) => <button key={n} type="button" className={styles.chip} onClick={() => addPaid(n)}>+{tk(n)}</button>)}
        {m.paid > 0 && [1000, 2000, 5000].filter((n) => n <= m.paid).map((n) => (
          <button key={-n} type="button" className={`${styles.chip} ${styles.chipMinus}`} onClick={() => addPaid(-n)}>−{tk(n)}</button>
        ))}
        {m.due > 0 && <button type="button" className={`${styles.chip} ${styles.chipStrong}`} onClick={() => setPaid(String(m.net))}>পুরোটা পরিশোধ</button>}
        {extra > 0 && <button type="button" className={`${styles.chip} ${styles.chipStrong}`} onClick={() => setPaid(String(m.net))}>ঠিক {tk(m.net)} করুন</button>}
        {m.paid > 0 && m.net > 0 && m.paid >= m.net && <button type="button" className={styles.chip} onClick={() => setPaid(String(Math.round(m.net / 2)))}>অর্ধেক ({tk(Math.round(m.net / 2))})</button>}
      </div>

      <div className={styles.noteFoot}>
        <a className={styles.payReceipt} href={receipt} target="_blank" rel="noreferrer"><MessageCircle size={14} /> রসিদ</a>
        <button className={styles.primaryBtn} onClick={save} disabled={busy || !changed}>{busy ? "সংরক্ষণ হচ্ছে…" : "সংরক্ষণ"}</button>
      </div>
    </div>
  );
}
