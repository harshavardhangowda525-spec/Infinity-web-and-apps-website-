export type Utm = Partial<Record<"source" | "medium" | "campaign" | "term" | "content", string>>;
export type Arrival = { ref?: string; utm?: Utm; landingPath?: string; referrer?: string };

/** The sources the owner can also pick by hand, for enquiries that came by phone. */
export const knownSources = ["instagram", "google", "email", "call", "whatsapp", "referral", "direct"] as const;

const hosts: [RegExp, string][] = [
  [/(^|\.)instagram\.com$/, "instagram"],
  [/(^|\.)google\.[a-z.]+$/, "google"],
  [/(^|\.)(facebook\.com|fb\.com)$/, "facebook"],
  [/(^|\.)(whatsapp\.com|wa\.me)$/, "whatsapp"],
];

const slug = (text: string) => text.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);

/**
 * One word for where someone came from. A label we put on the link ourselves
 * wins; a bare `?ref=` is what outreach emails carry; then the site they came
 * from; and if there is nothing to go by, "direct".
 */
export function sourceOf({ ref, utm, referrer }: Arrival): string {
  const labelled = utm?.source && slug(utm.source);
  if (labelled) return labelled === "ig" ? "instagram" : labelled;
  if (utm?.medium && slug(utm.medium) === "email") return "email";
  if (ref) return (knownSources as readonly string[]).includes(slug(ref)) ? slug(ref) : "email";
  let host = "";
  try {
    host = new URL(referrer ?? "").hostname;
  } catch {
    return "direct";
  }
  return hosts.find(([pattern]) => pattern.test(host))?.[1] ?? (slug(host.replace(/^www\./, "")) || "direct");
}
