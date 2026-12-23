"use client";

import { useEffect, useRef, useState } from "react";

/** Scene 3. A range input under the finger, so touch, mouse and arrow keys all work the native way. */
export function Compare() {
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(50);

  // On first view the edge moves a little by itself, once, to show it can be dragged.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let frame = 0;
    const stop = () => cancelAnimationFrame(frame);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        const { motion, tier } = document.documentElement.dataset;
        if (motion === "reduced" || tier === "still") return;
        const start = performance.now();
        const step = (now: number) => {
          const t = Math.min(1, (now - start) / 1900);
          setValue(50 + Math.sin(t * Math.PI * 2) * 17 * (1 - t * 0.4));
          if (t < 1) frame = requestAnimationFrame(step);
          else setValue(50);
        };
        frame = requestAnimationFrame(step);
      },
      { threshold: 0.6 },
    );
    observer.observe(el);
    const field = input.current!;
    field.addEventListener("pointerdown", stop);
    field.addEventListener("keydown", stop);
    return () => {
      stop();
      observer.disconnect();
      field.removeEventListener("pointerdown", stop);
      field.removeEventListener("keydown", stop);
    };
  }, []);

  return (
    <section data-ground-section="bone" className="ground-bone">
      <div className="paper">
        <div className="shell grid items-center gap-x-10 gap-y-12 py-20 md:grid-cols-12 md:py-36">
          <div className="md:order-2 md:col-span-5 md:col-start-8">
            <h2 className="display text-[clamp(1.875rem,3.7vw,3.25rem)] leading-[1.04]">
              Your customers already look you up. What do they find?
            </h2>
            <p className="mt-6 text-lg text-ink-soft">Drag to compare.</p>
          </div>

          <div ref={root} className="md:order-1 md:col-span-6">
            <div className="compare" style={{ "--edge": `${value}%` } as React.CSSProperties}>
              <div className="compare-screen" aria-hidden="true">
                <MapListing />
              </div>
              <div className="compare-screen compare-after" aria-hidden="true">
                <ClinicSite />
              </div>
              <div className="compare-edge" aria-hidden="true">
                <span />
              </div>
              <input
                ref={input}
                type="range"
                min={0}
                max={100}
                step={1}
                value={Math.round(value)}
                onChange={(event) => setValue(Number(event.target.value))}
                aria-label="Compare a map listing with a proper website"
                aria-valuetext={`${100 - Math.round(value)}% website, ${Math.round(value)}% map listing`}
              />
            </div>
            <p className="mx-auto mt-5 w-full max-w-[22rem] text-sm text-ink-soft">Sample design. This clinic is invented.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function MapListing() {
  return (
    <div className="flex h-full flex-col bg-[#e9ebe6] text-[#2f3437]">
      <svg viewBox="0 0 320 380" className="w-full flex-1" preserveAspectRatio="xMidYMid slice">
        <rect width="320" height="380" fill="#e4e7e0" />
        <g stroke="#fff" fill="none">
          <path d="M-10 90 340 40M-10 250 340 215M70-10 110 400M235-10 215 400" strokeWidth="16" />
          <path d="M-10 165 340 130M160-10 165 400M-10 330 340 300M290-10 280 400M20-10 40 400" strokeWidth="6" />
        </g>
        <path d="M0 0h52l6 62L0 72Z" fill="#cfdccb" />
        <path d="M230 232l80-8 6 66-82 8Z" fill="#cfdccb" />
        <path d="M160 205c-22-30-32-42-32-60a32 32 0 0 1 64 0c0 18-10 30-32 60Z" fill="#8b9196" />
        <circle cx="160" cy="145" r="11" fill="#e4e7e0" />
      </svg>
      <div className="px-5 pb-7 pt-5">
        <p className="text-xl font-semibold leading-tight">Little Fern Dental</p>
        <p className="mt-1 text-sm text-[#5b6165]">Dental clinic</p>
        <p className="mt-4 border-t border-[#c9cdc8] pt-4 text-base">Phone: 00000 00000</p>
        <p className="mt-1 text-base text-[#5b6165]">No website</p>
      </div>
    </div>
  );
}

function ClinicSite() {
  return (
    <div className="flex h-full flex-col bg-[#f4f8f2] text-[#0f3d3a]">
      <div className="flex items-center justify-between px-5 pb-3 pt-6">
        <span className="font-bold tracking-tight">Little Fern Dental</span>
        <span className="flex flex-col gap-1">
          <i className="block h-0.5 w-5 bg-current" />
          <i className="block h-0.5 w-5 bg-current" />
        </span>
      </div>
      <div className="px-5">
        <p className="text-[2.3rem] font-bold leading-none tracking-[-0.045em]">Gentle dentistry, clear fees.</p>
        <p className="mt-3 text-base leading-snug">See what each treatment costs before you visit.</p>
        <p className="mt-4 rounded-full bg-[#ff8a5c] py-3 text-center font-bold text-[#2b1206]">Request an appointment</p>
        <div className="mt-2 grid grid-cols-2 gap-2 text-center text-sm font-semibold">
          <span className="rounded-full border-[1.5px] border-current py-2.5">Call</span>
          <span className="rounded-full border-[1.5px] border-current py-2.5">Directions</span>
        </div>
      </div>
      <div className="mt-6 flex-1 rounded-t-[2rem] bg-[#bfdccb] px-5 pt-5">
        {["Check-up and cleaning", "Fillings", "Braces and aligners", "Children's visits"].map((name) => (
          <p key={name} className="flex justify-between border-b border-[#0f3d3a33] py-2.5 text-base font-medium">
            {name} <span aria-hidden="true">→</span>
          </p>
        ))}
      </div>
    </div>
  );
}
