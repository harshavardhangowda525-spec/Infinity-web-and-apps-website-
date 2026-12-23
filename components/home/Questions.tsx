import { homeFaqs } from "@/content/faqs";
import { publicContent } from "@/lib/server/content";

/** Scene 8. Native disclosure elements: they work by keyboard, by touch and without JavaScript. */
export async function Questions() {
  const { faqs } = await publicContent();
  const shown = (faqs.home ?? []).map((faq) => ({ ...faq, waiting: false }));
  // In development, also the questions that wait for a fact to be confirmed.
  if (process.env.NODE_ENV === "development") {
    for (const { question, answer, published } of homeFaqs) {
      if (!published && !shown.some((faq) => faq.question === question)) shown.push({ question, answer, waiting: true });
    }
  }
  if (shown.length === 0) return null;
  return (
    <section data-ground-section="ink" className="ground-ink grain relative">
      <div className="shell relative z-10 grid gap-x-10 gap-y-10 py-24 md:grid-cols-12 md:py-40">
        <h2 className="display text-[clamp(2.1rem,4.4vw,4.25rem)] md:col-span-5">Questions</h2>
        <div className="md:col-span-7">
          {shown.map(({ question, answer, waiting }) => (
            <details key={question} className={`question ${waiting ? "pending" : ""}`}>
              <summary>
                <h3 className="text-xl font-semibold leading-snug">{question}</h3>
                <span aria-hidden="true" className="question-sign" />
              </summary>
              <p className="max-w-[38rem] pb-7 pr-10 text-lg text-bone/85">{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
