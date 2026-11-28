"use client";
import { useState } from "react";
import { Send } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import styles from "./enroll.module.css";

/* Course values are stored and emailed in Bengali (admin filters on them); only the label changes per language. */
const COURSES: { value: string; en: string }[] = [
  { value: "বেসিক ড্রাইভিং কোর্স", en: "Basic driving course" },
  { value: "এডভান্স ড্রাইভিং কোর্স", en: "Advanced driving course" },
  { value: "রিভার্স পার্কিং", en: "Reverse parking" },
  { value: "হাইওয়ে ড্রাইভিং", en: "Highway driving" },
  { value: "নারী ড্রাইভিং প্রশিক্ষণ", en: "Driving training for women" },
];

const T = {
  bn: {
    from: (n: string) => `${n} এর পক্ষ থেকে`, regards: "আন্তরিক শুভেচ্ছায়", sendTo: "প্রেরণ করুন",
    org: "তাহয়াস কার ট্রেনিং সেন্টার", address: "দক্ষিণ তেমুনি, লক্ষ্মীপুর সদর", call: "📞 ফোন করুন", city: "লক্ষ্মীপুর",
    errName: "নাম লিখুন", errPhone: "মোবাইল নম্বর দিন", errCourse: "কোর্স নির্বাচন করুন",
    unknown: "অজানা সমস্যা", server: "সার্ভার সমস্যা, পরে চেষ্টা করুন।", tooMany: "",
    okTitle: "আবেদন সফল হয়েছে!", thanks: "ধন্যবাদ,",
    okBody: "আপনার ভর্তির আবেদন পাওয়া গেছে। আমরা শীঘ্রই যোগাযোগ করব এবং ক্লাসের সময় নিশ্চিত করব।",
    viewCert: "📄 প্রমাণপত্র দেখুন ও ডাউনলোড করুন", backHome: "← হোম পেজে ফিরে যান",
    type: "নতুন ভর্তি আবেদন", greeting: "প্রিয় তাহয়াস টিম,",
    intro: "গাড়ি চালানো শেখার জন্য তাহয়াস কার ট্রেনিং সেন্টারকেই বেছে নিয়েছি। নিচে আমার প্রয়োজনীয় তথ্য দেওয়া হলো — সুবিধামতো যোগাযোগ করুন।",
    dupTitle: "এই নম্বরে ইতিমধ্যে আবেদন আছে!",
    dupDetail: (n: string, c: string) => <><strong>{n}</strong> নামে <strong>{c}</strong> কোর্সে এই নম্বর দিয়ে আবেদন করা হয়েছে।</>,
    dupView: "📄 আগের আবেদন দেখুন", dupContact: "💬 যোগাযোগ করুন",
    name: "পুরো নাম", namePh: "আপনার নাম", phone: "মোবাইল নম্বর", course: "কোর্স বেছে নিন", coursePh: "— কোর্স নির্বাচন করুন —",
    email: "ইমেইল", optional: "(ঐচ্ছিক)", age: "বয়স", agePh: "যেমন: ২৫", gender: "লিঙ্গ",
    genders: [["পুরুষ", "male", "👨"], ["নারী", "female", "👩"], ["অন্যান্য", "other", "🧑"]],
    message: "মন্তব্য বা প্রশ্ন", messagePh: "কিছু জানাতে চাইলে এখানে লিখুন…",
    sincerely: "আন্তরিকভাবে,", applicant: "আবেদনকারী", sending: "পাঠানো হচ্ছে…", submit: "আবেদন পাঠান",
    home: "/", dateLocale: "bn-BD",
  },
  en: {
    from: (n: string) => `From ${n}`, regards: "With warm regards", sendTo: "Send to",
    org: "Tahyas Car Training Center", address: "South Temuni, Lakshmipur Sadar", call: "📞 Call us", city: "Lakshmipur",
    errName: "Enter your name", errPhone: "Enter your mobile number", errCourse: "Choose a course",
    unknown: "Something went wrong", server: "Server problem — please try again later.",
    tooMany: "You've already applied several times today. Try again in 24 hours or contact us directly.",
    okTitle: "Application sent!", thanks: "Thank you,",
    okBody: "We've received your application. We'll contact you soon to confirm your class time.",
    viewCert: "📄 View & download your confirmation", backHome: "← Back to home",
    type: "New enrolment application", greeting: "Dear Tahyas team,",
    intro: "I've chosen Tahyas Car Training Center to learn to drive. My details are below — please get in touch at your convenience.",
    dupTitle: "There's already an application with this number!",
    dupDetail: (n: string, c: string) => <>An application for <strong>{c}</strong> was made with this number under the name <strong>{n}</strong>.</>,
    dupView: "📄 View previous application", dupContact: "💬 Contact us",
    name: "Full name", namePh: "Your name", phone: "Mobile number", course: "Choose a course", coursePh: "— Select a course —",
    email: "Email", optional: "(optional)", age: "Age", agePh: "e.g. 25", gender: "Gender",
    genders: [["Male", "male", "👨"], ["Female", "female", "👩"], ["Other", "other", "🧑"]],
    message: "Comments or questions", messagePh: "Anything you'd like us to know…",
    sincerely: "Sincerely,", applicant: "Applicant", sending: "Sending…", submit: "Send application",
    home: "/en", dateLocale: "en-GB",
  },
};

