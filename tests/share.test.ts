import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { shareCards } from "@/content/share";

test("every share card has been drawn (npm run render:og)", () => {
  for (const page of Object.keys(shareCards)) expect(existsSync(`public/og/${page}.jpg`), page).toBe(true);
});
