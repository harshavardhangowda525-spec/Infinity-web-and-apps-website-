/** Scene 6. A horizon climbs the section as it is read, and day turns to night along it. */
export function Founder() {
  return (
    <section id="founder" data-ground-section="bone" className="founder ground-bone">
      <Side />
      <div className="founder-night ground-ink" aria-hidden="true">
        <Side copy />
      </div>
    </section>
  );
}

function Side({ copy = false }: { copy?: boolean }) {
  const Title = copy ? "p" : "h2";
  return (
    <div className={copy ? "grain h-full" : "paper"}>
      <div className="shell py-28 md:py-52">
        <Title className="display max-w-[14ch] text-[clamp(2.1rem,7vw,6.5rem)]">You talk to the person who builds it</Title>
        <p className="mt-10 max-w-[40rem] text-xl leading-normal md:ml-auto md:mt-16 md:text-2xl md:leading-normal">
          I&apos;m Harshavardhan Gowda, founder of Infinity Web and Apps. I design it, I write the code and I pick up the
          phone. No account managers, no message passed along three people.
        </p>
      </div>
    </div>
  );
}
