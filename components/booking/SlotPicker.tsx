"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { IST, istDate, istTime } from "@/lib/time";

const nothing = () => () => {};
const visitorZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Kolkata";

/** The visitor's clock, when it differs from the Indian one at that moment. */
export function useOwnTime() {
  const zone = useSyncExternalStore(nothing, visitorZone, () => "Asia/Kolkata");
  return useMemo(() => {
    const clock = new Intl.DateTimeFormat("en-GB", { timeZone: zone, hour: "numeric", minute: "2-digit", hourCycle: "h12" });
    const day = new Intl.DateTimeFormat("en-GB", { timeZone: zone, weekday: "short" });
    return (at: Date) => {
      if (-at.getTimezoneOffset() * 60_000 === IST) return null;
      const sameDay = day.format(at) === new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", weekday: "short" }).format(at);
      return `${sameDay ? "" : `${day.format(at)} `}${clock.format(at).toLowerCase()}`;
    };
  }, [zone]);
}

const parts = [
  ["Morning", 0, 12],
  ["Afternoon", 12, 17],
  ["Evening", 17, 24],
] as const;
const hourOf = (at: Date) => new Date(at.getTime() + IST).getUTCHours();

/** Two sets of radio buttons: the arrow keys, screen readers and touch all work as they do anywhere. */
export function SlotPicker({ slots, value, onChange, error }: { slots: string[]; value: string; onChange: (slot: string) => void; error?: string }) {
  const own = useOwnTime();
  const days = useMemo(() => {
    const map = new Map<string, Date[]>();
    for (const slot of slots) {
      const at = new Date(slot);
      map.set(istDate(at), [...(map.get(istDate(at)) ?? []), at]);
    }
    return map;
  }, [slots]);
  const [picked, setDay] = useState("");
  const day = days.has(picked) ? picked : (days.keys().next().value ?? "");
  const times = days.get(day) ?? [];
  const label = (at: Date, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", ...options }).format(at);

  return (
    <div>
      <fieldset>
        <legend className="text-xl font-bold">Choose a day</legend>
        <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-6">
          {[...days].map(([key, [first]]) => (
            <label key={key} className="pick">
              <input
                type="radio"
                name="day"
                value={key}
                checked={key === day}
                aria-label={label(first!, { weekday: "long", day: "numeric", month: "long" })}
                onChange={() => {
                  setDay(key);
                  onChange("");
                }}
              />
              <span>
                <span className="block text-base leading-tight">{label(first!, { weekday: "short" })}</span>
                <span className="block font-bold leading-tight">{label(first!, { day: "numeric", month: "short" })}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="mt-9" aria-describedby={error ? "slot-error" : undefined}>
        <legend className="text-xl font-bold">Choose a time</legend>
        <p className="mt-1 text-ink-soft">{times[0] && own(times[0]) ? "Indian time, with your own time below it." : "Indian time."} The call takes about 20 minutes.</p>
        {error && (
          <p id="slot-error" role="alert" className="field-error">
            {error}
          </p>
        )}
        {parts.map(([name, from, to]) => {
          const here = times.filter((at) => hourOf(at) >= from && hourOf(at) < to);
          if (!here.length) return null;
          return (
            <div key={name} role="group" aria-label={name} className="mt-5">
              <p aria-hidden="true" className="font-semibold">
                {name}
              </p>
              <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
                {here.map((at) => {
                  const slot = at.toISOString();
                  const mine = own(at);
                  return (
                    <label key={slot} className="pick">
                      <input type="radio" name="slot" value={slot} checked={slot === value} onChange={() => onChange(slot)} />
                      <span>
                        <span className="block whitespace-nowrap font-semibold tabular-nums">{istTime(at)}</span>
                        {mine && <span className="block whitespace-nowrap text-sm leading-tight">{mine}<span className="sr-only"> for you</span></span>}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          );
        })}
      </fieldset>
    </div>
  );
}
