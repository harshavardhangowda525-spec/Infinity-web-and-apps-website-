import type { ReactNode } from "react";
import { keepDesign } from "@/lib/design";
import { kinds } from "@/lib/designKinds";
import { consent, limits, needs } from "@/lib/enquiry";
import type { EnquiryFormState } from "./useEnquiryForm";

export function Field({ name, label, error, hint, children }: { name: string; label: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <div className="field">
      <label htmlFor={`enquiry-${name}`}>{label}</label>
      {children}
      {error && (
        <p id={`enquiry-${name}-error`} className="field-error">
          {error}
        </p>
      )}
      {hint && <p className="field-hint">{hint}</p>}
    </div>
  );
}

export function EnquiryFields({ state, email = false }: { state: EnquiryFormState; email?: boolean }) {
  const { field, errors, design } = state;
  return (
    <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
      {design && (
        <div className="flex items-center justify-between gap-4 border-y-2 border-marigold py-2 sm:col-span-2">
          <p className="min-w-0 break-words leading-snug">
            Goes with this: your sample {kinds[design.kind].toLowerCase()} homepage{design.business && ` for ${design.business}`}
          </p>
          <button type="button" className="link shrink-0" onClick={() => keepDesign(null)}>
            Remove
          </button>
        </div>
      )}
      <Field name="name" label="Name" error={errors.name}>
        <input {...field("name")} autoComplete="name" maxLength={limits.name} />
      </Field>
      <Field name="phone" label="Phone or WhatsApp" error={errors.phone}>
        <input {...field("phone")} type="tel" inputMode="tel" autoComplete="tel" maxLength={limits.phone} />
      </Field>
      <Field name="business" label="Business name" error={errors.business}>
        <input {...field("business")} autoComplete="organization" maxLength={limits.business} />
      </Field>
      <Field name="need" label="What you need" error={errors.need}>
        <select {...field("need")}>
          <option value="">Choose one</option>
          {needs.map((need) => (
            <option key={need}>{need}</option>
          ))}
        </select>
      </Field>
      {email && (
        <div className="sm:col-span-2">
          <Field name="email" label="Email (optional)" error={errors.email} hint="For the confirmation and a reminder two hours before.">
            <input {...field("email")} type="email" inputMode="email" autoComplete="email" maxLength={limits.email} />
          </Field>
        </div>
      )}
      <div className="sm:col-span-2">
        <Field name="message" label="Anything else (optional)" error={errors.message}>
          <textarea {...field("message")} rows={3} maxLength={limits.message} />
        </Field>
      </div>
    </div>
  );
}

/** Un-ticked until the visitor ticks it, and next to the button it belongs to. */
export function Consent({ state }: { state: EnquiryFormState }) {
  const { values, errors, setConsent } = state;
  return (
    <div className="mt-5">
      <label className="consent">
        <input
          type="checkbox"
          name="consent"
          checked={values.consent}
          onChange={(event) => setConsent(event.target.checked)}
          aria-invalid={errors.consent ? true : undefined}
          aria-describedby={errors.consent ? "enquiry-consent-error" : undefined}
        />
        <span>{consent.text}</span>
      </label>
      {/* A new tab, so that what was typed is not lost. */}
      <a href="/privacy" target="_blank" className="link ml-[2.3rem] text-base">
        How we handle your details<span className="sr-only"> (opens in a new tab)</span>
      </a>
      {errors.consent && (
        <p id="enquiry-consent-error" className="field-error">
          {errors.consent}
        </p>
      )}
      <div className="trap" aria-hidden="true">
        <label>
          Leave this empty
          <input type="text" name="leave-empty" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
    </div>
  );
}
