"use client";

import { useState } from "react";
import { digits, type Lang } from "@/lib/i18n";
import { RoadSign, type SignKind } from "./Signs";
import styles from "./Road.module.css";

type Item = { kind: SignKind; name: string };
type Question = { item: Item; options: string[] };

const ROUNDS = 5;

const T = {
  bn: {
    title: "নিজেকে যাচাই করুন", lead: "৫টি সাইন — প্রতিটির সঠিক নামটি বেছে নিন।", start: "শুরু করুন",
    ask: "এই সাইনটি কী বোঝায়?", next: "পরের সাইন", finish: "ফলাফল দেখুন", again: "আবার খেলুন",
    of: (n: string, t: string) => `${t}টির মধ্যে ${n}টি সঠিক`,
    verdict: (s: number) => (s === ROUNDS ? "দারুণ! আপনি রাস্তার জন্য তৈরি।" : s >= 3 ? "ভালো! আরেকবার চেষ্টা করলেই সব ঠিক হবে।" : "সমস্যা নেই — উপরের সাইনগুলো দেখে আবার চেষ্টা করুন।"),
    right: "সঠিক!", wrong: "সঠিক উত্তর:", q: (i: string, t: string) => `প্রশ্ন ${i}/${t}`,
  },
  en: {
    title: "Test yourself", lead: "5 signs — pick the right name for each.", start: "Start",
    ask: "What does this sign mean?", next: "Next sign", finish: "See result", again: "Play again",
    of: (n: string, t: string) => `${n} of ${t} correct`,
    verdict: (s: number) => (s === ROUNDS ? "Perfect! You're road-ready." : s >= 3 ? "Good! One more try and you'll ace it." : "No worries — check the signs above and try again."),
    right: "Correct!", wrong: "Correct answer:", q: (i: string, t: string) => `Question ${i}/${t}`,
  },
};

function shuffle<T>(a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

/** Options come only from the page's own sign list, so every answer shown is a real sign name. */
function makeRound(items: Item[]): Question[] {
  return shuffle(items).slice(0, ROUNDS).map((item) => {
    const others = shuffle(items.filter((x) => x.name !== item.name)).slice(0, 2).map((x) => x.name);
    return { item, options: shuffle([item.name, ...others]) };
  });
}

export function SignQuiz({ items, lang }: { items: Item[]; lang: Lang }) {
  const t = T[lang];
  const [qs, setQs] = useState<Question[] | null>(null);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const done = qs !== null && idx >= qs.length;

  const start = () => { setQs(makeRound(items)); setIdx(0); setPicked(null); setScore(0); };
  const pick = (opt: string) => {
    if (picked || !qs) return;
    setPicked(opt);
    if (opt === qs[idx].item.name) setScore((s) => s + 1);
  };
  const next = () => { setPicked(null); setIdx((i) => i + 1); };

  if (!qs) {
    return (
      <div className={styles.quiz}>
        <div className={styles.quizIntro}>
          <div className={styles.quizIntroSigns} aria-hidden="true">
            {items.slice(0, 3).map((x, i) => <span key={x.kind} style={{ "--i": i } as React.CSSProperties}><RoadSign kind={x.kind} label="" size={56} /></span>)}
          </div>
          <h3>{t.title}</h3>
          <p>{t.lead}</p>
          <button type="button" className={styles.quizPrimary} onClick={start}>{t.start}</button>
        </div>
      </div>
    );
  }

  if (done) {
    return (
      <div className={styles.quiz}>
        <div className={styles.quizResult} aria-live="polite">
          <div className={styles.quizScore} style={{ "--s": score / ROUNDS } as React.CSSProperties}>
            <span>{digits(score, lang)}</span>
          </div>
          <h3>{t.of(digits(score, lang), digits(ROUNDS, lang))}</h3>
          <p>{t.verdict(score)}</p>
          <button type="button" className={styles.quizPrimary} onClick={start}>{t.again}</button>
        </div>
      </div>
    );
  }

  const q = qs[idx];
  const correct = picked !== null && picked === q.item.name;
  return (
    <div className={styles.quiz}>
      <div className={styles.quizTop}>
        <span>{t.q(digits(idx + 1, lang), digits(ROUNDS, lang))}</span>
        <span className={styles.quizDots} aria-hidden="true">
          {qs.map((_, i) => <i key={i} data-state={i < idx ? "done" : i === idx ? "now" : undefined} />)}
        </span>
      </div>
      <div key={idx} className={styles.quizSign}>
        <RoadSign kind={q.item.kind} label={t.ask} size={120} />
      </div>
      <p className={styles.quizAsk}>{t.ask}</p>
      <div className={styles.quizOptions}>
        {q.options.map((opt) => {
          const state = picked === null ? undefined : opt === q.item.name ? "right" : opt === picked ? "wrong" : "dim";
          return (
            <button key={opt} type="button" data-state={state} disabled={picked !== null} onClick={() => pick(opt)}>
              {opt}
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <div className={styles.quizFeedback} data-ok={correct || undefined} aria-live="polite">
          <span>{correct ? t.right : `${t.wrong} ${q.item.name}`}</span>
          <button type="button" className={styles.quizPrimary} onClick={next}>
            {idx + 1 < qs.length ? t.next : t.finish} →
          </button>
        </div>
      )}
    </div>
  );
}
