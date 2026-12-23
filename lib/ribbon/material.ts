import { Color, MeshPhysicalMaterial, type DataTexture, type IUniform } from "three";
import { SAMPLES } from "./curves";

export type RibbonUniforms = {
  uShapes: IUniform<DataTexture>;
  /** 1.25 = halfway a quarter of the way from shape 1 to shape 2. */
  uMorph: IUniform<number>;
  /** How far the line has been drawn. Past 1 + SWELL the ribbon is complete. */
  uDraw: IUniform<number>;
  /** Position of the travelling highlight, and its strength. */
  uFlow: IUniform<number>;
  uFlowStrength: IUniform<number>;
  /** 0 = unlit metal, 1 = fully lit. */
  uLit: IUniform<number>;
  uMarigold: IUniform<Color>;
};

/** Length of line, behind the drawing point, over which the thread opens into the ribbon. */
export const SWELL = 0.3;

const VERTEX_HEAD = /* glsl */ `
uniform highp sampler2D uShapes;
uniform float uMorph;
uniform float uDraw;
attribute float aAlong;
attribute float aEdge;
varying float vAlong;
varying float vEdge;
varying float vCore;
varying float vOpen;
varying float vBend;

vec4 shapeAt(float i, float row) {
  int shape = int(floor(uMorph));
  int last = textureSize(uShapes, 0).y / 2 - 1;
  int x = int(mod(i + ${SAMPLES}.0, ${SAMPLES}.0) + 0.5) % ${SAMPLES};
  vec4 a = texelFetch(uShapes, ivec2(x, min(shape, last) * 2 + int(row)), 0);
  vec4 b = texelFetch(uShapes, ivec2(x, min(shape + 1, last) * 2 + int(row)), 0);
  return mix(a, b, fract(uMorph));
}
`;

const VERTEX_FRAME = /* glsl */ `
vec4 centre = shapeAt(aAlong, 0.0);
vec4 acrossAt = shapeAt(aAlong, 1.0);
vec3 before = shapeAt(aAlong - 1.0, 0.0).xyz;
vec3 after = shapeAt(aAlong + 1.0, 0.0).xyz;
vec3 along = normalize(after - before);
vec3 across = normalize(acrossAt.xyz - along * dot(acrossAt.xyz, along));
vec3 through = cross(along, across);

vAlong = aAlong / ${SAMPLES}.0;
vEdge = aEdge;
vCore = position.x;
// Both ends stay a thread until they meet, then open together as the loop closes.
float closing = smoothstep(1.0, 1.0 + ${SWELL.toFixed(2)}, uDraw);
vOpen = (1.0 - smoothstep(uDraw - ${SWELL.toFixed(2)}, uDraw, vAlong)) * mix(smoothstep(0.0, 0.16, vAlong), 1.0, closing);
vBend = clamp(length(after - 2.0 * centre.xyz + before) / dot(after - before, after - before) * 1.6, 0.0, 1.0);

vec3 objectNormal = across * normal.x + through * normal.y;
#ifdef USE_TANGENT
  vec3 objectTangent = along;
#endif
`;

const VERTEX_POSITION = /* glsl */ `
float halfWidth = mix(0.004, centre.w * 0.5, vOpen);
float halfThick = mix(0.004, acrossAt.w * 0.5, smoothstep(0.0, 0.5, vOpen));
float corner = min(halfThick, halfWidth);
vec3 transformed = centre.xyz
  + across * (position.x * (halfWidth - corner) + position.y * corner)
  + through * position.z * halfThick;
`;

const FRAGMENT_HEAD = /* glsl */ `
uniform float uDraw;
uniform float uFlow;
uniform float uFlowStrength;
uniform float uLit;
uniform vec3 uMarigold;
varying float vAlong;
varying float vEdge;
varying float vCore;
varying float vOpen;
varying float vBend;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
/** Fine lines that run a long way along the ribbon and vary quickly across it. */
float brushed(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f.x = f.x * f.x * (3.0 - 2.0 * f.x);
  return mix(mix(hash21(i), hash21(i + vec2(1, 0)), f.x), mix(hash21(i + vec2(0, 1)), hash21(i + vec2(1, 1)), f.x), f.y);
}
`;

