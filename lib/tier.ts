export type Tier = "high" | "medium" | "low" | "still";
export type MotionPreference = "full" | "reduced";

export type DeviceSignals = {
  motion: MotionPreference;
  saveData: boolean;
  /** Renderer name, or null when WebGL 2 is unavailable. */
  gpu: string | null;
  /** GB, as reported by Chromium browsers. Undefined elsewhere. */
  memory: number | undefined;
  cores: number;
  /** True when the main pointer is a finger. */
  touch: boolean;
  viewportWidth: number;
};

const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render/i;
const STRONG = /nvidia|geforce|rtx|gtx|quadro|radeon (rx|pro)|\barc\b|apple (m\d|gpu)/i;
const WEAK_MOBILE = /adreno.{0,6} ?([1-5]\d\d|6[01]\d)\b|mali-(4|t\d|g3|g5[12])|powervr/i;

export function chooseTier(d: DeviceSignals): Tier {
  if (d.motion === "reduced" || d.saveData || d.gpu === null) return "still";
  if (SOFTWARE.test(d.gpu)) return "low";
  if (d.memory !== undefined && d.memory <= 4) return "low";
  if (d.touch && (WEAK_MOBILE.test(d.gpu) || d.cores <= 4)) return "low";
  if (!d.touch && d.viewportWidth >= 1024 && STRONG.test(d.gpu)) return "high";
  return "medium";
}

export const isTier = (value: unknown): value is Tier =>
  value === "high" || value === "medium" || value === "low" || value === "still";

/** One step down the ladder. Never up. */
export const stepDown = (tier: Tier): Tier => (tier === "high" ? "medium" : tier === "medium" ? "low" : tier);

/**
 * Watches real frame times. Returns true once the rate has stayed under
 * `minFps` for `patience` seconds of continuous drawing.
 */
export function createFrameWatch(minFps = 45, patience = 2) {
  let seconds = 0;
  let frames = 0;
  let slowFor = 0;
  return (delta: number): boolean => {
    // A long gap means the scene was idle or the tab hidden, not slow.
    if (delta > 0.5) {
      seconds = frames = 0;
      return false;
    }
    seconds += delta;
    frames += 1;
    if (seconds < 0.5) return false;
    slowFor = frames / seconds < minFps ? slowFor + seconds : 0;
    seconds = frames = 0;
    return slowFor >= patience;
  };
}

export const MOTION_KEY = "motion";

/**
 * Runs before first paint, so the reduced-motion layout is right from the
 * first frame. The visitor's own choice wins over the system setting.
 */
export const bootScript = `(function(d){var m;try{m=localStorage.getItem("${MOTION_KEY}")}catch(e){}
if(m!=="full"&&m!=="reduced")m=matchMedia("(prefers-reduced-motion: reduce)").matches?"reduced":"full";
var c=navigator.connection;d.dataset.motion=m;d.dataset.tier=m==="reduced"||(c&&c.saveData)?"still":"pending"})(document.documentElement)`;
