"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Fades sections up as they scroll into view. Content stays visible without
 * JavaScript: the hidden starting state is only applied once this runs.
 */
export default function ScrollReveal() {
  const path = usePathname();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const els = Array.from(document.querySelectorAll<HTMLElement>("main .band"));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.08 },
    );
    for (const el of els) {
      // Anything already on screen shows at once; the rest waits for scroll.
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight) continue;
      el.classList.add("reveal");
      io.observe(el);
    }
    return () => io.disconnect();
  }, [path]);
  return null;
}