const FRAGMENT_COLOUR = /* glsl */ `
if (vAlong > uDraw) discard;
// The polished edge wraps over the lip of the face, so it reads from the front too.
float lip = smoothstep(0.955 - fwidth(vCore), 0.955 + fwidth(vCore), abs(vCore));
float gold = max(max(vEdge, lip), 1.0 - smoothstep(0.05, 0.5, vOpen));
vec2 grain = vec2(vAlong * 90.0, vCore * 70.0);
float grainFade = 1.0 - smoothstep(0.35, 1.0, fwidth(grain.y));
float scratch = (brushed(grain) - 0.5) * grainFade;
diffuseColor.rgb = mix(diffuseColor.rgb * (1.0 + scratch * 0.12), uMarigold, gold);
`;

const FRAGMENT_ROUGHNESS = /* glsl */ `
float roughnessFactor = mix(roughness + scratch * 0.12, 0.08, gold);
`;

const FRAGMENT_PHYSICAL = /* glsl */ `
material.iridescence *= vBend * (1.0 - gold);
material.alphaT = mix(material.alphaT, pow2(material.roughness), gold);
`;

const FRAGMENT_LIGHT = /* glsl */ `
float flowAt = abs(fract(vAlong - uFlow + 0.5) - 0.5);
float flow = exp(-flowAt * flowAt * 260.0) * uFlowStrength;
float head = exp(-max(uDraw - vAlong, 0.0) * 26.0) * (1.0 - smoothstep(1.0, 1.0 + ${SWELL.toFixed(2)}, uDraw));
totalSpecular *= mix(0.12, 1.0, uLit) * (1.0 + flow * mix(1.6, 0.7, gold));
totalEmissiveRadiance += uMarigold * gold * (0.34 + 0.3 * flow + 0.9 * head);
totalEmissiveRadiance += uMarigold * head * 0.1;
vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
`;

function replaceOnce(source: string, find: string, put: string) {
  if (!source.includes(find)) throw new Error(`Ribbon material: three no longer contains “${find}”`);
  return source.replace(find, put);
}

/** Brushed dark titanium with a polished marigold edge. */
export function createRibbonMaterial(shapes: DataTexture) {
  const uniforms: RibbonUniforms = {
    uShapes: { value: shapes },
    uMorph: { value: 0 },
    uDraw: { value: 0 },
    uFlow: { value: 0 },
    uFlowStrength: { value: 0 },
    uLit: { value: 0 },
    uMarigold: { value: new Color("#FFB100") },
  };
  const material = new MeshPhysicalMaterial({
    color: "#7d828f",
    metalness: 0.9,
    roughness: 0.38,
    anisotropy: 0.75,
    iridescence: 0.25,
    iridescenceIOR: 1.6,
    iridescenceThicknessMinimum: 180,
    iridescenceThicknessMaximum: 380,
  });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    let v = shader.vertexShader;
    v = replaceOnce(v, "#include <common>", `#include <common>\n${VERTEX_HEAD}`);
    v = replaceOnce(v, "#include <beginnormal_vertex>", VERTEX_FRAME);
    v = replaceOnce(v, "#include <begin_vertex>", VERTEX_POSITION);
    shader.vertexShader = v;

    let f = shader.fragmentShader;
    f = replaceOnce(f, "#include <common>", `#include <common>\n${FRAGMENT_HEAD}`);
    f = replaceOnce(f, "#include <color_fragment>", FRAGMENT_COLOUR);
    f = replaceOnce(f, "#include <roughnessmap_fragment>", FRAGMENT_ROUGHNESS);
    f = replaceOnce(f, "#include <lights_physical_fragment>", `#include <lights_physical_fragment>\n${FRAGMENT_PHYSICAL}`);
    f = replaceOnce(
      f,
      "vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;",
      FRAGMENT_LIGHT,
    );
    shader.fragmentShader = f;
  };
  return { material, uniforms };
}
