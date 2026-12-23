import { BufferAttribute, BufferGeometry, DataTexture, FloatType, NearestFilter, RGBAFormat, Sphere, Vector3 } from "three";
import { SAMPLES, type RibbonShape } from "./curves";

const FACE_STEPS = 6;
const EDGE_STEPS = 8;

/**
 * The cross-section, swept along the curve by the vertex shader. Two slightly
 * crowned faces and two squared-off edges. Faces and edges do not share
 * vertices, so the line between titanium and marigold stays crisp.
 */
function crossSection() {
  // core: -1..1 across the flat part. round: offset inside the rounded edge.
  const rows: { core: number; round: [number, number]; normal: [number, number]; edge: number }[][] = [];
  const squared = (angle: number): [number, number] => {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const r = (c ** 4 + s ** 4) ** -0.25;
    return [c * r, s * r];
  };
  const unit = (x: number, y: number): [number, number] => {
    const l = Math.hypot(x, y);
    return [x / l, y / l];
  };
  const face = (side: 1 | -1) =>
    Array.from({ length: FACE_STEPS + 1 }, (_, i) => {
      const core = side * (1 - (2 * i) / FACE_STEPS);
      return { core, round: [0, side] as [number, number], normal: unit(core * 0.16, side), edge: 0 };
    });
  const edge = (side: 1 | -1) =>
    Array.from({ length: EDGE_STEPS + 1 }, (_, i) => {
      const angle = (side === 1 ? -Math.PI / 2 : Math.PI / 2) + (Math.PI * i) / EDGE_STEPS;
      const [x, y] = squared(angle);
      return { core: side, round: [x, y] as [number, number], normal: unit(x ** 3, y ** 3), edge: 1 };
    });
  rows.push(edge(1), face(1), edge(-1), face(-1));
  return rows;
}

export function buildRibbonGeometry(): BufferGeometry {
  const strips = crossSection();
  const index: number[] = [];
  const along: number[] = [];
  const section: number[] = [];
  const normal: number[] = [];
  const edge: number[] = [];

  for (const strip of strips) {
    const base = along.length;
    for (let i = 0; i <= SAMPLES; i++) {
      for (const v of strip) {
        along.push(i);
        section.push(v.core, v.round[0], v.round[1]);
        normal.push(v.normal[0], v.normal[1], 0);
        edge.push(v.edge);
      }
    }
    for (let i = 0; i < SAMPLES; i++) {
      for (let j = 0; j < strip.length - 1; j++) {
        const a = base + i * strip.length + j;
        const b = a + strip.length;
        index.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
  }

  const geometry = new BufferGeometry();
  const count = along.length;
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(section), 3));
  geometry.setAttribute("normal", new BufferAttribute(new Float32Array(normal), 3));
  // Real tangents are written in the vertex shader; three only needs to see the attribute.
  geometry.setAttribute("tangent", new BufferAttribute(new Float32Array(count * 4).fill(1), 4));
  geometry.setAttribute("aAlong", new BufferAttribute(new Float32Array(along), 1));
  geometry.setAttribute("aEdge", new BufferAttribute(new Float32Array(edge), 1));
  geometry.setIndex(index);
  geometry.boundingSphere = new Sphere(new Vector3(), 2);
  return geometry;
}

/** A flat strip for the shadow: position is (sample, side, 0). */
export function buildShadowGeometry(): BufferGeometry {
  const sides = [-1, -0.5, 0, 0.5, 1];
  const position: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= SAMPLES; i++) for (const side of sides) position.push(i, side, 0);
  for (let i = 0; i < SAMPLES; i++) {
    for (let j = 0; j < sides.length - 1; j++) {
      const a = i * sides.length + j;
      const b = a + sides.length;
      index.push(a, b, a + 1, b, b + 1, a + 1, a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
  geometry.setIndex(index);
  return geometry;
}

/** Two rows per shape: centre + width, then across + thickness. */
export function buildShapeTexture(shapes: RibbonShape[]): DataTexture {
  const texture = new DataTexture(
    new Float32Array(SAMPLES * 2 * shapes.length * 4),
    SAMPLES,
    shapes.length * 2,
    RGBAFormat,
    FloatType,
  );
  texture.minFilter = texture.magFilter = NearestFilter;
  shapes.forEach((shape, row) => writeShape(texture, row, shape));
  return texture;
}

export function writeShape(texture: DataTexture, row: number, shape: RibbonShape) {
  const data = texture.image.data as Float32Array;
  for (let i = 0; i < SAMPLES; i++) {
    const a = (row * 2 * SAMPLES + i) * 4;
    const b = a + SAMPLES * 4;
    data.set(shape.points.subarray(i * 3, i * 3 + 3), a);
    data[a + 3] = shape.width[i]!;
    data.set(shape.across.subarray(i * 3, i * 3 + 3), b);
    data[b + 3] = shape.thickness[i]!;
  }
  texture.needsUpdate = true;
}
