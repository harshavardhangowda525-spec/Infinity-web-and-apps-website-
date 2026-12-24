import Link from "next/link";
import type { ReactNode } from "react";
import { ContactAction } from "./ContactAction";
import { FaqData } from "./StructuredData";

export const callOrWrite = (
  <>
    <Link href="/book" className="button">
      Book a call
    </Link>
    <ContactAction className="button button-quiet" />
  </>
);

/** The opening of an inner page: one statement at night, with a picture beside it if there is one. */
export function Opening({ title, lead, actions = callOrWrite, picture, note }: { title: string; lead: ReactNode; actions?: ReactNode; picture?: ReactNode; note?: string }) {
  return (
    <section data-ground-section="ink" className="ground-ink grain relative overflow-clip">
      <div className={`shell relative z-10 grid items-end gap-x-10 gap-y-10 pb-14 pt-32 md:pb-20 md:pt-36 ${picture ? "lg:min-h-[86svh] lg:grid-cols-12 lg:items-center" : "min-h-[62svh]"}`}>
        <div className={picture ? "lg:col-span-6" : ""}>
          <h1 className="display max-w-[16ch] text-[clamp(2.25rem,6vw,4.25rem)]">{title}</h1>
          <p className="mt-6 max-w-[36rem] text-lg md:text-xl md:leading-normal">{lead}</p>
          <div data-actions className="mt-8 flex flex-wrap gap-3">
            {actions}
          </div>
        </div>
        {picture && (
          <div className="lg:col-span-6">
            <div className="settle">{picture}</div>
            {note && <p className="mt-2 text-center text-sm text-mist">{note}</p>}
          </div>
        )}
      </div>
    </section>
  );
}

/** Reading, in daylight. */
export function Daylight({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <section id={id} data-ground-section="bone" className="ground-bone">
      <div className="paper">
        <div className="shell py-16 md:py-28">{children}</div>
      </div>
    </section>
  );
}

export function InnerPage({ title, lead, actions, children }: { title: string; lead: ReactNode; actions?: ReactNode; children?: ReactNode }) {
  return (
    <>
      <Opening title={title} lead={lead} actions={actions} />
      {children && <Daylight>{children}</Daylight>}
    </>
  );
}

/** A heading on the left and its text on the right, separated by a rule. */
export function Row({ title, children, waiting = false }: { title: string; children: ReactNode; waiting?: boolean }) {
  return (
    <div className={`grid gap-x-10 gap-y-3 border-t-2 border-ink py-8 md:grid-cols-12 md:py-12 ${waiting ? "pending" : ""}`}>
      <h2 className="text-xl font-bold leading-snug md:col-span-5 md:text-2xl">{title}</h2>
      <div className="max-w-[38rem] space-y-4 md:col-span-7">{children}</div>
    </div>
  );
}

/** Short statements, each on its own line under a rule. */
export function Lines({ items }: { items: readonly ReactNode[] }) {
  return (
    <ul className="border-b border-[#06070f33]">
      {items.map((item, i) => (
        <li key={i} className="border-t border-[#06070f33] py-3">
          {item}
        </li>
      ))}
    </ul>
  );
}

/** The last thing on a page: one sentence and the two ways to start. */
export function Closing({ title, children = callOrWrite }: { title: string; children?: ReactNode }) {
  return (
    <section data-ground-section="ink" className="ground-ink">
      <div className="shell py-20 md:py-32">
        <h2 className="display max-w-[18ch] text-[clamp(1.875rem,4.6vw,3.75rem)]">{title}</h2>
        <div className="mt-8 flex flex-wrap gap-3">{children}</div>
      </div>
    </section>
  );
}

export type Question = { question: string; answer: string; waiting?: boolean };

/** Native disclosure elements: they work by keyboard, by touch and without JavaScript. */
export function QuestionList({ questions, title = "Questions" }: { questions: Question[]; title?: string }) {
  if (questions.length === 0) return null;
  return (
    <section data-ground-section="ink" className="ground-ink grain relative">
      <FaqData questions={questions.filter(({ waiting }) => !waiting)} />
      <div className="shell relative z-10 grid gap-x-10 gap-y-10 py-24 md:grid-cols-12 md:py-40">
        <h2 className="display text-[clamp(2.1rem,4.4vw,4.25rem)] md:col-span-5">{title}</h2>
        <div className="md:col-span-7">
          {questions.map(({ question, answer, waiting }) => (
            <details key={question} className={`question ${waiting ? "pending" : ""}`}>
              <summary>
                <h3 className="text-xl font-semibold leading-snug">{question}</h3>
                <span aria-hidden="true" className="question-sign" />
              </summary>
              <p className="max-w-[38rem] whitespace-pre-line pb-7 pr-10 text-lg text-bone/85">{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
