"use client";

import { createRoot, extend } from "@react-three/fiber";
import { useEffect, useRef, type ReactNode } from "react";
import { DirectionalLight, Group, Mesh, NeutralToneMapping, PlaneGeometry } from "three";
import { FOV } from "@/lib/ribbon/compose";

// Naming only what the scenes use keeps the rest of three out of the bundle,
// which <Canvas> cannot do because it registers the whole library.
extend({ DirectionalLight, Group, Mesh, PlaneGeometry });

type Props = {
  children: ReactNode;
  maxDpr: number;
  /** Draws nothing while false: canvas off screen. */
  active: boolean;
  onFail?: () => void;
  preserve?: boolean;
};

/** The page's one WebGL canvas. Draws only when a scene asks for a frame. */
export default function StageCanvas({ children, maxDpr, active, onFail, preserve = false }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const root = useRef<ReturnType<typeof createRoot> | null>(null);
  const latest = useRef({ children, maxDpr, active, onFail });

  useEffect(() => {
    latest.current = { children, maxDpr, active, onFail };
  });

  useEffect(() => {
    const parent = host.current;
    if (!parent) return;
    const canvas = document.createElement("canvas");
    canvas.dataset.touch = String(matchMedia("(pointer: coarse)").matches);
    canvas.style.cssText = "display:block;width:100%;height:100%";
    parent.append(canvas);

    let live = true;
    const created = createRoot(canvas);
    const fail = (event?: Event) => {
      event?.preventDefault();
      if (live) latest.current.onFail?.();
    };
    canvas.addEventListener("webglcontextlost", fail);

    const configure = async () => {
      const { maxDpr, active } = latest.current;
      await created.configure({
        gl: { antialias: true, alpha: true, powerPreference: "high-performance", toneMapping: NeutralToneMapping, preserveDrawingBuffer: preserve },
        dpr: Math.min(window.devicePixelRatio, maxDpr),
        frameloop: active ? "demand" : "never",
        camera: { fov: FOV, near: 0.01, far: 40, position: [0, 0, 6] },
        size: { width: parent.clientWidth, height: parent.clientHeight, top: 0, left: 0 },
      });
      if (live) created.render(latest.current.children);
    };
    let queue = configure().then(() => void (root.current = created), fail);
    const resize = new ResizeObserver(() => {
      queue = queue.then(() => (live ? configure() : undefined)).catch(fail);
    });
    resize.observe(parent);
    const refresh = () => {
      queue = queue.then(() => (live ? configure() : undefined)).catch(fail);
    };
    parent.addEventListener("stage:refresh", refresh);

    return () => {
      live = false;
      resize.disconnect();
      parent.removeEventListener("stage:refresh", refresh);
      canvas.removeEventListener("webglcontextlost", fail);
      root.current = null;
      created.unmount();
      canvas.remove();
    };
  }, [preserve]);

  useEffect(() => {
    host.current?.dispatchEvent(new Event("stage:refresh"));
  }, [children, maxDpr, active]);

  return <div ref={host} className="h-full w-full" />;
}
