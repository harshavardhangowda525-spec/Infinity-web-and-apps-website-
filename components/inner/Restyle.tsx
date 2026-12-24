"use client";

import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { keepDesign, NAME_LIMIT } from "@/lib/design";
import { kinds, type Kind } from "@/lib/designKinds";
import { samples } from "./samples";

/** The trade in the address, as in /websites?type=gym. Read here, so that the page itself is the same for everyone. */
const askedFor = (): Kind => {
  const type = new URLSearchParams(location.search).get("type") ?? "";
  return Object.hasOwn(kinds, type) ? (type as Kind) : "clinic";
};
const never = () => () => {};

/**
 * The one showpiece of /websites: a homepage that changes as you type. Four
 * prepared templates, drawn in the page itself; nothing is sent anywhere
 * until the visitor asks for it.
 */
export function Restyle() {
  const [business, setBusiness] = useState("");
  const asked = useSyncExternalStore(never, askedFor, () => "clinic" as const);
  const [picked, setKind] = useState<Kind>();
  const kind = picked ?? asked;
  const router = useRouter();
  const { invented, Page } = samples[kind];
  const name = business.trim() || invented;

  return (
    <section id="try" data-ground-section="ink" className="ground-ink">
      <div className="shell py-20 md:py-32">
        <h2 className="display max-w-[14ch] text-[clamp(2.1rem,6.2vw,5.4rem)]">Put your name on it</h2>
        <form
          className="mt-10 grid items-end gap-x-10 gap-y-6 md:mt-14 md:grid-cols-12"
          onSubmit={(event) => {
            event.preventDefault();
            keepDesign({ business, kind });
            router.push("/contact");
          }}
        >
          <div className="field md:col-span-5">
            <label htmlFor="try-name">Your business name</label>
            <input id="try-name" value={business} onChange={(event) => setBusiness(event.target.value)} maxLength={NAME_LIMIT} autoComplete="organization" placeholder={invented} />
          </div>
          <fieldset className="md:col-span-7">
            <legend className="mb-1.5 text-base font-semibold">What kind of business is it?</legend>
            <div className="grid grid-cols-4 gap-2 md:gap-3">
              {(Object.keys(kinds) as Kind[]).map((key) => (
                <label key={key} className="pick pick-dark">
                  <input type="radio" name="kind" value={key} checked={kind === key} onChange={() => setKind(key)} />
                  <span className="font-semibold">{kinds[key]}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="md:col-span-12">
            <div className="ribbon-frame" role="img" aria-label={`A sample homepage for ${name}, designed for a ${kinds[kind].toLowerCase()}.`}>
              <p aria-hidden="true" className="ribbon-tab">
                <span className="truncate">{name}</span>
              </p>
              <div className="ribbon-screen" aria-hidden="true">
                {/* A new key restarts the light that sweeps across as the design changes. */}
                <div key={kind} className="restyled">
                  <Page name={name} />
                </div>
              </div>
            </div>
            <p className="mt-4 text-base text-mist">Sample design. Every price and detail in it is invented; yours will be made for your business.</p>
          </div>

          <div className="flex flex-wrap items-center gap-x-8 gap-y-4 md:col-span-12">
            <p className="text-2xl font-bold">Like this?</p>
            <button type="submit" className="button">
              Send it to us
            </button>
            <p className="text-base text-mist">It goes along with your enquiry. You see it there before you send anything.</p>
          </div>
        </form>
      </div>
    </section>
  );
}
