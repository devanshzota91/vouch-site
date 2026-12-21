"use client";

import { useState } from "react";
import { launches, type Launch } from "@/data/content";
import Src from "./Src";
import styles from "./LaunchTimeline.module.css";

const filters: { key: "all" | Launch["who"]; label: string }[] = [
  { key: "all", label: "All" },
  { key: "Myntra", label: "Myntra" },
  { key: "Ajio", label: "Ajio" },
  { key: "Glance", label: "Glance" },
  { key: "General AI", label: "Google and ChatGPT" },
];

export default function LaunchTimeline() {
  const [f, setF] = useState<(typeof filters)[number]["key"]>("all");
  const rows = launches.filter((l) => f === "all" || l.who === f);
  return (
    <>
      <div className="chips" role="group" aria-label="Filter launches" style={{ margin: "16px 0" }}>
        {filters.map((x) => (
          <button key={x.key} type="button" className="chip hot" aria-pressed={f === x.key} onClick={() => setF(x.key)}>
            {x.label}
          </button>
        ))}
      </div>
      <ol className={styles.list}>
        {rows.map((r) => (
          <li key={r.who + r.when + r.text.slice(0, 20)} className={styles.row}>
            <b className={styles.when}>{r.when}</b>
            <p>
              <span className={styles.who}>{r.who}</span>
              {r.text}
              <Src ids={r.src} />
            </p>
          </li>
        ))}
      </ol>
    </>
  );
}
