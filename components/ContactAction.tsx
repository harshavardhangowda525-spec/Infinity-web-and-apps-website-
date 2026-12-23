import { mailto, whatsappLink } from "@/content/site";

/**
 * The second way to reach us. WhatsApp as soon as the number is confirmed in
 * content/facts.ts; email until then.
 */
export function ContactAction({ className }: { className?: string }) {
  const whatsapp = whatsappLink();
  if (whatsapp) {
    return (
      <a href={whatsapp} className={className}>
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
