// STUB (lead) - the chars agent replaces this with the real instanced cobra crowds. Keep the exported API:
//   const s = makeSwarm();  scene.add(s.object);  s.update(specs, f, t, camera, M)  every frame (specs undefined = hide)
import * as THREE from "three";
import type { SwarmSpec, MarkFn } from "./story";

export type SwarmApi = {
  object: THREE.Object3D;
  update(specs: SwarmSpec[] | undefined, f: number, t: number, camera: THREE.Camera, M: MarkFn): void;
};

export const makeSwarm = (): SwarmApi => {
  const object = new THREE.Group();
  object.name = "swarm";
  return { object, update(specs) { object.visible = !!specs?.length; } };
};
