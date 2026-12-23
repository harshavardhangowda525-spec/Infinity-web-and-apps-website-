import { describe, expect, it } from "vitest";
import { chooseTier, createFrameWatch, stepDown, type DeviceSignals } from "@/lib/tier";

const laptop: DeviceSignals = {
  motion: "full",
  saveData: false,
  gpu: "ANGLE (Intel, Intel(R) Iris(R) Xe Graphics)",
  memory: 8,
  cores: 8,
  touch: false,
  viewportWidth: 1440,
};
const phone = { ...laptop, gpu: "Adreno (TM) 740", touch: true, viewportWidth: 390 };

describe("chooseTier", () => {
  it.each([
    ["reduced motion", { ...laptop, motion: "reduced" as const }, "still"],
    ["Save-Data", { ...phone, saveData: true }, "still"],
    ["no WebGL", { ...laptop, gpu: null }, "still"],
    ["software rendering", { ...laptop, gpu: "Google SwiftShader" }, "low"],
    ["4 GB phone", { ...phone, memory: 4 }, "low"],
    ["older phone GPU", { ...phone, gpu: "Adreno (TM) 610" }, "low"],
    ["Mali-G52 phone", { ...phone, gpu: "Mali-G52 MC2" }, "low"],
    ["newer phone", phone, "medium"],
    ["iPhone, which hides its memory", { ...phone, gpu: "Apple GPU", memory: undefined, cores: 6 }, "medium"],
    ["ordinary laptop", laptop, "medium"],
    ["desktop with a proper GPU", { ...laptop, gpu: "ANGLE (NVIDIA GeForce RTX 3060)" }, "high"],
  ])("%s", (_, signals, tier) => {
    expect(chooseTier(signals)).toBe(tier);
  });

  it("only ever steps down", () => {
    expect([stepDown("high"), stepDown("medium"), stepDown("low"), stepDown("still")]).toEqual([
      "medium",
      "low",
      "low",
      "still",
    ]);
  });
});

describe("createFrameWatch", () => {
  const run = (fps: number, seconds: number) => {
    const watch = createFrameWatch();
    let tripped = false;
    for (let i = 0; i < fps * seconds; i++) tripped = watch(1 / fps) || tripped;
    return tripped;
  };
  it("trips after two slow seconds", () => {
    expect(run(30, 1.4)).toBe(false);
    expect(run(30, 3)).toBe(true);
  });
  it("leaves a healthy device alone", () => expect(run(60, 10)).toBe(false));
  it("does not mistake an idle scene for a slow one", () => {
    const watch = createFrameWatch();
    for (let i = 0; i < 20; i++) expect(watch(3)).toBe(false);
  });
});
