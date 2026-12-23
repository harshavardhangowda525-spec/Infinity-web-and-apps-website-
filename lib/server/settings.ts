import { z } from "zod";
import { digitsOf } from "@/lib/phone";

const number = z.string().trim().refine((text) => text === "" || (digitsOf(text).length >= 10 && digitsOf(text).length <= 15), "This needs 10 to 15 digits.");

export const settingsSchema = z.object({
  phone: number,
  whatsapp: number,
  websitePrice: z.number().int().min(1, "Enter the price in rupees.").max(10_000_000),
  otherPrices: z.string().trim().max(500),
  websiteIncludes: z.array(z.string().trim().min(1).max(120)).max(12, "Twelve lines at most."),
});
export type Settings = z.infer<typeof settingsSchema>;
