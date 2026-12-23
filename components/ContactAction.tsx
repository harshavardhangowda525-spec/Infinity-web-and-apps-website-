import { mailto } from "@/content/site";
import { hello, waLink } from "@/lib/phone";
import { publicContent } from "@/lib/server/content";

/**
 * The second way to reach us. WhatsApp as soon as the number is confirmed, in
 * content/facts.ts or in the admin; email until then.
 */
export async function ContactAction({ className }: { className?: string }) {
  const { whatsapp } = await publicContent();
  if (whatsapp) {
    return (
      <a href={waLink(whatsapp, hello)} className={className}>
        Message on WhatsApp
      </a>
    );
  }
  const pending = process.env.NODE_ENV === "development" ? " pending" : "";
  return (
    <a
      href={mailto("A website for my business")}
      className={`${className ?? ""}${pending}`}
      title={pending ? "Becomes “Message on WhatsApp” once the number is confirmed" : undefined}
    >
      Email us
    </a>
  );
}
