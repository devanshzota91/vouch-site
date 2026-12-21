import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import Src from "@/components/Src";
import Pager from "@/components/Pager";
import { comps } from "@/data/content";
import styles from "./closet-apps.module.css";

export const metadata: Metadata = {
  title: "Closet apps worldwide",
  description: "Alta, Whering and other wardrobe apps: funding, users and business models.",
};

export default function ClosetAppsPage() {
  return (
    <>
      <PageHeader
        title="Closet apps around the world: who they are, who backs them, how they make money"
        lead="Neither Alta nor Whering relies on consumer subscriptions as its main business. Alta sells its AI to fashion companies; Whering pairs a freemium app with shopping commissions and resale."
      />
      <section className="band dark">
        <div className="wrap grid" style={{ ["--min" as string]: "300px" }}>
          {comps.map((c) => (
            <article className={styles.card} key={c.name}>
              <h3>{c.name}</h3>
              <dl className={styles.dl}>
                {c.rows.map((r) => (
                  <div key={r.k} className={styles.row}>
                    <dt>{r.k}</dt>
                    <dd>{r.v}<Src ids={r.src} /></dd>
                  </div>
                ))}
              </dl>
            </article>
          ))}
        </div>
      </section>
      <Pager current="/closet-apps" />
    </>
  );
}
