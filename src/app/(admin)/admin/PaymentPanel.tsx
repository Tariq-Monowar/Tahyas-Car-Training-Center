"use client";

import { useEffect, useState } from "react";
import { BellRing, Mail, MessageCircle } from "lucide-react";
import { finalPrice, site } from "@/config/site";
import styles from "./admin.module.css";
import { bn, money, sentToday, tk, waNumber, whenBn, type Enrollment } from "./shared";

type Saved = { fee: number | null; discount: number; paid: number };
type Reminded = { reminderAt: string; reminderCount: number };
type Props = { e: Enrollment; onSaved: (s: Saved) => void; onReminded?: (r: Reminded) => void; toast: (t: string, k?: "ok" | "err") => void };


const str = (n?: number | null) => (n ? String(n) : "");

/** Three numbers — fee, discount, paid — and one save. */
export function PaymentPanel({ e, onSaved, onReminded, toast }: Props) {
  const [fee, setFee] = useState(str(e.fee));
  const [disc, setDisc] = useState(str(e.discount));
  const [paid, setPaid] = useState(str(e.paid));
  const [busy, setBusy] = useState(false);
  const [arm, setArm] = useState(false);       // first tap arms, second tap sends
  const [askAgain, setAskAgain] = useState(false); // already sent today → ask before sending again
  useEffect(() => { if (!arm) return; const t = setTimeout(() => setArm(false), 4000); return () => clearTimeout(t); }, [arm]);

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

  /** Instant for the admin: marked as sent right away, the server mails it in the background. */
  function remindEmail(force = false) {
    if (!force && sentToday(e.reminderAt)) { setAskAgain(true); return; }
    if (!force && !arm) { setArm(true); return; }
    setArm(false); setAskAgain(false);
    const before = { reminderAt: e.reminderAt ?? "", reminderCount: e.reminderCount ?? 0 };
    onReminded?.({ reminderAt: new Date().toISOString(), reminderCount: (e.reminderCount ?? 0) + 1 });
    toast("ইমেইল পাঠানো হয়েছে ✓");
    fetch("/api/admin/reminders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: e._id, force }) })
      .then(async (r) => { if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error); })
      .catch((err) => { onReminded?.(before); toast(err instanceof Error && err.message ? err.message : "পাঠানো যায়নি", "err"); });
  }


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
        {/* one quiet "undo" step; any exact amount can be typed in the পরিশোধিত box */}
        {m.paid > 0 && <button type="button" className={styles.chip} onClick={() => addPaid(-1000)}>−{tk(1000)}</button>}
        {m.due > 0 && <button type="button" className={`${styles.chip} ${styles.chipStrong}`} onClick={() => setPaid(String(m.net))}>পুরোটা পরিশোধ</button>}
        {extra > 0 && <button type="button" className={`${styles.chip} ${styles.chipStrong}`} onClick={() => setPaid(String(m.net))}>ঠিক {tk(m.net)} করুন</button>}
        {m.paid > 0 && m.net > 0 && m.paid >= m.net && <button type="button" className={styles.chip} onClick={() => setPaid(String(Math.round(m.net / 2)))}>অর্ধেক ({tk(Math.round(m.net / 2))})</button>}
      </div>

      {/* gentle reminder — only when money is still owed (saved figures) */}
      {saved.state === "due" && (
        <div className={styles.remind}>
          <div className={styles.remindHead}>
            <BellRing size={16} />
            <span>মনে করিয়ে দিন</span>
            <small>{e.reminderCount ? `মোট ${bn(e.reminderCount)} বার পাঠানো হয়েছে` : "এখনো পাঠানো হয়নি"}</small>
          </div>
          {e.reminderAt && <p className={styles.remindLast}>শেষ ইমেইল: <b>{whenBn(e.reminderAt)}</b></p>}
          {askAgain ? (
            <div className={styles.remindToday}>
              <p>আজ ইতিমধ্যে ইমেইল পাঠানো হয়েছে। একই দিনে বারবার পেলে ছাত্র বিরক্ত হতে পারেন — <b>আগামীকাল পাঠানোই ভালো।</b></p>
              <div className={styles.remindAsk}>
                <button type="button" className={styles.remindBtn} onClick={() => setAskAgain(false)}>বাদ দিন</button>
                <button type="button" className={`${styles.remindBtn} ${styles.remindArm}`} onClick={() => remindEmail(true)}><Mail size={16} /> পাঠান</button>
              </div>
            </div>
          ) : (
            <div className={styles.remindBtns}>
              <button type="button" className={`${styles.remindBtn} ${arm ? styles.remindArm : ""}`} onClick={() => remindEmail()}
                disabled={!e.email} title={e.email ? e.email : "এই স্টুডেন্টের ইমেইল নেই"}>
                <Mail size={16} /> {!e.email ? "ইমেইল নেই" : arm ? "নিশ্চিত? আবার চাপুন" : "ইমেইল পাঠান"}
              </button>
            </div>
          )}
        </div>
      )}

      <div className={styles.noteFoot}>
        <a className={styles.payReceipt} href={receipt} target="_blank" rel="noreferrer"><MessageCircle size={14} /> রসিদ</a>
        <button className={styles.primaryBtn} onClick={save} disabled={busy || !changed}>{busy ? "সংরক্ষণ হচ্ছে…" : "সংরক্ষণ"}</button>
      </div>
    </div>
  );
}
