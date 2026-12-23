import type { ReactNode } from "react";
import type { Kind } from "@/lib/designKinds";

/**
 * Four prepared homepages. Each is laid out for its trade, not recoloured from
 * one plan, and each answers to the width of its frame (container queries), so
 * a phone shows the phone layout. Everything in them is invented.
 */
const pill = "inline-block whitespace-nowrap font-bold";

function Clinic({ name }: { name: string }) {
  return (
    <div className="flex min-h-full flex-col bg-[#f1f6f3] text-[#12403a]">
      <div className="flex items-center justify-between gap-6 px-[5cqw] py-[clamp(1rem,2.4cqw,1.75rem)]">
        <b className="min-w-0 break-words text-[clamp(1.05rem,1.8cqw,1.4rem)] leading-tight">{name}</b>
        <span className="hidden gap-8 text-base font-medium @3xl:flex">
          <span>Treatments</span>
          <span>Fees</span>
          <span>Find us</span>
        </span>
      </div>
      <div className="grid flex-1 items-center gap-x-[5cqw] gap-y-8 px-[5cqw] pb-[5cqw] @3xl:grid-cols-[1.2fr_1fr]">
        <div>
          <p className="text-[clamp(2.5rem,7.2cqw,5.5rem)] font-bold leading-[0.98] tracking-[-0.045em]">Care that explains itself.</p>
          <p className="mt-5 max-w-[26rem] text-lg leading-snug">Know what we do, what it costs and when we are free, before you leave home.</p>
          <p className="mt-6 flex flex-wrap gap-3">
            <span className={`${pill} rounded-full bg-[#ff8a5c] px-6 py-3.5 text-[#2b1206]`}>Request a visit</span>
            <span className={`${pill} rounded-full border-2 border-current px-6 py-3`}>Call</span>
          </p>
        </div>
        <div className="rounded-[2.5rem] bg-[#c4dfd0] p-[clamp(1.4rem,3cqw,2.5rem)]">
          {[["Consultation", "₹400"], ["Follow-up", "₹200"], ["Home visit", "₹900"]].map(([what, fee]) => (
            <p key={what} className="flex justify-between gap-4 border-b-2 border-[#12403a26] py-3 text-lg font-semibold">
              <span>{what}</span>
              <span>{fee}</span>
            </p>
          ))}
          <p className="pt-4 text-base">Open today until 8 pm. Lift and parking in the building.</p>
        </div>
      </div>
    </div>
  );
}

function Gym({ name }: { name: string }) {
  return (
    <div className="flex min-h-full flex-col justify-between bg-[#171b12] text-[#f4f3e8]">
      <div className="flex items-start justify-between gap-6 px-[4cqw] pt-[clamp(1rem,2.4cqw,1.75rem)]">
        <span className="hidden text-base @3xl:block">Open 5:30 am to 10:30 pm</span>
        <span className={`${pill} ml-auto rounded-none bg-[#d8ff5e] px-5 py-3 text-[#171b12]`}>Book a trial visit</span>
      </div>
      <div className="px-[4cqw] py-8">
        <p className="break-words font-display text-[clamp(2.6rem,11cqw,9.5rem)] font-bold leading-[0.88] tracking-[-0.05em] text-[#d8ff5e]">{name}</p>
        <p className="mt-5 max-w-[24rem] text-[clamp(1.2rem,2.2cqw,1.75rem)] font-semibold leading-tight">Lift, sweat, go home happy. Your first visit is free.</p>
      </div>
      <div className="grid border-t-2 border-[#3d4434] @3xl:grid-cols-4">
        {[["6:00", "Strength basics"], ["7:30", "Mobility"], ["18:00", "Barbell club"], ["19:15", "Conditioning"]].map(([time, what], i) => (
          <p key={time} className={`flex items-baseline justify-between gap-4 border-[#3d4434] px-[4cqw] py-4 @3xl:block @3xl:border-l-2 @3xl:px-6 @3xl:py-6 ${i ? "border-t-2 @3xl:border-t-0" : "@3xl:border-l-0"}`}>
            <b className="block text-[clamp(1.4rem,3cqw,2.4rem)] leading-none tabular-nums">{time}</b>
            <span className="@3xl:mt-2 @3xl:block">{what}</span>
          </p>
        ))}
      </div>
    </div>
  );
}

const cuts = [
  ["#5a2030", "M26 104c-8-40-2-80 24-80s32 40 24 80c-6-14-4-36-10-48-10 0-18-4-22-10-6 8-10 30-16 58Z"],
  ["#d08a62", "M28 66c-4-28 6-44 23-44s26 14 21 44c-3-10-8-16-12-20-10 4-26 4-32 20Z"],
  ["#8d4a3a", "M22 118c-2-54 2-96 28-96s30 42 28 96c-10-16-8-48-14-62-8-2-14-6-14-6s-6 4-14 6c-6 14-4 46-14 62Z"],
] as const;

