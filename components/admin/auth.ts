"use client";

/** Calls the sign-in service, and turns its answers into plain words. */
export async function authCall(path: string, body: Record<string, unknown> = {}): Promise<{ ok: true; data: Record<string, unknown> } | { ok: false; problem: string }> {
  try {
    const response = await fetch(`/api/auth/${path}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = ((await response.json().catch(() => null)) ?? {}) as Record<string, unknown>;
    if (response.ok) return { ok: true, data };
    if (response.status === 429) return { ok: false, problem: "Too many tries. Please wait five minutes." };
    const code = String(data.code ?? "");
    if (code === "INVALID_EMAIL_OR_PASSWORD") return { ok: false, problem: "That email and password do not match." };
    if (code === "INVALID_PASSWORD") return { ok: false, problem: "That password is not right." };
    if (code === "INVALID_BACKUP_CODE") return { ok: false, problem: "That backup code is not right, or was used before." };
    if (code === "INVALID_CODE") return { ok: false, problem: "That code is not right. Codes change every 30 seconds." };
    if (code === "INVALID_TWO_FACTOR_COOKIE") return { ok: false, problem: "That took too long. Please sign in again." };
    if (/LOCK|TOO_MANY/.test(code)) return { ok: false, problem: "Too many wrong codes. Please wait 15 minutes." };
    return { ok: false, problem: "That did not work. Please try again." };
  } catch {
    return { ok: false, problem: "The server could not be reached. Please check your connection." };
  }
}

/** A full load rather than a client-side step, so nothing from before stays in memory. */
export function freshLoad(path: string) {
  window.location.assign(path);
}
