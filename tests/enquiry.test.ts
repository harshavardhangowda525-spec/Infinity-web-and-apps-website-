import { describe, expect, it } from "vitest";
import { checkEnquiry, enquiryText, type Enquiry } from "@/lib/enquiry";

const good: Enquiry = { name: "Asha", phone: "+91 98765 43210", business: "Test Clinic", need: "Website", message: "" };

describe("enquiry", () => {
  it("accepts a complete enquiry, with or without a message", () => {
    expect(checkEnquiry(good)).toEqual({});
    expect(checkEnquiry({ ...good, phone: "9876543210", message: "Hello" })).toEqual({});
  });
  it("names each missing field in plain words", () => {
    const errors = checkEnquiry({ name: " ", phone: "12345", business: "", need: "", message: "" });
    expect(Object.keys(errors)).toEqual(["name", "phone", "business", "need"]);
    for (const text of Object.values(errors)) expect(text).toMatch(/^Please/);
  });
  it("does not accept a choice that was never offered", () => {
    expect(checkEnquiry({ ...good, need: "Something else" }).need).toBeDefined();
  });
  it("writes a readable message", () => {
    expect(enquiryText({ ...good, message: " Two branches. " })).toBe(
      "Name: Asha\nPhone or WhatsApp: +91 98765 43210\nBusiness: Test Clinic\nWhat I need: Website\n\nTwo branches.",
    );
  });
});
