import type { bookings, enquiries } from "@/db/schema";
import { facts } from "@/content/facts";
import { telLink, waLink } from "@/lib/phone";
import { istDay, istTime } from "@/lib/time";
import { manageToken } from "./crypto";
import { env } from "./env";
import { calendarFile } from "./ics";
import type { Email } from "./mailer";
import type { Kind } from "./outbox";

type About = {
  enquiry: typeof enquiries.$inferSelect;
  booking?: typeof bookings.$inferSelect;
  payload: Record<string, string>;
  now: Date;
};

export const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

type Part = { p: string } | { rows: [string, string][] } | { buttons: [string, string][] };

/** One plain layout for every email, as HTML and as text. All words are escaped here and nowhere else. */
function letter(heading: string, parts: Part[]): Pick<Email, "html" | "text"> {
  const block = "margin:0 0 20px;font:400 17px/1.6 Arial,sans-serif;color:#06070f";
  const lines = (text: string) => escapeHtml(text).replace(/\n/g, "<br>");
  const html = parts.map((part) => {
    if ("p" in part) return `<p style="${block}">${lines(part.p)}</p>`;
    if ("rows" in part) {
      const cell = "padding:10px 0;border-top:1px solid #06070f33;font:400 16px/1.5 Arial,sans-serif;color:#06070f;vertical-align:top";
      const rows = part.rows.map(([k, v]) => `<tr><td style="${cell};width:130px;color:#4a4d5c">${lines(k)}</td><td style="${cell}">${lines(v)}</td></tr>`);
      return `<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin:0 0 24px">${rows.join("")}</table>`;
    }
    const button = "display:inline-block;margin:0 10px 10px 0;padding:14px 22px;border-radius:4px;background:#ffb100;color:#06070f;font:700 16px/1.2 Arial,sans-serif;text-decoration:none";
    return `<p style="margin:0 0 14px">${part.buttons.map(([label, url]) => `<a href="${escapeHtml(url)}" style="${button}">${escapeHtml(label)}</a>`).join("")}</p>`;
  });
  const text = parts.map((part) => {
    if ("p" in part) return part.p;
    if ("rows" in part) return part.rows.map(([k, v]) => `${k}: ${v}`).join("\n");
    return part.buttons.map(([label, url]) => `${label}: ${url}`).join("\n");
  });
  return {
    html: `<!doctype html><html lang="en"><body style="margin:0;background:#f2eee5"><div style="max-width:560px;margin:0 auto;padding:36px 22px"><h1 style="margin:0 0 20px;font:700 26px/1.2 Arial,sans-serif;color:#06070f">${escapeHtml(heading)}</h1>${html.join("")}<p style="margin:32px 0 0;padding-top:16px;border-top:2px solid #06070f;font:400 14px/1.5 Arial,sans-serif;color:#4a4d5c">Infinity Web and Apps, Bengaluru</p></div></body></html>`,
    text: [heading, ...text, "Infinity Web and Apps, Bengaluru"].join("\n\n"),
  };
}

