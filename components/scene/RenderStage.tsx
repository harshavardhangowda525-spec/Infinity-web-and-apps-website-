"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo } from "react";
import { Euler, PerspectiveCamera, Vector3 } from "three";
import type { FilmName } from "./FilmScene";
import { journey } from "@/lib/journey";
import { CAMERA_DISTANCE, compose, FOV, PASSAGE } from "@/lib/ribbon/compose";
import { lemniscate, sampleEvenly } from "@/lib/ribbon/curves";

const StageCanvas = dynamic(() => import("./StageCanvas"), { ssr: false });
const JourneyScene = dynamic(() => import("./JourneyScene").then((module) => module.JourneyScene), { ssr: false });
const FilmScene = dynamic(() => import("./FilmScene").then((module) => module.FilmScene), { ssr: false });

declare global {
  interface Window {
    __setProgress?: (p: number) => void;
    /** Averages a few moments between two points of the scroll into one frame with motion blur. PNG, base64. */
    __frame?: (from: number, to: number, moments: number) => Promise<string>;
    /** The loop's centre line and the fly-through point, in pixels of this viewport. */
    __outline?: () => { path: string; passage: [number, number] };
  }
}

function outline() {
  const { innerWidth: w, innerHeight: h } = window;
  const camera = new PerspectiveCamera(FOV, w / h, 0.01, 40);
  camera.position.z = CAMERA_DISTANCE;
  camera.updateMatrixWorld();
  const { scale, position, rotation } = compose(w / h);
  const euler = new Euler(...rotation);
  const project = (p: [number, number, number]): [number, number] => {
    const v = new Vector3(...p).multiplyScalar(scale).applyEuler(euler);
    v.x += position[0];
    v.y += position[1];
    v.project(camera);
    return [((v.x + 1) / 2) * w, ((1 - v.y) / 2) * h];
  };
  const points = sampleEvenly(lemniscate, 120).map((p) => project(p).map((n) => n.toFixed(1)).join(" "));
  return { path: `M${points.join("L")}Z`, passage: project(PASSAGE) };
}

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

export function RenderStage({ scene }: { scene: "hero" | "make" | "shape" | "contact" | FilmName }) {
  useEffect(() => {
    const set = (p: number) => {
      if (scene === "hero") journey.hero = p;
      else if (scene === "contact") journey.open = p;
      else journey.make = p;
      journey.wake();
    };
    window.__outline = outline;
    window.__setProgress = set;
    window.__frame = async (from, to, moments) => {
      const source = document.querySelector("canvas")!;
      const { width, height } = source;
      const flat = new OffscreenCanvas(width, height);
      const pen = flat.getContext("2d", { willReadFrequently: true })!;
      const sum = new Float32Array(width * height * 4);
      for (let i = 0; i < moments; i++) {
        set(from + ((to - from) * (i + 0.5)) / moments);
        await nextFrame();
        pen.clearRect(0, 0, width, height);
        pen.drawImage(source, 0, 0);
        const { data } = pen.getImageData(0, 0, width, height);
        for (let k = 0; k < sum.length; k += 4) {
          const a = data[k + 3]!;
          sum[k]! += data[k]! * a;
          sum[k + 1]! += data[k + 1]! * a;
          sum[k + 2]! += data[k + 2]! * a;
          sum[k + 3]! += a;
        }
      }
      const out = pen.createImageData(width, height);
      for (let k = 0; k < sum.length; k += 4) {
        const a = sum[k + 3]!;
        if (a === 0) continue;
        out.data[k] = sum[k]! / a;
        out.data[k + 1] = sum[k + 1]! / a;
        out.data[k + 2] = sum[k + 2]! / a;
        out.data[k + 3] = a / moments;
      }
      pen.putImageData(out, 0, 0);
      const bytes = new Uint8Array(await (await flat.convertToBlob({ type: "image/png" })).arrayBuffer());
      let text = "";
      for (let k = 0; k < bytes.length; k += 32768) text += String.fromCharCode(...bytes.subarray(k, k + 32768));
      return btoa(text);
    };
  }, [scene]);
  const content = useMemo(
    () =>
      scene === "hero" || scene === "make" || scene === "shape" || scene === "contact" ? (
        <JourneyScene intro={false} lively={false} only={scene} />
      ) : (
        <FilmScene name={scene} />
      ),
    [scene],
  );
  return (
    <div className="fixed inset-0">
      {/* Only the scene belongs in the picture. */}
      <style>
        {"html, body { background: transparent !important } .site-header, footer, .thumb-bar, nextjs-portal { display: none !important }"}
      </style>
      {/* Stands in for the form, so the ribbon opens to its size. */}
      {scene === "contact" && <div id="contact-card" className="absolute inset-x-[var(--x)] inset-y-[var(--y)]" />}
      <StageCanvas maxDpr={3} active preserve>
        {content}
      </StageCanvas>
    </div>
  );
}
