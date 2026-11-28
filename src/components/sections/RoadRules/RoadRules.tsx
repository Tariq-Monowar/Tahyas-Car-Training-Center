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
  const points = [
    { Icon: TrafficCone, text: bn ? "চৌরাস্তায় লাইভ ট্রাফিক — বাতি বদলান, ট্রাফিক পুলিশের কাণ্ড দেখুন" : "A live junction — switch the lights and watch the traffic policeman react" },
    { Icon: Signpost, text: bn ? `${digits(allSigns.length, lang)}টি রোড সাইন, লেন, রাস্তার দাগ ও আইন` : `${allSigns.length} road signs, lanes, markings and the law` },
    { Icon: Trophy, text: bn ? "৩ রাউন্ডের কুইজ — খেলে ব্যাজ জিতুন" : "A 3-round quiz — play and win badges" },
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

        <div className={styles.panel} data-reveal>
          {/* The card's roof: a road with signs drifting past */}
          <a href={href} className={styles.marquee} aria-hidden="true" tabIndex={-1}>
            <div className={styles.marqueeTrack}>
              {[...strip, ...strip].map((s, i) => (
                <span key={i} className={styles.marqueeSign}><RoadSign kind={s.kind} label="" size={50} /></span>
              ))}
            </div>
          </a>

          <div className={styles.body}>
            {/* The five habits */}
            <div className={styles.habits}>
              <h3>{t(safety.title, lang)}</h3>
              <ul>
                {safety.items.map((s, i) => (
                  <li key={s.title.en} style={{ "--i": i } as React.CSSProperties}>
                    <span className={styles.diamond}><Icon name={s.icon} /></span>
                    <span>{t(s.title, lang)}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* The way into the full road-rules page */}
            <div className={styles.promo}>
              <h3>{bn ? "পুরো ট্রাফিক গাইড" : "The full road guide"}</h3>
              <ul className={styles.points}>
                {points.map(({ Icon: I, text }) => (
                  <li key={text}><span><I aria-hidden="true" /></span>{text}</li>
                ))}
              </ul>
              <a href={href} className={styles.promoCta}>
                {t(R.fullPage, lang)} <ArrowRight aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
