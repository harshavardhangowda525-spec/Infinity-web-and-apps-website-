"use client";

import { useEffect, useRef, useState } from "react";
import { arrivalNow } from "@/lib/arrival";
import { useDesign } from "@/lib/design";
import { designChoices } from "@/lib/designKinds";
import { checkEnquiry, consent, type Enquiry, type EnquiryErrors } from "@/lib/enquiry";

export type Values = Enquiry & { email: string; consent: boolean };
const empty: Values = { name: "", phone: "", business: "", need: "", message: "", email: "", consent: false };

/** State shared by every form that starts a conversation. What was typed is never thrown away on a failure. */
export function useEnquiryForm() {
  const design = useDesign();
  // What a design from /websites already says is filled in, until the visitor types something else.
  const [typed, setTyped] = useState<Partial<Values>>({});
  const values: Values = { ...empty, ...(design && { business: design.business, need: "Website" }), ...typed };
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const opened = useRef(0);
  const submissionId = useRef("");

  useEffect(() => {
    opened.current = performance.now();
  }, []);

  /** Shows the problems and takes the visitor to the first one. */
  const show = (form: HTMLFormElement, found: EnquiryErrors) => {
    setErrors(found);
    const order = ["slot", "name", "phone", "business", "email", "need", "message", "consent"] as const;
    const first = order.find((name) => found[name]);
    if (first) form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    return first === undefined;
  };

  const field = (key: Exclude<keyof Values, "consent">) => ({
    id: `enquiry-${key}`,
    name: key,
    value: values[key],
    onChange: (event: { target: { value: string } }) => {
      setTyped((old) => ({ ...old, [key]: event.target.value }));
      if (errors[key]) setErrors((old) => ({ ...old, [key]: undefined }));
    },
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `enquiry-${key}-error` : undefined,
  });

  return {
    values,
    design,
    errors,
    field,
    show,
    setConsent(given: boolean) {
      setTyped((old) => ({ ...old, consent: given }));
      setErrors((old) => ({ ...old, consent: undefined }));
    },
    clearError: (key: keyof EnquiryErrors) => setErrors((old) => ({ ...old, [key]: undefined })),
    problems: () => checkEnquiry(values),
    /** The same submission keeps its number until it has arrived, so sending twice stores it once. */
    payload(form: HTMLFormElement) {
      submissionId.current ||= crypto.randomUUID();
      return {
        ...values,
        submissionId: submissionId.current,
        consentVersion: consent.version,
        website: form.querySelector<HTMLInputElement>(".trap input")?.value ?? "",
        took: Math.round(performance.now() - opened.current),
        arrival: arrivalNow(),
        ...(design && { designChoices: designChoices(design) }),
      };
    },
  };
}

export type EnquiryFormState = ReturnType<typeof useEnquiryForm>;
