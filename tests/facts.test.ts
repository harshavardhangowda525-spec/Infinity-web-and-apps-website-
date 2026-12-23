import { describe, expect, it } from "vitest";
import { confirmed, facts, pendingFacts } from "@/content/facts";
import { whatsappLink } from "@/content/site";

describe("facts", () => {
  it("never hands out an unconfirmed value, even when one is proposed", () => {
    expect(facts.websiteIncludes.value).not.toBeNull();
    expect(confirmed(facts.websiteIncludes)).toBeNull();
  });

  it("lists exactly the unconfirmed facts", () => {
    const waiting = Object.entries(facts).filter(([, fact]) => !fact.confirmed).map(([key]) => key);
    expect(pendingFacts().map(({ key }) => key)).toEqual(waiting);
  });

  it("offers WhatsApp only with a confirmed number", () => {
    expect(whatsappLink() === null).toBe(!facts.whatsapp.confirmed);
  });
});