/** The finished email, or null when it should no longer be sent. */
export function compose(kind: Exclude<Kind, "crm">, { enquiry: e, booking, payload, now }: About): Email | null {
  const { siteUrl, ownerEmail } = env();
  const firstName = e.name.split(/\s+/)[0]!;
  const forOwner = kind.endsWith("_owner");
  const to = forOwner ? ownerEmail : e.email;
  if (!to) return null;
  const address = { to, replyTo: (forOwner ? e.email : ownerEmail) ?? undefined };

  const contact: [string, string][] = [
    ["Name", e.name],
    ["Phone", e.phone],
    ...(e.email ? [["Email", e.email] as [string, string]] : []),
    ["Business", e.businessName],
    ["Needs", e.need],
    ...(e.message ? [["Message", e.message] as [string, string]] : []),
    ...(e.designChoices ? Object.entries(e.designChoices) : []),
    ["Came from", e.ref ? `${e.source} (${e.ref})` : e.source],
  ];
  const reach: Part = {
    buttons: [
      ["Call", telLink(e.phone)],
      ["WhatsApp", waLink(e.phone, `Hello ${firstName}, this is ${facts.founder.value} from Infinity Web and Apps.`)],
      ["Open in admin", `${siteUrl}/admin/enquiries/${e.id}`],
    ],
  };

  if (kind === "enquiry_owner") {
    return { ...address, subject: `New enquiry: ${e.businessName}`, ...letter(`${e.businessName} wrote to you`, [{ rows: contact }, reach]) };
  }
  if (kind === "enquiry_visitor") {
    return {
      ...address,
      subject: "We have your message",
      ...letter(`Thanks, ${firstName}. We have your message.`, [
        { p: "We will reply within one working day." },
        { rows: [["You need", e.need], ...(e.message ? [["You wrote", e.message] as [string, string]] : [])] },
        { p: "To add something, answer this email. If you would like us to delete your details, say so in an answer and we will." },
      ]),
    };
  }

  if (!booking) return null;
  const cancelled = kind.startsWith("cancelled");
  if (cancelled !== (booking.status === "cancelled")) return null;
  // Written for a time the call no longer has: a newer message covers it.
  if (payload.startsAt && payload.startsAt !== booking.startsAt.toISOString()) return null;
  if (!cancelled && booking.startsAt <= now) return null;

  const when = `${istDay(booking.startsAt)}, ${istTime(booking.startsAt)}`;
  const manage = `${siteUrl}/book/manage/${manageToken(booking.id)}`;
  const attachments = [
    {
      filename: "call.ics",
      contentType: `text/calendar; charset=utf-8; method=${cancelled ? "CANCEL" : "PUBLISH"}`,
      content: calendarFile(booking, {
        now,
        title: forOwner ? `Call ${e.name}, ${e.businessName}` : "Call with Infinity Web and Apps",
        details: forOwner ? `Call ${e.phone}. Needs: ${e.need}.` : `We will call you on ${e.phone}. Move or cancel: ${manage}`,
        url: forOwner ? `${siteUrl}/admin/enquiries/${e.id}` : manage,
      }),
    },
  ];

  const headings: Partial<Record<Kind, [subject: string, heading: string]>> = {
    booking_owner: [`Call booked: ${e.businessName}, ${when}`, `${e.name} booked a call`],
    moved_owner: [`Call moved: ${e.businessName}, now ${when}`, `${e.name} moved the call`],
    cancelled_owner: [`Call cancelled: ${e.businessName}`, `The call with ${e.name} is cancelled`],
    reminder_owner: [`Call at ${istTime(booking.startsAt)}: ${e.businessName}`, `You call ${e.name} at ${istTime(booking.startsAt)}`],
    booking_visitor: [`Your call is booked: ${when}`, `Thanks, ${firstName}. Your call is booked.`],
    moved_visitor: [`Your call has moved: ${when}`, "Your call has a new time."],
    cancelled_visitor: ["Your call is cancelled", "Your call is cancelled."],
    reminder_visitor: [`Our call is at ${istTime(booking.startsAt)}`, `We call you at ${istTime(booking.startsAt)}, ${firstName}.`],
  };
  const [subject, heading] = headings[kind]!;

  if (forOwner) {
    return { ...address, subject, attachments, ...letter(heading, [{ rows: [["When", `${when} (Indian time)`], ...contact] }, reach]) };
  }
  if (cancelled) {
    return {
      ...address,
      subject,
      attachments,
      ...letter(heading, [{ p: `The call on ${when} (Indian time) will not take place.` }, { buttons: [["Book another time", `${siteUrl}/book`]] }]),
    };
  }
  return {
    ...address,
    subject,
    attachments,
    ...letter(heading, [
      { rows: [["When", `${when} (Indian time), about 20 minutes`], ["We call", e.phone]] },
      { p: "You don't need to prepare anything. We will talk about your business, who your customers are and what you want the site to do." },
      { buttons: [["Move or cancel", manage]] },
    ]),
  };
}
