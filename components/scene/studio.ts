import { BackSide, Color, Mesh, MeshBasicMaterial, PlaneGeometry, PMREMGenerator, Scene, SphereGeometry, type WebGLRenderer } from "three";

type Panel = { at: [number, number, number]; size: [number, number]; colour: string; power: number };

/** A dark photographic studio: one big soft window, thin strips for the metal to stretch, a warm floor bounce. */
const PANELS: Panel[] = [
  { at: [-5, 5, 4], size: [5, 3], colour: "#fff3e0", power: 7 },
  { at: [5, 2.5, 5], size: [0.7, 7], colour: "#dfe6ff", power: 9 },
  { at: [-6, -1, -2], size: [0.6, 7], colour: "#ffffff", power: 8 },
  { at: [1.5, 6, -4], size: [7, 0.8], colour: "#fff8ee", power: 9 },
  { at: [2, -6, 1], size: [6, 2], colour: "#ffb95a", power: 1.4 },
  { at: [-2.5, -3.5, 6], size: [1.6, 3.2], colour: "#cfd8f5", power: 4 },
  { at: [3, -3, 6], size: [0.5, 4], colour: "#ffffff", power: 5 },
  { at: [0, 0.5, 8], size: [2.2, 0.8], colour: "#ffffff", power: 3 },
];

export function createStudio(renderer: WebGLRenderer) {
  const scene = new Scene();
  const plane = new PlaneGeometry(1, 1);
  const sphere = new SphereGeometry(20, 16, 12);
  const materials: MeshBasicMaterial[] = [];
  const paint = (colour: string, power = 1) => {
    const material = new MeshBasicMaterial({ color: new Color(colour).multiplyScalar(power) });
    materials.push(material);
    return material;
  };
  const room = paint("#0d1020", 1);
  room.side = BackSide;
  scene.add(new Mesh(sphere, room));
  for (const { at, size, colour, power } of PANELS) {
    const panel = new Mesh(plane, paint(colour, power));
    panel.position.set(...at);
    panel.scale.set(size[0], size[1], 1);
    panel.lookAt(0, 0, 0);
    scene.add(panel);
  }
  const generator = new PMREMGenerator(renderer);
  const target = generator.fromScene(scene, 0.015, 0.1, 50);
  generator.dispose();
  plane.dispose();
  sphere.dispose();
  materials.forEach((material) => material.dispose());
  return target;
}
