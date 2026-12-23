import Link from "next/link";
import type { ReactNode } from "react";
import { ContactAction } from "./ContactAction";

/** The quiet frame of an inner page: one statement at night, the reading in daylight. */
export function InnerPage({ title, lead, actions, children }: { title: string; lead: ReactNode; actions?: ReactNode; children?: ReactNode }) {
  return (
    <>
      <section data-ground-section="ink" className="ground-ink grain relative">
        <div className="shell relative z-10 flex min-h-[62svh] flex-col justify-end pb-14 pt-36 md:pb-20">
          <h1 className="display max-w-[16ch] text-[clamp(2.25rem,6vw,4.25rem)]">{title}</h1>
          <p className="mt-6 max-w-[36rem] text-lg md:text-xl md:leading-normal">{lead}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            {actions ?? (
              <>
                <Link href="/book" className="button">
                  Book a call
                </Link>
                <ContactAction className="button button-quiet" />
              </>
            )}
          </div>
        </div>
      </section>
      {children && (
        <section data-ground-section="bone" className="ground-bone">
          <div className="paper">
            <div className="shell py-16 md:py-28">{children}</div>
          </div>
        </section>
      )}
    </>
  );
}

/** A heading on the left and its text on the right, separated by a rule. */
export function Row({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="grid gap-x-10 gap-y-3 border-t-2 border-ink py-8 md:grid-cols-12 md:py-12">
      <h2 className="text-xl font-bold leading-snug md:col-span-5 md:text-2xl">{title}</h2>
      <div className="max-w-[38rem] md:col-span-7">{children}</div>
    </div>
  );
}
