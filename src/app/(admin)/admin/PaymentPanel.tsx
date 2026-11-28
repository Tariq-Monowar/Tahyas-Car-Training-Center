"use client";

import { useEffect, useState } from "react";
import { Banknote, MessageCircle, Plus, Trash2, Wallet } from "lucide-react";
import { finalPrice, site } from "@/config/site";
import styles from "./admin.module.css";
import {
  bn, fmtDay, METHOD_LABEL, money, tk, todayStr, waNumber,
  type Enrollment, type PayMethod, type Payment,
} from "./shared";

type Saved = { fee: number | null; discount: number; paid: number; payments: Payment[] };
type Props = { e: Enrollment; onSaved: (s: Saved) => void; toast: (t: string, k?: "ok" | "err") => void };

const METHODS = Object.keys(METHOD_LABEL) as PayMethod[];

/** Fee, discount, payments and what's still owed — for one student. */
export function PaymentPanel({ e, onSaved, toast }: Props) {
  const m = money(e);
  const [feeDraft, setFeeDraft] = useState("");
  const [discDraft, setDiscDraft] = useState("");
  const [editFee, setEditFee] = useState(false);
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<PayMethod>("cash");
  const [date, setDate] = useState(todayStr());
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  // reset drafts when another student opens
  useEffect(() => {
    setFeeDraft(e.fee ? String(e.fee) : "");
    setDiscDraft(e.discount ? String(e.discount) : "");
    setEditFee(!e.fee);
    setAmount(""); setNote(""); setMethod("cash"); setDate(todayStr()); setConfirmId(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [e._id]);

  async function call(method: "PATCH" | "POST" | "DELETE", body: object, ok: string) {
    setBusy(true);
    try {
      const r = await fetch("/api/admin/payments", {
        method, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: e._id, ...body }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error);
      onSaved(d as Saved);
      toast(ok);
      return true;
    } catch (err) {
      toast(err instanceof Error && err.message ? err.message : "সংরক্ষণ ব্যর্থ", "err");
      return false;
    } finally {
      setBusy(false);
    }
  }

  const feeNum = Number(feeDraft) || 0;
  const discNum = Number(discDraft) || 0;
  const feeChanged = feeDraft !== (e.fee ? String(e.fee) : "") || discDraft !== (e.discount ? String(e.discount) : "");

  async function saveFee() {
    if (discNum > feeNum) { toast("ছাড় চুক্তির টাকার চেয়ে বেশি হতে পারে না", "err"); return; }
    if (await call("PATCH", { fee: feeDraft === "" ? null : feeNum, discount: discNum }, "চুক্তি সংরক্ষিত হয়েছে")) setEditFee(false);
  }

  async function addPayment() {
    const n = Number(amount);
    if (!Number.isInteger(n) || n < 1) { toast("সঠিক টাকার পরিমাণ লিখুন", "err"); return; }
    if (await call("POST", { amount: n, date, method, note }, `${tk(n)} পেমেন্ট যোগ হয়েছে`)) { setAmount(""); setNote(""); }
  }

  const receipt = () => {
    const last = e.payments?.[0];
    const lines = [
      `প্রিয় ${e.name},`,
      last ? `আপনার ${tk(last.amount)} পেমেন্ট (${METHOD_LABEL[last.method]}, ${fmtDay(last.date)}) পেয়েছি। ধন্যবাদ!` : "আপনার পেমেন্টের হিসাব:",
      `কোর্স: ${e.course}`,
      m.fee ? `মোট: ${tk(m.net)}${m.discount ? ` (${tk(m.discount)} ছাড়সহ)` : ""}` : "",
      `পরিশোধিত: ${tk(m.paid)}`,
      m.fee ? (m.due ? `বাকি: ${tk(m.due)}` : "সম্পূর্ণ পরিশোধিত ✓") : "",
      `— ${site.name.bn}`,
    ].filter(Boolean);
    return `https://wa.me/${waNumber(e.phone)}?text=${encodeURIComponent(lines.join("\n"))}`;
  };

  return (
    <div className={styles.payBox}>
      {/* Summary */}
      <div className={styles.payHero} data-state={m.state}>
        <div>
          <span className={styles.payHeroLabel}>{m.state === "nofee" ? "চুক্তি ঠিক হয়নি" : m.state === "paid" ? "সম্পূর্ণ পরিশোধিত" : "বাকি আছে"}</span>
          <b className={styles.payHeroNum}>{m.state === "nofee" ? "—" : m.state === "paid" ? "✓" : tk(m.due)}</b>
        </div>
        <Wallet size={26} aria-hidden="true" />
      </div>
      {m.state !== "nofee" && <span className={styles.payBar}><span style={{ width: `${Math.round(m.progress * 100)}%` }} /></span>}
      <dl className={styles.payGrid}>
        <div><dt>চুক্তি</dt><dd>{m.fee ? tk(m.fee) : "—"}</dd></div>
        <div><dt>ছাড়</dt><dd className={m.discount ? styles.payDisc : ""}>{m.discount ? `− ${tk(m.discount)}` : tk(0)}</dd></div>
        <div><dt>দিতে হবে</dt><dd>{m.fee ? tk(m.net) : "—"}</dd></div>
        <div><dt>পরিশোধিত</dt><dd className={styles.payPaid}>{tk(m.paid)}</dd></div>
      </dl>

      {/* Fee & discount */}
      {editFee ? (
        <div className={styles.paySub}>
          <div className={styles.trainInputs}>
            <label className={styles.fField}>
              <span>চুক্তির টাকা</span>
              <input type="number" inputMode="numeric" min={0} value={feeDraft} placeholder={String(finalPrice)} onChange={(ev) => setFeeDraft(ev.target.value)} />
            </label>
            <label className={styles.fField}>
              <span>ছাড়</span>
              <input type="number" inputMode="numeric" min={0} value={discDraft} placeholder="0" onChange={(ev) => setDiscDraft(ev.target.value)} />
            </label>
          </div>
          <div className={styles.chips}>
            <button type="button" className={styles.chip} onClick={() => setFeeDraft(String(finalPrice))}>{tk(finalPrice)} অফার</button>
            <button type="button" className={styles.chip} onClick={() => setFeeDraft(String(site.pricing.regular))}>{tk(site.pricing.regular)} নিয়মিত</button>
            {[500, 1000, 2000].map((d) => (
              <button key={d} type="button" className={styles.chip} onClick={() => setDiscDraft(String(d))}>ছাড় {tk(d)}</button>
            ))}
          </div>
          {feeNum > 0 && <p className={styles.payHint}>দিতে হবে: <b>{tk(Math.max(0, feeNum - discNum))}</b>{discNum > 0 && feeNum ? ` · ${bn(Math.round((discNum / feeNum) * 100))}% ছাড়` : ""}</p>}
          <div className={styles.noteFoot}>
            {e.fee ? <button type="button" className={styles.ghostBtn} onClick={() => { setEditFee(false); setFeeDraft(String(e.fee)); setDiscDraft(e.discount ? String(e.discount) : ""); }}>বাতিল</button> : <span />}
            <button className={styles.primaryBtn} onClick={saveFee} disabled={busy || !feeChanged}>চুক্তি সংরক্ষণ</button>
          </div>
        </div>
      ) : (
        <button type="button" className={styles.payEditLink} onClick={() => setEditFee(true)}>চুক্তি বা ছাড় বদলান</button>
      )}

      {/* Add a payment */}
      <div className={styles.paySub}>
        <p className={styles.paySubTitle}><Plus size={14} /> নতুন পেমেন্ট</p>
        <label className={styles.fField}>
          <span>টাকা</span>
          <input type="number" inputMode="numeric" min={1} value={amount} placeholder="যেমন ৫০০০" onChange={(ev) => setAmount(ev.target.value)} />
        </label>
        <div className={styles.chips}>
          {m.due > 0 && <button type="button" className={`${styles.chip} ${styles.chipStrong}`} onClick={() => setAmount(String(m.due))}>বাকি পুরোটা {tk(m.due)}</button>}
          {[1000, 2000, 5000].map((n) => <button key={n} type="button" className={styles.chip} onClick={() => setAmount(String(n))}>{tk(n)}</button>)}
        </div>
        <div className={styles.payMethods} role="radiogroup" aria-label="পেমেন্টের মাধ্যম">
          {METHODS.map((k) => (
            <button key={k} type="button" role="radio" aria-checked={method === k} data-method={k} onClick={() => setMethod(k)}>{METHOD_LABEL[k]}</button>
          ))}
        </div>
        <div className={styles.trainInputs}>
          <label className={styles.fField}><span>তারিখ</span><input type="date" value={date} max={todayStr()} onChange={(ev) => setDate(ev.target.value)} /></label>
          <label className={styles.fField}><span>নোট (ঐচ্ছিক)</span><input type="text" value={note} maxLength={200} placeholder="যেমন: ১ম কিস্তি" onChange={(ev) => setNote(ev.target.value)} /></label>
        </div>
        <button className={`${styles.primaryBtn} ${styles.payAddBtn}`} onClick={addPayment} disabled={busy || !amount}>
          <Banknote size={15} /> পেমেন্ট যোগ করুন
        </button>
      </div>

      {/* History */}
      {(e.payments?.length ?? 0) > 0 && (
        <div className={styles.paySub}>
          <p className={styles.paySubTitle}>পেমেন্টের ইতিহাস · {bn(e.payments!.length)}টি</p>
          <ul className={styles.payList}>
            {e.payments!.map((p) => (
              <li key={p._id}>
                <span className={styles.payMethodTag} data-method={p.method}>{METHOD_LABEL[p.method]}</span>
                <span className={styles.payListMain}>
                  <b>{tk(p.amount)}</b>
                  <small>{fmtDay(p.date)}{p.note ? ` · ${p.note}` : ""}</small>
                </span>
                {confirmId === p._id ? (
                  <span className={styles.payConfirm}>
                    <button type="button" onClick={() => call("DELETE", { paymentId: p._id }, "পেমেন্ট মুছে ফেলা হয়েছে").then(() => setConfirmId(null))} disabled={busy}>মুছুন</button>
                    <button type="button" onClick={() => setConfirmId(null)}>না</button>
                  </span>
                ) : (
                  <button type="button" className={styles.copyBtn} onClick={() => setConfirmId(p._id)} aria-label="পেমেন্ট মুছুন"><Trash2 size={13} /></button>
                )}
              </li>
            ))}
          </ul>
          <a className={styles.payReceipt} href={receipt()} target="_blank" rel="noreferrer"><MessageCircle size={15} /> WhatsApp-এ রসিদ পাঠান</a>
        </div>
      )}
    </div>
  );
}
