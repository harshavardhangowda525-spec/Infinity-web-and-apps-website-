"use client";

import { useState } from "react";

/** Three small jobs with invented data: what comes in, what the automation does, what is ready afterwards. */
const jobs = [
  {
    name: "A bill comes in",
    from: "A photo of a supplier's bill",
    given: ["Sri Lakshmi Traders", "Bill 0417, 14 October", "Gloves, 10 boxes", "Total ₹3,450"],
    steps: ["Reads the supplier, the date and the total", "Adds a line to your expenses", "Marks anything it could not read, for you to check"],
    ready: "A new line in your expenses",
    result: [["Supplier", "Sri Lakshmi Traders"], ["Date", "14 October"], ["For", "Supplies"], ["Amount", "₹3,450"]],
  },
  {
    name: "An enquiry comes at night",
    from: "A message through your website, 11:40 pm",
    given: ["“Hi, my daughter needs braces. Do you have time on Saturday, and what does it cost roughly? Meera”"],
    steps: ["Works out what the person wants", "Puts it in your list under the right heading", "Moves it to the top, because it is about this week"],
    ready: "First on your list in the morning",
    result: [["Name", "Meera"], ["Wants", "Braces, for her daughter"], ["When", "Saturday"], ["Asked about", "The cost"]],
  },
  {
    name: "The day ends",
    from: "Today's appointments and payments",
    given: ["12 appointments", "1 missed", "₹11,300 in fees", "3 bookings for tomorrow morning"],
    steps: ["Adds up the day", "Compares it with your usual Wednesday", "Writes it in four lines you can read on the way home"],
    ready: "Your day, in one message at 8 pm",
    result: [["Came", "11 of 12"], ["Fees", "₹11,300"], ["Missed", "The 11:30 check-up"], ["Tomorrow", "Starts at 10:00"]],
  },
] as const;

/** The showpiece of /automations. Prepared examples, and it says so: nothing here calls an AI. */
export function Jobs() {
  const [chosen, choose] = useState(0);
  const job = jobs[chosen]!;
  return (
    <div>
      <h2 className="display max-w-[16ch] text-[clamp(1.875rem,4.2vw,3.5rem)]">Pick a job. See what is left for you.</h2>
      <fieldset className="mt-8 md:mt-12">
        <legend className="sr-only">Choose a job</legend>
        <div className="grid gap-2 sm:grid-cols-3 md:gap-3">
          {jobs.map(({ name }, i) => (
            <label key={name} className="pick">
              <input type="radio" name="job" checked={chosen === i} onChange={() => choose(i)} />
              <span className="font-semibold">{name}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div aria-live="polite" className="mt-10 grid gap-10 md:mt-14 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-4">
          <h3 className="text-xl font-bold">What comes in</h3>
          <p className="mt-1 text-ink-soft">{job.from}</p>
          <ul className="mt-5 border-2 border-ink p-5">
            {job.given.map((line) => (
              <li key={line} className="py-1 text-lg">
                {line}
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-4">
          <h3 className="text-xl font-bold">What happens by itself</h3>
          <ol className="mt-5 list-decimal space-y-3 pl-6 text-lg">
            {job.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
        <div className="ground-ink border-b-[6px] border-marigold p-6 lg:col-span-4">
          <h3 className="text-xl font-bold">What you get</h3>
          <p className="mt-1 text-bone/85">{job.ready}</p>
          <dl className="mt-5 border-t border-mist">
            {job.result.map(([label, value]) => (
              <div key={label} className="grid grid-cols-[7rem_1fr] gap-3 border-b border-mist/40 py-3">
                <dt className="text-mist">{label}</dt>
                <dd className="font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <p className="mt-6 text-base text-ink-soft">Prepared examples with invented data. Yours would be built around the tools you already use.</p>
    </div>
  );
}
