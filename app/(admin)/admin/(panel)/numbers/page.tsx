import type { Metadata } from "next";
import { Nothing } from "@/components/admin/parts";
import { numbers, WEEKS } from "@/lib/server/admin";
import { addDays, fromIst, istShort } from "@/lib/time";

export const metadata: Metadata = { title: "Numbers" };

type Row = { label: string; enquiries: number; won: number };

/** The counts come first: with small numbers, a percentage alone misleads. */
const share = ({ won, enquiries }: Row) => (enquiries ? `${Math.round((won / enquiries) * 100)}%` : "–");

function Counts({ caption, first, rows, total }: { caption: string; first: string; rows: Row[]; total?: Row }) {
  return (
    <table>
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr>
          <th scope="col">{first}</th>
          <th scope="col">Enquiries</th>
          <th scope="col">Won</th>
          <th scope="col">Share won</th>
        </tr>
      </thead>
      <tbody>
        {[...rows, ...(total ? [total] : [])].map((row) => (
          <tr key={row.label} className={row === total ? "font-bold" : ""}>
            <th scope="row">{row.label}</th>
            <td>{row.enquiries}</td>
            <td>{row.won}</td>
            <td>{share(row)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default async function Numbers() {
  const { bySource, byWeek } = await numbers();
  const total = bySource.reduce((sum, row) => ({ ...sum, enquiries: sum.enquiries + row.enquiries, won: sum.won + row.won }), { label: "All", enquiries: 0, won: 0 });
  const day = (text: string) => istShort(fromIst(text, "12:00"));
  return (
    <div className="max-w-[44rem]">
      <h1>Numbers</h1>
      {total.enquiries === 0 ? (
        <div className="mt-6">
          <Nothing>The first enquiry will start the count.</Nothing>
        </div>
      ) : (
        <>
          <section className="admin-section">
            <h2>Where people come from</h2>
            <Counts caption="Enquiries and won clients by source" first="Source" rows={bySource.map((row) => ({ label: row.source, enquiries: row.enquiries, won: row.won }))} total={total} />
          </section>
          <section className="admin-section">
            <h2>The last {WEEKS} weeks</h2>
            <p className="text-ink-soft">Counted in the week someone first wrote, also if they were won later.</p>
            <Counts caption="Enquiries and won clients by week" first="Week" rows={byWeek.map((row) => ({ label: `${day(row.week)} to ${day(addDays(row.week, 6))}`, enquiries: row.enquiries, won: row.won }))} />
          </section>
        </>
      )}
    </div>
  );
}
