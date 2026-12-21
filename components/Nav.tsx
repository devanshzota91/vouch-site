"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { pages } from "@/data/content";
import styles from "./Nav.module.css";

export default function Nav() {
  const path = usePathname();
  const [open, setOpen] = useState(false);

  // Close the menu after navigating, and on Escape.
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  // Stop the page scrolling behind the open phone menu.
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  return (
    <header className={styles.bar}>
      <div className={styles.inner}>
        <Link href="/" className={styles.logo} aria-label="Vouch explainer home">
          <span className={styles.dot} aria-hidden="true" />
          <span>Vouch<span className={styles.soft}>, decoded</span></span>
        </Link>

        <nav aria-label="Main" className={styles.desktop}>
          {pages.slice(1).map((p) => (
            <Link key={p.href} href={p.href} aria-current={path === p.href ? "page" : undefined} className={styles.link}>
              {p.short}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          className={styles.toggle}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((o) => !o)}
        >
          <span className={styles.burger} data-open={open} aria-hidden="true"><i /><i /><i /></span>
          <span className={styles.srOnly}>{open ? "Close menu" : "Open menu"}</span>
        </button>
      </div>

      <nav id="mobile-menu" aria-label="Main" className={styles.mobile} data-open={open} hidden={!open}>
        {pages.map((p) => (
          <Link
            key={p.href}
            href={p.href}
            aria-current={path === p.href ? "page" : undefined}
            className={styles.mlink}
            onClick={() => {
              // Unlock scrolling before navigating so the new page starts at the top.
              document.body.style.overflow = "";
              setOpen(false);
            }}
          >
            {p.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
