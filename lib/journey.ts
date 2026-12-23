/**
 * The one channel between scroll (GSAP) and the 3D scene. GSAP writes, the
 * scene reads on its next frame.
 */
export const journey = {
  /** Smoothed scroll through Scene 1, 0..1. */
  hero: 0,
  /** Smoothed scroll through Scene 2, 0..1. */
  make: 0,
  /** How far the ribbon has opened around the form, 0..1. */
  open: 0,
  /** The enquiry has gone: close the loop. */
  sent: false,
  /** Wakes the 3D scene, which only draws when something changed. */
  wake: () => {},
};

/** The three beats of Scene 2, as [arrives, settled, leaves] in its scroll. */
export const BEATS = [
  [0, 0.12, 0.3],
  [0.3, 0.44, 0.63],
  [0.63, 0.77, 1.01],
] as const;
