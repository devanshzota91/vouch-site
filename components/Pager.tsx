import Link from "next/link";
import { pages } from "@/data/content";
import styles from "./Pager.module.css";

/** Previous / next links between pages, so the site reads like a story on phones too. */
export default function Pager({ current }: { current: string }) {
  const i = pages.findIndex((p) => p.href === current);
  const prev = i > 0 ? pages[i - 1] : null;
  const next = i >= 0 && i < pages.length - 1 ? pages[i + 1] : null;
  return (
    <nav className={`band ${styles.pager}`} aria-label="Page navigation">
      <div className={`wrap ${styles.row}`}>
        {prev ? (
          <Link className={styles.link} href={prev.href}>
            <small>Previous</small>
            {prev.label}
          </Link>
        ) : <span />}
        {next && (
          <Link className={`${styles.link} ${styles.next}`} href={next.href}>
            <small>Next</small>
            {next.label}
          </Link>
        )}
      </div>
    </nav>
  );
}
