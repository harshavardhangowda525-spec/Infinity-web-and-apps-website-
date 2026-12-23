import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/SiteShell";
import { Still } from "@/components/Still";
import { navigation } from "@/content/site";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <SiteShell>
      <section data-ground-section="ink" className="ground-ink grain relative overflow-clip">
        <div className="shell relative z-10 grid items-center gap-x-10 pb-14 pt-24 md:min-h-[92svh] md:grid-cols-12 md:pt-28">
          <div className="settle md:order-2 md:col-span-6">
            <Still name="knot" width={1280} height={1280} priority className="mx-auto w-[min(34rem,78vw)] md:w-full" />
          </div>
          <div className="md:col-span-6">
            <h1 className="display max-w-[10ch] text-[clamp(2.25rem,6vw,4.25rem)]">This page got tangled.</h1>
            <p className="mt-6 max-w-[30rem] text-lg md:text-xl md:leading-normal">The address may have changed, or it was typed slightly wrong.</p>
            <Link href="/" className="button mt-8">
              Go to the home page
            </Link>
            <ul className="mt-6 flex flex-wrap gap-x-6">
              {navigation.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className="link">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
