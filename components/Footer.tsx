import Link from "next/link";
import { confirmed, facts } from "@/content/facts";
import { industries } from "@/content/industries";
import { clientPortalUrl, footerPages, instagramLink, legalPages, mailto } from "@/content/site";
import { hello, telLink, waLink } from "@/lib/phone";
import { publicContent } from "@/lib/server/content";
import { BigLogo } from "./BigLogo";
import { MotionSwitch } from "./MotionSwitch";

const item = "inline-flex min-h-11 items-center decoration-1 underline-offset-4 hover:underline";

export async function Footer() {
  const { phone, whatsapp, projects } = await publicContent();
  const orbit = confirmed(facts.orbitUrl);
  const email = confirmed(facts.email);

  return (
    <footer data-ground-section="ink" className="ground-ink grain relative overflow-hidden pt-24 md:pt-36">
      <div className="shell relative z-10 grid gap-x-10 gap-y-14 md:grid-cols-12">
        <div className="md:col-span-12 lg:col-span-5">
          <p className="text-xl leading-snug">We reply within one working day.</p>
          <a
            href={mailto("A website for my business")}
            className="mt-3 inline-block break-words py-2 text-[clamp(1.25rem,5.4vw,1.875rem)] font-semibold decoration-marigold decoration-2 underline-offset-8 hover:underline"
          >
            {email}
          </a>
        </div>

        <nav aria-label="Footer" className="grid gap-x-10 gap-y-8 md:col-span-9 lg:col-span-5 md:grid-cols-2">
          <ul className="grid grid-cols-2 content-start gap-x-6 md:grid-cols-1">
            {[...footerPages, ...(projects.length ? [{ href: "/work", label: "Work" }] : [])].map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className={item}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          <div>
            <p className="flex min-h-11 items-center font-semibold">Websites for</p>
            <ul className="grid grid-cols-2 gap-x-6 md:grid-cols-1">
              {industries.map(({ slug, plural }) => (
                <li key={slug}>
                  <Link href={`/for/${slug}`} className={item}>
                    {plural}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        <ul className="grid grid-cols-2 content-start gap-x-6 md:col-span-3 lg:col-span-2 md:grid-cols-1">
          {phone && (
            <li>
              <a href={telLink(phone)} className={item}>
                Call {phone}
              </a>
            </li>
          )}
          {whatsapp && (
            <li>
              <a href={waLink(whatsapp, hello)} className={item}>
                WhatsApp
              </a>
            </li>
          )}
          <li>
            <a href={instagramLink} className={item}>
              Instagram
            </a>
          </li>
          {clientPortalUrl && (
            <li>
              <a href={clientPortalUrl} className={item}>
                Client portal
              </a>
            </li>
          )}
          {orbit && (
            <li>
              <a href={orbit} className={item}>
                Also from us: Orbit
              </a>
            </li>
          )}
        </ul>
      </div>

      <BigLogo />

      <div className="shell relative z-10 flex flex-wrap items-center justify-between gap-x-10 gap-y-2 pb-8 text-base text-mist">
        <p>© {new Date().getFullYear()} Infinity Web and Apps. Website design and app development in Bengaluru (Bangalore).</p>
        <ul className="flex gap-x-6">
          {legalPages.map(({ href, label }) => (
            <li key={href}>
              <Link href={href} className={`${item} text-bone`}>
                {label}
              </Link>
            </li>
          ))}
        </ul>
        <MotionSwitch />
      </div>
    </footer>
  );
}
