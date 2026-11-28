"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { digits, type Lang } from "@/lib/i18n";
import { QuizShare } from "./QuizShare";
import { RoadSign, type SignKind } from "./Signs";
import styles from "./Road.module.css";

type Item = { kind: SignKind; name: string; meaning: string; group: string };
/** "name": see the sign, pick its name. "sign": read name + meaning, pick the sign. */
type Question = { item: Item; mode: "name" | "sign"; options: Item[] };
type Level = 1 | 2 | 3;

const LEVELS: Record<Level, { count: number; options: number; sameGroup: boolean; mixed: boolean; seconds: number }> = {
  1: { count: 5, options: 3, sameGroup: false, mixed: false, seconds: 0 },
  2: { count: 6, options: 4, sameGroup: true, mixed: false, seconds: 0 },
  3: { count: 7, options: 4, sameGroup: true, mixed: true, seconds: 12 },
};
const PASS = 0.6;
const STORE = "rr-quiz-badges";

const T = {
  bn: {
    title: "নিজেকে যাচাই করুন", start: "শুরু করুন", startAt: (r: string) => `রাউন্ড ${r} শুরু করুন`,
    levels: ["৫টি সাইন · ৩টি উত্তর", "৬টি সাইন · কাছাকাছি দেখতে উত্তর", "৭টি সাইন · ১২ সেকেন্ড সময় · উল্টো প্রশ্নও"],
    round: (r: string) => `রাউন্ড ${r}`, q: (i: string, t: string) => `প্রশ্ন ${i}/${t}`,
    askName: "এই সাইনটি কী বোঝায়?", askSign: "কোন সাইনটি এটা?",
    next: "পরের প্রশ্ন", finish: "ফলাফল দেখুন", right: "সঠিক!", wrong: "সঠিক উত্তর:", timeout: "সময় শেষ! সঠিক উত্তর:",
    of: (n: string, t: string) => `${t}টির মধ্যে ${n}টি সঠিক`,
    nextRound: (r: string) => `রাউন্ড ${r} খেলুন`, again: "আবার খেলুন", retry: "আবার চেষ্টা করুন",
    passNeed: (n: string) => `পরের রাউন্ড খুলতে অন্তত ${n}টি সঠিক লাগবে।`,
    earned: "নতুন ব্যাজ পেয়েছেন!", perfect: "একটিও ভুল নেই — অসাধারণ!",
    master: "আপনি সব রাউন্ড পার করেছেন। সাইনগুলো এখন আপনার মুখস্থ।",
    badges: ["শিক্ষানবিশ চালক", "দক্ষ চালক", "রোড মাস্টার"], yourBadges: "আপনার ব্যাজ",
    pick: "যেকোনো রাউন্ড বেছে নিন", menu: "রাউন্ড বদলান", reset: "শুরু থেকে",
    resetAsk: "সব ব্যাজ মুছে শুরু থেকে খেলবেন?", yes: "হ্যাঁ, মুছুন", no: "না",
  },
  en: {
    title: "Test yourself", start: "Start", startAt: (r: string) => `Start round ${r}`,
    levels: ["5 signs · 3 choices", "6 signs · look-alike choices", "7 signs · 12 seconds · reverse questions"],
    round: (r: string) => `Round ${r}`, q: (i: string, t: string) => `Question ${i}/${t}`,
    askName: "What does this sign mean?", askSign: "Which sign is this?",
    next: "Next question", finish: "See result", right: "Correct!", wrong: "Correct answer:", timeout: "Time's up! Correct answer:",
    of: (n: string, t: string) => `${n} of ${t} correct`,
    nextRound: (r: string) => `Play round ${r}`, again: "Play again", retry: "Try again",
    passNeed: (n: string) => `Get at least ${n} right to unlock the next round.`,
    earned: "New badge unlocked!", perfect: "Not a single mistake — brilliant!",
    master: "You've cleared every round. You know your signs.",
    badges: ["Learner Driver", "Skilled Driver", "Road Master"], yourBadges: "Your badges",
    pick: "Pick any round", menu: "Change round", reset: "Start over",
    resetAsk: "Clear all badges and start over?", yes: "Yes, clear", no: "No",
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

/** Questions and choices come only from the page's own signs, so every answer is a real sign. */
function makeRound(level: Level, items: Item[], recent: Set<SignKind>): Question[] {
  const cfg = LEVELS[level];
  // Signs not asked last time come first, so consecutive rounds don't repeat
  const pool = [...shuffle(items.filter((x) => !recent.has(x.kind))), ...shuffle(items.filter((x) => recent.has(x.kind)))];
  return pool.slice(0, cfg.count).map((item) => {
    const others = items.filter((x) => x.kind !== item.kind && x.name !== item.name);
    const near = cfg.sameGroup ? shuffle(others.filter((x) => x.group === item.group)) : [];
    const rest = shuffle(others.filter((x) => !near.includes(x)));
    const distractors = [...near, ...rest].slice(0, cfg.options - 1);
    return { item, mode: cfg.mixed && Math.random() < 0.5 ? "sign" : "name", options: shuffle([item, ...distractors]) };
  });
}

function readBadges(): number[] {
  try { return (JSON.parse(localStorage.getItem(STORE) ?? "[]") as number[]).filter((n) => n >= 1 && n <= 3); } catch { return []; }
}

const MEDAL = { 1: ["#cd7f32", "#a0582a"], 2: ["#e2e8f0", "#94a3b8"], 3: ["#ffd75e", "#f5b301"] } as const;

function Medal({ level, locked, size = 64 }: { level: Level; locked?: boolean; size?: number }) {
  const [a, b] = MEDAL[level];
  return (
    <svg viewBox="0 0 64 72" width={size} height={size * 1.125} aria-hidden="true" className={locked ? styles.medalLocked : undefined}>
      <path d="M20 2h10l6 22H26zM34 2h10l-6 22H28z" fill={locked ? "#475569" : "#1f5fbf"} />
      <circle cx="32" cy="44" r="24" fill={locked ? "#334155" : b} />
      <circle cx="32" cy="44" r="19" fill={locked ? "#475569" : a} />
      <path d="M32 32l3.6 7.4 8.1 1.2-5.9 5.7 1.4 8.1L32 50.6l-7.2 3.8 1.4-8.1-5.9-5.7 8.1-1.2z" fill={locked ? "#64748b" : "#fff"} opacity=".92" />
    </svg>
  );
}

function Confetti() {
  const bits = useMemo(
    () => Array.from({ length: 28 }, (_, i) => ({
      x: Math.round(Math.random() * 100), d: Math.round(Math.random() * 400), r: Math.round(Math.random() * 360), dx: Math.round(Math.random() * 160 - 80),
      c: ["#ffc531", "#ef4444", "#22c55e", "#3b82f6", "#ffffff"][i % 5],
    })),
    [],
  );
  return (
    <div className={styles.confetti} aria-hidden="true">
      {bits.map((b, i) => (
        <i key={i} style={{ left: `${b.x}%`, background: b.c, animationDelay: `${b.d}ms`, "--r": `${b.r}deg`, "--dx": `${b.dx}px` } as React.CSSProperties} />
      ))}
    </div>
  );
}

export function SignQuiz({ items, lang }: { items: Item[]; lang: Lang }) {
  const t = T[lang];
  const [badges, setBadges] = useState<number[]>([]);
  const [level, setLevel] = useState<Level>(1);
  const [qs, setQs] = useState<Question[] | null>(null);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<SignKind | "timeout" | null>(null);
  const [score, setScore] = useState(0);
  const [left, setLeft] = useState(0);
  const [newBadge, setNewBadge] = useState(false);
  const recent = useRef<Set<SignKind>>(new Set());
  const [confirmReset, setConfirmReset] = useState(false);
  const menu = () => { setQs(null); setPicked(null); setConfirmReset(false); };
  const resetAll = () => {
    try { localStorage.removeItem(STORE); } catch {}
    setBadges([]); recent.current = new Set(); setConfirmReset(false); setQs(null);
  };

  useEffect(() => setBadges(readBadges()), []);

  const cfg = LEVELS[level];
  const done = qs !== null && idx >= qs.length;
  const q = qs && !done ? qs[idx] : null;

  // Round 3 timer: runs only while the current question is unanswered
  useEffect(() => {
    if (!q || picked !== null || !cfg.seconds) return;
    setLeft(cfg.seconds);
    const end = Date.now() + cfg.seconds * 1000;
    const id = setInterval(() => {
      const s = Math.max(0, (end - Date.now()) / 1000);
      setLeft(s);
      if (s <= 0) { clearInterval(id); setPicked("timeout"); }
    }, 100);
    return () => clearInterval(id);
  }, [q, picked, cfg.seconds]);

  const start = (lv: Level) => {
    const round = makeRound(lv, items, recent.current);
    recent.current = new Set(round.map((x) => x.item.kind));
    setLevel(lv); setQs(round); setIdx(0); setPicked(null); setScore(0); setNewBadge(false);
  };
  const pick = (kind: SignKind) => {
    if (picked !== null || !q) return;
    setPicked(kind);
    if (kind === q.item.kind) setScore((s) => s + 1);
  };
  const next = () => {
    if (!qs) return;
    const last = idx + 1 >= qs.length;
    if (last && score / qs.length >= PASS && !badges.includes(level)) {
      const nb = [...badges, level].sort();
      setBadges(nb); setNewBadge(true);
      try { localStorage.setItem(STORE, JSON.stringify(nb)); } catch {}
    }
    setPicked(null); setIdx((i) => i + 1);
  };

  const nextLevel = (Math.min(3, (badges.length ? Math.max(...badges) : 0) + 1)) as Level;
  const shelf = (
    <div className={styles.quizShelf}>
      <span>{t.yourBadges}</span>
      <div>
        {([1, 2, 3] as Level[]).map((lv) => (
          <span key={lv} className={styles.quizShelfItem} title={t.badges[lv - 1]}>
            <Medal level={lv} locked={!badges.includes(lv)} size={30} />
          </span>
        ))}
      </div>
    </div>
  );

  /* ── Intro ── */
  if (!qs) {
    return (
      <div className={styles.quiz}>
        <div className={styles.quizIntro}>
          <div className={styles.quizIntroSigns} aria-hidden="true">
            {items.slice(0, 3).map((x, i) => <span key={x.kind} style={{ "--i": i } as React.CSSProperties}><RoadSign kind={x.kind} label="" size={56} /></span>)}
          </div>
          <h3>{t.title}</h3>
          <p className={styles.quizPickHint}>{t.pick}</p>
          <div className={styles.quizLevels}>
            {([1, 2, 3] as Level[]).map((lv) => (
              <button key={lv} type="button" data-done={badges.includes(lv) || undefined} data-next={lv === nextLevel || undefined} onClick={() => start(lv)}>
                <Medal level={lv} locked={!badges.includes(lv)} size={26} />
                <span><b>{t.round(digits(lv, lang))} · {t.badges[lv - 1]}</b><small>{t.levels[lv - 1]}</small></span>
                <span className={styles.quizGo} aria-hidden="true">›</span>
              </button>
            ))}
          </div>
          <button type="button" className={styles.quizPrimary} onClick={() => start(nextLevel)}>
            {nextLevel === 1 ? t.start : t.startAt(digits(nextLevel, lang))}
          </button>
          {badges.length > 0 && (confirmReset ? (
            <div className={styles.quizConfirm}>
              <span>{t.resetAsk}</span>
              <button type="button" onClick={resetAll}>{t.yes}</button>
              <button type="button" onClick={() => setConfirmReset(false)}>{t.no}</button>
            </div>
          ) : (
            <button type="button" className={styles.quizLink} onClick={() => setConfirmReset(true)}>↺ {t.reset}</button>
          ))}
        </div>
      </div>
    );
  }

  /* ── Result ── */
  if (done) {
    const total = qs.length;
    const passed = score / total >= PASS;
    const perfect = score === total;
    return (
      <div className={styles.quiz}>
        {(passed || perfect) && <Confetti />}
        <div className={styles.quizResult} aria-live="polite">
          {passed ? (
            <div className={styles.quizMedal}><Medal level={level} size={88} /></div>
          ) : (
            <div className={styles.quizScore} style={{ "--s": score / total } as React.CSSProperties}><span>{digits(score, lang)}</span></div>
          )}
          {passed && newBadge && <p className={styles.quizBadgeNew}>{t.earned}</p>}
          {passed && <p className={styles.quizBadgeName}>{t.badges[level - 1]}</p>}
          <h3>{t.of(digits(score, lang), digits(total, lang))}</h3>
          <p>{perfect ? t.perfect : passed ? (level === 3 ? t.master : "") : t.passNeed(digits(Math.ceil(total * PASS), lang))}</p>
          <div className={styles.quizActions}>
            {passed && level < 3 && (
              <button type="button" className={styles.quizPrimary} onClick={() => start((level + 1) as Level)}>
                {t.nextRound(digits(level + 1, lang))} →
              </button>
            )}
            <button type="button" className={passed && level < 3 ? styles.quizGhost : styles.quizPrimary} onClick={() => start(level)}>
              {passed ? t.again : t.retry}
            </button>
          </div>
          <button type="button" className={styles.quizLink} onClick={menu}>{t.menu}</button>
          <QuizShare lang={lang} score={score} total={total} round={level} passed={passed} badgeName={t.badges[level - 1]} />
          {shelf}
        </div>
      </div>
    );
  }

  /* ── Question ── */
  const cur = q!;
  const answered = picked !== null;
  const correct = picked === cur.item.kind;
  const stateOf = (o: Item) => (!answered ? undefined : o.kind === cur.item.kind ? "right" : o.kind === picked ? "wrong" : "dim");
  return (
    <div className={styles.quiz} data-level={level}>
      <div className={styles.quizTop}>
        <button type="button" className={styles.quizRound} onClick={menu} title={t.menu} aria-label={t.menu}>← {t.round(digits(level, lang))}</button>
        <span>{t.q(digits(idx + 1, lang), digits(qs.length, lang))}</span>
        <span className={styles.quizDots} aria-hidden="true">
          {qs.map((_, i) => <i key={i} data-state={i < idx ? "done" : i === idx ? "now" : undefined} />)}
        </span>
      </div>
      {cfg.seconds > 0 && (
        <div className={styles.quizTimer} data-low={left <= 4 || undefined} aria-hidden="true">
          <span style={{ transform: `scaleX(${answered ? 0 : left / cfg.seconds})` }} />
        </div>
      )}

      {cur.mode === "name" ? (
        <>
          <div key={idx} className={styles.quizSign}><RoadSign kind={cur.item.kind} label={t.askName} size={120} /></div>
          <p className={styles.quizAsk}>{t.askName}</p>
          <div className={styles.quizOptions}>
            {cur.options.map((o) => (
              <button key={o.kind} type="button" data-state={stateOf(o)} disabled={answered} onClick={() => pick(o.kind)}>{o.name}</button>
            ))}
          </div>
        </>
      ) : (
        <>
          <div key={idx} className={styles.quizPrompt}>
            <strong>{cur.item.name}</strong>
            <span>{cur.item.meaning}</span>
          </div>
          <p className={styles.quizAsk}>{t.askSign}</p>
          <div className={styles.quizSignOptions}>
            {cur.options.map((o) => (
              <button key={o.kind} type="button" data-state={stateOf(o)} disabled={answered} onClick={() => pick(o.kind)} aria-label={o.name}>
                <RoadSign kind={o.kind} label={o.name} size={72} />
              </button>
            ))}
          </div>
        </>
      )}

      {answered && (
        <div className={styles.quizFeedback} data-ok={correct || undefined} aria-live="polite">
          <span>{correct ? t.right : `${picked === "timeout" ? t.timeout : t.wrong} ${cur.item.name}`}</span>
          <button type="button" className={styles.quizPrimary} onClick={next}>
            {idx + 1 < qs.length ? t.next : t.finish} →
          </button>
        </div>
      )}
    </div>
  );
}
