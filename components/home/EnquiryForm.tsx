"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { sendEnquiry } from "@/app/actions";
import { Consent, EnquiryFields } from "@/components/form/Fields";
import { useEnquiryForm } from "@/components/form/useEnquiryForm";
import { confirmed, facts } from "@/content/facts";
import { mailto } from "@/content/site";
import { keepDesign } from "@/lib/design";
import { designChoices } from "@/lib/designKinds";
import { enquiryText } from "@/lib/enquiry";
import { journey } from "@/lib/journey";
import { waLink } from "@/lib/phone";

const away = "We could not reach the server, so nothing was sent. Please check your connection, or use the button below.";

/** Opens a tab that cannot reach back into this page. False when the browser refuses. */
function openTab(address: string) {
  const tab = window.open(address, "_blank");
  if (tab) tab.opener = null;
  return tab !== null;
}

/**
 * `stored` is false only when no database is connected. Sending then opens
 * WhatsApp with the finished message, or the visitor's email app while no
 * WhatsApp number is confirmed, and says that one tap is left.
 */
export function EnquiryForm({ whatsapp, stored, title = "Tell us about your business" }: { whatsapp: string | null; stored: boolean; title?: string | null }) {
  const state = useEnquiryForm();
  const { values } = state;
  const [stage, setStage] = useState<"open" | "sending" | "sent" | "handed over">("open");
  const [problem, setProblem] = useState("");
  const done = useRef<HTMLHeadingElement>(null);
  const [height, setHeight] = useState<number>();
  const finished = stage === "sent" || stage === "handed over";

  useEffect(() => {
    journey.sent = finished;
    const section = document.getElementById("contact");
    if (section) section.dataset.sent = String(finished);
    journey.wake();
    if (finished) done.current?.focus({ preventScroll: true });
    return () => {
      journey.sent = false;
    };
  }, [finished]);

  const text = enquiryText(values, state.design ? designChoices(state.design) : {});
  const byEmail = mailto(`Enquiry from ${values.business.trim() || values.name.trim() || "the website"}`, text);
  const byWhatsapp = whatsapp && waLink(whatsapp, text);

  const finish = (as: "sent" | "handed over") => {
    setHeight(document.getElementById("contact-card")?.offsetHeight);
    setStage(as);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (stage === "sending" || !state.show(form, state.problems())) return;
    setProblem("");
    if (!stored) {
      finish("handed over");
      // A new tab keeps the way back to the form. Browsers that refuse one go there directly.
      if (!byWhatsapp || !openTab(byWhatsapp)) window.location.assign(byWhatsapp || byEmail);
      return;
    }
    setStage("sending");
    const answer = await sendEnquiry(state.payload(form)).catch(() => ({ ok: false, problem: away }) as const);
    if (answer.ok) {
      finish("sent");
      return keepDesign(null);
    }
    setStage("open");
    setProblem(answer.problem ?? "");
    if ("errors" in answer && answer.errors) state.show(form, answer.errors);
  };

  if (finished) {
    const name = values.name.trim().split(/\s+/)[0];
    return (
      <div style={{ minHeight: height }} className="flex flex-col items-center justify-end pb-[12%] text-center md:pb-0">
        <h2 ref={done} tabIndex={-1} className="max-w-[30rem] text-balance text-2xl font-bold leading-tight outline-none">
          {stage === "sent"
            ? `Thanks, ${name}. We have your message and will reply within one working day.`
            : `Thanks, ${name}. One tap left.`}
        </h2>
        {stage === "handed over" && (
          <p className="mt-4 max-w-[26rem]">
            {byWhatsapp ? "WhatsApp" : "Your email app"} should now be open with your message ready. Press send there, and we will reply within one working day.
          </p>
        )}
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          {byWhatsapp && (
            <a href={byWhatsapp} className="button">
              {stage === "sent" ? "In a hurry? WhatsApp us" : "Open WhatsApp again"}
            </a>
          )}
          {stage === "handed over" && (
            <button type="button" className="button button-quiet" onClick={() => setStage("open")}>
              Back to the form
            </button>
          )}
        </div>
        {stage === "handed over" && (
          <p className="mt-6 text-base text-mist">
            Nothing opened?{" "}
            <a href={byEmail} className="inline-link">
              Send it by email
            </a>{" "}
            to <span className="text-bone">{confirmed(facts.email)}</span>
          </p>
        )}
      </div>
    );
  }

  return (
    <form method="post" noValidate onSubmit={submit}>
      {title && (
        <>
          <h2 className="display text-[clamp(1.875rem,4.2vw,2.75rem)]">{title}</h2>
          <p className="mb-7 mt-3 text-mist">We reply within one working day.</p>
        </>
      )}
      <EnquiryFields state={state} />
      <Consent state={state} />
      <div role="alert">
        {problem && (
          <div className="form-problem">
            <p>{problem}</p>
            <a href={byEmail} className="link">
              Send it by email instead
            </a>
          </div>
        )}
      </div>
      <button type="submit" className="button mt-6 w-full" aria-disabled={stage === "sending"}>
        {stage === "sending" ? "Sending…" : stored || !byWhatsapp ? "Send enquiry" : "Send on WhatsApp"}
      </button>
      {byWhatsapp && (
        <p className="mt-3 text-center">
          <a href={stored ? byWhatsapp : byEmail} className="link">
            {stored ? "Send on WhatsApp instead" : "Send by email instead"}
          </a>
        </p>
      )}
    </form>
  );
}
