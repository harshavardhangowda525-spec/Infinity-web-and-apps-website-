import { addDays, fromIst, istDate, weekdayOf } from "./time";

export const CALL_MINUTES = 20;
export const NOTICE_HOURS = 4;
export const WINDOW_DAYS = 21;

const CALL = CALL_MINUTES * 60_000;

export type WeeklyHours = { weekday: number; startTime: string; endTime: string };
export type Busy = { startsAt: Date; endsAt: Date };

/** Every start time a visitor may still choose, in order. */
export function openSlots({ hours, blocked, busy, now }: { hours: WeeklyHours[]; blocked: string[]; busy: Busy[]; now: Date }): Date[] {
  const earliest = now.getTime() + NOTICE_HOURS * 3_600_000;
  const closed = new Set(blocked);
  const found = new Set<number>();
  for (let i = 0; i < WINDOW_DAYS; i++) {
    const day = addDays(istDate(now), i);
    if (closed.has(day)) continue;
    for (const { startTime, endTime } of hours.filter(({ weekday }) => weekday === weekdayOf(day))) {
      const end = fromIst(day, endTime).getTime();
      for (let start = fromIst(day, startTime).getTime(); start + CALL <= end; start += CALL) {
        if (start < earliest) continue;
        if (busy.some((b) => start < b.endsAt.getTime() && start + CALL > b.startsAt.getTime())) continue;
        found.add(start);
      }
    }
  }
  return [...found].sort((a, b) => a - b).map((time) => new Date(time));
}

const names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const weekdayNames = names;
/** Weeks are read from Monday. */
export const weekOrder = [1, 2, 3, 4, 5, 6, 0];

const spoken = (time: string) => {
  const [h, m] = time.split(":").map(Number) as [number, number];
  return `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "am" : "pm"}`;
};

/** "Monday to Saturday, 10 am to 7 pm", one line per different set of hours. */
export function describeHours(hours: WeeklyHours[]): string[] {
  const ofDay = (weekday: number) =>
    hours
      .filter((h) => h.weekday === weekday)
      .sort((a, b) => a.startTime.localeCompare(b.startTime))
      .map((h) => `${spoken(h.startTime)} to ${spoken(h.endTime)}`)
      .join(" and ");
  const runs: { from: number; to: number; text: string }[] = [];
  for (const weekday of weekOrder) {
    const text = ofDay(weekday);
    const last = runs.at(-1);
    if (last && last.text === text) last.to = weekday;
    else runs.push({ from: weekday, to: weekday, text });
  }
  return runs.filter(({ text }) => text).map(({ from, to, text }) => `${names[from]}${from === to ? "" : ` to ${names[to]}`}, ${text}`);
}