function Salon({ name }: { name: string }) {
  return (
    <div className="grid min-h-full grid-cols-1 bg-[#f8ebe2] text-[#3b1420] @3xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]" style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}>
      <div className="flex flex-col justify-between gap-8 px-[5cqw] py-[clamp(1.4rem,4cqw,3rem)]">
        <p className="break-words text-[clamp(2.5rem,7.6cqw,6rem)] leading-[0.95] tracking-[-0.03em]">{name}</p>
        <div className="grid grid-cols-3 gap-3">
          {cuts.map(([hair, shape], i) => (
            <svg key={hair} viewBox="0 0 100 128" className={`w-full rounded-t-full bg-[#eecdbb] ${i === 1 ? "mt-5" : ""}`}>
              <ellipse cx="50" cy="66" rx="19" ry="25" fill="#f6dccb" />
              <path d={shape} fill={hair} />
            </svg>
          ))}
        </div>
        <p className="text-lg italic">Cuts, colour and quiet conversation, if you want it.</p>
      </div>
      <div className="flex flex-col justify-between gap-8 bg-[#5a2030] px-[5cqw] py-[clamp(1.6rem,4cqw,3rem)] text-[#fbeee6] @3xl:px-[3.4cqw]">
        <div>
          <p className="text-[clamp(1.5rem,2.6cqw,2.1rem)] italic">Prices</p>
          {[["Haircut", "₹400"], ["Haircut and wash", "₹550"], ["Colour", "from ₹1,800"], ["Beard trim", "₹200"], ["Bridal", "ask us"]].map(([what, fee]) => (
            <p key={what} className="flex justify-between gap-4 border-b border-[#fbeee640] py-3 text-lg">
              <span>{what}</span>
              <span>{fee}</span>
            </p>
          ))}
        </div>
        <span className="bg-[#fbeee6] px-6 py-4 text-center text-lg text-[#5a2030]">Book on WhatsApp</span>
      </div>
    </div>
  );
}

function Shop({ name }: { name: string }) {
  const goods: [string, string, string, ReactNode][] = [
    ["Filter coffee", "₹180", "#7a4a2b", <path key="a" d="M30 34h40l-5 48H35Zm40 8c16-2 16 22-3 22" fill="none" stroke="#fbf6e6" strokeWidth="6" />],
    ["Mango pickle", "₹150", "#e0702c", <path key="b" d="M34 36h32v8c8 4 8 10 8 18v20H26V62c0-8 0-14 8-18Zm-2-10h36" fill="none" stroke="#fbf6e6" strokeWidth="6" />],
    ["Brass lamp", "₹650", "#b88a1b", <path key="c" d="M50 22c8 10 8 16 0 20-8-4-8-10 0-20ZM28 48h44c0 14-10 18-22 18s-22-4-22-18Zm22 18v14m-14 2h28" fill="none" stroke="#fbf6e6" strokeWidth="6" />],
    ["Cotton towel", "₹320", "#1f6f8b", <path key="d" d="M32 24h36v56H32Zm0 38h36M32 70h36" fill="none" stroke="#fbf6e6" strokeWidth="6" />],
  ];
  return (
    <div className="flex min-h-full flex-col bg-[#ffd23f] text-[#13315c]">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 px-[4cqw] pb-[3cqw] pt-[clamp(1.4rem,3.4cqw,2.5rem)]">
        <p className="min-w-0 max-w-[14ch] break-words text-[clamp(2.5rem,8cqw,6.5rem)] font-bold leading-[0.9] tracking-[-0.055em]">{name}</p>
        <p className="max-w-[17rem] text-lg font-semibold leading-snug">Order before 4 and it is at your door this evening.</p>
      </div>
      <div className="grid flex-1 grid-cols-2 gap-[2px] bg-[#13315c] pt-[2px] @3xl:grid-cols-4">
        {goods.map(([what, price, colour, drawing]) => (
          <div key={what} className="flex flex-col bg-[#fbf6e6]">
            <svg viewBox="0 0 100 100" className="min-h-0 w-full flex-1" style={{ background: colour }}>
              {drawing}
            </svg>
            <p className="flex flex-wrap justify-between gap-x-3 px-4 py-3.5 font-semibold">
              <span>{what}</span>
              <span>{price}</span>
            </p>
          </div>
        ))}
      </div>
      <p className="bg-[#13315c] px-[4cqw] py-4 text-center text-lg font-bold text-[#ffd23f]">Order on WhatsApp</p>
    </div>
  );
}

export const samples: Record<Kind, { invented: string; Page: (props: { name: string }) => ReactNode }> = {
  clinic: { invented: "Little Fern Clinic", Page: Clinic },
  gym: { invented: "Ironleaf Gym", Page: Gym },
  salon: { invented: "Copper Comb Salon", Page: Salon },
  shop: { invented: "Banyan Street Store", Page: Shop },
};
