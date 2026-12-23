"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import {
  AdditiveBlending,
  Color,
  Group,
  LinearFilter,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  ShaderMaterial,
  SRGBColorSpace,
  TextureLoader,
  Vector3,
  type DirectionalLight,
  type PerspectiveCamera,
} from "three";
import { BEATS, journey } from "@/lib/journey";
import { cameraAt, CAMERA_DISTANCE, clamp01, compose, composeMake, PASSAGE, smoothstep, VIEW_HEIGHT } from "@/lib/ribbon/compose";
import { ROW, SAMPLES } from "@/lib/ribbon/curves";
import { buildRibbonGeometry, buildShadowGeometry, buildShapeTexture, writeShape } from "@/lib/ribbon/geometry";
import { createRibbonMaterial, createShadowMaterial, SWELL } from "@/lib/ribbon/material";
import { align, authoredShapes, closedLoop, cupShape, PATH_VISIBLE, pathShape } from "@/lib/ribbon/shapes";
import { pathThrough } from "@/lib/ribbon/pathPoints";
import { stepsLayout } from "@/lib/stepsLayout";
import { createStudio } from "./studio";

const INTRO_SECONDS = 1.8;
/** Spare canvas above and below the window on touch screens, in window heights. */
const OVERSCAN = 0.12;
const LEAN = (6 * Math.PI) / 180;
// --spring-soft
const STIFFNESS = 120;
const DAMPING = 20;

type SceneName = "hero" | "make" | "steps" | "contact";

type Props = {
  /** Play the drawing-in. Otherwise the loop is already complete. */
  intro: boolean;
  /** Pointer lean on desktop, scroll-velocity lean on touch. Off for renders. */
  lively?: boolean;
  /** Scene 2 is drawn live on the High tier only; elsewhere it is a film. */
  liveMake?: boolean;
  /** Holds one scene, filling the frame, for the render scripts. */
  only?: SceneName | "shape";
  onIntroEnd?: () => void;
};

const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/** The sample screens that sit inside the shapes: [file, width, height, x, y] in shape units. */
const SCREENS = [
  ["browser", 1.97, 1.21, 0, 0],
  ["phone", 0.728, 1.572, 0, 0],
  ["chart", 1.98, 1.24, 0, 0.12],
] as const;

