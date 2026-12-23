"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { Group, LinearMipmapLinearFilter, Mesh, PlaneGeometry, ShaderMaterial, TextureLoader, Vector2, type Texture } from "three";
import { APPS, DESK } from "@/lib/films";
import { journey } from "@/lib/journey";
import { composeMake, smoothstep, VIEW_HEIGHT } from "@/lib/ribbon/compose";
import { ROW } from "@/lib/ribbon/curves";
import { buildRibbonGeometry, buildShapeTexture, writeShape } from "@/lib/ribbon/geometry";
import { createRibbonMaterial } from "@/lib/ribbon/material";
import { authoredShapes, knotShape } from "@/lib/ribbon/shapes";
import { createStudio } from "./studio";

export type FilmName = "apps" | "web-apps" | "phone" | "knot";

/**
 * The scenes of the inner pages. They exist to be photographed by the render
 * scripts and are never sent to a visitor.
 */

/** A photograph on a plane, with round corners. Slides from one picture to the next; `shade` darkens it as it tilts. */
function picture(width: number, height: number, radius = 0) {
  const uniforms = {
    uA: { value: null as Texture | null },
    uB: { value: null as Texture | null },
    uSlide: { value: 0 },
    uShade: { value: 1 },
    uOpacity: { value: 1 },
    uSize: { value: new Vector2(width, height) },
    uRadius: { value: radius },
  };
  const material = new ShaderMaterial({
    uniforms,
    transparent: true,
    toneMapped: false,
    // Drawn strictly back to front by renderOrder, so soft edges always blend with what is behind them.
    depthWrite: false,
    vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    // The pictures are already in screen colours, so they pass through untouched.
    fragmentShader: /* glsl */ `
      varying vec2 vUv; uniform sampler2D uA; uniform sampler2D uB; uniform float uSlide; uniform float uShade; uniform float uOpacity; uniform vec2 uSize; uniform float uRadius;
      void main() {
        float x = vUv.x + uSlide;
        vec4 c = x < 1.0 ? texture2D(uA, vec2(x, vUv.y)) : texture2D(uB, vec2(x - 1.0, vUv.y));
        vec2 q = abs((vUv - 0.5) * uSize) - uSize * 0.5 + uRadius;
        float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
        float edge = 1.0 - smoothstep(-fwidth(d), fwidth(d) * 0.2, d);
        gl_FragColor = vec4(c.rgb * uShade, c.a * edge * uOpacity);
      }`,
  });
  const mesh = new Mesh(new PlaneGeometry(width, height), material);
  return { mesh, uniforms, material };
}
type Picture = ReturnType<typeof picture>;

/** The part of a photograph from u0 to u1 and v0 to v1. */
function crop({ mesh }: Picture, u0: number, u1: number, v0: number, v1: number) {
  const uv = mesh.geometry.attributes.uv!;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + uv.getX(i) * (u1 - u0), v0 + uv.getY(i) * (v1 - v0));
}

/** [width, height] of the tile, where it ends, where it starts, and which way the sheet folds. */
const SHEETS = [
  { photo: "register", tile: "tile-list", size: [0.56, 0.92], end: [-0.65, -0.075], start: [-0.2, 0.42, 0.32], turn: 0.12, scale: 0.7, hinge: "side" },
  { photo: "spreadsheet", tile: "tile-chart", size: [0.8, 0.92], end: [0.05, -0.075], start: [0.46, -0.42, 0.12], turn: -0.07, scale: 0.68, hinge: "side" },
  { photo: "chat", tile: "tile-chat", size: [0.46, 0.45], end: [0.7, 0.16], start: [0.72, 0.5, 0.5], turn: 0.1, scale: 0.84, hinge: "top" },
] as const;

function buildSheet({ size: [w, h], hinge }: (typeof SHEETS)[number]) {
  const root = new Group();
  const still = picture(w, h);
  const flap = picture(w, h);
  const back = picture(w, h);
  const axis = new Group();
  root.add(still.mesh, axis);
  axis.add(flap.mesh, back.mesh);
  if (hinge === "side") {
    // Closes like a book: the left page swings over the right.
    crop(still, 0.5, 1, 0, 1);
    crop(flap, 0, 0.5, 0, 1);
    axis.position.x = -w / 2;
    flap.mesh.position.x = back.mesh.position.x = -w / 2;
    back.mesh.rotation.y = Math.PI;
  } else {
    // The lower half swings up over the upper.
    crop(still, 0, 1, 0.5, 1);
    crop(flap, 0, 1, 0, 0.5);
    axis.position.y = -h / 2;
    flap.mesh.position.y = back.mesh.position.y = -h / 2;
    back.mesh.rotation.x = Math.PI;
  }
  back.mesh.position.z = -0.002;
  return { root, axis, still, flap, back };
}

