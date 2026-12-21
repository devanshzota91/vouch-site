import type { Stat } from "@/data/content";
import Src from "./Src";

export default function Stats({ items, min = 220 }: { items: Stat[]; min?: number }) {
  return (
    <div className={items.length === 4 ? "quad" : "grid"} style={{ ["--min" as string]: `${min}px`, margin: "24px 0" }}>
      {items.map((s) => (
        <div className="card stat" key={s.value + s.label}>
          <b>{s.value}</b>
          <span>
            {s.label}
            <Src ids={s.src} />
          </span>
        </div>
      ))}
    </div>
  );
}
