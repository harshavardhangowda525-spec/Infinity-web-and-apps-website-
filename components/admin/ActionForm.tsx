"use client";

import { useState, useTransition, type ReactNode } from "react";

export type ActionResult = { ok: true; message?: string } | { ok: false; message: string };

/** Sends a form to a server action and says what happened. What was typed stays in place if it fails. */
export function ActionForm({
  action,
  children,
  submit,
  quiet = false,
  confirm,
  className,
  resetAfter = false,
}: {
  action: (form: FormData) => Promise<ActionResult>;
  children?: ReactNode;
  submit: string;
  quiet?: boolean;
  /** A question to answer first, for things that cannot be undone. */
  confirm?: string;
  className?: string;
  resetAfter?: boolean;
}) {
  const [working, start] = useTransition();
  const [result, setResult] = useState<ActionResult | null>(null);
  return (
    <form
      method="post"
      className={className}
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        if (working || (confirm && !window.confirm(confirm))) return;
        setResult(null);
        start(async () => {
          const answer = await action(new FormData(form)).catch(
            (): ActionResult => ({ ok: false, message: "That did not reach the server. Nothing was changed. Check your connection and try again." }),
          );
          // A redirect ends the form without an answer.
          if (!answer) return;
          setResult(answer);
          if (answer.ok && resetAfter) form.reset();
        });
      }}
    >
      {children}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <button type="submit" className={quiet ? "link" : "button"} aria-disabled={working}>
          {working ? "Working…" : submit}
        </button>
        <p role="status" className={result && !result.ok ? "danger font-semibold" : "font-semibold"}>
          {result ? (result.message ?? "Saved") : ""}
        </p>
      </div>
    </form>
  );
}
