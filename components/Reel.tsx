"use client";

import { useEffect, useRef, useState } from "react";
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
          <a className="btn primary" href="#how">Show me how</a>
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