const courseLabel = (value: string, lang: Lang) => (lang === "en" ? COURSES.find((c) => c.value === value)?.en ?? value : value);

function today(lang: Lang) {
  return new Date().toLocaleDateString(T[lang].dateLocale, { day: "numeric", month: "long", year: "numeric" });
}

function EnvelopeBottom({ signerName, lang }: { signerName?: string; lang: Lang }) {
  const t = T[lang];
  return (
    <div className={styles.envelopeBottom}>
      <div className={styles.envelopeFold} />
      <p className={styles.envelopeFoldText}>
        {signerName ? t.from(signerName) : t.regards} ✦
      </p>
      <div className={styles.envelopeContent}>
        <div className={styles.envelopeLeft}>
          <span className={styles.envelopeLabel}>{t.sendTo}</span>
          <p className={styles.envelopeAddr}>
            <strong>{t.org}</strong><br />
            {t.address}
          </p>
          <div className={styles.envelopeContacts}>
            <a href="tel:01320381356" className={styles.envelopeBtn}>{t.call}</a>
            <a href="https://wa.me/8801320381356" className={styles.envelopeBtn} target="_blank" rel="noopener noreferrer">💬 WhatsApp</a>
          </div>
        </div>
        <div className={styles.envelopeStamp}>
          <span className={styles.stampEmoji}>🚗</span>
          <span className={styles.stampCity}>{t.city}</span>
        </div>
      </div>
    </div>
  );
}

type DupInfo = { existingId: string; existingName: string; existingCourse: string };

