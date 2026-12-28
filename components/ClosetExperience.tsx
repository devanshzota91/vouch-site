"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { outfits } from "@/data/outfits";
import HoloCloset from "./HoloCloset";
import type { ClosetScene } from "./closet3d/scene";
import styles from "./ClosetExperience.module.css";

/**
 * The walk-in closet scroll story in 3D. The section is several screens tall;
 * its stage sticks in place while scroll progress drives the scene:
 * smart-glasses view of carved doors, doors open, out-of-body hand-off to
 * third person, a hologram walks in, the room is revealed, and a swipeable
 * ring of saved outfits powers up in the middle.
 */
export default function ClosetExperience() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const sceneRef = useRef<ClosetScene | null>(null);
  const [supported, setSupported] = useState(true);
  const [active, setActive] = useState(0);
  const [labels, setLabels] = useState<string[]>([]);
  const [clock, setClock] = useState("");

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;
    // WebGL check: fall back to the 2D scene where 3D isn't available.
    const probe = document.createElement("canvas");
    if (!(probe.getContext("webgl2") || probe.getContext("webgl"))) { setSupported(false); return; }

    let disposed = false;
    let raf = 0;
    let io: IntersectionObserver | null = null;
    let ro: ResizeObserver | null = null;
    const now = new Date();
    setClock(now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));

    const progress = () => {
      const r = section.getBoundingClientRect();
      const travel = r.height - window.innerHeight;
      return travel > 0 ? Math.min(1, Math.max(0, -r.top / travel)) : 0;
    };
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const p = progress();
        section.style.setProperty("--p", p.toFixed(4));
        section.dataset.stage = p < 0.12 ? "lens" : p < 0.3 ? "doors" : p < 0.4 ? "exit" : p < 0.6 ? "walk" : p < 0.86 ? "reveal" : "ring";
        sceneRef.current?.setProgress(p);
      });
    };

    import("./closet3d/scene").then(({ createClosetScene }) => {
      if (disposed) return;
      const hi = window.matchMedia("(pointer: fine)").matches && window.innerWidth > 900;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let s: ClosetScene;
      try {
        s = createClosetScene(canvas, { hi, reduced, onActive: (i) => setActive(i) });
      } catch {
        setSupported(false);
        return;
      }
      sceneRef.current = s;
      setLabels(s.labels);
      s.onLabels((a, opacity) => {
        a.forEach((l, i) => {
          const el = labelRefs.current[i];
          if (!el) return;
          // Keep labels fully on screen
          const half = el.offsetWidth / 2 + 8;
          const x = Math.min(canvas.clientWidth - half, Math.max(half, l.x));
          const y = Math.max(el.offsetHeight + 12, l.y);
          el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
          el.style.opacity = l.visible ? String(opacity) : "0";
        });
      });
      s.setProgress(progress());
      onScroll();
      // Only render while the section is on screen.
      io = new IntersectionObserver(([e]) => (e.isIntersecting ? s.start() : s.stop()), { rootMargin: "200px" });
      io.observe(section);
      ro = new ResizeObserver(() => s.resize());
      ro.observe(canvas);
      section.dataset.ready = "true";
    });

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();
    return () => {
      disposed = true;
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
      io?.disconnect();
      ro?.disconnect();
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  /* Swipe the hologram ring (horizontal drags only; vertical still scrolls the page). */
  const drag = useRef<{ x: number; t: number; id: number } | null>(null);
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    const s = sceneRef.current;
    if (!s?.ringReady()) return;
    drag.current = { x: e.clientX, t: performance.now(), id: e.pointerId };
    e.currentTarget.setPointerCapture(e.pointerId);
    s.dragStart();
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const t = performance.now();
    sceneRef.current?.dragMove(e.clientX - d.x, (t - d.t) / 1000);
    d.x = e.clientX;
    d.t = t;
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current || drag.current.id !== e.pointerId) return;
    drag.current = null;
    sceneRef.current?.dragEnd();
  };

  if (!supported) return <HoloCloset />;
  const o = outfits[active];

  return (
    <section id="how" ref={sectionRef} className={styles.story} data-stage="lens" data-tour-end="0.95" style={{ "--p": 0 } as CSSProperties} aria-label="Walk into your closet: a 3D scene">
      <div className={styles.stage}>
        <div
          className={styles.canvasWrap}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
        >
          <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
          <div className={styles.loading} aria-hidden="true">Loading the closet…</div>
        </div>

        {/* Smart-glasses heads-up display (first person only) */}
        <div className={styles.hud} aria-hidden="true">
          <div className={styles.lens} />
          <div className={styles.hudTop}>
            <span className={styles.rec} />
            <span>Vouch Lens</span>
            <span className={styles.sep} />
            <span>{clock}</span>
            <span className={styles.battery}><i /></span>
          </div>
          <div className={styles.reticle} />
          <div className={styles.hudCard}>
            <small>Closet detected</small>
            <b>Your walk-in closet</b>
            <span className={styles.hudLine}>Carved walnut doors · 2 m ahead</span>
            <span className={styles.hudAction}><i />Scroll to push the doors</span>
          </div>
        </div>

        {/* Captions for each stage */}
        <div className={styles.captions}>
          <div className={styles.caption} data-for="lens">
            <h2>Okay, glasses on.</h2>
            <p>You&apos;re looking through the lens at the doors to your closet.</p>
          </div>
          <div className={styles.caption} data-for="exit">
            <h2>Now step out of yourself</h2>
            <p>Your hologram double walks in for you.</p>
          </div>
          <div className={styles.caption} data-for="reveal">
            <h2>Four corners. Everything you own.</h2>
            <p>Shirts, trousers, accessories, shoes, each in its own corner.</p>
          </div>
        </div>

        {/* Corner labels, positioned from the 3D scene each frame */}
        <div className={styles.labels} aria-hidden="true">
          {labels.map((l, i) => (
            <span key={l} ref={(el) => { labelRefs.current[i] = el; }} className={styles.label}>{l}</span>
          ))}
        </div>

        {/* Outfit ring controls */}
        <div className={styles.panel} aria-live="polite">
          <div className={styles.panelHead}>
            <small>Look {String(active + 1).padStart(2, "0")} of {outfits.length}</small>
            <h3>{o.name}</h3>
            <p>{o.vibe}</p>
          </div>
          <ul className={styles.pieces}>
            {o.pieces.map((p) => (
              <li key={p.name}><i style={{ background: p.color }} />{p.name}</li>
            ))}
          </ul>
          <div className={styles.controls}>
            <button type="button" onClick={() => sceneRef.current?.go(-1)} aria-label="Previous look">←</button>
            <div className={styles.dots}>
              {outfits.map((x, i) => (
                <button key={x.name} type="button" aria-label={x.name} aria-current={i === active} onClick={() => sceneRef.current?.goTo(i)} />
              ))}
            </div>
            <button type="button" onClick={() => sceneRef.current?.go(1)} aria-label="Next look">→</button>
          </div>
          <span className={styles.hint}>Swipe the hologram to browse</span>
        </div>
      </div>
    </section>
  );
}
