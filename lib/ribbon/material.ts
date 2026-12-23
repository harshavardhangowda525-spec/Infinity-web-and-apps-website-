import { Color, CustomBlending, MaxEquation, MeshPhysicalMaterial, ShaderMaterial, type DataTexture, type IUniform } from "three";
import { ROW, SAMPLES } from "./curves";

export type RibbonUniforms = {
  uShapes: IUniform<DataTexture>;
  /** Rows of the two shapes being blended, and how far along the blend is. */
  uFrom: IUniform<number>;
  uTo: IUniform<number>;
  uMix: IUniform<number>;
  /** How far the ribbon relaxes into the soft band on its way between two shapes. */
  uSoft: IUniform<number>;
  /** How far the line has been drawn. Past 1 + SWELL the ribbon is complete. */
  uDraw: IUniform<number>;
  /** Position of the travelling highlight, and its strength. */
  uFlow: IUniform<number>;
  uFlowStrength: IUniform<number>;
  /** Strength of the marigold light that travels with the reader (Scenes 5 and 9). */
  uBeam: IUniform<number>;
  /** 0 = unlit metal, 1 = fully lit. */
  uLit: IUniform<number>;
  uMarigold: IUniform<Color>;
};

/** Length of line, behind the drawing point, over which the thread opens into the ribbon. */
export const SWELL = 0.3;

const VERTEX_HEAD = /* glsl */ `
uniform highp sampler2D uShapes;
uniform float uFrom;
uniform float uTo;
uniform float uMix;
uniform float uSoft;
uniform float uDraw;
attribute float aAlong;
attribute float aEdge;
varying float vAlong;
varying float vEdge;
varying float vCore;
varying float vOpen;
varying float vBend;

vec4 shapeAt(float i, float row) {
  int x = int(mod(i + ${SAMPLES}.0, ${SAMPLES}.0) + 0.5) % ${SAMPLES};
  vec4 a = texelFetch(uShapes, ivec2(x, int(uFrom) * 2 + int(row)), 0);
  vec4 b = texelFetch(uShapes, ivec2(x, int(uTo) * 2 + int(row)), 0);
  vec4 soft = texelFetch(uShapes, ivec2(x, ${ROW.soft * 2} + int(row)), 0);
  return mix(mix(a, b, uMix), soft, uSoft);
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
uniform float uBeam;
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
// A light with a clean front and a long tail, brightest where it runs along the polished edge.
float fromHead = fract(uFlow - vAlong + 0.5) - 0.5;
float beam = (fromHead < 0.0 ? exp(-fromHead * fromHead * 30000.0) : exp(-fromHead * 34.0)) * uBeam;
float glow = beam * beam * beam * (0.6 + 0.4 * vCore * vCore);
totalEmissiveRadiance += uMarigold * mix(glow * 1.1, beam * 2.6, gold);
vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
`;

/**
 * The ribbon's soft shadow on the paper. The strip is laid flat on the paper
 * plane, as wide as the ribbon looks from the light plus a penumbra that grows
 * with its height, so it needs no shadow map and costs almost nothing.
 */
export function createShadowMaterial(ribbon: RibbonUniforms) {
  const uniforms = {
    uShapes: ribbon.uShapes,
    uFrom: ribbon.uFrom,
    uTo: ribbon.uTo,
    uMix: ribbon.uMix,
    uSoft: ribbon.uSoft,
    uPaper: { value: -0.4 },
    uStrength: { value: 0 },
  };
  const material = new ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    // Where the strip overlaps itself at a corner, the darker value wins instead of adding up.
    blending: CustomBlending,
    blendEquation: MaxEquation,
    vertexShader: /* glsl */ `
      uniform highp sampler2D uShapes; uniform float uFrom; uniform float uTo; uniform float uMix; uniform float uSoft; uniform float uPaper;
      varying float vSide; varying float vSoft; varying float vFade;
      vec4 shapeAt(float i, int row) {
        int x = int(mod(i + ${SAMPLES}.0, ${SAMPLES}.0) + 0.5) % ${SAMPLES};
        vec4 shape = mix(texelFetch(uShapes, ivec2(x, int(uFrom) * 2 + row), 0), texelFetch(uShapes, ivec2(x, int(uTo) * 2 + row), 0), uMix);
        return mix(shape, texelFetch(uShapes, ivec2(x, ${ROW.soft * 2} + row), 0), uSoft);
      }
      void main() {
        vec4 c = shapeAt(position.x, 0);
        mat3 turn = mat3(modelMatrix);
        vec3 at = (modelMatrix * vec4(c.xyz, 1.0)).xyz;
        vec2 along = normalize((turn * (shapeAt(position.x + 1.0, 0).xyz - shapeAt(position.x - 1.0, 0).xyz)).xy + 1e-6);
        vec2 side = vec2(-along.y, along.x);
        float lift = max(at.z - uPaper, 0.0);
        vec3 across = turn * normalize(shapeAt(position.x, 1).xyz);
        float body = abs(dot(across.xy, side)) * c.w * 0.5 + 0.012;
        float soft = 0.035 + lift * 0.16;
        vFade = step(1e-5, c.w) * (1.0 - smoothstep(1.4, 2.6, lift));
        vSide = position.y;
        vSoft = body / (body + soft);
        vec2 flat_ = at.xy + vec2(0.32, -0.42) * lift + side * position.y * (body + soft);
        gl_Position = projectionMatrix * viewMatrix * vec4(flat_, uPaper, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform float uStrength; varying float vSide; varying float vSoft; varying float vFade;
      void main() {
        float d = 1.0 - smoothstep(vSoft * 0.35, 1.0, abs(vSide));
        float a = d * d * vFade * uStrength * (0.35 + 0.65 * vSoft);
        gl_FragColor = vec4(vec3(0.05, 0.035, 0.02) * a, a);
      }`,
  });
  return { material, uniforms };
}

function replaceOnce(source: string, find: string, put: string) {
  if (!source.includes(find)) throw new Error(`Ribbon material: three no longer contains “${find}”`);
  return source.replace(find, put);
}

/** Brushed dark titanium with a polished marigold edge. */
export function createRibbonMaterial(shapes: DataTexture) {
  const uniforms: RibbonUniforms = {
    uShapes: { value: shapes },
    uFrom: { value: 0 },
    uTo: { value: 0 },
    uMix: { value: 0 },
    uSoft: { value: 0 },
    uBeam: { value: 0 },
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
