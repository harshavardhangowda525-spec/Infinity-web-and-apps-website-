import Link from "next/link";
import { facts } from "@/content/facts";
import { publicContent } from "@/lib/server/content";

const extras = ["Online payments", "Large product catalogues", "Custom features"];

/** Scene 4. The most important words on the page, so nothing moves. */
export async function Offer() {
  const { websitePrice, websiteIncludes: includes } = await publicContent();
  const fact = facts.websiteIncludes;
  const proposed = process.env.NODE_ENV === "development" && !includes ? fact.value : null;
  const listed = includes ?? proposed;

  return (
    <section data-ground-section="bone" className="ground-bone">
      <div className="paper">
        <div className="shell py-20 md:py-36">
          <h2 className="display max-w-[18ch] text-[clamp(2.1rem,6.2vw,5.4rem)]">
            A complete business website for{" "}
            <span className="whitespace-nowrap border-b-[0.09em] border-marigold tabular-nums">{websitePrice}</span>
          </h2>

          <div className="mt-12 grid gap-x-10 gap-y-12 md:mt-20 md:grid-cols-12">
            <div className="md:col-span-4">
              <p className="text-xl leading-snug md:text-2xl md:leading-snug">One price, agreed before we start.</p>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                <Link href="/book" className="button">
                  Book a call
                </Link>
                <Link href="/pricing" className="link">
                  See full pricing
                </Link>
              </div>
            </div>
            {listed && (
              <div className={`md:col-span-4 ${proposed ? "pending" : ""}`}>
                <h3 className="text-xl font-bold">What you get</h3>
                <Lines items={listed} />
              </div>
            )}
            <div className={listed ? "md:col-span-4" : "md:col-span-7 md:col-start-6"}>
              <h3 className="text-xl font-bold">What costs extra</h3>
              <Lines items={extras} />
              <p className="mt-5 max-w-[30rem] text-ink-soft">
                If you need one of these, you get a fixed quote before we start.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Lines({ items }: { items: string[] }) {
  return (
    <ul className="mt-4 border-t-2 border-ink">
      {items.map((item) => (
        <li key={item} className="border-b border-[#06070f33] py-3.5 text-xl leading-snug">
          {item}
        </li>
      ))}
    </ul>
  );
}
