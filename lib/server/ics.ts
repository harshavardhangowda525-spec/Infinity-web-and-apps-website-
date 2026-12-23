import type { bookings } from "@/db/schema";
import { facts } from "@/content/facts";

const stamp = (at: Date) => at.toISOString().replace(/[-:]|\.\d{3}/g, "");
const escape = (text: string) => text.replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\r?\n/g, "\\n");

/** Lines longer than 75 bytes are folded, never through the middle of a character. */
function fold(line: string): string {
  const parts: string[] = [];
  let part = "";
  for (const character of line) {
    if (Buffer.byteLength(part + character) > (parts.length ? 74 : 75)) {
      parts.push(part);
      part = "";
    }
    part += character;
  }
  return [...parts, part].join("\r\n ");
}

export function calendarFile(
  booking: Pick<typeof bookings.$inferSelect, "id" | "startsAt" | "endsAt" | "sequence" | "status">,
  { title, details, url, now = new Date() }: { title: string; details: string; url?: string; now?: Date },
): string {
  const cancelled = booking.status === "cancelled";
  return (
    [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Infinity Web and Apps//Calls//EN",
      `METHOD:${cancelled ? "CANCEL" : "PUBLISH"}`,
      "BEGIN:VEVENT",
      `UID:${booking.id}@infinity-web-and-apps`,
      `SEQUENCE:${booking.sequence}`,
      `DTSTAMP:${stamp(now)}`,
      `DTSTART:${stamp(booking.startsAt)}`,
      `DTEND:${stamp(booking.endsAt)}`,
      `SUMMARY:${escape(title)}`,
      `DESCRIPTION:${escape(details)}`,
      `ORGANIZER;CN=${facts.companyName.value}:mailto:${facts.email.value}`,
      `STATUS:${cancelled ? "CANCELLED" : "CONFIRMED"}`,
      ...(url ? [`URL:${url}`] : []),
      ...(cancelled ? [] : ["BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:-PT15M", `DESCRIPTION:${escape(title)}`, "END:VALARM"]),
      "END:VEVENT",
      "END:VCALENDAR",
    ]
      .map(fold)
      .join("\r\n") + "\r\n"
  );
}
