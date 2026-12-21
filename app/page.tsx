import Link from "next/link";
import Reel from "@/components/Reel";
import WardrobeRail from "@/components/WardrobeRail";
import ClosetCheck from "@/components/ClosetCheck";
import { pages } from "@/data/content";
import styles from "./home.module.css";

const blurbs: Record<string, string> = {
  "/market": "How big India's online fashion market is, and why Gen Z now runs it.",
  "/evidence": "Does AI styling and try-on actually make people buy more? The numbers.",
  "/rivals": "What Myntra, Ajio, Glance, Google and ChatGPT have already launched.",
  "/closet-apps": "Alta, Whering and friends: funding, users and how they make money.",
  "/pricing": "Will Indians pay for a closet app? Plus a calculator to play with.",
  "/questions": "Three big questions, with the best evidence on each side.",
};

export default function Home() {
  return (
    <>
      <Reel />

      <section id="how" className={`band dark ${styles.hero}`}>
        <div className={`wrap ${styles.heroGrid}`}>
          <div>
            <span className={styles.pill}>Your closet, but it talks back</span>
            <h2 className={styles.heroTitle}>Vouch wants to be there right before every fashion purchase in India</h2>
            <p className="lead">
              It knows what you already own. A shopping app only knows what you bought from it. Try the closet check
              below, then explore the market, the rivals and the big open questions.
            </p>
            <div className="btns">
              <a className="btn sun" href="#play">Try the closet check</a>
              <Link className="btn" href="/questions">The big questions</Link>
            </div>
          </div>
          <WardrobeRail />
        </div>
      </section>

      <section id="play" className="band">
        <div className="wrap">
          <h2>Closet check: does the thing you&apos;re about to buy go with what you own?</h2>
          <p className="lead">
            Tick what&apos;s in your wardrobe, pick what&apos;s in your cart, and see how many outfits it unlocks.
            Pairings here are a simple sample set for fun, not Vouch&apos;s model.
          </p>
          <ClosetCheck />
        </div>
      </section>

      <section className="band tint">
        <div className="wrap">
          <h2>Explore</h2>
          <div className="grid" style={{ ["--min" as string]: "260px" }}>
            {pages.slice(1).map((p) => (
              <Link key={p.href} href={p.href} className={`card ${styles.tile}`}>
                <h3>{p.label}</h3>
                <p>{blurbs[p.href]}</p>
                <span className={styles.arrow} aria-hidden="true">→</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
