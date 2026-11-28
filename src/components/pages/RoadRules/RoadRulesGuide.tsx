import { CircleCheck, Hand, Info, Scale } from "lucide-react";
import { roadRules as R } from "@/content/roadRules";
import { digits, homePath, t, type Lang } from "@/lib/i18n";
import { LaneDiagram } from "@/components/road/LaneDiagram";
import { Marking } from "@/components/road/Marking";
import { RoadProgress } from "@/components/road/RoadProgress";
import { RoadSign } from "@/components/road/Signs";
import { SignQuiz } from "@/components/road/SignQuiz";
import { SwingList } from "@/components/road/SwingList";
import { TrafficLight } from "@/components/road/TrafficLight";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import road from "@/components/road/Road.module.css";
import styles from "./RoadRulesGuide.module.css";

/** Full page: traffic lights, all signs, lane position, markings, police signals and key road law. */
export function RoadRulesGuide({ lang }: { lang: Lang }) {
  const lights = {
    red: { name: t(R.lights.red.name, lang), meaning: t(R.lights.red.meaning, lang) },
    yellow: { name: t(R.lights.yellow.name, lang), meaning: t(R.lights.yellow.meaning, lang) },
    green: { name: t(R.lights.green.name, lang), meaning: t(R.lights.green.meaning, lang) },
  };
  const toc = [
    { id: "lights", label: R.lightsTitle },
    { id: "signs", label: R.signsTitle },
    { id: "lane", label: R.laneTitle },
    { id: "markings", label: R.markingsTitle },
    { id: "police", label: R.policeTitle },
    { id: "law", label: R.lawTitle },
    { id: "quiz", label: { bn: "নিজেকে যাচাই", en: "Quick quiz" } },
  ];
  const quizItems = R.groups.flatMap((g) => g.signs.map((s) => ({ kind: s.kind, name: t(s.name, lang) })));

  return (
    <>
      <RoadProgress />
      <section className={styles.intro} aria-labelledby="rr-page-title">
        <div className="container">
          <nav aria-label="breadcrumb" className={styles.crumbs}>
            <a href={homePath(lang)}>{lang === "bn" ? "হোম" : "Home"}</a>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{t(R.crumb, lang)}</span>
          </nav>
          <p className="eyebrow">{t(R.eyebrow, lang)}</p>
          <h1 id="rr-page-title" className={styles.title}>{t(R.title, lang)}</h1>
          <p className={styles.lead}>{t(R.lead, lang)}</p>
          <nav className={styles.toc} aria-label={lang === "bn" ? "এই পেজে" : "On this page"}>
            {toc.map((x, i) => (
              <a key={x.id} href={`#${x.id}`}><span>{digits(i + 1, lang)}</span> {t(x.label, lang)}</a>
            ))}
          </nav>
        </div>
        {/* Two-lane road: traffic keeps left, so eastbound uses the top lane and westbound the bottom */}
        <div className={styles.heroRoad} aria-hidden="true">
          <span className={`${styles.heroCar} ${styles.heroCarEast}`}>
            <svg viewBox="0 0 64 32" width="64" height="32"><rect x="2" y="3" width="58" height="26" rx="8" fill="#f5b301" /><rect x="36" y="7" width="14" height="18" rx="3" fill="#0b1324" opacity=".75" /><rect x="10" y="7" width="9" height="18" rx="3" fill="#0b1324" opacity=".5" /><rect x="59" y="6" width="4" height="5" rx="1.5" fill="#fff7d1" /><rect x="59" y="21" width="4" height="5" rx="1.5" fill="#fff7d1" /></svg>
          </span>
          <span className={`${styles.heroCar} ${styles.heroCarWest}`}>
            <svg viewBox="0 0 64 32" width="64" height="32"><rect x="4" y="3" width="58" height="26" rx="8" fill="#e5484d" /><rect x="14" y="7" width="14" height="18" rx="3" fill="#0b1324" opacity=".75" /><rect x="45" y="7" width="9" height="18" rx="3" fill="#0b1324" opacity=".5" /><rect x="1" y="6" width="4" height="5" rx="1.5" fill="#fff7d1" /><rect x="1" y="21" width="4" height="5" rx="1.5" fill="#fff7d1" /></svg>
          </span>
        </div>
      </section>

      {/* 1. Lights */}
      <section id="lights" className="section section--alt" aria-labelledby="h-lights">
        <div className="container">
          <h2 id="h-lights" className={styles.h2} data-num={digits(1, lang)}>{t(R.lightsTitle, lang)}</h2>
          <div className={`card ${styles.box}`}>
            <TrafficLight items={lights} hint={t(R.tapLight, lang)} playLabel={lang === "bn" ? "নিজে চলুক" : "Auto-play"} />
          </div>
          <p className={styles.note}><Info aria-hidden="true" /> {t(R.lightsNote, lang)}</p>
        </div>
      </section>

      {/* 2. Signs */}
      <section id="signs" className="section" aria-labelledby="h-signs">
        <div className="container">
          <h2 id="h-signs" className={styles.h2} data-num={digits(2, lang)}>{t(R.signsTitle, lang)}</h2>
          <p className={styles.sub}>{t(R.signsLead, lang)}</p>
          {R.groups.map((g) => (
            <div key={g.id} className={styles.group} data-group={g.id}>
              <div className={styles.groupHead}>
                <h3>{t(g.name, lang)}</h3>
                <p>{t(g.hint, lang)}</p>
              </div>
              <SwingList className={styles.signs}>
                {g.signs.map((s, i) => (
                  <li key={s.kind} className={road.signCard} data-reveal style={{ "--i": Math.min(i, 6) } as React.CSSProperties}>
                    <RoadSign kind={s.kind} label={t(s.name, lang)} size={76} />
                    <span className={road.signName}>{t(s.name, lang)}</span>
                    <span className={road.signMeaning}>{t(s.meaning, lang)}</span>
                  </li>
                ))}
              </SwingList>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Lane */}
      <section id="lane" className="section section--alt" aria-labelledby="h-lane">
        <div className={`container ${styles.laneGrid}`}>
          <div>
            <h2 id="h-lane" className={styles.h2} data-num={digits(3, lang)}>{t(R.laneTitle, lang)}</h2>
            <p className={styles.sub}>{t(R.laneLead, lang)}</p>
            <ul className={styles.list}>
              {R.laneRules.map((r) => (
                <li key={r.en}><CircleCheck aria-hidden="true" /> {t(r, lang)}</li>
              ))}
            </ul>
          </div>
          <div className={`card ${styles.box}`}>
            <LaneDiagram you={t(R.laneDiagram.you, lang)} overtake={t(R.laneDiagram.overtake, lang)} oncoming={t(R.laneDiagram.oncoming, lang)} />
          </div>
        </div>
      </section>

      {/* 4. Markings */}
      <section id="markings" className="section" aria-labelledby="h-markings">
        <div className="container">
          <h2 id="h-markings" className={styles.h2} data-num={digits(4, lang)}>{t(R.markingsTitle, lang)}</h2>
          <ul className={styles.markings}>
            {R.markings.map((m) => (
              <li key={m.id} className={`card ${styles.marking}`}>
                <Marking id={m.id} />
                <div>
                  <h3>{t(m.name, lang)}</h3>
                  <p className="muted">{t(m.meaning, lang)}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 5. Police */}
      <section id="police" className="section section--alt" aria-labelledby="h-police">
        <div className="container">
          <h2 id="h-police" className={styles.h2} data-num={digits(5, lang)}>{t(R.policeTitle, lang)}</h2>
          <ul className={styles.police}>
            {R.police.map((p, i) => {
              const full = t(p, lang);
              const dash = full.indexOf("—");
              const headline = dash !== -1 ? full.slice(0, dash).trim() : full;
              const detail   = dash !== -1 ? full.slice(dash + 1).trim() : "";
              return (
                <li key={p.en} className={styles.policeCard} data-reveal style={{ "--i": i } as React.CSSProperties}>
                  <div className={styles.policeTop}>
                    <span className={styles.policeNum}>{digits(i + 1, lang)}</span>
                    <span className={styles.policeIconWrap} data-gesture={i}><Hand aria-hidden="true" /></span>
                  </div>
                  <div className={styles.policeBody}>
                    <strong>{headline}</strong>
                    {detail && <p>{detail}</p>}
                  </div>
                </li>
              );
            })}
          </ul>
          <p className={styles.note}><Info aria-hidden="true" /> {t(R.policeNote, lang)}</p>
        </div>
      </section>

      {/* 6. Law */}
      <section id="law" className="section" aria-labelledby="h-law">
        <div className="container">
          <h2 id="h-law" className={styles.h2} data-num={digits(6, lang)}>{t(R.lawTitle, lang)}</h2>
          <p className={styles.sub}>{t(R.lawLead, lang)}</p>
          <ol className={styles.laws}>
            {R.laws.map((l, i) => (
              <li key={l.en} className="card" data-reveal style={{ "--i": Math.min(i, 5) } as React.CSSProperties}><span className={styles.lawNum}>{digits(i + 1, lang)}</span> <span>{t(l, lang)}</span></li>
            ))}
          </ol>
          <p className={styles.note}><Scale aria-hidden="true" /> {t(R.lawNote, lang)}</p>
        </div>
      </section>

      {/* 7. Quiz */}
      <section id="quiz" className="section section--alt" aria-labelledby="h-quiz">
        <div className="container">
          <h2 id="h-quiz" className={styles.h2} data-num={digits(7, lang)}>{lang === "bn" ? "নিজেকে যাচাই করুন" : "Test yourself"}</h2>
          <p className={styles.sub}>{lang === "bn" ? "সাইনগুলো কতটা মনে আছে? খেলার ছলে দেখে নিন।" : "How well do you know the signs? Find out in a quick game."}</p>
          <SignQuiz items={quizItems} lang={lang} />

          <div className={styles.cta}>
            <div>
              <h2>{t(R.ctaTitle, lang)}</h2>
              <p>{t(R.ctaLead, lang)}</p>
            </div>
            <WhatsAppButton lang={lang} size="lg" message={R.ctaMessage} />
          </div>
        </div>
      </section>
    </>
  );
}
