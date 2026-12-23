import { publicContent } from "@/lib/server/content";
import { backendOn } from "@/lib/server/env";
import { EnquiryForm } from "./EnquiryForm";

/** Scene 9. The ribbon opens around the form, and closes into the loop when the enquiry goes. */
export async function Contact() {
  const { whatsapp } = await publicContent();
  return (
    <section id="contact" data-live data-ground-section="ink" className="contact ground-ink">
      <div className="shell relative z-10 flex justify-center">
        <div id="contact-card" className="relative w-full max-w-[34rem]">
          <div className="contact-picture" aria-hidden="true">
            {(["open", "closed"] as const).map((state) => (
              <picture key={state} data-state={state}>
                <source media="(max-width: 767px)" type="image/avif" srcSet={`/stills/contact-${state}-phone.avif`} />
                <source media="(max-width: 767px)" type="image/webp" srcSet={`/stills/contact-${state}-phone.webp`} />
                <source type="image/avif" srcSet={`/stills/contact-${state}.avif`} />
                <img src={`/stills/contact-${state}.webp`} alt="" width={1888} height={1780} loading="lazy" decoding="async" />
              </picture>
            ))}
          </div>
          <div className="relative">
            <EnquiryForm whatsapp={whatsapp} stored={backendOn()} />
          </div>
        </div>
      </div>
    </section>
  );
}