export function JourneyScene({ intro, lively = true, liveMake = true, only, onIntroEnd }: Props) {
  const { gl, scene, invalidate } = useThree();
  const placed = useRef<Group>(null);
  const leaning = useRef<Group>(null);
  const spark = useRef<Mesh>(null);
  const light = useRef<DirectionalLight>(null);
  const shadow = useRef<Mesh>(null);

  const ribbon = useMemo(() => {
    const shapes = authoredShapes();
    const texture = buildShapeTexture(shapes);
    const metal = createRibbonMaterial(texture);
    return {
      shapes,
      texture,
      geometry: buildRibbonGeometry(),
      shadowGeometry: buildShadowGeometry(),
      shadow: createShadowMaterial(metal.uniforms),
      ...metal,
    };
  }, []);

  const sparkMaterial = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: { uColour: { value: new Color("#FFB100") }, uPower: { value: 0 } },
        vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = uv * 2.0 - 1.0;
          vec4 centre = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          gl_Position = projectionMatrix * (centre + vec4(position.xy, 0.0, 0.0)); }`,
        fragmentShader: /* glsl */ `varying vec2 vUv; uniform vec3 uColour; uniform float uPower;
          void main() { float d = length(vUv); float core = smoothstep(0.09, 0.02, d);
          float halo = pow(max(1.0 - d, 0.0), 4.0) * 0.5;
          gl_FragColor = vec4((mix(uColour, vec3(1.0), core * 0.7) * core + uColour * halo) * uPower, 0.0); }`,
        blending: AdditiveBlending,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
      }),
    [],
  );

  const screens = useMemo(() => {
    const group = new Group();
    if (!liveMake) return { group, materials: [] as MeshBasicMaterial[] };
    const loader = new TextureLoader();
    const materials = SCREENS.map(([name, w, h, x, y]) => {
      const material = new MeshBasicMaterial({ transparent: true, opacity: 0, toneMapped: false, depthWrite: false });
      material.map = loader.load(`/screens/${name}.webp`, (map) => {
        map.colorSpace = SRGBColorSpace;
        map.minFilter = LinearFilter;
        map.generateMipmaps = false;
        map.anisotropy = 4;
        material.needsUpdate = true;
        invalidate();
      });
      const mesh = new Mesh(new PlaneGeometry(w, h), material);
      mesh.position.set(x, y, -0.03);
      mesh.renderOrder = 1;
      group.add(mesh);
      return material;
    });
    return { group, materials };
  }, [liveMake, invalidate]);

  useEffect(() => {
    const studio = createStudio(gl);
    scene.environment = studio.texture;
    invalidate();
    return () => {
      scene.environment = null;
      studio.dispose();
    };
  }, [gl, scene, invalidate]);

  useEffect(
    () => () => {
      ribbon.geometry.dispose();
      ribbon.shadowGeometry.dispose();
      ribbon.shadow.material.dispose();
      ribbon.texture.dispose();
      ribbon.material.dispose();
      sparkMaterial.dispose();
      screens.group.children.forEach((mesh) => (mesh as Mesh<PlaneGeometry>).geometry.dispose());
      screens.materials.forEach((material) => {
        material.map?.dispose();
        material.dispose();
      });
    },
    [ribbon, sparkMaterial, screens],
  );

  const motion = useRef({
    clock: intro ? 0 : INTRO_SECONDS,
    ended: !intro,
    target: [0, 0] as [number, number],
    lean: [0, 0] as [number, number],
    speed: [0, 0] as [number, number],
    lastScroll: 0,
    /** 0 = open around the form, 1 = closed into the loop. */
    closing: 0,
    lap: 0,
    beam: 0,
    pathKey: "",
    cupKey: "",
    pathY: [] as number[],
  });

  useEffect(() => {
    journey.wake = () => invalidate();
    if (!lively) return;
    const target = motion.current.target;
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      target[0] = (event.clientX / window.innerWidth) * 2 - 1;
      target[1] = (event.clientY / window.innerHeight) * 2 - 1;
      invalidate();
    };
    const onScroll = () => invalidate();
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      journey.wake = () => {};
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("scroll", onScroll);
    };
  }, [invalidate, lively]);

  const passage = useMemo(() => new Vector3(), []);

  useFrame((state, frameDelta) => {
    const group = placed.current;
    const lean = leaning.current;
    if (!group || !lean) return;
    const m = motion.current;
    const u = ribbon.uniforms;
    const delta = Math.min(frameDelta, 0.05);
    const touch = state.gl.domElement.dataset.touch === "true";
    const canvasW = state.size.width;
    // The height of the window. The canvas itself is a little taller on touch screens.
    const canvasH = only || !touch ? state.size.height : state.size.height / (1 + 2 * OVERSCAN);
    const over = (state.size.height - canvasH) / 2;
    const aspect = canvasW / canvasH;
    const unit = VIEW_HEIGHT / canvasH;
    const camera = state.camera as PerspectiveCamera;
    if (over > 0) {
      camera.aspect = aspect;
      camera.setViewOffset(canvasW, canvasH, 0, -over, canvasW, state.size.height);
    }
    const host = state.gl.domElement.parentElement;
    let moving = false;

    const rect = (id: string) => document.getElementById(id)?.getBoundingClientRect();
    const near = (r: DOMRect | undefined) => r !== undefined && r.top < canvasH + over && r.bottom > -over;
    const makeStage = only ? undefined : rect("make-stage");
    const steps = only ? undefined : rect("steps");
    const contact = only ? undefined : rect("contact");
    const active: SceneName | "shape" | null =
      only ??
      (near(rect("hero")) && journey.hero < 0.82
        ? "hero"
        : liveMake && near(makeStage)
          ? "make"
          : near(steps) && !(near(contact) && contact!.top < canvasH * 0.5)
            ? "steps"
            : near(contact)
              ? "contact"
              : null);

    group.visible = active !== null;
    if (shadow.current) shadow.current.visible = active === "make" || active === "steps" || active === "shape";
    if (spark.current) spark.current.visible = false;
    screens.materials.forEach((material) => (material.opacity = 0));

    // Pinned scenes hold still in the window; the others belong to the page. A canvas that moves
    // with the page keeps its ribbon locked to the words even when touch scrolling runs ahead of us.
    if (host && !only) {
      const withPage = active === "steps" || active === "contact";
      const mode = withPage ? "page" : "window";
      if (host.dataset.mode !== mode) {
        host.dataset.mode = mode;
        host.style.position = withPage ? "absolute" : "fixed";
      }
      host.style.transform = withPage ? `translate3d(0, ${window.scrollY}px, 0)` : "";
      // The path stays on its own sheet of paper.
      const beyond = active === "steps" ? canvasH + over - steps!.bottom : 0;
      const clip = beyond > 0 ? `inset(0 0 ${beyond.toFixed(1)}px)` : "";
      if (host.style.clipPath !== clip) host.style.clipPath = clip;
    }

    // Leaning. On touch there is no hover, so scroll speed gives it its weight.
    if (lively) {
      if (touch) {
        m.target[1] = Math.max(-1, Math.min(1, (window.scrollY - m.lastScroll) / 60));
        m.lastScroll = window.scrollY;
      }
      for (const axis of [0, 1] as const) {
        const force = (m.target[axis] - m.lean[axis]) * STIFFNESS - m.speed[axis] * DAMPING;
        m.speed[axis] += force * delta;
        m.lean[axis] += m.speed[axis] * delta;
        if (Math.abs(m.speed[axis]) > 0.002 || Math.abs(m.target[axis] - m.lean[axis]) > 0.002) moving = true;
      }
    }

    // The drawing-in keeps time even if the visitor scrolls on at once.
    if (m.clock < INTRO_SECONDS) {
      m.clock = Math.min(INTRO_SECONDS, m.clock + delta);
      moving = true;
    }
    const time = m.clock / INTRO_SECONDS;
    if (time >= 1 && !m.ended) {
      m.ended = true;
      onIntroEnd?.();
    }

    u.uDraw.value = 2;
    u.uLit.value = 1;
    u.uBeam.value = 0;
    u.uFlowStrength.value = 1;
    u.uFrom.value = u.uTo.value = ROW.loop;
    u.uMix.value = u.uSoft.value = 0;
    state.scene.environmentIntensity = 1;
    group.scale.setScalar(1);
    group.rotation.set(0, 0, 0);
    camera.position.set(0, 0, CAMERA_DISTANCE);
    camera.rotation.set(0, 0, 0);
    lean.rotation.set(0, 0, 0);
    light.current?.position.set(m.lean[0] * 4 - 1, 3 - m.lean[1] * 3, 5);

    if (active === "hero") {
      const progress = journey.hero;
      // A point of light pulls a thread, which opens into the ribbon.
      const draw = easeInOut(clamp01(time / 0.86)) * (1 + SWELL);
      u.uDraw.value = time >= 1 ? 2 : draw;
      u.uLit.value = 0.25 + 0.75 * smoothstep(0.5, 1, time);
      if (spark.current && draw < 1 && time < 1) {
        const at = Math.min(SAMPLES - 1, Math.floor(draw * SAMPLES));
        spark.current.visible = true;
        spark.current.position.fromArray(ribbon.shapes[0]!.points, at * 3);
        sparkMaterial.uniforms.uPower!.value = smoothstep(0, 0.06, time) * (1 - smoothstep(0.93, 1, draw));
      }
      // The highlight runs along the metal as the light catches it, and with the pointer and scroll.
      const catching = smoothstep(0.55, 1, time);
      u.uFlow.value = 0.35 + catching * 0.5 + m.lean[0] * 0.12 + progress * 0.5;
      u.uFlowStrength.value = catching;
      lean.rotation.set(m.lean[1] * LEAN, m.lean[0] * LEAN, 0);

      const { scale, position, rotation } = compose(aspect);
      group.scale.setScalar(scale);
      group.position.set(position[0], position[1], 0);
      group.rotation.set(...rotation);
      group.updateMatrixWorld(true);
      passage.set(...PASSAGE).applyMatrix4(group.matrixWorld);
      const view = cameraAt(progress, scale, passage);
      camera.position.set(view.x, view.y, view.z);
      camera.rotation.set(0, 0, view.roll);
    }

    if (active === "make" || active === "shape") {
      const p = journey.make;
      const beats = BEATS.map(([from, to]) => smoothstep(from, to, p));
      const at = beats[2]! > 0 ? 2 : beats[1]! > 0 ? 1 : 0;
      u.uFrom.value = at;
      u.uTo.value = at + 1;
      u.uMix.value = beats[at]!;
      u.uFlow.value = 0.1 + p * 2.2;
      state.scene.environmentIntensity = 2.6;

      const { scale, position } = active === "shape" ? { scale: Math.min(VIEW_HEIGHT * aspect * 0.42, VIEW_HEIGHT * 0.56), position: [0, 0] as const } : composeMake(aspect);
      const arrive = 1 - beats[0]!;
      const away = VIEW_HEIGHT * aspect;
      const pinned = makeStage ? makeStage.top * unit : 0;
      group.scale.setScalar(scale * (1 + arrive * 0.5));
      group.position.set(position[0] + arrive * arrive * away * 1.1, position[1] - pinned + arrive * 0.25, arrive * 1.2);
      // It swings gently past square-on during each hold, and turns further while it changes.
      const turning = Math.max(...[1, 2].map((i) => Math.sin(Math.PI * beats[i]!)));
      u.uSoft.value = 0.85 * turning;
      const [start, , end] = BEATS[at]!;
      const drift = clamp01((p - start) / (end - start));
      const sway = active === "shape" ? -0.3 : -0.5 + drift * 0.36;
      group.rotation.set(0.14 + arrive * 0.6, sway - turning * 0.4 - arrive * 0.9, 0.02 + arrive * 0.35);
      lean.rotation.set(m.lean[1] * LEAN, m.lean[0] * LEAN, 0);

      screens.materials.forEach((material, i) => {
        const next = i < 2 ? BEATS[i + 1]![0] : 2;
        const [, settled] = BEATS[i]!;
        material.opacity = smoothstep(settled - 0.03, settled + 0.02, p) * (1 - smoothstep(next - 0.015, next + 0.015, p));
      });
      const chart = smoothstep(BEATS[2][0], BEATS[2][1], p);
      ribbon.shadow.uniforms.uPaper.value = -0.55 * scale;
      ribbon.shadow.uniforms.uStrength.value = 0.42 * (1 - arrive) + chart * 0.02;
    }

    if (active === "steps" && steps) {
      const { boxes, width, height } = stepsLayout();
      const key = `${width}×${height}×${boxes.map((b) => Math.round(b.top)).join()}×${canvasH}`;
      if (key !== m.pathKey && boxes.length > 0) {
        m.pathKey = key;
        const shape = pathShape(pathThrough(boxes, width, height), unit, width < 768 ? 62 : 118);
        writeShape(ribbon.texture, ROW.path, shape);
        m.pathY = Array.from({ length: PATH_VISIBLE }, (_, i) => -shape.points[i * 3 + 1]! / unit);
      }
      u.uFrom.value = u.uTo.value = ROW.path;
      group.position.set((-canvasW / 2) * unit, (canvasH / 2 - steps.top) * unit, 0);
      state.scene.environmentIntensity = 1.5;
      // The light keeps to one height in the window, so it meets each step as it is read.
      const reading = canvasH * 0.56 - steps.top;
      let sample = m.pathY.findIndex((y) => y > reading);
      if (sample < 0) sample = PATH_VISIBLE - 1;
      const goal = sample / SAMPLES;
      m.beam += (goal - m.beam) * Math.min(1, delta * 9);
      if (Math.abs(goal - m.beam) > 0.0004) moving = true;
      u.uFlow.value = m.beam;
      u.uBeam.value = 1;
      u.uFlowStrength.value = 0.8;
      ribbon.shadow.uniforms.uPaper.value = -0.42;
      ribbon.shadow.uniforms.uStrength.value = 0.36;
    }

    if (active === "contact") {
      const card = document.getElementById("contact-card")!.getBoundingClientRect();
      const narrow = canvasW < 768;
      const w = (card.width / 2 + (narrow ? 46 : 130)) * unit;
      const h = (card.height / 2 + (narrow ? 92 : 96)) * unit;
      const size = Math.min(w * 0.86, 1.25);
      const key = `${w.toFixed(3)}×${h.toFixed(3)}`;
      if (key !== m.cupKey) {
        m.cupKey = key;
        const close = closedLoop(size, h * (narrow ? 0.42 : 0.6));
        writeShape(ribbon.texture, ROW.close, close);
        writeShape(ribbon.texture, ROW.cup, align(cupShape(w, h, narrow ? 0.17 : 0.26, narrow ? 7 : 4), close));
      }
      if (journey.sent && m.closing < 1) {
        m.closing = Math.min(1, m.closing + delta / 1.3);
        moving = true;
      } else if (journey.sent && m.lap < 1) {
        // The light runs once round the closed loop.
        m.lap = Math.min(1, m.lap + delta / 1.8);
        moving = true;
      } else if (!journey.sent) {
        m.closing = m.lap = 0;
      }
      const open = smoothstep(0, 1, journey.open);
      u.uFrom.value = ROW.close;
      u.uTo.value = ROW.cup;
      u.uMix.value = journey.sent ? 1 - easeInOut(m.closing) : open;
      u.uBeam.value = journey.sent ? smoothstep(0.7, 1, m.closing) * (1 - smoothstep(0.92, 1, m.lap)) * 1.4 : 0;
      u.uFlow.value = journey.sent ? easeInOut(m.lap) : 0.2 + open * 0.7 + m.lean[0] * 0.1;
      const cx = (card.left + card.width / 2 - canvasW / 2) * unit;
      const cy = (canvasH / 2 - card.top - card.height / 2) * unit;
      group.position.set(cx, cy, 0);
      lean.rotation.set(m.lean[1] * LEAN * 0.4, m.lean[0] * LEAN * 0.5, (only || journey.sent ? 0 : 1) * (1 - open) * -0.5);
    }

    screens.group.children.forEach((mesh, i) => (mesh.visible = screens.materials[i]!.opacity > 0));
    if (moving) invalidate();
  });

  return (
    <>
      <directionalLight ref={light} intensity={2.2} color="#fff1dc" position={[-1, 3, 5]} />
      <group ref={placed}>
        <group ref={leaning}>
          <mesh ref={shadow} geometry={ribbon.shadowGeometry} material={ribbon.shadow.material} frustumCulled={false} renderOrder={-1} />
          <mesh geometry={ribbon.geometry} material={ribbon.material} frustumCulled={false} />
          <primitive object={screens.group} />
          <mesh ref={spark} material={sparkMaterial} visible={false} renderOrder={2}>
            <planeGeometry args={[0.9, 0.9]} />
          </mesh>
        </group>
      </group>
    </>
  );
}
