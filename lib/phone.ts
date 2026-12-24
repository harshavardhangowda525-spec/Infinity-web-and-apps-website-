/** Phone numbers arrive as "98765 43210", "+91 98765-43210" or "098765 43210". */
export const digitsOf = (phone: string) => phone.replace(/\D/g, "");

/** The last ten digits: the same person, however the number was typed. */
export const phoneKey = (phone: string) => digitsOf(phone).slice(-10);

/** Digits with the country code, as wa.me wants them. A bare ten-digit number is Indian. */
export function internationalDigits(phone: string): string {
  const digits = digitsOf(phone).replace(/^00/, "");
  if (phone.trim().startsWith("+")) return digits;
  const local = digits.replace(/^0/, "");
  return local.length === 10 ? `91${local}` : digits;
}

/** "+91 63604 71652" for an Indian mobile; any other number keeps its digits. */
export function readable(phone: string): string {
  const digits = internationalDigits(phone);
  return `+${digits.replace(/^91(\d{5})(\d{5})$/, "91 $1 $2")}`;
}

export const telLink = (phone: string) => `tel:+${internationalDigits(phone)}`;
export const waLink = (phone: string, message?: string) =>
  `https://wa.me/${internationalDigits(phone)}${message ? `?text=${encodeURIComponent(message)}` : ""}`;

export const hello = "Hello, I'd like to talk about a website for my business.";
