import { ArrowRight, Signpost, TrafficCone, Trophy } from "lucide-react";
import { safety } from "@/content/copy";
import { roadRules as R } from "@/content/roadRules";
import { digits, t, type Lang } from "@/lib/i18n";
import { Icon } from "@/components/ui/Icon";
import { RoadSign } from "@/components/road/Signs";
import { SectionHeading } from "@/components/ui/SectionHeading";
import styles from "./RoadRules.module.css";

/**
 * One home section for everything "on the road": the five safety habits on the left,
 * and a card that leads to the full road-rules page (signs, live junction, quiz) on the right.
 */
export function RoadRules({ lang }: { lang: Lang }) {
  const allSigns = R.groups.flatMap((g) => g.signs);
  const strip = allSigns.slice(0, 14);
  const href = lang === "bn" ? "/road-rules" : "/en/road-rules";
  const bn = lang === "bn";
  // Wide screens: full sentences + a button. Phones: short chips + an arrow.
  const points = [
    { Icon: TrafficCone, text: bn ? "চৌরাস্তায় লাইভ ট্রাফিক — বাতি বদলান, ট্রাফিক পুলিশের কাণ্ড দেখুন" : "A live junction — switch the lights and watch the traffic policeman react" },
    { Icon: Signpost, text: bn ? `${digits(allSigns.length, lang)}টি রোড সাইন, লেন, রাস্তার দাগ ও আইন` : `${allSigns.length} road signs, lanes, markings and the law` },
    { Icon: Trophy, text: bn ? "৩ রাউন্ডের কুইজ — খেলে ব্যাজ জিতুন" : "A 3-round quiz — play and win badges" },
  ];
  const chips = [
    { Icon: TrafficCone, text: bn ? "লাইভ চৌরাস্তা" : "Live junction" },
    { Icon: Signpost, text: bn ? `${digits(allSigns.length, lang)}টি সাইন` : `${allSigns.length} signs` },
    { Icon: Trophy, text: bn ? "৩ রাউন্ড কুইজ" : "3-round quiz" },
  ];

  return (
    <section id="road-rules" className={`section ${styles.section}`} aria-labelledby="rr-title">
      <div className={styles.roadStrip} aria-hidden="true"><span /></div>
      <div className="container">
        <SectionHeading
          lang={lang}
          id="rr-title"
          eyebrow={{ bn: "সড়ক নিরাপত্তা ও নিয়ম", en: "Road safety & rules" }}
          title={R.homeTitle}
          lead={R.homeLead}
          center
        />

        <div className={styles.panel}>
          {/* Driving past roadside signs on their posts, with the road moving below */}
          <a href={href} className={styles.guideSigns} aria-hidden="true" tabIndex={-1}>
            <div className={`${styles.track} ${styles.near}`}>
              {[...strip, ...strip].map((s, i) => (
                <span key={i} className={styles.post} style={{ "--i": i % 5 } as React.CSSProperties}><RoadSign kind={s.kind} label="" size={40} /></span>
              ))}
            </div>
            <div className={styles.lane} />
          </a>
          {/* The five habits as stops along a road */}
          <div className={styles.habits} data-reveal>
            <h3>{t(safety.title, lang)}</h3>
            <ol className={styles.road}>
              {safety.items.map((s) => (
                <li key={s.title.en}>
                  <span className={styles.stop}><span className={styles.diamond}><Icon name={s.icon} /></span></span>
                  <span className={styles.habitText}>{t(s.title, lang)}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* The whole card leads to the full road-rules page */}
          <a href={href} className={styles.guide} data-reveal style={{ "--i": 1 } as React.CSSProperties}>
            <div className={styles.guideBody}>
              <p className={styles.guideKicker}>{bn ? "পুরো ট্রাফিক গাইড" : "Full road guide"}</p>
              <h3 className={styles.guideTitle}>{t(R.fullPage, lang)}</h3>
              <ul className={styles.chips}>
                {chips.map(({ Icon: I, text }) => (
                  <li key={text}><I aria-hidden="true" />{text}</li>
                ))}
              </ul>
              <ul className={styles.points}>
                {points.map(({ Icon: I, text }) => (
                  <li key={text}><span><I aria-hidden="true" /></span>{text}</li>
                ))}
              </ul>
              <span className={styles.ctaPill}>{t(R.fullPage, lang)} <ArrowRight aria-hidden="true" /></span>
            </div>
            <span className={styles.guideArrow} aria-hidden="true"><ArrowRight /></span>
          </a>
        </div>
      </div>
    </section>
  );
}
