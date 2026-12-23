"use client";

import { useState } from "react";
import { clinic, month, readClinic, TODAY, treatments, type Filter, type View } from "@/lib/sampleClinic";

const filters: Filter[] = ["All", ...treatments];
const names: Record<Filter, string> = { All: "All treatments", "Check-up": "Check-ups", Cleaning: "Cleaning", Filling: "Fillings", Braces: "Braces" };

/** The dashboard from the film, as a real page: change the view, choose a treatment, read any bar. */
export function Dashboard() {
  const [view, setView] = useState<View>("day");
  const [filter, setFilter] = useState<Filter>("All");
  const [read, setRead] = useState<number | null>(null);
  const { list, total, missed, fees, bars } = readClinic(view, filter);
  const top = Math.max(2, ...bars.map(({ value }) => value));
  const busiest = bars.reduce((best, bar, i) => (bar.value > bars[best]!.value ? i : best), 0);
  const at = read !== null && read < bars.length ? read : busiest;
  const shown = bars[at]!;
  const what = filter === "All" ? "appointments" : `${filter.toLowerCase()} appointments`;
  const number = (n: number, words: string) => `${n} ${n === 1 ? words.replace(/s$/, "") : words}`;
  const select = (change: () => void) => {
    setRead(null);
    change();
  };

  return (
    <>
      <div className="mb-10 grid gap-x-10 gap-y-4 md:mb-14 md:grid-cols-12 md:items-end">
        <h2 className="display text-[clamp(2.1rem,5.4vw,4.75rem)] md:col-span-7">Now press something</h2>
        <p className="max-w-[30rem] text-lg md:col-span-5">This is no longer a picture. It is the same dashboard, working in your browser with invented numbers.</p>
      </div>

      <div className="border-y-2 border-ink">
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 py-5">
          <div>
            <h3 className="text-xl font-bold leading-tight">{clinic}</h3>
            <p className="text-ink-soft">
              {view === "day" ? `Wednesday ${TODAY} ${month}` : `The whole of ${month}`}. <strong className="font-semibold text-ink">Sample data</strong>
            </p>
          </div>
          <div className="flex w-full flex-wrap gap-x-6 gap-y-3 md:w-auto">
            <fieldset className="grid w-full grid-cols-2 gap-2 sm:w-52">
              <legend className="sr-only">Show</legend>
              {(["day", "month"] as const).map((key) => (
                <label key={key} className="pick">
                  <input type="radio" name="view" value={key} checked={view === key} onChange={() => select(() => setView(key))} />
                  <span className="font-semibold">{key === "day" ? "Day" : "Month"}</span>
                </label>
              ))}
            </fieldset>
            <div className="field w-full sm:w-56">
              <label htmlFor="treatment" className="sr-only">
                Treatment
              </label>
              <select id="treatment" value={filter} onChange={(event) => select(() => setFilter(event.target.value as Filter))}>
                {filters.map((key) => (
                  <option key={key} value={key}>
                    {names[key]}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <dl aria-live="polite" className="grid grid-cols-3 border-t-2 border-ink">
          {[
            [String(total), "Appointments"],
            [String(missed), "Missed"],
            [`₹${fees.toLocaleString("en-IN")}`, "Fees"],
          ].map(([value, label], i) => (
            <div key={label} className={`flex flex-col-reverse justify-end py-5 md:py-7 ${i ? "border-l border-[#06070f33] pl-4 md:pl-8" : ""}`}>
              <dt className="text-base text-ink-soft">{label}</dt>
              <dd className="text-[clamp(1.4rem,6.4vw,4.25rem)] font-bold leading-none tracking-[-0.04em]">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="grid border-t-2 border-ink lg:grid-cols-12">
          <figure className={`py-6 ${view === "day" ? "lg:col-span-7 lg:pr-8" : "lg:col-span-12"}`}>
            <figcaption className="flex flex-wrap items-baseline justify-between gap-x-6">
              <span className="font-bold">{view === "day" ? "By hour" : "By day"}</span>
              <span className="text-ink-soft">
                {shown.name}: <b className="font-semibold text-ink">{shown.closed ? "closed" : number(shown.value, what)}</b>
              </span>
            </figcaption>
            <ol
              className="mt-6 grid h-64 items-stretch gap-[2px] border-b-2 border-ink md:h-80 md:gap-1.5"
              style={{ gridTemplateColumns: `repeat(${bars.length}, minmax(0, 1fr))` }}
              onPointerLeave={() => setRead(null)}
            >
              {bars.map((bar, i) => (
                <li key={bar.name} className="flex flex-col justify-end" onPointerEnter={() => setRead(i)} onPointerDown={() => setRead(i)}>
                  <span className="sr-only">
                    {bar.name}: {bar.closed ? "closed" : bar.value}
                  </span>
                  <span aria-hidden="true" className="chart-bar" data-read={i === at} style={{ height: `${(bar.value / top) * 100}%` }} />
                </li>
              ))}
            </ol>
            <div aria-hidden="true" className="mt-2 grid gap-[2px] text-center text-sm tabular-nums text-ink-soft md:gap-1.5" style={{ gridTemplateColumns: `repeat(${bars.length}, minmax(0, 1fr))` }}>
              {bars.map(({ label }, i) => (
                <span key={label}>{view === "day" || i % 5 === 0 ? label : ""}</span>
              ))}
            </div>
          </figure>

          {view === "day" && (
            <div className="border-t-2 border-ink py-6 lg:col-span-5 lg:border-l lg:border-t-0 lg:border-l-[#06070f33] lg:pl-8">
              <h4 className="font-bold">Today</h4>
              <ul className="mt-3 lg:max-h-[21.5rem] lg:overflow-y-auto" tabIndex={0} aria-label="Appointments today">
                {list.map(({ time, what: treatment, state }) => (
                  <li key={time} className="flex min-h-11 items-center gap-5 border-t border-[#06070f33]">
                    <span className="w-14 font-semibold tabular-nums">{time}</span>
                    <span>{treatment}</span>
                    <span className={`ml-auto pr-2 ${state === "Missed" ? "font-semibold" : "text-ink-soft"}`}>{state}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
