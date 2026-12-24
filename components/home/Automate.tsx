import Link from "next/link";

const before = ["Bills typed in by hand", "Enquiries read one by one", "Reminders sent from memory", "The day added up at night"];

/** The fourth thing we make. It has no film: the point is work that disappears. */
export function Automate() {
  return (
    <section data-ground-section="ink" aria-labelledby="automate-title" className="ground-ink">
      <div className="shell grid gap-x-10 gap-y-10 py-24 md:grid-cols-12 md:items-end md:py-36">
        <div className="md:col-span-7">
          <h2 id="automate-title" className="display max-w-[13ch] text-[clamp(2.1rem,5vw,4.75rem)]">
            AI that does the daily chores
          </h2>
          <p className="mt-6 max-w-[34rem] text-lg md:text-xl md:leading-normal">
            We also build AI automations. They read, sort, fill in and remind, so you and your staff can get on with the work people come to you for.
          </p>
          <Link href="/automations" className="link mt-4">
            See AI automations
          </Link>
        </div>
        <ul className="border-b border-graphite md:col-span-5">
          {before.map((job) => (
            <li key={job} className="border-t border-graphite py-4 text-xl text-mist line-through decoration-marigold decoration-2">
              {job}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
