import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { env } from "./env";

/** Keyed hash with its purpose mixed in, so a value made for one use is worthless for another. */
export function sign(purpose: string, value: string): string {
  return createHmac("sha256", env().secret).update(`${purpose}\0${value}`).digest("base64url");
}

export const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");

export function sameText(a: string, b: string): boolean {
  return timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());
}

/**
 * The secret in a "move or cancel" link. It is worked out from the booking and
 * the server's key, so emails can be written again later, while the database
 * holds only its hash.
 */
export const manageToken = (bookingId: string) => sign("booking", bookingId);
