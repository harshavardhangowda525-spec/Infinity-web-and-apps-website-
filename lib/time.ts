/**
 * Everything the business does happens in Indian time, which is always five
 * and a half hours ahead of UTC and has no summer time.
 */
export const IST = 5.5 * 3_600_000;
export const DAY = 86_400_000;

/** "2027-01-04", the calendar day in India at this moment. */
export const istDate = (at: Date) => new Date(at.getTime() + IST).toISOString().slice(0, 10);

/** The moment an Indian wall clock shows this day and time. */
export const fromIst = (day: string, time = "00:00") => new Date(Date.parse(`${day}T${time.slice(0, 5)}:00Z`) - IST);

export const addDays = (day: string, count: number) =>
  new Date(Date.parse(`${day}T00:00:00Z`) + count * DAY).toISOString().slice(0, 10);

/** 0 is Sunday. */
export const weekdayOf = (day: string) => new Date(`${day}T00:00:00Z`).getUTCDay();

export const isDay = (text: string) => /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(text)) && addDays(text, 0) === text;

const format = (options: Intl.DateTimeFormatOptions) => {
  const formatter = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", ...options });
  return (at: Date) => formatter.format(at);
};
const clock = format({ hour: "numeric", minute: "2-digit", hourCycle: "h12" });
/** "3:20 pm" */
export const istTime = (at: Date) => clock(at).replace(/\s+/g, " ").toLowerCase();
/** "Monday 4 January" */
export const istDay = (at: Date) => format({ weekday: "long", day: "numeric", month: "long" })(at).replace(",", "");
/** "4 Jan" */
export const istShort = format({ day: "numeric", month: "short" });
export const istStamp = (at: Date) => `${istShort(at)}, ${istTime(at)}`;
