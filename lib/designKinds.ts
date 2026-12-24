export const kinds = { clinic: "Clinic", gym: "Gym", salon: "Salon", shop: "Shop" } as const;
export type Kind = keyof typeof kinds;
export type Design = { business: string; kind: Kind };

/** As it reads in the owner's email and in the admin. */
export function designChoices({ business, kind }: Design): Record<string, string> {
  return { "Design chosen": `${kinds[kind]} homepage`, ...(business ? { "Name on it": business } : {}) };
}
