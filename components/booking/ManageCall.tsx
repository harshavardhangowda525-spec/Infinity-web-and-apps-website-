"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { cancelBooking, moveBooking } from "@/app/actions";
import { istDay, istTime } from "@/lib/time";
import { SlotPicker } from "./SlotPicker";

const away = "We could not reach the server, so nothing changed. Please check your connection and try again.";

export function ManageCall({ token, slots: first }: { token: string; slots: string[] }) {
  const router = useRouter();
  const [mode, setMode] = useState<"look" | "move" | "cancel">("look");
  const [slots, setSlots] = useState(first);
  const [slot, setSlot] = useState("");
  const [working, setWorking] = useState(false);
  const [problem, setProblem] = useState("");
  const [news, setNews] = useState("");

  const run = async (work: () => Promise<{ ok: true } | { ok: false; problem: string; slots?: string[] }>, success: string) => {
    if (working) return;
    setWorking(true);
    setProblem("");
    const answer = await work().catch(() => ({ ok: false as const, problem: away, slots: undefined }));
    setWorking(false);
    if (answer.ok) {
      setNews(success);
      setMode("look");
      setSlot("");
      router.refresh();
      return;
    }
    setProblem(answer.problem);
    if (answer.slots) {
      setSlots(answer.slots);
      setSlot("");
    }
  };

  return (
    <div className="mt-8">
      <p role="status" className={news ? "mb-6 border-l-4 border-marigold pl-4 font-semibold" : ""}>
        {news}
      </p>
      {mode === "look" && (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          {slots.length > 0 && (
            <button type="button" className="button" onClick={() => setMode("move")}>
              Move the call
            </button>
          )}
          <button type="button" className="link" onClick={() => setMode("cancel")}>
            Cancel the call
          </button>
        </div>
      )}
      {mode === "move" && (
        <div className="max-w-[38rem]">
          <SlotPicker slots={slots} value={slot} onChange={setSlot} error={problem || undefined} />
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <button type="button" className="button" disabled={!slot} aria-disabled={working} onClick={() => run(() => moveBooking(token, slot), "Your call has a new time.")}>
              {slot ? `Move to ${istDay(new Date(slot))}, ${istTime(new Date(slot))}` : "Choose a time first"}
            </button>
            <button type="button" className="link" onClick={() => (setMode("look"), setProblem(""))}>
              Keep the old time
            </button>
          </div>
        </div>
      )}
      {mode === "cancel" && (
        <div>
          <p className="font-semibold">Cancel this call?</p>
          {problem && <p role="alert" className="field-error">{problem}</p>}
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
            <button type="button" className="button" aria-disabled={working} onClick={() => run(() => cancelBooking(token), "Your call is cancelled.")}>
              Yes, cancel it
            </button>
            <button type="button" className="link" onClick={() => (setMode("look"), setProblem(""))}>
              No, keep it
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
