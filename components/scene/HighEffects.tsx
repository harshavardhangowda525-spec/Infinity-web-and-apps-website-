"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo } from "react";
import { DepthTexture, HalfFloatType, NoBlending, ShaderMaterial, Vector2, WebGLRenderTarget, type PerspectiveCamera } from "three";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";
import { journey } from "@/lib/journey";
import { smoothstep } from "@/lib/ribbon/compose";

const vertexShader = /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

/**
 * High tier only: a restrained bloom on the lit edge, and depth of field as
 * the camera nears the metal. Written by hand because the page backdrop shows
 * through this canvas, so transparency has to survive every pass.
 */
export function HighEffects() {
  const { gl, size, viewport, invalidate } = useThree();

  const pass = useMemo(() => {
    const scene = new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples: 4 });
    scene.depthTexture = new DepthTexture(1, 1);
    const small = () => new WebGLRenderTarget(1, 1, { type: HalfFloatType, depthBuffer: false });
    const make = (fragmentShader: string, uniforms: ShaderMaterial["uniforms"], toneMapped = false) =>
      new ShaderMaterial({ vertexShader, fragmentShader, uniforms, blending: NoBlending, depthTest: false, depthWrite: false, toneMapped });
    const blur = make(
      /* glsl */ `varying vec2 vUv; uniform sampler2D uMap; uniform vec2 uStep; uniform float uThreshold;
      vec3 tap(vec2 o, float w) { vec3 c = texture2D(uMap, vUv + o * uStep).rgb;
        return min(max(c - uThreshold, 0.0), 6.0) * w; }
      void main() { vec3 c = tap(vec2(0.0), 0.196);
        c += tap(vec2(1.41), 0.175) + tap(vec2(-1.41), 0.175) + tap(vec2(3.29), 0.121) + tap(vec2(-3.29), 0.121);
        c += tap(vec2(5.18), 0.065) + tap(vec2(-5.18), 0.065) + tap(vec2(7.06), 0.041) + tap(vec2(-7.06), 0.041);
        gl_FragColor = vec4(c, 1.0); }`,
      { uMap: { value: null }, uStep: { value: new Vector2() }, uThreshold: { value: 0 } },
    );
    const finish = make(
      /* glsl */ `varying vec2 vUv; uniform sampler2D uMap; uniform sampler2D uDepth; uniform sampler2D uBloom;
      uniform float uBloomPower; uniform float uFocus; uniform float uAperture; uniform vec2 uClip; uniform float uAspect;
      float circle(vec2 at) {
        float z = texture2D(uDepth, at).x;
        if (z >= 1.0) return 0.0;
        float d = uClip.x * uClip.y / (uClip.y - z * (uClip.y - uClip.x));
        return min(abs(1.0 / d - 1.0 / uFocus) * uAperture, 0.02);
      }
      void main() {
        vec4 c = texture2D(uMap, vUv);
        if (uAperture > 0.0) {
          float weight = 1.0;
          for (int i = 1; i < 40; i++) {
            float r = sqrt(float(i) / 40.0) * 0.02;
            float a = float(i) * 2.39996;
            vec2 at = vUv + vec2(cos(a) / uAspect, sin(a)) * r;
            float w = smoothstep(r - 0.0015, r + 0.0015, circle(at));
            c += texture2D(uMap, at) * w;
            weight += w;
          }
          c /= weight;
        }
        float alpha = clamp(c.a, 0.0, 1.0);
        gl_FragColor = vec4(alpha > 0.0 ? c.rgb / alpha : vec3(0.0), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        vec3 glow = texture2D(uBloom, vUv).rgb * uBloomPower;
        gl_FragColor = vec4(gl_FragColor.rgb * alpha + glow, alpha);
      }`,
      {
        uMap: { value: scene.texture },
        uDepth: { value: scene.depthTexture },
        uBloom: { value: null },
        uBloomPower: { value: 0 },
        uFocus: { value: 6 },
        uAperture: { value: 0 },
        uClip: { value: new Vector2(0.01, 40) },
        uAspect: { value: 1 },
      },
      true,
    );
    return { scene, a: small(), b: small(), blur, finish, quad: new FullScreenQuad() };
  }, []);

  useLayoutEffect(() => {
    const w = Math.round(size.width * viewport.dpr);
    const h = Math.round(size.height * viewport.dpr);
    pass.scene.setSize(w, h);
    pass.a.setSize(w >> 2, h >> 2);
    pass.b.setSize(w >> 2, h >> 2);
    invalidate();
  }, [pass, size, viewport.dpr, invalidate]);

  useEffect(
    () => () => {
      pass.scene.depthTexture?.dispose();
      [pass.scene, pass.a, pass.b, pass.blur, pass.finish, pass.quad].forEach((item) => item.dispose());
    },
    [pass],
  );

  useFrame(({ scene, camera }) => {
    const { blur, finish, quad, a, b } = pass;
    const draw = (material: ShaderMaterial, target: WebGLRenderTarget | null) => {
      quad.material = material;
      gl.setRenderTarget(target);
      quad.render(gl);
    };
    gl.setRenderTarget(pass.scene);
    gl.clear();
    gl.render(scene, camera);

    const run = (map: WebGLRenderTarget, to: WebGLRenderTarget, x: number, y: number, threshold: number) => {
      blur.uniforms.uMap!.value = map.texture;
      blur.uniforms.uStep!.value.set(x / a.width, y / a.height);
      blur.uniforms.uThreshold!.value = threshold;
      draw(blur, to);
    };
    run(pass.scene, a, 1, 0, 1.1);
    run(a, b, 0, 1, 0);
    run(b, a, 2.4, 0, 0);
    run(a, b, 0, 2.4, 0);

    const p = journey.hero;
    const f = finish.uniforms;
    const lens = camera as PerspectiveCamera;
    f.uBloom!.value = b.texture;
    f.uBloomPower!.value = 0.16 * Math.max(1 - smoothstep(0.4, 0.7, p), journey.open);
    f.uAperture!.value = 0.022 * smoothstep(0.2, 0.55, p) * (1 - smoothstep(0.78, 0.82, p));
    f.uFocus!.value = Math.max(0.6, lens.position.z);
    f.uAspect!.value = lens.aspect;
    draw(finish, null);
  }, 1);

  return null;
}
