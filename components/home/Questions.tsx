import { QuestionList } from "@/components/InnerPage";
import { homeFaqs } from "@/content/faqs";
import { publicContent } from "@/lib/server/content";

/** Scene 8. */
export async function Questions() {
  const { faqs } = await publicContent();
  const shown = (faqs.home ?? []).map((faq) => ({ ...faq, waiting: false }));
  // In development, also the questions that wait for a fact to be confirmed.
  if (process.env.NODE_ENV === "development") {
    for (const { question, answer, published } of homeFaqs) {
      if (!published && !shown.some((faq) => faq.question === question)) shown.push({ question, answer, waiting: true });
    }
  }
  return <QuestionList questions={shown} />;
}
