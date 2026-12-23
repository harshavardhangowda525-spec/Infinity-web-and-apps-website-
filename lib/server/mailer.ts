import { env } from "./env";

export type Email = {
  to: string;
  replyTo?: string;
  subject: string;
  html: string;
  text: string;
  attachments?: { filename: string; content: string; contentType: string }[];
};

/** Sends through Resend. The key makes a repeated attempt at the same message arrive once. */
export async function sendEmail(email: Email, idempotencyKey: string) {
  const settings = env().email;
  if (!settings) throw new Error("Email is not set up: RESEND_API_KEY and EMAIL_FROM are missing");
  const response = await fetch(`${settings.url}/emails`, {
    method: "POST",
    headers: { authorization: `Bearer ${settings.key}`, "content-type": "application/json", "idempotency-key": idempotencyKey },
    body: JSON.stringify({
      from: settings.from,
      to: [email.to],
      reply_to: email.replyTo,
      subject: email.subject.replace(/[\r\n]+/g, " ").slice(0, 200),
      html: email.html,
      text: email.text,
      attachments: email.attachments?.map(({ filename, content, contentType }) => ({
        filename,
        content: Buffer.from(content).toString("base64"),
        content_type: contentType,
      })),
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) {
    // Only the kind of error: the full answer can repeat the recipient's address.
    const body = (await response.json().catch(() => null)) as { name?: string } | null;
    throw new Error(`Resend answered ${response.status}${body?.name ? ` (${String(body.name).slice(0, 60)})` : ""}`);
  }
}