export default function EnrollForm({ lang = "bn" }: { lang?: Lang }) {
  const t = T[lang];
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState("");
  const [dupInfo, setDupInfo] = useState<DupInfo | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ name?: string; phone?: string; course?: string }>({});
  const [success, setSuccess] = useState<{ id: string; name: string } | null>(null);
  const [form, setForm] = useState({ name: "", phone: "", email: "", course: "", age: "", gender: "", message: "" });

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (k in fieldErrors) setFieldErrors((fe) => ({ ...fe, [k]: undefined }));
    if (k === "phone") setDupInfo(null);
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setServerError(""); setDupInfo(null);
    const errs: typeof fieldErrors = {};
    if (!form.name.trim()) errs.name = t.errName;
    if (!form.phone.trim()) errs.phone = t.errPhone;
    if (!form.course) errs.course = t.errCourse;
    if (Object.keys(errs).length) { setFieldErrors(errs); return; }
    setFieldErrors({});
    setBusy(true);
    try {
      const res = await fetch("/api/enrollment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json() as {
        success?: boolean; id?: string; error?: string;
        existingId?: string; existingName?: string; existingCourse?: string;
      };
      if (res.status === 409 && data.existingId) {
        setDupInfo({ existingId: data.existingId, existingName: data.existingName ?? "", existingCourse: data.existingCourse ?? "" });
        setBusy(false); return;
      }
      // The API answers in Bengali; on the English page show our own wording instead
      if (!res.ok || !data.success || !data.id) {
        throw new Error(lang === "en" ? (res.status === 429 ? t.tooMany : t.server) : data.error ?? t.unknown);
      }
      setSuccess({ id: data.id, name: form.name });
    } catch (err) {
      setServerError(err instanceof Error && err.message ? err.message : t.server);
      setBusy(false);
    }
  }

  /* ── Success state ── */
  if (success) {
    return (
      <div className={styles.envelopeWrap}>
        <div className={styles.letter}>
          <div className={styles.successHead}>
            <div className={styles.successIcon}>✅</div>
            <h2 className={styles.successTitle}>{t.okTitle}</h2>
            <p className={styles.successSub}>{t.org}</p>
          </div>
          <div className={styles.successBody}>
            <p className={styles.successMessage}>
              {t.thanks} <strong>{success.name}</strong>!<br />
              {t.okBody}
            </p>
            <div className={styles.successActions}>
              <a href={`/enroll/confirm/${success.id}`} className={styles.btnCert}>
                {t.viewCert}
              </a>
              <a href={t.home} className={styles.btnHome}>{t.backHome}</a>
            </div>
          </div>
        </div>
        <EnvelopeBottom signerName={success.name} lang={lang} />
      </div>
    );
  }

  /* ── Form state ── */
  return (
    <div className={styles.envelopeWrap}>
      <div className={styles.letter}>
        {/* Header */}
        <div className={styles.letterHead}>
          <div className={styles.medallion}>🚗</div>
          <p className={styles.letterHeadTitle}>{t.org}</p>
          <p className={styles.letterHeadSub}>{lang === "en" ? "LAKSHMIPUR · BANGLADESH" : "TAHYAS CAR TRAINING CENTER · LAKSHMIPUR"}</p>
          <div className={styles.dividerOrnament}><span className={styles.dividerDot} /></div>
        </div>

        {/* Body */}
        <div className={styles.letterBody}>
          <div className={styles.letterMeta}>
            <span className={styles.letterType}>{t.type}</span>
            <span className={styles.letterDate}>{today(lang)}</span>
          </div>
          <h1 className={styles.letterGreeting}>{t.greeting}</h1>
          <p className={styles.letterIntro}>{t.intro}</p>
          <hr className={styles.dividerLine} />

          <form className={styles.form} onSubmit={submit} noValidate>
            {serverError && <div className={styles.errorMsg}>{serverError}</div>}

            {dupInfo && (
              <div className={styles.dupError}>
                <div className={styles.dupErrorIcon}>⚠️</div>
                <div className={styles.dupErrorBody}>
                  <p className={styles.dupErrorTitle}>{t.dupTitle}</p>
                  <p className={styles.dupErrorDetail}>{t.dupDetail(dupInfo.existingName, courseLabel(dupInfo.existingCourse, lang))}</p>
                  <div className={styles.dupErrorActions}>
                    <a href={`/enroll/confirm/${dupInfo.existingId}`} className={styles.dupViewBtn}>
                      {t.dupView}
                    </a>
                    <a href="https://wa.me/8801320381356" target="_blank" rel="noopener noreferrer" className={styles.dupContactBtn}>
                      {t.dupContact}
                    </a>
                  </div>
                </div>
              </div>
            )}

            <div className={styles.row2}>
              <div className={`${styles.field} ${fieldErrors.name ? styles.fieldHasError : ""}`}>
                <label className={styles.fieldLabel} htmlFor="name">{t.name} <span className={styles.required}>*</span></label>
                <input id="name" className={styles.fieldInput} type="text" placeholder={t.namePh} value={form.name} onChange={set("name")} autoComplete="name" />
                <span className={styles.fieldUnderline} />
                {fieldErrors.name && <span className={styles.fieldErrMsg}>⚠ {fieldErrors.name}</span>}
              </div>
              <div className={`${styles.field} ${fieldErrors.phone ? styles.fieldHasError : ""}`}>
                <label className={styles.fieldLabel} htmlFor="phone">{t.phone} <span className={styles.required}>*</span></label>
                <input id="phone" className={styles.fieldInput} type="tel" placeholder="01XXXXXXXXX" value={form.phone} onChange={set("phone")} autoComplete="tel" />
                <span className={styles.fieldUnderline} />
                {fieldErrors.phone && <span className={styles.fieldErrMsg}>⚠ {fieldErrors.phone}</span>}
              </div>
            </div>

            <div className={`${styles.field} ${fieldErrors.course ? styles.fieldHasError : ""}`}>
              <label className={styles.fieldLabel} htmlFor="course">{t.course} <span className={styles.required}>*</span></label>
              <select id="course" className={styles.fieldSelect} value={form.course} onChange={set("course")}>
                <option value="">{t.coursePh}</option>
                {COURSES.map((c) => <option key={c.value} value={c.value}>{lang === "en" ? c.en : c.value}</option>)}
              </select>
              <span className={styles.fieldUnderline} />
              {fieldErrors.course && <span className={styles.fieldErrMsg}>⚠ {fieldErrors.course}</span>}
            </div>

            <div className={styles.row2}>
              <div className={styles.field}>
                <label className={styles.fieldLabel} htmlFor="email">
                  {t.email} <span style={{ fontWeight: 400, textTransform: "none", letterSpacing: 0, color: "#b8a888" }}>{t.optional}</span>
                </label>
                <input id="email" className={styles.fieldInput} type="email" placeholder="example@gmail.com" value={form.email} onChange={set("email")} autoComplete="email" />
                <span className={styles.fieldUnderline} />
              </div>
              <div className={styles.field}>
                <label className={styles.fieldLabel} htmlFor="age">{t.age}</label>
                <input id="age" className={styles.fieldInput} type="number" placeholder={t.agePh} value={form.age} onChange={set("age")} min="16" max="80" />
                <span className={styles.fieldUnderline} />
              </div>
            </div>

            <div className={styles.field}>
              <label className={styles.fieldLabel}>{t.gender}</label>
              <div className={styles.genderGroup}>
                {t.genders.map(([label, value, emoji]) => (
                  <label key={value} className={styles.genderLabel}>
                    <input type="radio" name="gender" value={value} checked={form.gender === value} onChange={set("gender")} />
                    {emoji} {label}
                  </label>
                ))}
              </div>
            </div>

            <div className={styles.field}>
              <label className={styles.fieldLabel} htmlFor="message">{t.message}</label>
              <textarea id="message" className={styles.fieldTextarea} placeholder={t.messagePh} value={form.message} onChange={set("message")} rows={3} />
              <span className={styles.fieldUnderline} />
            </div>

            <div className={styles.signoff}>
              <div className={styles.signoffText}>
                {t.sincerely}
                <strong>{form.name || t.applicant}</strong>
              </div>
              <button type="submit" className={styles.submitBtn} disabled={busy}>
                {busy ? <span className={styles.spinner} /> : <Send size={16} />}
                {busy ? t.sending : t.submit}
              </button>
            </div>
          </form>
        </div>
      </div>

      <EnvelopeBottom lang={lang} />
    </div>
  );
}
