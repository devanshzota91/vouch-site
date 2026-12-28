"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { media } from "@/data/media";
import styles from "./Reel.module.css";

/**
 * Full-screen opening. Plays the intro video from public/media when it exists
 * (kept out of the repository); otherwise shows the copy on a dark background.
 */
export default function Reel() {
  const ref = useRef<HTMLVideoElement>(null);
  const [hasVideo, setHasVideo] = useState(true);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    // The file may have failed before React attached onError (it loads during server render).
    if (v.error || v.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
      setHasVideo(false);
      return;
    }
    // Respect reduced-motion: show the first frame instead of autoplaying.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) v.pause();
  }, []);

  /**
   * "Show me how": glide down to the hologram scene, then keep scrolling slowly
   * through it so the walk plays by itself. Any wheel, touch or key stops it.
   */
  const tour = (e: MouseEvent<HTMLAnchorElement>) => {
    const story = document.getElementById("how");
    if (!story) return;
    e.preventDefault();
    // Instant jumps per frame; the page-wide smooth scrolling would fight the animation.
    const go = (y: number) => window.scrollTo({ top: y, behavior: "instant" as ScrollBehavior });
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = window.scrollY;
    const top = story.getBoundingClientRect().top + window.scrollY - (document.querySelector("header")?.clientHeight ?? 0);
    const endAt = Number(story.dataset.tourEnd ?? 1);
    const end = top + (story.offsetHeight - window.innerHeight) * endAt;
    if (reduce) { go(top); return; }

    let raf = 0;
    let t0 = 0;
    const lead = 900; // ms to reach the scene
    const walk = Math.min(16000, Math.max(5000, (end - top) * 2.6)); // ms to play the scene
    const stop = () => {
      cancelAnimationFrame(raf);
      for (const ev of ["wheel", "touchstart", "keydown", "pointerdown"] as const) window.removeEventListener(ev, stop);
    };
    for (const ev of ["wheel", "touchstart", "keydown", "pointerdown"] as const) window.addEventListener(ev, stop, { passive: true });
    const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);
    const step = (now: number) => {
      if (!t0) t0 = now;
      const t = now - t0;
      if (t < lead) go(start + (top - start) * ease(t / lead));
      else if (t < lead + walk) go(top + (end - top) * ((t - lead) / walk));
      else { go(end); stop(); return; }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  };

  const toggleSound = () => {
    const v = ref.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
    if (!v.muted) v.play().catch(() => {});
  };

  return (
    <section className={styles.reel} aria-label="Intro">
      {hasVideo && (
        <video
          ref={ref}
          className={styles.video}
          src={media.intro}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          onError={() => setHasVideo(false)}
        />
      )}
      <div className={styles.shade} aria-hidden="true" />
      <div className={styles.copy}>
        <h1>Okay, but what if teenage you had this?</h1>
        <p>
          7:52am. School bus at 8. A cupboard stuffed with clothes, a bed buried under rejected outfits, and you
          announcing, with total conviction, that you own nothing to wear. Meanwhile your phone, which could have solved
          this in four seconds, was busy downloading a ringtone.
        </p>
        <p>Teen you deserved a closet that scrolls, matches and tells you the truth. Grown-up you can finally have one.</p>
        <div className="btns">
          <a className="btn primary" href="#how" onClick={tour}>Show me how</a>
          {hasVideo && (
            <button type="button" className="btn" onClick={toggleSound}>
              {muted ? "Sound on" : "Sound off"}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
