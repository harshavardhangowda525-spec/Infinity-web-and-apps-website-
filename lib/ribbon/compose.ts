/**
 * Where the loop sits in the frame and how the camera travels through it.
 * Pure functions of the viewport and the scroll, shared by the live scene and
 * the script that renders the stills, so the two always match.
 */
export const FOV = 30;
export const CAMERA_DISTANCE = 6;

export type Composition = {
  scale: number;
  position: [number, number];
  rotation: [number, number, number];
};

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export function compose(aspect: number): Composition {
  const height = 2 * CAMERA_DISTANCE * Math.tan((FOV * Math.PI) / 360);
  const width = height * aspect;
  // 0 on a phone held upright, 1 on a laptop or wider.
  const wide = smoothstep(0.45, 1.6, aspect);
  return {
    scale: Math.min(width * mix(0.61, 0.36, wide), height * 0.6),
    position: [width * mix(0.16, 0.24, wide), height * mix(0.232, 0.125, wide)],
    rotation: [0.6, -0.4, 0.1],
  };
}

/**
 * Where the camera flies through, in loop units: beside the crossing, in the
 * left eye. The strands leave 0.2 clear on every side here; tests/ribbon.test.ts
 * checks that the camera never touches the metal.
 */
export const PASSAGE: [number, number, number] = [-0.36, 0.05, 0];

/** Camera position and roll for a point in the scroll. `passage` is PASSAGE in world space. */
export function cameraAt(progress: number, scale: number, passage: { x: number; y: number }) {
  const steer = smoothstep(0, 0.5, progress);
  // Slows as it nears the metal, so the strands sweep past instead of flashing by.
  const travel = 1 - (1 - smoothstep(0, 1.12, progress)) ** 1.15;
  const beyond = -1.1 * scale;
  return {
    x: passage.x * steer,
    y: passage.y * steer,
    z: CAMERA_DISTANCE + (beyond - CAMERA_DISTANCE) * travel,
    roll: 0.35 * smoothstep(0.1, 0.9, progress),
  };
}

/** World height seen at the plane of the ribbon. */
export const VIEW_HEIGHT = 2 * CAMERA_DISTANCE * Math.tan((FOV * Math.PI) / 360);

/** Scene 2: the ribbon beside the words on a wide screen, above them on a tall one. */
export function composeMake(aspect: number): { scale: number; position: [number, number] } {
  const width = VIEW_HEIGHT * aspect;
  const wide = smoothstep(0.7, 1.3, aspect);
  return {
    scale: Math.min(width * mix(0.35, 0.218, wide), VIEW_HEIGHT * 0.42),
    position: [width * mix(0, 0.212, wide), VIEW_HEIGHT * mix(0.2, 0, wide)],
  };
}
