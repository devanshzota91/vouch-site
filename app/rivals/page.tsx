import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import LaunchTimeline from "@/components/LaunchTimeline";
import Pager from "@/components/Pager";

export const metadata: Metadata = {
  title: "Myntra, Ajio, Glance",
  description: "What Myntra, Ajio, Glance, Google and ChatGPT have launched in AI styling and virtual try-on.",
};

export default function RivalsPage() {
  return (
    <>
      <PageHeader
        title="Myntra, Ajio and Glance all style from their own catalogue, not from your closet"
        lead="Every launch below starts from products for sale. None starts from what the shopper already owns, which is the gap Vouch is aiming at. Filter by company."
      />
      <section className="band" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <LaunchTimeline />
        </div>
      </section>
      <Pager current="/rivals" />
    </>
  );
}
