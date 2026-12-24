import { mailto } from "@/content/site";
import { waLink } from "@/lib/phone";
import { publicContent } from "@/lib/server/content";


/** One hint, in this one place. Orbit gets its own website; nothing here shows what it does or looks like. */
export async function ComingSoon() {
  const { whatsapp } = await publicContent();
  return (
    <section data-ground-section="ink" aria-labelledby="orbit-title" className="ground-ink">
      <div className="shell py-20 md:py-28">
        <div className="grid gap-x-10 gap-y-6 border-y-2 border-marigold py-10 md:grid-cols-12 md:items-center md:py-14">
          <h2 id="orbit-title" className="display text-[clamp(1.75rem,3.4vw,3.25rem)] md:col-span-6">
            Something new is coming. It&apos;s called Orbit.
          </h2>
          <div className="md:col-span-5 md:col-start-8">
            <p className="text-lg leading-normal">Our own software for running your business, on a monthly subscription a small business can afford.</p>
            <a href={whatsapp ? waLink(whatsapp, "Hello, please tell me when Orbit is ready.") : mailto("Tell me when Orbit is ready")} className="link mt-2">
              Tell me when it&apos;s ready
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
