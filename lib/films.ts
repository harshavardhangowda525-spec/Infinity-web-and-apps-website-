/** The scroll films, and when each caption is on screen. Shared by the pages and the render scripts. */
export const FILM_FRAMES = {
  make: { desktop: 120, phone: 72 },
  apps: { desktop: 144, phone: 144 },
  "web-apps": { desktop: 120, phone: 72 },
} as const;
export type FilmName = keyof typeof FILM_FRAMES;

export const filmFrame = (film: FilmName) => (i: number, variant: string) => `/films/${film}/${variant}/${String(i).padStart(3, "0")}`;

/** /apps: three small flows. Each slides from asking to answering; the next one is on the back of the phone. */
export const APPS = {
  captions: [
    [0, 0.13],
    [0.16, 0.42],
    [0.47, 0.7],
    [0.75, 1.01],
  ],
  slides: [0.3, 0.6, 0.88],
  turns: [0.445, 0.725],
  slide: 0.055,
  turn: 0.075,
  /** How far the phone moves while a flow is read, in radians. The rest of each half turn happens between two flows. */
  drift: 0.44,
} as const;

const eased = (centre: number, reach: number, at: number) => {
  const t = Math.min(1, Math.max(0, (at - centre + reach) / (2 * reach)));
  return t * t * (3 - 2 * t);
};

/** Where the phone is at a point of the scroll. */
export function appsPose(at: number) {
  const edges = [0, ...APPS.turns, 1];
  const turned = APPS.turns.reduce((n, turn) => n + eased(turn, APPS.turn, at), 0);
  const drifted = edges.slice(0, -1).reduce((n, from, i) => n + Math.min(1, Math.max(0, (at - from) / (edges[i + 1]! - from))), 0);
  const slides = APPS.slides.map((slide) => eased(slide, APPS.slide, at));
  return { turned, slides, angle: turned * (Math.PI - APPS.drift) + drifted * APPS.drift };
}

/**
 * Scroll, 0..1, to place in the film, 0..1. Pictures are spent where something
 * moves, so that no two neighbours are ever far apart.
 */
export function appsPace(at: number): number {
  const travelled = (p: number) => {
    const { angle, slides } = appsPose(p);
    return angle + slides.reduce((a, b) => a + b, 0) * 0.9;
  };
  return travelled(at) / travelled(1);
}

/** The other way round, for the render script. */
export function scrollAt(pace: (at: number) => number, place: number): number {
  let [low, high] = [0, 1];
  for (let i = 0; i < 40; i++) {
    const middle = (low + high) / 2;
    if (pace(middle) < place) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
}

/** /web-apps: three sheets fold and settle into one screen. */
export const DESK = {
  captions: [
    [0, 0.14],
    [0.18, 0.6],
    [0.66, 1.01],
  ],
  /** When each sheet begins to fold: the register, the spreadsheet, the chat. */
  folds: [0.2, 0.31, 0.42],
  fold: 0.13,
  fly: 0.17,
} as const;

/** True while something moves fast enough to need full motion blur. */
export function filmIsChanging(film: FilmName, at: number): boolean {
  const near = (centre: number, reach: number) => Math.abs(at - centre) < reach + 0.015;
  if (film === "apps") return APPS.slides.some((s) => near(s, APPS.slide)) || APPS.turns.some((t) => near(t, APPS.turn));
  if (film === "web-apps") return at > DESK.folds[0] - 0.02 && at < DESK.folds[2] + DESK.fold + DESK.fly;
  return true;
}
