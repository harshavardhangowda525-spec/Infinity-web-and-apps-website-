import type { Metadata } from "next";
import { ActionForm } from "@/components/admin/ActionForm";
import { CallLine, Nothing, Text } from "@/components/admin/parts";
import { calendar } from "@/lib/server/admin";
import { CALL_MINUTES, NOTICE_HOURS, WINDOW_DAYS, weekdayNames, weekOrder } from "@/lib/slots";
import { fromIst, istDate, istDay } from "@/lib/time";
import { blockDateAction, saveHoursAction, unblockDateAction } from "../../actions";

export const metadata: Metadata = { title: "Calendar" };

export default async function Calendar() {
  const now = new Date();
  const { ahead, before, hours, blocked } = await calendar(now);
  const callsOn = (day: string) => ahead.filter(({ booking }) => istDate(booking.startsAt) === day && booking.status === "booked").length;
  return (
    <>
      <h1>Calendar</h1>
      <section className="admin-section">
        <h2>Calls ahead</h2>
        {ahead.length ? (
          <ul className="admin-list">
            {ahead.map((call) => (
              <CallLine key={call.booking.id} call={call} now={now} />
            ))}
          </ul>
        ) : (
          <Nothing>No calls are booked.</Nothing>
        )}
      </section>

      <section className="admin-section max-w-[44rem]">
        <h2>Weekly hours for calls</h2>
        <p>
          {hours.length ? "" : "Online booking is off until you save some hours. "}
          Visitors choose {CALL_MINUTES}-minute times within these hours, from {NOTICE_HOURS} hours ahead to {WINDOW_DAYS} days ahead. Leave a day
          empty to take no calls. The second pair is for after a break.
        </p>
        <ActionForm action={saveHoursAction} submit="Save hours" className="mt-6 space-y-5">
          <div>
            {weekOrder.map((weekday) => {
              const day = weekdayNames[weekday]!;
              const saved = hours.filter((h) => h.weekday === weekday);
              return (
                <fieldset key={weekday} className="grid gap-x-6 gap-y-2 border-t border-[#06070f33] py-3 sm:grid-cols-[7rem_1fr_1fr] sm:items-center">
                  <legend className="sr-only">{day}</legend>
                  <span aria-hidden="true" className="font-semibold">
                    {day}
                  </span>
                  {[1, 2].map((part) => (
                    <span key={part} className="field flex items-center gap-2">
                      <input type="time" step={300} name={`start-${weekday}-${part}`} aria-label={`${day}, from${part === 2 ? ", after a break" : ""}`} defaultValue={saved[part - 1]?.startTime.slice(0, 5)} />
                      to
                      <input type="time" step={300} name={`end-${weekday}-${part}`} aria-label={`${day}, until${part === 2 ? ", after a break" : ""}`} defaultValue={saved[part - 1]?.endTime.slice(0, 5)} />
                    </span>
                  ))}
                </fieldset>
              );
            })}
          </div>
        </ActionForm>
      </section>

      <section className="admin-section max-w-[44rem]">
        <h2>Days off</h2>
        {blocked.length > 0 && (
          <ul className="admin-list">
            {blocked.map(({ date, reason }) => (
              <li key={date} className="flex flex-wrap items-center justify-between gap-x-5">
                <span>
                  <strong>{istDay(fromIst(date, "12:00"))}</strong>
                  {reason && `, ${reason}`}
                  {callsOn(date) > 0 && <span className="danger block font-semibold">{callsOn(date)} already booked that day. Cancel above if needed.</span>}
                </span>
                <ActionForm action={unblockDateAction.bind(null, date)} submit="Open this day again" quiet />
              </li>
            ))}
          </ul>
        )}
        <ActionForm action={blockDateAction} submit="Take this day off" className="space-y-4" resetAfter>
          <div className="grid gap-4 sm:grid-cols-2">
            <Text name="day" label="Date" type="date" min={istDate(now)} />
            <Text name="reason" label="Reason, only for you (optional)" />
          </div>
        </ActionForm>
      </section>

      {before.length > 0 && (
        <section className="admin-section">
          <h2>Earlier calls</h2>
          <ul className="admin-list">
            {before.map((call) => (
              <CallLine key={call.booking.id} call={call} now={now} />
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
