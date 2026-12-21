import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import QuestionTabs from "@/components/QuestionTabs";
import Pager from "@/components/Pager";

export const metadata: Metadata = {
  title: "Big questions",
  description: "Will Indians pay, will ChatGPT make Vouch obsolete, and will Myntra build this? The best evidence on each side.",
};

export default function QuestionsPage() {
  return (
    <>
      <PageHeader title="Three big questions, with the best evidence on each side" lead="Pick a question. Swipe the tabs sideways on a phone." />
      <section className="band" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <QuestionTabs />
        </div>
      </section>
      <Pager current="/questions" />
    </>
  );
}
