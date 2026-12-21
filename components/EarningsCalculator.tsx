"use client";

import { useState, type CSSProperties } from "react";
import Src from "./Src";
import styles from "./EarningsCalculator.module.css";

const users = (m: number) => (m >= 1e7 ? "1 crore users" : `${m / 1e5} lakh users`);
const rupees = (n: number) => (n >= 1e7 ? `₹${(n / 1e7).toFixed(1)} crore` : `₹${(n / 1e5).toFixed(1)} lakh`);

type SliderProps = { id: string; label: string; min: number; max: number; step: number; value: number; tip: string; onChange: (v: number) => void };

function Slider({ id, label, min, max, step, value, tip, onChange }: SliderProps) {
  const p = (value - min) / (max - min);
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>{label}</label>
      <div className={styles.rng} style={{ "--p": p } as CSSProperties}>
        <span className={styles.tip} aria-hidden="true">{tip}</span>
        <input id={id} type="range" min={min} max={max} step={step} value={value} aria-valuetext={tip} onChange={(e) => onChange(Number(e.target.value))} />
      </div>
    </div>
  );
}

export default function EarningsCalculator() {
  const [mau, setMau] = useState(1_000_000);
  const [conv, setConv] = useState(3);
  const [price, setPrice] = useState(99);
  const yearly = (mau * conv) / 100 * price * 12;

  return (
    <div className={`card ${styles.calc}`}>
      <Slider id="mau" label="Monthly active users" min={100_000} max={10_000_000} step={100_000} value={mau} tip={users(mau)} onChange={setMau} />
      <Slider id="conv" label="Share who pay" min={1} max={10} step={0.5} value={conv} tip={`${conv}% pay`} onChange={setConv} />
      <Slider id="price" label="Price per month (₹)" min={49} max={399} step={10} value={price} tip={`₹${price} a month`} onChange={setPrice} />
      <p className={styles.out} aria-live="polite">
        At {users(mau)}, {conv}% paying ₹{price} a month, that is <output>{rupees(yearly)}</output> a year in subscriptions.
      </p>
      <p className={styles.small}>
        Adjustable assumptions, not reported figures. Compare with an affiliate model: Glance takes a cut when a shopper buys through its links
        <Src ids={["glanceTC"]} />.
      </p>
    </div>
  );
}
