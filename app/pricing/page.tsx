import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import Stats from "@/components/Stats";
import Bars from "@/components/Bars";
import Src from "@/components/Src";
import EarningsCalculator from "@/components/EarningsCalculator";
import Pager from "@/components/Pager";
import { payStats, priceLadder } from "@/data/content";

export const metadata: Metadata = {
  title: "Will India pay?",
  description: "Whether Indian consumers pay for app subscriptions, what consumer apps charge, and a calculator to play with.",
};

export default function PricingPage() {
  return (
    <>
      <PageHeader title="Indians are starting to pay for apps, but at a fraction of what other markets pay" />
      <section className="band" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <Stats items={payStats} />
          <div className="grid two">
            <div>
              <h3>What consumer apps charge in India each month</h3>
              <Bars rows={priceLadder} label="Monthly subscription prices in India" />
              <p className="flag">
                ChatGPT Go launched at ₹399 a month, then OpenAI made it free for 12 months for Indian users from 4
                November 2025<Src ids={["chatgptFree"]} />. Spotify cut Premium Standard 30% in May 2026<Src ids={["spotify"]} />.
              </p>
            </div>
            <div>
              <h3>Play with the numbers: what would a closet subscription earn?</h3>
              <EarningsCalculator />
            </div>
          </div>
        </div>
      </section>
      <Pager current="/pricing" />
    </>
  );
}
