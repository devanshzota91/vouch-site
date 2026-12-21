import type { BarRow } from "@/data/content";
import Src from "./Src";

/** Simple horizontal bar chart drawn with HTML so it reflows on any screen. */
export default function Bars({ rows, label }: { rows: BarRow[]; label: string }) {
  const max = Math.max(...rows.map((r) => r.value));
  return (
    <div className="bars" role="list" aria-label={label}>
      {rows.map((r) => (
        <div className={r.alt ? "bar alt" : "bar"} role="listitem" key={r.label}>
          <span>
            {r.label}
            <Src ids={r.src} />
          </span>
          <span className="track">
            <i style={{ width: `${Math.max(4, (r.value / max) * 75)}%` }} />
            <em style={{ position: "absolute", left: `${Math.max(4, (r.value / max) * 75)}%` }}>{r.display}</em>
          </span>
        </div>
      ))}
    </div>
  );
}
