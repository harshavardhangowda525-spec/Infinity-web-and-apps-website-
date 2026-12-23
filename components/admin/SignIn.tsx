"use client";

import { useState, type FormEvent } from "react";
import { authCall, freshLoad } from "./auth";

export function SignIn() {
  const [step, setStep] = useState<"password" | "code" | "backup">("password");
  const [problem, setProblem] = useState("");
  const [working, setWorking] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (working) return;
    const form = new FormData(event.currentTarget);
    setWorking(true);
    setProblem("");
    const answer =
      step === "password"
        ? await authCall("sign-in/email", { email: form.get("email"), password: form.get("password") })
        : step === "code"
          ? await authCall("two-factor/verify-totp", { code: String(form.get("code")).replace(/\s/g, "") })
          : await authCall("two-factor/verify-backup-code", { code: String(form.get("code")).trim() });
    if (!answer.ok) {
      setWorking(false);
      setProblem(answer.problem);
      return;
    }
    if (answer.data.twoFactorRedirect) {
      setWorking(false);
      setStep("code");
      return;
    }
    freshLoad("/admin");
  };

  return (
    <form key={step} method="post" onSubmit={submit} className="mt-8 space-y-5">
      {step === "password" ? (
        <>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" autoComplete="username" required />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input id="password" name="password" type="password" autoComplete="current-password" required />
          </div>
        </>
      ) : (
        <div className="field">
          <label htmlFor="code">{step === "code" ? "The 6-digit code from your authenticator app" : "One of your backup codes"}</label>
          <input id="code" name="code" autoFocus autoComplete="one-time-code" inputMode={step === "code" ? "numeric" : "text"} required />
        </div>
      )}
      <p role="alert" className={problem ? "field-error" : ""}>
        {problem}
      </p>
      <button type="submit" className="button w-full" aria-disabled={working}>
        {working ? "Checking…" : step === "password" ? "Continue" : "Sign in"}
      </button>
      {step !== "password" && (
        <button type="button" className="link" onClick={() => (setProblem(""), setStep(step === "code" ? "backup" : "code"))}>
          {step === "code" ? "I don't have my phone. Use a backup code" : "Use the app instead"}
        </button>
      )}
    </form>
  );
}

export function SignOut() {
  return (
    <button
      type="button"
      className="link shrink-0 whitespace-nowrap"
      onClick={async () => {
        await authCall("sign-out");
        freshLoad("/admin/sign-in");
      }}
    >
      Sign out
    </button>
  );
}
