import type { Metadata } from "next";
import Link from "next/link";
import { EnquiryLine, Nothing } from "@/components/admin/parts";
import { listEnquiries, PAGE, usedSources, type EnquiryFilter } from "@/lib/server/admin";
import { enquiryStatuses, statusNames } from "@/lib/statuses";

export const metadata: Metadata = { title: "Enquiries" };

type Search = Record<string, string | string[] | undefined>;
const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)?.slice(0, 100) || undefined;

export default async function Enquiries({ searchParams }: { searchParams: Promise<Search> }) {
  const search = await searchParams;
  const status = one(search.status);
  const filter: EnquiryFilter = { q: one(search.q), status: (enquiryStatuses as readonly string[]).includes(status ?? "") ? status : undefined, source: one(search.source) };
  const page = Math.min(10_000, Math.max(1, Math.trunc(Number(one(search.page))) || 1));
  const [{ rows, total }, sources] = await Promise.all([listEnquiries(filter, page), usedSources()]);
  const query = new URLSearchParams(Object.entries(filter).filter((entry): entry is [string, string] => Boolean(entry[1])));
  const toPage = (n: number) => `/admin/enquiries?${new URLSearchParams([...query, ["page", String(n)]])}`;
  const filtered = query.size > 0;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1>Enquiries</h1>
        <Link href="/admin/enquiries/new" className="button">
          Add one
        </Link>
      </div>
      <form className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-[2fr_1fr_1fr_auto] md:items-end">
        <div className="field col-span-2 md:col-span-1">
          <label htmlFor="q">Search</label>
          <input id="q" name="q" type="search" defaultValue={filter.q} placeholder="Name, business, phone or note" />
        </div>
        <div className="field">
          <label htmlFor="status">Status</label>
          <select id="status" name="status" defaultValue={filter.status ?? ""}>
            <option value="">All</option>
            {enquiryStatuses.map((value) => (
              <option key={value} value={value}>
                {statusNames[value]}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="source">Source</label>
          <select id="source" name="source" defaultValue={filter.source ?? ""}>
            <option value="">All</option>
            {sources.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        </div>
        <button type="submit" className="button button-quiet col-span-2 md:col-span-1">
          Show
        </button>
      </form>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-5">
        <p className="font-semibold">{total === 1 ? "1 enquiry" : `${total} enquiries`}</p>
        <span className="flex gap-5">
          {filtered && (
            <Link href="/admin/enquiries" className="link">
              Show all
            </Link>
          )}
          {total > 0 && (
            <a href={`/admin/enquiries/export?${query}`} className="link" download>
              Download as CSV
            </a>
          )}
        </span>
      </div>
      <div className="mt-3">
        {rows.length ? (
          <ul className="admin-list">
            {rows.map((enquiry) => (
              <EnquiryLine key={enquiry.id} enquiry={enquiry} />
            ))}
          </ul>
        ) : (
          <Nothing>{filtered ? "Nothing matches." : "The first enquiry will appear here."}</Nothing>
        )}
      </div>
      {total > PAGE && (
        <nav aria-label="Pages" className="mt-5 flex justify-between">
          {page > 1 ? (
            <Link href={toPage(page - 1)} className="link">
              Newer
            </Link>
          ) : (
            <span />
          )}
          {page * PAGE < total && (
            <Link href={toPage(page + 1)} className="link">
              Older
            </Link>
          )}
        </nav>
      )}
    </>
  );
}
