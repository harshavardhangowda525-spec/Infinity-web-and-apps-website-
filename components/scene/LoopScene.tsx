"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { AdditiveBlending, Color, ShaderMaterial, Vector3, type DirectionalLight, type Group, type Mesh } from "three";
import { heroState } from "@/lib/heroState";
import { cameraAt, clamp01, compose, PASSAGE, smoothstep } from "@/lib/ribbon/compose";
import { buildShape, loop, SAMPLES } from "@/lib/ribbon/curves";
import { buildRibbonGeometry, buildShapeTexture } from "@/lib/ribbon/geometry";
import { createRibbonMaterial, SWELL } from "@/lib/ribbon/material";
import { createStudio } from "./studio";

const INTRO_SECONDS = 1.8;
const LEAN = (6 * Math.PI) / 180;
// --spring-soft
const STIFFNESS = 120;
const DAMPING = 20;

type Props = {
  /** Play the drawing-in. Otherwise the loop is already complete. */
  intro: boolean;
  /** Pointer lean on desktop, scroll-velocity lean on touch. Off for stills. */
  lively?: boolean;
  onIntroEnd?: () => void;
};

const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

export function LoopScene({ intro, lively = true, onIntroEnd }: Props) {
  const { gl, scene, invalidate } = useThree();
  const placed = useRef<Group>(null);
  const leaning = useRef<Group>(null);
  const spark = useRef<Mesh>(null);
  const light = useRef<DirectionalLight>(null);

  const ribbon = useMemo(() => {
    const shape = buildShape(loop);
    const texture = buildShapeTexture([shape]);
    return { shape, texture, geometry: buildRibbonGeometry(), ...createRibbonMaterial(texture) };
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
      ribbon.texture.dispose();
      ribbon.material.dispose();
      sparkMaterial.dispose();
    },
    [ribbon, sparkMaterial],
  );

  const motion = useRef({
    clock: intro ? 0 : INTRO_SECONDS,
    ended: !intro,
    target: [0, 0] as [number, number],
    lean: [0, 0] as [number, number],
    speed: [0, 0] as [number, number],
    flow: 0.35,
    lastProgress: 0,
  });

  useEffect(() => {
    heroState.wake = () => invalidate();
    if (!lively) return;
    const target = motion.current.target;
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      target[0] = (event.clientX / window.innerWidth) * 2 - 1;
      target[1] = (event.clientY / window.innerHeight) * 2 - 1;
      invalidate();
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      heroState.wake = () => {};
      window.removeEventListener("pointermove", onPointer);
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
    const aspect = state.size.width / state.size.height;
    const progress = heroState.progress;
    let moving = false;

    // 1. The drawing-in: a point of light pulls a thread, which opens into the ribbon.
    if (m.clock < INTRO_SECONDS) {
      m.clock = Math.min(INTRO_SECONDS, m.clock + delta);
      moving = true;
    }
    const time = m.clock / INTRO_SECONDS;
    const draw = easeInOut(clamp01(time / 0.86)) * (1 + SWELL);
    u.uDraw.value = time >= 1 ? 2 : draw;
    u.uLit.value = 0.25 + 0.75 * smoothstep(0.5, 1, time);
    if (time >= 1 && !m.ended) {
      m.ended = true;
      onIntroEnd?.();
    }
    if (spark.current) {
      const visible = draw < 1 && time < 1;
      spark.current.visible = visible;
      if (visible) {
        const at = Math.min(SAMPLES - 1, Math.floor(draw * SAMPLES));
        spark.current.position.fromArray(ribbon.shape.points, at * 3);
        sparkMaterial.uniforms.uPower!.value = smoothstep(0, 0.06, time) * (1 - smoothstep(0.93, 1, draw));
      }
    }

    // 2. Leaning. On touch there is no hover, so scroll speed gives it its weight.
    if (lively) {
      const velocity = progress - m.lastProgress;
      const touch = state.gl.domElement.dataset.touch === "true";
      if (touch) m.target[1] = Math.max(-1, Math.min(1, velocity * 45));
      for (const axis of [0, 1] as const) {
        const force = (m.target[axis] - m.lean[axis]) * STIFFNESS - m.speed[axis] * DAMPING;
        m.speed[axis] += force * delta;
        m.lean[axis] += m.speed[axis] * delta;
        if (Math.abs(m.speed[axis]) > 0.002 || Math.abs(m.target[axis] - m.lean[axis]) > 0.002) moving = true;
      }
    }
    m.lastProgress = progress;
    lean.rotation.set(m.lean[1] * LEAN, m.lean[0] * LEAN, 0);
    light.current?.position.set(m.lean[0] * 4 - 1, 3 - m.lean[1] * 3, 5);

    // 3. The highlight runs along the metal as the light catches it, and with the pointer and scroll.
    const catching = smoothstep(0.55, 1, time);
    u.uFlow.value = m.flow + catching * 0.5 + m.lean[0] * 0.12 + progress * 0.5;
    u.uFlowStrength.value = catching;

    // 4. Composition, and the camera's way through the eye beside the crossing.
    const { scale, position, rotation } = compose(aspect);
    group.scale.setScalar(scale);
    group.position.set(position[0], position[1], 0);
    group.rotation.set(...rotation);
    group.updateMatrixWorld(true);
    passage.set(...PASSAGE).applyMatrix4(group.matrixWorld);

    const view = cameraAt(progress, scale, passage);
    state.camera.position.set(view.x, view.y, view.z);
    state.camera.rotation.set(0, 0, view.roll);

    if (moving) invalidate();
  });

  return (
    <>
      <directionalLight ref={light} intensity={2.2} color="#fff1dc" position={[-1, 3, 5]} />
      <group ref={placed}>
        <group ref={leaning}>
          <mesh geometry={ribbon.geometry} material={ribbon.material} frustumCulled={false} />
          <mesh ref={spark} material={sparkMaterial} visible={false} renderOrder={2}>
            <planeGeometry args={[0.9, 0.9]} />
          </mesh>
        </group>
      </group>
    </>
  );
}
