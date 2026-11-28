import { ChevronDown } from "lucide-react";
import { site } from "@/config/site";
import { faq } from "@/content/copy";
import { t, type Lang } from "@/lib/i18n";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { waLink } from "@/lib/whatsapp";
import styles from "./Faq.module.css";

/** Native <details> accordion: accessible by default, works without JS, animated with CSS. */
export function Faq({ lang }: { lang: Lang }) {
  return (
    <section id="faq" className="section section--alt" aria-labelledby="faq-title">
      <div className={`container ${styles.inner}`}>
        <SectionHeading lang={lang} id="faq-title" eyebrow={faq.eyebrow} title={faq.title} center />
        <div className={styles.list}>
          {site.faqs.map((f, i) => (
            <details key={f.q.en} name="faq" className={styles.item} data-reveal style={{ "--i": Math.min(i, 4) } as React.CSSProperties}>
              <summary>
                <span>{t(f.q, lang)}</span>
                <ChevronDown aria-hidden="true" />
              </summary>
              <div className={styles.answer}><p>{t(f.a, lang)}</p></div>
            </details>
          ))}
        </div>
        <div className={styles.more} data-reveal>
          <p>
            {t(faq.more, lang)}{" "}
            <a href={waLink(lang)} target="_blank" rel="noopener noreferrer" className={styles.link}>{t(faq.ask, lang)}</a>
          </p>
        </div>

        {/* License application CTA */}
        <div className={styles.licenseCta} data-reveal>
          <div className={styles.licenseCard}>
            <div className={styles.licenseHead}>
              <span className={styles.licenseIcon} aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="5" width="20" height="14" rx="2.5" /><circle cx="8" cy="12" r="2.2" /><path d="M13.5 10h5M13.5 14h3.5" />
                </svg>
              </span>
              <p className={styles.licenseTitle}>{lang === "bn" ? "ড্রাইভিং লাইসেন্স" : "Driving licence"}</p>
            </div>
            <p className={styles.licenseText}>
              {lang === "bn"
                ? "কোর্সের সাথে লাইসেন্স পরীক্ষার (জিগজ্যাগ, র‍্যাম্প, রিভার্স) প্রস্তুতি নিন। BRTA আবেদনের ধাপ ও কাগজপত্র দেখুন গাইডে।"
                : "Prepare for the licence test (zig-zag, ramp, reverse) with your course. See the BRTA steps and documents in our guide."}
            </p>
            <div className={styles.licenseActions}>
              <a href={lang === "bn" ? "/enroll" : "/en/enroll"} className={styles.licenseBtn}>
                {lang === "bn" ? "ভর্তি হন" : "Enrol now"}
              </a>
              <a href={lang === "bn" ? "/license" : "/en/license"} className={styles.licenseBtnGhost}>
                {lang === "bn" ? "লাইসেন্স গাইড" : "Licence guide"}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
