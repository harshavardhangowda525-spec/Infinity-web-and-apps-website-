import { confirmed, facts } from "@/content/facts";

const questions: { q: string; a: string; needs?: boolean }[] = [
  {
    q: "How much does a website cost?",
    a: "A standard business website is ₹10,000. If you need online payments, a large catalogue or something custom, you get a fixed quote before we start.",
  },
  {
    q: "I don't have photos or text ready. Is that a problem?",
    a: "No. Tell us about the business on the call and we'll help you put the words together. Good phone photos are enough to begin.",
  },
  {
    q: "Will it work on phones?",
    a: "Yes. We design for the phone first, because that is where most of your customers will see it.",
  },
  {
    q: "Will I come up on Google?",
    a: "We set the site up properly so Google can read it. Nobody can honestly promise you the first position.",
  },
  {
    q: "Can I change things later?",
    a: "Yes. We'll agree on the call whether you want to edit it yourself or send changes to us.",
  },
  {
    q: "Do you work outside Bengaluru?",
    a: "Yes, everything can be done over calls and WhatsApp.",
    needs: confirmed(facts.outsideBengaluru) === true,
  },
];

/** Scene 8. Native disclosure elements: they work by keyboard, by touch and without JavaScript. */
export function Questions() {
  const dev = process.env.NODE_ENV === "development";
  const shown = questions.filter(({ needs }) => needs !== false || dev);
  return (
    <section data-ground-section="ink" className="ground-ink grain relative">
      <div className="shell relative z-10 grid gap-x-10 gap-y-10 py-24 md:grid-cols-12 md:py-40">
        <h2 className="display text-[clamp(2.1rem,4.4vw,4.25rem)] md:col-span-5">Questions</h2>
        <div className="md:col-span-7">
          {shown.map(({ q, a, needs }) => (
            <details key={q} className={`question ${needs === false ? "pending" : ""}`}>
              <summary>
                <h3 className="text-xl font-semibold leading-snug">{q}</h3>
                <span aria-hidden="true" className="question-sign" />
              </summary>
              <p className="max-w-[38rem] pb-7 pr-10 text-lg text-bone/85">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
