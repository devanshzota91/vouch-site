"use client";

import { useState } from "react";
import { cartItems, closetItems } from "@/data/content";
import styles from "./ClosetCheck.module.css";

export default function ClosetCheck() {
  const [owned, setOwned] = useState<Set<string>>(() => new Set(["White shirt", "Blue jeans", "Kurta", "White sneakers"]));
  const [buy, setBuy] = useState("Linen blazer");

  const toggle = (item: string) =>
    setOwned((prev) => {
      const next = new Set(prev);
      if (next.has(item)) next.delete(item);
      else next.add(item);
      return next;
    });

  const matches = cartItems[buy].filter((x) => owned.has(x));
  const outfits = matches.length ? 2 ** matches.length - 1 : 0;

  return (
    <div className={styles.grid}>
      <div>
        <h3>In my closet</h3>
        <div className="chips" role="group" aria-label="Clothes you own">
          {closetItems.map((item) => (
            <button key={item} type="button" className="chip" aria-pressed={owned.has(item)} onClick={() => toggle(item)}>
              {item}
            </button>
          ))}
        </div>
        <h3 style={{ marginTop: 20 }}>About to buy</h3>
        <div className="chips" role="group" aria-label="Item in your cart">
          {Object.keys(cartItems).map((item) => (
            <button key={item} type="button" className="chip hot" aria-pressed={item === buy} onClick={() => setBuy(item)}>
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className={`card ${styles.result}`} aria-live="polite">
        {outfits ? (
          <>
            <b className={styles.big}>{outfits} outfit{outfits > 1 ? "s" : ""}</b>
            <p>
              The {buy.toLowerCase()} works with {matches.length} thing{matches.length > 1 ? "s" : ""} you already own:
            </p>
            <ul>{matches.map((m) => <li key={m}>{m}</li>)}</ul>
          </>
        ) : (
          <>
            <b className={styles.big}>Think twice</b>
            <p>
              Nothing ticked in your closet pairs with the {buy.toLowerCase()}. That&apos;s the purchase a closet app
              would flag before you check out.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
