"use client";

import { useRef, useState } from "react";
import { digits, type Lang } from "@/lib/i18n";
import { RoadSign, type SignKind } from "./Signs";
import { SwingList } from "./SwingList";
import styles from "./Road.module.css";

type Group = { id: string; name: string; hint: string; signs: { kind: SignKind; name: string; meaning: string }[] };

/** Shape that identifies each sign family at a glance. */
function Shape({ id }: { id: string }) {
  if (id === "warning") return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2 19 18H1Z" fill="#fff" stroke="#d62828" strokeWidth="2.4" strokeLinejoin="round" /></svg>;
  if (id === "informative") return <svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2" y="2" width="16" height="16" rx="3" fill="#1f5fbf" /></svg>;
  if (id === "mandatory") return <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.5" fill="#1f5fbf" /></svg>;
  return <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7.5" fill="#fff" stroke="#d62828" strokeWidth="3" /></svg>;
}

/**
 * One sign family at a time instead of all 29 cards in a row. Every panel stays in the HTML
 * (inactive ones are `hidden`), so search engines and find-in-page still see every sign.
 */
export function SignTabs({ groups, lang, signClass, nameClass, meaningClass }: {
  groups: Group[]; lang: Lang; signClass: string; nameClass: string; meaningClass: string;
}) {
  const [active, setActive] = useState(groups[0].id);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (i + d + groups.length) % groups.length;
    setActive(groups[n].id);
    tabs.current[n]?.focus();
  };

  return (
    <div className={styles.signTabs}>
      <div className={styles.signTabList} role="tablist" aria-label={lang === "bn" ? "সাইনের ধরন" : "Sign types"}>
        {groups.map((g, i) => (
          <button
            key={g.id}
            ref={(el) => { tabs.current[i] = el; }}
            type="button"
            role="tab"
            id={`tab-${g.id}`}
            aria-selected={active === g.id}
            aria-controls={`panel-${g.id}`}
            tabIndex={active === g.id ? 0 : -1}
            data-group={g.id}
            onClick={() => setActive(g.id)}
            onKeyDown={(e) => onKey(e, i)}
          >
            <Shape id={g.id} />
            <span>{g.name}</span>
            <small>{digits(g.signs.length, lang)}</small>
          </button>
        ))}
      </div>

      {groups.map((g) => (
        <div key={g.id} id={`panel-${g.id}`} role="tabpanel" aria-labelledby={`tab-${g.id}`} hidden={active !== g.id} className={styles.signPanel} data-group={g.id}>
          <p className={styles.signPanelHint}>{g.hint}</p>
          <SwingList className={styles.signGrid}>
            {g.signs.map((s, i) => (
              <li key={s.kind} className={signClass} style={{ "--i": Math.min(i, 8) } as React.CSSProperties}>
                <RoadSign kind={s.kind} label={s.name} size={76} />
                <span className={nameClass}>{s.name}</span>
                <span className={meaningClass}>{s.meaning}</span>
              </li>
            ))}
          </SwingList>
        </div>
      ))}
    </div>
  );
}
