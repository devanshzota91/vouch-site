"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { questions } from "@/data/content";
import Src from "./Src";
import styles from "./QuestionTabs.module.css";

export default function QuestionTabs() {
  const [i, setI] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const q = questions[i];

  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const n = (i + (e.key === "ArrowRight" ? 1 : questions.length - 1)) % questions.length;
    setI(n);
    tabs.current[n]?.focus();
  };

  return (
    <>
      <div className={styles.tabs} role="tablist" aria-label="Big questions">
        {questions.map((x, n) => (
          <button
            key={x.title}
            ref={(el) => { tabs.current[n] = el; }}
            id={`tab-${n}`}
            role="tab"
            type="button"
            aria-selected={n === i}
            aria-controls="q-panel"
            tabIndex={n === i ? 0 : -1}
            className={styles.tab}
            onClick={() => setI(n)}
            onKeyDown={onKey}
          >
            {x.title}
          </button>
        ))}
      </div>

      <div id="q-panel" role="tabpanel" aria-labelledby={`tab-${i}`}>
        <div className={styles.cols}>
          <div className={`${styles.side} ${styles.good}`}>
            <h3>For Vouch<small>Evidence the worry is manageable</small></h3>
            <ul>{q.forV.map((c) => <li key={c.text}>{c.text}<Src ids={c.src} /></li>)}</ul>
          </div>
          <div className={`${styles.side} ${styles.bad}`}>
            <h3>Against Vouch<small>Evidence the worry is real</small></h3>
            <ul>{q.against.map((c) => <li key={c.text}>{c.text}<Src ids={c.src} /></li>)}</ul>
          </div>
        </div>
        <p className={styles.take}>{q.take}</p>
      </div>
    </>
  );
}
