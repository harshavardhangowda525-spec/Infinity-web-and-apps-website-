import { StepsRibbon } from "./StepsRibbon";

const steps = [
  ["We talk.", "A short call about your business and what you want the site to do."],
  ["You see a design.", "Before any code is written, you see how it will look on your own phone."],
  ["We build it.", "You get a private link and can watch it take shape."],
  ["It goes live.", "We connect your domain, check everything and hand it over."],
] as const;

/** Scene 5. The ribbon becomes the way down the page, and its light arrives at each step in turn. */
export function Steps() {
  return (
    <section id="steps" data-live data-ground-section="bone" className="steps ground-bone">
      <div className="paper">
        <StepsRibbon />
        <div className="shell relative z-10 pb-28 pt-20 md:pb-56 md:pt-36">
          <h2 className="display max-w-[12ch] text-[clamp(2.1rem,6.2vw,5.4rem)]">How it works</h2>
          <ol>
            {steps.map(([title, text], i) => (
              <li key={title} data-step className="step">
                <span className="step-number" aria-hidden="true">
                  {i + 1}
                </span>
                <div>
                  <h3 className="display text-[clamp(1.6rem,3.2vw,2.75rem)]">{title}</h3>
                  <p className="mt-4 max-w-[26rem] text-lg md:text-xl md:leading-normal">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