export function FilmScene({ name }: { name: FilmName }) {
  const { gl, scene, invalidate } = useThree();
  const placed = useRef<Group>(null);
  /** The stills stand beside their words, so the scene sits in the middle of the picture. */
  const centred = useMemo(() => new URLSearchParams(location.search).has("centre"), []);

  const ribbon = useMemo(() => {
    const texture = buildShapeTexture(authoredShapes());
    writeShape(texture, ROW.path, knotShape());
    return { geometry: buildRibbonGeometry(), ...createRibbonMaterial(texture) };
  }, []);

  const set = useMemo(() => {
    const loader = new TextureLoader();
    const load = (into: { value: Texture | null }, file: string) =>
      loader.load(`/screens/source/${file}.webp`, (map) => {
        map.minFilter = LinearMipmapLinearFilter;
        map.anisotropy = 16;
        into.value = map;
        invalidate();
      });
    const props = new Group();
    const phones: Picture[] = [];
    const sheets: ReturnType<typeof buildSheet>[] = [];
    let base: Picture | null = null;
    if (name === "apps" || name === "phone") {
      const asked = new URLSearchParams(location.search).get("screen") ?? "dental";
      const pairs = name === "phone" ? [[asked, asked]] : [["booking-1", "booking-2"], ["member-1", "member-2"], ["order-1", "order-2"]];
      for (const [a, b] of pairs) {
        const phone = picture(0.728, 1.572, 0.11);
        phone.mesh.position.z = 0.09;
        phone.mesh.renderOrder = 1;
        load(phone.uniforms.uA, a!);
        load(phone.uniforms.uB, b!);
        props.add(phone.mesh);
        phones.push(phone);
      }
    }
    if (name === "web-apps") {
      base = picture(1.97, 1.21, 0.045);
      base.mesh.position.z = -0.03;
      base.mesh.renderOrder = 1;
      load(base.uniforms.uA, "dashboard");
      props.add(base.mesh);
      SHEETS.forEach((plan, i) => {
        const sheet = buildSheet(plan);
        [sheet.still, sheet.flap, sheet.back].forEach(({ mesh }, k) => (mesh.renderOrder = 2 + i * 3 + k));
        load(sheet.still.uniforms.uA, plan.photo);
        load(sheet.flap.uniforms.uA, plan.photo);
        load(sheet.back.uniforms.uA, plan.tile);
        props.add(sheet.root);
        sheets.push(sheet);
      });
    }
    return { props, phones, sheets, base };
  }, [name, invalidate]);

  useEffect(() => {
    const studio = createStudio(gl);
    scene.environment = studio.texture;
    journey.wake = () => invalidate();
    invalidate();
    return () => studio.dispose();
  }, [gl, scene, invalidate]);

  useFrame((state) => {
    const group = placed.current;
    if (!group) return;
    const p = journey.make;
    const u = ribbon.uniforms;
    const aspect = state.size.width / state.size.height;
    const wide = smoothstep(0.7, 1.3, aspect);
    u.uDraw.value = 2;
    u.uLit.value = 1;
    u.uFlowStrength.value = 1;
    u.uMix.value = u.uSoft.value = 0;
    state.scene.environmentIntensity = 1.9;
    const place = centred
      ? { scale: Math.min(VIEW_HEIGHT * aspect * 0.36, VIEW_HEIGHT * 0.44), position: [0.07 * wide, 0] as const }
      : composeMake(aspect);

    if (name === "knot") {
      u.uFrom.value = u.uTo.value = ROW.path;
      u.uFlow.value = 0.3;
      state.scene.environmentIntensity = 1.2;
      group.scale.setScalar(Math.min(VIEW_HEIGHT * 0.4, VIEW_HEIGHT * aspect * 0.4));
      group.rotation.set(-0.25, 0.35, 0.1);
    }

    if (name === "phone") {
      u.uFrom.value = u.uTo.value = ROW.phone;
      u.uFlow.value = 0.62;
      group.scale.setScalar(VIEW_HEIGHT * 0.555);
      group.rotation.set(0.1, -0.42, 0.02);
    }

    if (name === "apps") {
      u.uFrom.value = u.uTo.value = ROW.phone;
      u.uFlow.value = 0.1 + p * 2.4;
      const ease = (centre: number, reach: number) => smoothstep(centre - reach, centre + reach, p);
      const turned = APPS.turns.reduce((n, at) => n + ease(at, APPS.turn), 0);
      // Slowly past square-on while a flow is read, then once round to the next.
      const edges = [0, ...APPS.turns, 1];
      const flow = Math.min(2, Math.floor(turned + 0.5));
      const drift = edges.slice(0, 3).reduce((n, from, i) => n + Math.min(1, Math.max(0, (p - from) / (edges[i + 1]! - from))), 0);
      group.scale.setScalar(place.scale * (1.35 - 0.1 * wide));
      group.position.set(place.position[0], place.position[1] - VIEW_HEIGHT * 0.025 * (1 - wide), 0);
      group.rotation.set(0.1, -0.44 + turned * (Math.PI * 2 - 0.62) + drift * 0.62, 0.02);
      set.phones.forEach((phone, i) => {
        phone.mesh.visible = i === flow;
        phone.uniforms.uSlide.value = ease(APPS.slides[i]!, APPS.slide);
      });
    }

    if (name === "web-apps") {
      const formed = smoothstep(DESK.folds[0] + 0.06, DESK.folds[1] + DESK.fly + 0.06, p);
      u.uFrom.value = u.uTo.value = ROW.browser;
      u.uSoft.value = 1 - formed;
      u.uFlow.value = 0.2 + p * 1.8;
      group.scale.setScalar(place.scale * (1.12 + 0.02 * wide));
      group.position.set(place.position[0] - 0.07 * wide, place.position[1], 0);
      group.rotation.set(0.1 - 0.06 * p, -0.34 + 0.24 * p, 0.015);
      const base = set.base!;
      base.uniforms.uOpacity.value = smoothstep(DESK.folds[1] + 0.06, DESK.folds[1] + DESK.fly, p);
      base.mesh.visible = base.uniforms.uOpacity.value > 0;
      set.sheets.forEach((sheet, i) => {
        const plan = SHEETS[i]!;
        const from = DESK.folds[i]!;
        const fold = smoothstep(from, from + DESK.fold, p);
        const fly = smoothstep(from + DESK.fold * 0.55, from + DESK.fold * 0.55 + DESK.fly, p);
        const angle = Math.PI * fold;
        sheet.axis.rotation.set(plan.hinge === "top" ? -angle : 0, plan.hinge === "side" ? angle : 0, 0);
        const float = Math.sin(p * 9 + i * 2) * 0.012 * (1 - fly);
        const [sx, sy, sz] = plan.start;
        // On a tall screen the sheets begin closer together, so none leaves the picture.
        const reach = 0.78 + 0.22 * wide;
        const mix = (a: number, b: number) => a + (b - a) * fly;
        sheet.root.position.set(mix(sx * reach, plan.end[0]), mix(sy, plan.end[1]) + float, mix(sz, -0.026 + i * 0.0005) + 0.3 * Math.sin(Math.PI * fly));
        sheet.root.rotation.z = plan.turn * (1 - fly);
        sheet.root.rotation.x = -0.25 * Math.sin(Math.PI * fly);
        sheet.root.scale.setScalar(mix(plan.scale, 1));
        const lean = Math.sin(angle);
        // Once shut, only the front is there, so nothing darker shows around its edge.
        sheet.still.mesh.visible = sheet.flap.mesh.visible = fold < 0.995;
        sheet.still.uniforms.uShade.value = 0.96 - 0.35 * fold * (1 - lean * 0.4);
        sheet.flap.uniforms.uShade.value = 0.96 - 0.4 * lean;
        sheet.back.uniforms.uShade.value = 1 - 0.45 * lean;
      });
    }
  });

  return (
    <>
      <directionalLight intensity={2.2} color="#fff1dc" position={[-1, 3, 5]} />
      <group ref={placed}>
        <mesh geometry={ribbon.geometry} material={ribbon.material} frustumCulled={false} />
        <primitive object={set.props} />
      </group>
    </>
  );
}
