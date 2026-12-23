/** The scroll films, and when each caption is on screen. Shared by the pages and the render scripts. */
export const FILM_FRAMES = { desktop: 120, phone: 72 } as const;

export const filmFrame = (film: string) => (i: number, variant: string) => `/films/${film}/${variant}/${String(i).padStart(3, "0")}`;

/** /apps: three small flows. Each slides from asking to answering; the phone turns once between them. */
export const APPS = {
  captions: [
    [0, 0.13],
    [0.16, 0.42],
    [0.47, 0.7],
    [0.75, 1.01],
  ],
  slides: [0.3, 0.6, 0.88],
  turns: [0.445, 0.725],
  slide: 0.045,
  turn: 0.065,
} as const;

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
export function filmIsChanging(film: string, at: number): boolean {
  const near = (centre: number, reach: number) => Math.abs(at - centre) < reach + 0.015;
  if (film === "apps") return APPS.slides.some((s) => near(s, APPS.slide)) || APPS.turns.some((t) => near(t, APPS.turn));
  if (film === "web-apps") return at > DESK.folds[0] - 0.02 && at < DESK.folds[2] + DESK.fold + DESK.fly;
  return true;
}
