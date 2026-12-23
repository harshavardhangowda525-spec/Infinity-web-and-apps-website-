"use server";

import { headers } from "next/headers";
import { after } from "next/server";
import { phoneKey } from "@/lib/phone";
import { bookCall, bookingOfToken, cancelCall, freeSlots, moveCall } from "@/lib/server/bookings";
import { saveEnquiry } from "@/lib/server/enquiries";
import { backendOn } from "@/lib/server/env";
import { problems, readForm, type FormRefusal } from "@/lib/server/input";
import { addressOf, takeTurn } from "@/lib/server/limit";
import { deliverDue } from "@/lib/server/outbox";

/* The public forms. Anyone can call these with anything, so each one checks for itself. */

const refused = (problem: string): FormRefusal => ({ ok: false, problem });

/** The emails leave after the visitor has their answer. What fails is retried by /api/cron. */
const sendSoon = (enquiryId: string) =>
  after(() => deliverDue({ enquiryId }).catch((error: unknown) => console.error("Delivery stopped:", error instanceof Error ? error.message : error)));

function broken(what: string, error: unknown): FormRefusal {
  // The kind of error only: messages from the database can repeat what was typed.
  console.error(`${what} failed:`, error instanceof Error ? ((error.cause as Error | undefined)?.name ?? error.name) : "unknown");
  return refused(problems.down);
}

export async function sendEnquiry(raw: unknown): Promise<{ ok: true } | FormRefusal> {
  if (!backendOn()) return refused(problems.down);
  const read = readForm(raw);
  if (!read.ok) return read;
  try {
    const giveBack = await takeTurn("enquiry", [`ip:${addressOf(await headers())}`, `phone:${phoneKey(read.form.phone)}`]);
    if (!giveBack) return refused(problems.often);
    const { id } = await saveEnquiry(read.form);
    sendSoon(id);
    return { ok: true };
  } catch (error) {
    return broken("Saving an enquiry", error);
  }
}

export type BookingAnswer =
  | { ok: true; startsAt: string; token: string }
  | (FormRefusal & { slots?: string[] });

const taken = "Someone has just taken that time. Everything you typed is still here. Please choose another.";
const asText = (slots: Date[]) => slots.map((slot) => slot.toISOString());

export async function sendBooking(raw: unknown, slot: unknown): Promise<BookingAnswer> {
  if (!backendOn()) return refused(problems.down);
  const startsAt = new Date(typeof slot === "string" ? slot : NaN);
  if (Number.isNaN(startsAt.getTime())) return { ok: false, errors: { slot: "Please choose a day and a time." } };
  const read = readForm(raw);
  if (!read.ok) return read;
  try {
    const giveBack = await takeTurn("booking", [`ip:${addressOf(await headers())}`, `phone:${phoneKey(read.form.phone)}`]);
    if (!giveBack) return refused(problems.often);
    const outcome = await bookCall(read.form, startsAt);
    if (!outcome.ok) {
      await giveBack();
      return { ok: false, errors: { slot: taken }, slots: asText(await freeSlots()) };
    }
    sendSoon(outcome.enquiryId);
    return { ok: true, startsAt: outcome.startsAt.toISOString(), token: outcome.token };
  } catch (error) {
    return broken("Booking a call", error);
  }
}

const over = "This call has already started or was cancelled. You are welcome to book a new one.";

export async function moveBooking(token: unknown, slot: unknown): Promise<{ ok: true } | { ok: false; problem: string; slots?: string[] }> {
  const startsAt = new Date(typeof slot === "string" ? slot : NaN);
  if (typeof token !== "string" || Number.isNaN(startsAt.getTime())) return { ok: false, problem: "Please choose a day and a time." };
  try {
    const found = await bookingOfToken(token);
    if (!found) return { ok: false, problem: over };
    const outcome = await moveCall(found.booking.id, startsAt);
    if (!outcome.ok) {
      if (outcome.reason === "over") return { ok: false, problem: over };
      return { ok: false, problem: "Someone has just taken that time. Your call is still at its old time. Please choose another.", slots: asText(await freeSlots(new Date(), found.booking.id)) };
    }
    sendSoon(found.booking.enquiryId);
    return { ok: true };
  } catch (error) {
    broken("Moving a call", error);
    return { ok: false, problem: "We could not move your call just now. It is still at its old time. Please try again in a minute." };
  }
}

export async function cancelBooking(token: unknown): Promise<{ ok: true } | { ok: false; problem: string }> {
  try {
    const found = typeof token === "string" ? await bookingOfToken(token) : null;
    if (!found || !(await cancelCall(found.booking.id))) return { ok: false, problem: over };
    sendSoon(found.booking.enquiryId);
    return { ok: true };
  } catch (error) {
    broken("Cancelling a call", error);
    return { ok: false, problem: "We could not cancel your call just now. Please try again in a minute." };
  }
}
