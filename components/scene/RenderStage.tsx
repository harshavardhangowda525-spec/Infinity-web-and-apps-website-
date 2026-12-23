"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo } from "react";
import { Euler, PerspectiveCamera, Vector3 } from "three";
import { heroState } from "@/lib/heroState";
import { CAMERA_DISTANCE, compose, FOV, PASSAGE } from "@/lib/ribbon/compose";
import { lemniscate, sampleEvenly } from "@/lib/ribbon/curves";

const StageCanvas = dynamic(() => import("./StageCanvas"), { ssr: false });
const LoopScene = dynamic(() => import("./LoopScene").then((module) => module.LoopScene), { ssr: false });

declare global {
  interface Window {
    __setProgress?: (p: number) => void;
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

export function RenderStage() {
  useEffect(() => {
    window.__outline = outline;
    window.__setProgress = (p) => {
      heroState.progress = p;
      heroState.wake();
    };
  }, []);
  const scene = useMemo(() => <LoopScene intro={false} lively={false} />, []);
  return (
    <div className="fixed inset-0">
      {/* Only the scene belongs in the picture. */}
      <style>{"html, body { background: transparent !important } .site-header, footer, .thumb-bar, nextjs-portal { display: none !important }"}</style>
      <StageCanvas maxDpr={3} active preserve>
        {scene}
      </StageCanvas>
    </div>
  );
}
