"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { confirmed, facts } from "@/content/facts";
import { mailto, whatsappLink } from "@/content/site";
import { checkEnquiry, enquiryText, needs, type Enquiry, type EnquiryErrors } from "@/lib/enquiry";
import { journey } from "@/lib/journey";

const empty: Enquiry = { name: "", phone: "", business: "", need: "", message: "" };

/**
 * Until the enquiry system arrives in Phase 3, sending hands the finished
 * message to the visitor's own email app, and says so.
 */
export function EnquiryForm() {
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [sent, setSent] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLHeadingElement>(null);
  const [height, setHeight] = useState<number>();

  useEffect(() => {
    journey.sent = sent;
    const section = document.getElementById("contact");
    if (section) section.dataset.sent = String(sent);
    journey.wake();
    if (sent) done.current?.focus({ preventScroll: true });
    return () => {
      journey.sent = false;
    };
  }, [sent]);

  const set = (key: keyof Enquiry) => (event: { target: { value: string } }) => {
    setValues((old) => ({ ...old, [key]: event.target.value }));
    if (errors[key]) setErrors((old) => ({ ...old, [key]: undefined }));
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const found = checkEnquiry(values);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setHeight(document.getElementById("contact-card")?.offsetHeight);
    setSent(true);
    window.location.href = mailto(`Enquiry from ${values.business.trim()}`, enquiryText(values));
  };

  if (sent) {
    const whatsapp = whatsappLink(enquiryText(values));
    return (
      <div style={{ minHeight: height }} className="flex flex-col items-center justify-end pb-[12%] text-center md:pb-0">
        <h2 ref={done} tabIndex={-1} className="text-balance text-2xl font-bold leading-tight outline-none">
          Thanks, {values.name.trim().split(/\s+/)[0]}. One tap left.
        </h2>
        <p className="mt-4 max-w-[26rem]">
          Your email app should now be open with your message ready. Press send there, and we will reply within one working day.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          {whatsapp && (
            <a href={whatsapp} className="button">
              Send on WhatsApp instead
            </a>
          )}
          <button type="button" className="button button-quiet" onClick={() => setSent(false)}>
            Back to the form
          </button>
        </div>
        <p className="mt-6 text-base text-mist">
          Nothing opened? Write to <span className="text-bone">{confirmed(facts.email)}</span>
        </p>
      </div>
    );
  }

  const field = (key: keyof Enquiry) => ({
    id: `enquiry-${key}`,
    name: key,
    value: values[key],
    onChange: set(key),
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `enquiry-${key}-error` : undefined,
  });

  return (
    <form ref={form} noValidate onSubmit={submit}>
      <h2 className="display text-[clamp(1.875rem,4.2vw,2.75rem)]">Tell us about your business</h2>
      <p className="mt-3 text-mist">We reply within one working day.</p>
      <div className="mt-7 grid gap-x-4 gap-y-5 sm:grid-cols-2">
        <Field name="name" label="Name" error={errors.name}>
          <input {...field("name")} autoComplete="name" />
        </Field>
        <Field name="phone" label="Phone or WhatsApp" error={errors.phone}>
          <input {...field("phone")} type="tel" inputMode="tel" autoComplete="tel" />
        </Field>
        <Field name="business" label="Business name" error={errors.business}>
          <input {...field("business")} autoComplete="organization" />
        </Field>
        <Field name="need" label="What you need" error={errors.need}>
          <select {...field("need")}>
            <option value="">Choose one</option>
            {needs.map((need) => (
              <option key={need}>{need}</option>
            ))}
          </select>
        </Field>
        <div className="sm:col-span-2">
          <Field name="message" label="Anything else (optional)">
            <textarea {...field("message")} rows={3} />
          </Field>
        </div>
      </div>
      <button type="submit" className="button mt-6 w-full">
        Send enquiry
      </button>
    </form>
  );
}

function Field({ name, label, error, children }: { name: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="field">
      <label htmlFor={`enquiry-${name}`}>{label}</label>
      {children}
      {error && (
        <p id={`enquiry-${name}-error`} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}
