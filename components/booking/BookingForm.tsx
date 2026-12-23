"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { sendBooking } from "@/app/actions";
import { Consent, EnquiryFields } from "@/components/form/Fields";
import { useEnquiryForm } from "@/components/form/useEnquiryForm";
import { mailto } from "@/content/site";
import { designChoices } from "@/lib/designKinds";
import { enquiryText } from "@/lib/enquiry";
import { istDay, istTime } from "@/lib/time";
import { SlotPicker, useOwnTime } from "./SlotPicker";

const away = "We could not reach the server, so nothing was booked. Please check your connection and press the button again.";

export function BookingForm({ slots: first }: { slots: string[] }) {
  const state = useEnquiryForm();
  const own = useOwnTime();
  const [slots, setSlots] = useState(first);
  const [slot, setSlot] = useState("");
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState("");
  const [booked, setBooked] = useState<{ startsAt: string; token: string } | null>(null);
  const done = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!booked) return;
    done.current?.focus({ preventScroll: true });
    done.current?.scrollIntoView({ block: "center" });
  }, [booked]);

  const when = (iso: string) => {
    const at = new Date(iso);
    const mine = own(at);
    return `${istDay(at)}, ${istTime(at)}${mine ? ` Indian time (${mine} for you)` : ""}`;
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (sending) return;
    const found = { ...state.problems(), ...(slot ? {} : { slot: "Please choose a day and a time." }) };
    if (!state.show(form, found)) return;
    setProblem("");
    setSending(true);
    const answer = await sendBooking(state.payload(form), slot).catch(() => ({ ok: false, problem: away }) as const);
    setSending(false);
    if (answer.ok) return setBooked(answer);
    setProblem(answer.problem ?? "");
    if ("slots" in answer && answer.slots) {
      setSlots(answer.slots);
      setSlot("");
    }
    if ("errors" in answer && answer.errors) state.show(form, answer.errors);
  };

  if (booked) {
    const manage = `/book/manage/${booked.token}`;
    return (
      <div className="max-w-[40rem] py-6">
        <h2 ref={done} tabIndex={-1} className="display text-[clamp(1.875rem,4.2vw,2.75rem)] outline-none">
          Thanks, {state.values.name.trim().split(/\s+/)[0]}. Your call is booked.
        </h2>
        <p className="mt-6 text-xl font-semibold leading-snug">{when(booked.startsAt)}</p>
        <p className="mt-2">We will call you on {state.values.phone.trim()}. You don&apos;t need to prepare anything.</p>
        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
          <a href={`${manage}/call.ics`} download="call.ics" className="button">
            Add to my calendar
          </a>
          <Link href={manage} prefetch={false} className="link">
            Move or cancel
          </Link>
        </div>
        <p className="mt-6 text-ink-soft">
          {state.values.email.trim()
            ? `A confirmation is on its way to ${state.values.email.trim()}.`
            : "You gave no email address, so save the calendar entry. The link to move or cancel is inside it."}
        </p>
      </div>
    );
  }

  return (
    <form method="post" noValidate onSubmit={submit} className="grid gap-x-16 gap-y-12 lg:grid-cols-2">
      <SlotPicker
        slots={slots}
        value={slot}
        error={state.errors.slot}
        onChange={(next) => {
          setSlot(next);
          state.clearError("slot");
        }}
      />
      <div>
        <h2 className="mb-4 text-xl font-bold">Who do we call?</h2>
        <EnquiryFields state={state} email />
        <Consent state={state} />
        <div role="alert">
          {problem && (
            <div className="form-problem">
              <p>{problem}</p>
              <a href={mailto("Please call me", `${enquiryText(state.values, state.design ? designChoices(state.design) : {})}${slot ? `\nTime I'd like: ${when(slot)}` : ""}`)} className="link">
                Ask for a call by email instead
              </a>
            </div>
          )}
        </div>
        <button type="submit" className="button mt-6 w-full" aria-disabled={sending}>
          {sending ? "Booking…" : slot ? `Book ${istDay(new Date(slot))}, ${istTime(new Date(slot))}` : "Book the call"}
        </button>
      </div>
    </form>
  );
}
