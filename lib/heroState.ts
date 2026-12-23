/**
 * The one channel between the scroll timeline (GSAP) and the 3D scene.
 * GSAP writes, the scene reads on its next frame.
 */
export const heroState = {
  /** Smoothed scroll through the hero, 0..1. */
  progress: 0,
  /** Wakes the 3D scene, which only draws when something changed. */
  wake: () => {},
};
