"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import styles from "./HoloCloset.module.css";

/**
 * Scroll story: an AI hologram walks into a walk-in closet as the visitor scrolls.
 * The section is taller than the screen; its inner stage sticks in place while a
 * progress value (--p, 0 to 1) drives the walk, the garment scans and the copy.
 */

// Garments on the left and right rails, back to front. t = scroll progress at which the hologram scans it.
const left = [
  { x: 214, y: 196, w: 14, h: 46, c: "#f2b632", t: 0.82 },
  { x: 196, y: 192, w: 18, h: 56, c: "#2a6fdb", t: 0.7 },
  { x: 172, y: 186, w: 22, h: 70, c: "#f6eef3", t: 0.58 },
  { x: 142, y: 178, w: 28, h: 88, c: "#e6266b", t: 0.46 },
  { x: 104, y: 168, w: 36, h: 110, c: "#3c8f6e", t: 0.34 },
];
const right = [
  { x: 372, y: 196, w: 14, h: 46, c: "#e6266b", t: 0.86 },
  { x: 386, y: 192, w: 18, h: 56, c: "#f6eef3", t: 0.74 },
  { x: 406, y: 186, w: 22, h: 70, c: "#f2b632", t: 0.62 },
  { x: 430, y: 178, w: 28, h: 88, c: "#2a6fdb", t: 0.5 },
  { x: 460, y: 168, w: 36, h: 110, c: "#1a1020", t: 0.38 },
];

const beats = [
  { at: 0, title: "Meet the new resident of your closet", text: "An AI stylist that lives with your clothes, not inside a shop." },
  { at: 0.35, title: "It walks the rails and scans every hanger", text: "The jacket from Sarojini, the kurta from your cousin's wedding, the jeans you swear still fit." },
  { at: 0.7, title: "Then it tells you what you already own", text: "Before you tap \u201cbuy\u201d, it shows the outfits waiting in your wardrobe." },
];

