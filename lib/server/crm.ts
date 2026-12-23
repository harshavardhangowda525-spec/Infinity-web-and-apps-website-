import { createHmac } from "node:crypto";
import type { enquiries } from "@/db/schema";
import { env } from "./env";

/**
 * Posts a new enquiry to the CRM. The receiver checks `x-infinity-signature`:
 * the hex HMAC-SHA256 of "<timestamp>.<body>" with the shared secret.
 */
export async function postToCrm(messageId: string, e: typeof enquiries.$inferSelect) {
  const crm = env().crm;
  if (!crm) throw new Error("The CRM is not set up: CRM_WEBHOOK_URL is missing");
  const body = JSON.stringify({
    event: "enquiry.created",
    id: messageId,
    enquiry: {
      id: e.id, name: e.name, phone: e.phone, email: e.email, businessName: e.businessName, need: e.need, message: e.message,
      designChoices: e.designChoices, source: e.source, ref: e.ref, utm: e.utm, landingPath: e.landingPath,
      status: e.status, consentVersion: e.consentVersion, consentAt: e.consentAt, createdAt: e.createdAt,
    },
  });
  const timestamp = String(Math.floor(Date.now() / 1000));
  const response = await fetch(crm.url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-infinity-timestamp": timestamp,
      "x-infinity-signature": createHmac("sha256", crm.secret).update(`${timestamp}.${body}`).digest("hex"),
    },
    body,
    redirect: "error",
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`The CRM answered ${response.status}`);
}
