import Link from "next/link";

const services = [
  {
    href: "/websites",
    title: "Websites",
    text: "A fast, good-looking site that shows up on Google, explains what you do and makes it easy to call you.",
    link: "See websites",
  },
  {
    href: "/apps",
    title: "Mobile apps",
    text: "One app for iPhone and Android: bookings, orders, memberships, whatever your customers keep asking for.",
    link: "See apps",
  },
  {
    href: "/web-apps",
    title: "Web apps and dashboards",
    text: "Replace the register, the spreadsheet and the WhatsApp groups with one screen that shows how the business is doing.",
    link: "See web apps",
  },
];

/** Scene 2's words. In Phase 2 the ribbon joins them; this arrangement stays as the Still tier. */
export function Services() {
  return (
    <section data-ground-section="bone" aria-label="What we make" className="after-hero ground-bone relative">
      <div className="paper">
        <div className="shell py-20 md:py-32">
          {services.map(({ href, title, text, link }) => (
            <article key={href} className="grid gap-x-10 gap-y-4 border-t-2 border-ink py-10 md:grid-cols-12 md:py-16">
              <h2 className="display text-[clamp(1.875rem,4.6vw,4.25rem)] md:col-span-7">{title}</h2>
              <div className="md:col-span-5">
                <p className="max-w-[34rem] text-lg md:text-xl md:leading-normal">{text}</p>
                <Link href={href} className="link mt-3">
                  {link}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
