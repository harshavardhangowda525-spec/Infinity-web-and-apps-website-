"use client";

import { useState, type FormEvent } from "react";
import { authCall, freshLoad } from "./auth";

export function TwoFactorSetup() {
  const [made, setMade] = useState<{ uri: string; picture: string; codes: string[] } | null>(null);
  const [problem, setProblem] = useState("");
  const [working, setWorking] = useState(false);

  const attempt = async (work: () => Promise<string | null>) => {
    if (working) return;
    setWorking(true);
    setProblem("");
    setProblem((await work()) ?? "");
    setWorking(false);
  };

  const begin = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const password = new FormData(event.currentTarget).get("password");
    void attempt(async () => {
      const answer = await authCall("two-factor/enable", { password });
      if (!answer.ok) return answer.problem;
      const uri = String(answer.data.totpURI);
      const { toString } = await import("qrcode");
      const svg = await toString(uri, { type: "svg", margin: 1, color: { dark: "#06070f", light: "#ffffff" } });
      setMade({ uri, picture: `data:image/svg+xml,${encodeURIComponent(svg)}`, codes: answer.data.backupCodes as string[] });
      return null;
    });
  };
  const confirm = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const code = String(new FormData(event.currentTarget).get("code")).replace(/\s/g, "");
    void attempt(async () => {
      const answer = await authCall("two-factor/verify-totp", { code });
      if (!answer.ok) return answer.problem;
      freshLoad("/admin");
      return null;
    });
  };
  const alert = (
    <p role="alert" className={problem ? "field-error" : ""}>
      {problem}
    </p>
  );

  if (!made) {
    return (
      <form method="post" onSubmit={begin} className="mt-8 space-y-5">
        <div className="field">
          <label htmlFor="password">Your password again</label>
          <input id="password" name="password" type="password" autoComplete="current-password" required />
        </div>
        {alert}
        <button type="submit" className="button w-full" aria-disabled={working}>
          {working ? "One moment…" : "Start"}
        </button>
      </form>
    );
  }
  return (
    <ol className="admin-list mt-8">
      <li>
        <h2>1. Add it to your app</h2>
        <p className="mt-2">On this phone, press the button. On a computer, scan the picture with the app.</p>
        <a href={made.uri} className="button mt-4">
          Open my authenticator app
        </a>
        {/* eslint-disable-next-line @next/next/no-img-element -- made in the browser, nothing to optimise */}
        <img src={made.picture} alt="Code to scan with an authenticator app" width={200} height={200} className="mt-5" />
        <p className="mt-4">
          Or type this key: <strong className="break-all">{new URL(made.uri).searchParams.get("secret")}</strong>
        </p>
      </li>
      <li>
        <h2>2. Keep these backup codes</h2>
        <p className="mt-2">Each one signs you in once if you lose your phone. Write them down now. They are not shown again.</p>
        <ul className="mt-4 grid grid-cols-2 gap-2 font-semibold tabular-nums" data-backup-codes>
          {made.codes.map((code) => (
            <li key={code}>{code}</li>
          ))}
        </ul>
      </li>
      <li>
        <h2>3. Type the code the app shows</h2>
        <form method="post" onSubmit={confirm} className="mt-4 space-y-5">
          <div className="field">
            <label htmlFor="code">6-digit code</label>
            <input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" required />
          </div>
          {alert}
          <button type="submit" className="button w-full" aria-disabled={working}>
            {working ? "Checking…" : "Finish"}
          </button>
        </form>
      </li>
    </ol>
  );
}
