import { ArrowRight, Signpost, TrafficCone, Trophy } from "lucide-react";
import { roadRules as R } from "@/content/roadRules";
import { digits, t, type Lang } from "@/lib/i18n";
import { RoadSign } from "@/components/road/Signs";
import { SectionHeading } from "@/components/ui/SectionHeading";
import styles from "./RoadRules.module.css";

/** Home teaser: one card that sells the full /road-rules page instead of repeating it. */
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
        <SectionHeading lang={lang} id="rr-title" eyebrow={R.eyebrow} title={R.homeTitle} lead={R.homeLead} center />

        <a href={href} className={styles.promo} data-reveal>
          <div className={styles.marquee} aria-hidden="true">
            <div className={styles.marqueeTrack}>
              {[...strip, ...strip].map((s, i) => (
                <span key={i} className={styles.marqueeSign}><RoadSign kind={s.kind} label="" size={56} /></span>
              ))}
            </div>
          </div>
          <div className={styles.promoBody}>
            <ul className={styles.points}>
              {points.map(({ Icon, text }) => (
                <li key={text}><span><Icon aria-hidden="true" /></span>{text}</li>
              ))}
            </ul>
            <span className={styles.promoCta}>
              {t(R.fullPage, lang)} <ArrowRight aria-hidden="true" />
            </span>
          </div>
        </a>
      </div>
    </section>
  );
}
