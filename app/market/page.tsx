import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import Stats from "@/components/Stats";
import Bars from "@/components/Bars";
import Src from "@/components/Src";
import Pager from "@/components/Pager";
import { growthBars, marketStats, marketWhy } from "@/data/content";

export const metadata: Metadata = {
  title: "The market",
  description: "India's online fashion market size and growth, and Gen Z's share of fashion shoppers.",
};

export default function MarketPage() {
  return (
    <>
      <PageHeader
        title="A fast-growing market, and Gen Z is now about half the online buyers"
        lead="Every source puts India's online fashion growth near or above 18% a year."
      />
      <section className="band" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <Stats items={marketStats} />
          <div className="grid two">
            <div>
              <h3>Projected growth rates, by source</h3>
              <Bars rows={growthBars} label="Projected annual growth of India's online fashion market" />
            </div>
            <div>
              <h3>Why that matters for an app like Vouch</h3>
              <p>The young shoppers a closet app speaks to are already the core of the market, not a future segment.</p>
              <ul>
                {marketWhy.map((c) => (
                  <li key={c.text} style={{ marginBottom: 10 }}>{c.text}<Src ids={c.src} /></li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
      <Pager current="/market" />
    </>
  );
}
