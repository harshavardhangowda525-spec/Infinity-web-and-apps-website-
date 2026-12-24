/**
 * One invented month at an invented clinic, for the dashboard on /web-apps.
 * Always shown with the words "Concept dashboard".
 */
export const treatments = ["Check-up", "Cleaning", "Filling", "Braces"] as const;
export type Treatment = (typeof treatments)[number];
export type Filter = Treatment | "All";
export type View = "day" | "month";
export type State = "Came" | "Missed" | "Booked";

const FEE: Record<Treatment, number> = { "Check-up": 300, Cleaning: 900, Filling: 1200, Braces: 2500 };

export const clinic = "Little Fern Dental";
export const month = "October";
export const TODAY = 14;

export const today: { time: string; what: Treatment; state: State }[] = [
  { time: "10:00", what: "Check-up", state: "Came" },
  { time: "10:30", what: "Cleaning", state: "Came" },
  { time: "11:00", what: "Filling", state: "Came" },
  { time: "11:30", what: "Check-up", state: "Missed" },
  { time: "12:00", what: "Braces", state: "Came" },
  { time: "12:30", what: "Cleaning", state: "Came" },
  { time: "15:00", what: "Check-up", state: "Came" },
  { time: "15:30", what: "Filling", state: "Came" },
  { time: "16:30", what: "Braces", state: "Booked" },
  { time: "17:00", what: "Check-up", state: "Booked" },
  { time: "17:30", what: "Cleaning", state: "Booked" },
  { time: "18:30", what: "Check-up", state: "Booked" },
];

export type Day = { date: number; weekday: string; closed: boolean; counts: Record<Treatment, number>; missed: Record<Treatment, number> };

const WEEK = ["Thu", "Fri", "Sat", "Sun", "Mon", "Tue", "Wed"];
const BUSY: Record<string, number> = { Mon: 11, Tue: 9, Wed: 10, Thu: 9, Fri: 12, Sat: 15, Sun: 0 };
const SHARE: Record<Treatment, number> = { "Check-up": 0.42, Cleaning: 0.25, Filling: 0.2, Braces: 0.13 };
/** The same "random" number for the same day every time, so the page never contradicts itself. */
const wobble = (a: number, b: number) => (((a * 7919 + b * 104729) % 97) / 97) * 2 - 1;

const each = (value: (t: Treatment, i: number) => number) => Object.fromEntries(treatments.map((t, i) => [t, value(t, i)])) as Record<Treatment, number>;

export const days: Day[] = Array.from({ length: 31 }, (_, i) => {
  const date = i + 1;
  const weekday = WEEK[i % 7]!;
  const count = (state?: State) => each((t) => today.filter((a) => a.what === t && (!state || a.state === state)).length);
  if (date === TODAY) return { date, weekday, closed: false, counts: count(), missed: count("Missed") };
  const busy = BUSY[weekday]!;
  const counts = each((t, k) => (busy ? Math.max(0, Math.round(busy * SHARE[t] + wobble(date, k + 1) * 1.4)) : 0));
  const missed = each((t, k) => (date < TODAY && counts[t] > 1 && wobble(date + 40, k + 3) > 0.6 ? 1 : 0));
  return { date, weekday, closed: busy === 0, counts, missed };
});

export type Bar = { label: string; name: string; value: number; closed?: boolean; now?: boolean };

const shown = (filter: Filter): readonly Treatment[] => (filter === "All" ? treatments : [filter]);
const sum = (record: Record<Treatment, number>, filter: Filter) => shown(filter).reduce((total, t) => total + record[t], 0);

/** Everything the dashboard says for one choice of view and treatment. */
export function readClinic(view: View, filter: Filter) {
  const list = today.filter(({ what }) => filter === "All" || what === filter);
  const total = view === "day" ? list.length : days.reduce<number>((n, day) => n + sum(day.counts, filter), 0);
  const missed = view === "day" ? list.filter(({ state }) => state === "Missed").length : days.reduce<number>((n, day) => n + sum(day.missed, filter), 0);
  const fees =
    view === "day"
      ? list.reduce((n, { what, state }) => n + (state === "Missed" ? 0 : FEE[what]), 0)
      : days.reduce<number>((n, day) => n + shown(filter).reduce((m, t) => m + (day.counts[t] - day.missed[t]) * FEE[t], 0), 0);
  const bars: Bar[] =
    view === "day"
      ? Array.from({ length: 9 }, (_, i) => {
          const hour = 10 + i;
          return { label: String(hour), name: `${hour}:00 to ${hour + 1}:00`, value: list.filter(({ time }) => time.startsWith(`${hour}:`)).length, closed: hour === 13 || hour === 14 };
        })
      : days.map((day) => ({ label: String(day.date), name: `${day.weekday} ${day.date} ${month}`, value: sum(day.counts, filter), closed: day.closed, now: day.date === TODAY }));
  return { list, total, missed, fees, bars };
}