export default function HoloCloset() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const travel = r.height - window.innerHeight;
      const p = travel > 0 ? Math.min(1, Math.max(0, -r.top / travel)) : 0;
      el.style.setProperty("--p", p.toFixed(4));
      el.dataset.beat = String(beats.filter((b) => p >= b.at).length - 1);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section id="how" ref={ref} className={styles.story} data-beat="0" style={{ "--p": 0 } as CSSProperties} aria-label="An AI hologram walks into a walk-in closet">
      <div className={styles.stage}>
        <div className={styles.copy}>
          <span className={styles.pill}>Your closet, but it talks back</span>
          <div className={styles.beats}>
            {beats.map((b, i) => (
              <div key={b.title} className={styles.beat} data-i={i}>
                <h2>{b.title}</h2>
                <p>{b.text}</p>
              </div>
            ))}
          </div>
          <div className={styles.progress} aria-hidden="true"><i /></div>
        </div>

        <svg className={styles.scene} viewBox="0 0 600 460" role="img" aria-label="A glowing blue hologram of a person walking down a walk-in closet lined with clothes, scanning each garment it passes">
          <defs>
            <linearGradient id="hc-back" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a2546" /><stop offset="1" stopColor="#22152b" /></linearGradient>
            <linearGradient id="hc-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a1a33" /><stop offset="1" stopColor="#120a16" /></linearGradient>
            <linearGradient id="hc-wallL" x1="0" x2="1"><stop offset="0" stopColor="#1c1123" /><stop offset="1" stopColor="#2d1d38" /></linearGradient>
            <linearGradient id="hc-wallR" x1="1" x2="0"><stop offset="0" stopColor="#1c1123" /><stop offset="1" stopColor="#2d1d38" /></linearGradient>
            <linearGradient id="hc-holo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8ff7ff" stopOpacity=".95" /><stop offset="1" stopColor="#3fd0ff" stopOpacity=".55" /></linearGradient>
            <radialGradient id="hc-beam" cx=".5" cy="1" r=".9"><stop offset="0" stopColor="#5ef2ff" stopOpacity=".55" /><stop offset="1" stopColor="#5ef2ff" stopOpacity="0" /></radialGradient>
            <radialGradient id="hc-lamp" cx=".5" cy="0" r="1"><stop offset="0" stopColor="#ffd98a" stopOpacity=".5" /><stop offset="1" stopColor="#ffd98a" stopOpacity="0" /></radialGradient>
            <pattern id="hc-scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="2" fill="#bffbff" opacity=".35" /></pattern>
          </defs>

          {/* Room in one-point perspective */}
          <rect width="600" height="460" fill="#120a16" />
          <polygon points="0,0 230,150 230,300 0,460" fill="url(#hc-wallL)" />
          <polygon points="600,0 370,150 370,300 600,460" fill="url(#hc-wallR)" />
          <polygon points="0,0 600,0 370,150 230,150" fill="#170d1d" />
          <rect x="230" y="150" width="140" height="150" fill="url(#hc-back)" />
          <polygon points="0,460 230,300 370,300 600,460" fill="url(#hc-floor)" />
          {/* Ceiling light strip and its glow */}
          <polygon points="120,40 480,40 352,138 248,138" fill="url(#hc-lamp)" />
          <polygon points="250,136 350,136 362,128 238,128" fill="#ffe6a8" opacity=".9" />
          {/* Back wall: mirror */}
          <rect x="276" y="176" width="48" height="96" rx="24" fill="#4d3a5c" stroke="#f2b632" strokeWidth="2" />
          <rect x="284" y="186" width="10" height="70" rx="5" fill="#fff" opacity=".12" />
          {/* Shelves at the back corners */}
          <rect x="236" y="250" width="34" height="4" fill="#5a4560" /><rect x="330" y="250" width="34" height="4" fill="#5a4560" />
          <rect x="240" y="238" width="10" height="12" rx="2" fill="#e6266b" /><rect x="254" y="242" width="12" height="8" rx="2" fill="#f2b632" />
          <rect x="336" y="240" width="12" height="10" rx="2" fill="#2a6fdb" /><rect x="352" y="236" width="8" height="14" rx="2" fill="#f6eef3" />
          {/* Clothes rails */}
          <line x1="60" y1="150" x2="236" y2="188" stroke="#c98a3e" strokeWidth="4" strokeLinecap="round" />
          <line x1="540" y1="150" x2="364" y2="188" stroke="#c98a3e" strokeWidth="4" strokeLinecap="round" />

          {[...left, ...right].map((g, i) => (
            <g key={i} className={styles.garment} style={{ "--t": g.t } as CSSProperties}>
              <path d={`M${g.x + g.w / 2} ${g.y - 8} v8`} stroke="#ddd" strokeWidth="1.5" />
              <rect x={g.x} y={g.y} width={g.w} height={g.h} rx={g.w / 6} fill={g.c} />
              <rect x={g.x} y={g.y} width={g.w} height={g.h} rx={g.w / 6} fill="#5ef2ff" className={styles.lit} />
              <rect x={g.x - 2} y={g.y - 2} width={g.w + 4} height={g.h + 4} rx={g.w / 5} fill="none" stroke="#8ff7ff" strokeWidth="1.5" className={styles.lit} />
            </g>
          ))}

          {/* Hologram: projector glow, then the figure, which walks deeper as --p grows */}
          <g className={styles.walker}>
            <ellipse cx="0" cy="0" rx="46" ry="10" fill="#5ef2ff" opacity=".35" />
            <polygon points="-40,0 40,0 26,-190 -26,-190" fill="url(#hc-beam)" className={styles.beam} />
            <g className={styles.body}>
              {/* back leg and arm */}
              <g className={`${styles.limb} ${styles.legB}`}><rect x="-7" y="-92" width="13" height="90" rx="6" fill="url(#hc-holo)" opacity=".55" /></g>
              <g className={`${styles.limb} ${styles.armB}`}><rect x="-6" y="-168" width="11" height="70" rx="5.5" fill="url(#hc-holo)" opacity=".5" /></g>
              {/* torso and head */}
              <path d="M-20 -170 q20 -10 40 0 l-4 80 h-32z" fill="url(#hc-holo)" />
              <path d="M-20 -170 q20 -10 40 0 l-4 80 h-32z" fill="url(#hc-scan)" />
              <rect x="-5" y="-184" width="10" height="12" rx="4" fill="url(#hc-holo)" />
              <circle cx="0" cy="-200" r="16" fill="url(#hc-holo)" />
              <circle cx="0" cy="-200" r="16" fill="url(#hc-scan)" />
              <path d="M2 -204 h10" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity=".9" />
              {/* front leg and arm */}
              <g className={`${styles.limb} ${styles.legF}`}><rect x="-7" y="-92" width="13" height="90" rx="6" fill="url(#hc-holo)" /><rect x="-7" y="-92" width="13" height="90" rx="6" fill="url(#hc-scan)" /></g>
              <g className={`${styles.limb} ${styles.armF}`}><rect x="-6" y="-168" width="11" height="70" rx="5.5" fill="url(#hc-holo)" /></g>
              {/* outline for the hologram edge */}
              <path d="M-20 -170 q20 -10 40 0 l-4 80 h-32z" fill="none" stroke="#bffbff" strokeWidth="1.2" opacity=".8" />
              <circle cx="0" cy="-200" r="16" fill="none" stroke="#bffbff" strokeWidth="1.2" opacity=".8" />
            </g>
            {/* scanning beam the hologram casts sideways at the rails */}
            <polygon points="-18,-150 -150,-210 -150,-90" fill="#5ef2ff" opacity=".12" className={styles.sweep} />
            <polygon points="18,-150 150,-210 150,-90" fill="#5ef2ff" opacity=".12" className={styles.sweep} />
          </g>

          {/* Readout once the scan finishes */}
          <g className={styles.readout}>
            <rect x="214" y="22" width="172" height="44" rx="22" fill="#1a1020" stroke="#5ef2ff" strokeWidth="1.5" />
            <circle cx="238" cy="44" r="8" fill="#3fbf7f" />
            <path d="M234 44 l3 3 6 -7" stroke="#fff" strokeWidth="2" fill="none" />
            <text x="254" y="49" fill="#f6eef3" fontSize="14" fontWeight="800">10 items, 23 outfits</text>
          </g>
        </svg>
      </div>
    </section>
  );
}
