import Link from "next/link";
import { pages } from "@/data/content";

export default function Footer() {
  return (
    <footer className="band dark" style={{ paddingBottom: "calc(36px + env(safe-area-inset-bottom, 0px))" }}>
      <div className="wrap grid" style={{ ["--min" as string]: "220px", alignItems: "start" }}>
        <div>
          <p style={{ fontFamily: "var(--font-display), sans-serif", fontWeight: 800, fontSize: 20, marginBottom: 6 }}>Vouch, decoded</p>
          <p style={{ color: "#d9c8d6", fontSize: 14 }}>The closet that knows, explained. Compiled December 2026; figures are as reported by each linked source.</p>
        </div>
        <nav aria-label="Footer" style={{ display: "grid", gap: 4 }}>
          {pages.map((p) => (
            <Link key={p.href} href={p.href} style={{ textDecoration: "none", padding: "8px 0", minHeight: 40, fontWeight: 600 }}>
              {p.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
