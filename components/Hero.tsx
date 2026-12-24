import Link from "next/link";
import { publicContent } from "@/lib/server/content";
import { ContactAction } from "./ContactAction";
import { LoopPicture } from "./LoopPicture";

/** Scene 1. The words are server-rendered HTML and never wait for the 3D. */
export async function Hero() {
  const { websitePrice } = await publicContent();
  return (
    <section id="hero" data-live data-ground-section="ink" className="hero ground-ink">
      <div className="hero-stage" aria-hidden="true">
        <div className="scene">
          <div className="night grain">
            <div className="night-light" />
          </div>
          <div className="daybreak" />
          <LoopPicture />
        </div>
      </div>

      <div className="hero-stage hero-front">
        <div className="hero-shade" />
        <div className="hero-words shell relative flex h-full flex-col justify-end pb-8 pt-24 md:pb-14">
          <div className="hero-copy">
            <h1 className="display max-w-[11ch] text-[clamp(2.6rem,8vw,6.5rem)] md:max-w-[13ch]">
              Your business deserves a website people remember.
            </h1>
            <p className="mt-6 max-w-[34rem] md:mt-8 md:text-lg">
              We design and build websites, apps, dashboards and AI automations for businesses in Bengaluru and beyond. Business websites
              start at <span className="whitespace-nowrap">{websitePrice}.</span>
            </p>
            <div className="mt-6 flex flex-wrap gap-3 md:mt-8">
              <Link href="/book" className="button">
                Book a call
              </Link>
              <ContactAction className="button button-quiet" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
