import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import Src from "@/components/Src";
import Pager from "@/components/Pager";
import { evidence } from "@/data/content";

export const metadata: Metadata = {
  title: "Does AI styling sell?",
  description: "Evidence that AI styling and virtual try-on lift conversion and order value, including at Indian brands.",
};

export default function EvidencePage() {
  return (
    <>
      <PageHeader
        title="AI styling and try-on lift conversion and order value, including at Indian brands"
        lead="The strongest Indian evidence is in beauty and from vendors reporting their own clients, so take the apparel numbers as a rough guide."
      />
      <section className="band tint">
        <div className="wrap grid" style={{ ["--min" as string]: "280px" }}>
          {evidence.map((e) => (
            <article className="card stat" key={e.big}>
              <b>{e.big}</b>
              <span style={{ color: "var(--ink)" }}>{e.text}<Src ids={e.src} /></span>
              <small className="note">{e.note}</small>
            </article>
          ))}
        </div>
      </section>
      <Pager current="/evidence" />
    </>
  );
}
