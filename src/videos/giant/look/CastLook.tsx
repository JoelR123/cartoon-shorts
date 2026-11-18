// GiantCastLook: look-dev sandbox for the Kandahar Giant cast cards (2002 soldiers, officer, 2016 host, the giant).
// Plain ground + sky, simple lights, NO post chain: it shows the drawings exactly as cast.ts paints them.
// Frame i renders VIEWS[i] (clamped):
//   node scripts/stills.mjs src/index.ts GiantCastLook out/giant_cast/look_ 0,1,2,3,4,5,6,7,8,9 1
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { CAST, NOINK } from "../cast";
import type { CastActor, CastId } from "../contract";

type V3 = [number, number, number];
type Who = { id: CastId; variant?: number; x: number; scale?: number; arms?: string; expr?: string; facing?: "front" | "left" | "right"; talk?: boolean; lying?: boolean };
type View = { cam: V3; look: V3; fov: number; who: Who[] };

const S = (variant: number, x: number, extra: Partial<Who> = {}): Who => ({ id: "SOLDIER", variant, x, ...extra });
const O = (variant: number, x: number, extra: Partial<Who> = {}): Who => ({ id: "OFFICER", variant, x, ...extra });
const VIEWS: View[] = [
  { cam: [0, 1.15, 4.7], look: [0, 0.95, 0], fov: 40, who: [S(0, -1.6), S(1, 0), S(2, 1.6)] },
  { cam: [0, 1.15, 4.7], look: [0, 0.95, 0], fov: 40, who: [S(3, -1.6), S(4, 0), S(5, 1.6)] },
  { cam: [0, 1.15, 5.8], look: [0, 0.95, 0], fov: 40, who: [O(0, -2.3), O(1, -0.77), O(2, 0.77), O(3, 2.3)] },
  { cam: [0, 1.15, 4.7], look: [0, 0.95, 0], fov: 40, who: [{ id: "HOST", x: -1.6 }, { id: "HOST", x: 0, arms: "down", expr: "excited" }, { id: "HOST", x: 1.6, arms: "hips", expr: "grin" }] },
  { cam: [0.5, 2.3, 11], look: [0.5, 1.9, 0], fov: 40, who: [{ id: "GIANT", x: -1.6, scale: 2.1 }, S(1, 1.7), { id: "HOST", x: 3.4 }, O(0, 5)] },
  { cam: [0, 3.4, 4.2], look: [0, 3.25, 0], fov: 32, who: [{ id: "GIANT", x: 0, scale: 2.1 }] },
  { cam: [0, 1.7, 5.4], look: [0, 1.6, 0], fov: 40, who: [{ id: "GIANT", x: 0, scale: 2.1 }] },
  { cam: [0, 1.25, 2.5], look: [0, 1.15, 0], fov: 32, who: [S(1, -0.55), S(5, 0.55)] },
  { cam: [0, 1.25, 2.5], look: [0, 1.15, 0], fov: 32, who: [S(0, -0.55), S(3, 0.55)] },
  { cam: [0, 1.3, 2.7], look: [0, 1.2, 0], fov: 32, who: [O(3, -0.7), { id: "HOST", x: 0.7 }] },
  { cam: [0, 1.25, 2.5], look: [0, 1.15, 0], fov: 32, who: [S(2, -0.55), S(4, 0.55)] },
  { cam: [0, 3.0, 8], look: [0, 2.3, 0], fov: 40, who: [{ id: "GIANT", x: 0, scale: 2.1, arms: "armsOut" }, { id: "GIANT", x: -4, scale: 2.1, arms: "point", expr: "angry" }] },
  { cam: [0.95, 1.5, 1.7], look: [0.95, 1.5, 0], fov: 30, who: [{ id: "GIANT", x: 0, scale: 2.1 }] },
  { cam: [0, 1.5, 3.3], look: [0, 1.4, 0], fov: 32, who: [{ id: "HOST", x: -0.6, expr: "excited", arms: "down" }, S(4, 0.6, { expr: "smile", talk: true })] },
  { cam: [0, 12, 3], look: [0, 0, 0], fov: 40, who: [{ id: "GIANT", x: -2, scale: 2.1, lying: true }, S(1, 3, { lying: true })] },
];

const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const actors = useMemo(() => VIEWS.map((v) => v.who.map((w) => ({ w, a: CAST.make(w.id, w.variant ?? 0) as CastActor }))), []);
  const root = useMemo(() => {
    const g = new THREE.Group();
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshLambertMaterial({ color: "#c2ae82" }));
    ground.rotation.x = -Math.PI / 2;
    const hemi = new THREE.HemisphereLight("#fff4e0", "#a89468", 1.35);
    const key = new THREE.DirectionalLight("#fff0d8", 1.6);
    key.position.set(-5, 9, 8);
    g.add(ground, hemi, key);
    for (const row of actors) for (const { a } of row) g.add(a.object);
    return g;
  }, [actors]);
  const i = Math.min(f, VIEWS.length - 1), V = VIEWS[i];
  const cam = camera as THREE.PerspectiveCamera;
  cam.position.set(...V.cam); cam.up.set(0, 1, 0); cam.lookAt(...V.look); cam.fov = V.fov; cam.near = 0.05; cam.far = 500;
  cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
  scene.background = new THREE.Color("#a9c1d3");
  actors.forEach((row, k) => row.forEach(({ w, a }) => {
    a.object.visible = k === i;
    if (k !== i) return;
    a.object.position.set(w.x, 0, 0); a.object.scale.setScalar(w.scale ?? 1);
    a.pose({ facing: w.facing ?? "front", arms: w.arms, expr: w.expr, talk: w.talk, lying: w.lying, lie: "top" } as never, f, cam);
  }));
  return <primitive object={root} dispose={null} />;
};

export const CastLook: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <ThreeCanvas width={1920} height={1080} gl={{ antialias: true, toneMapping: THREE.NoToneMapping }} camera={{ fov: 40, near: 0.05, far: 500 }}>
      <Inner />
    </ThreeCanvas>
  </AbsoluteFill>
);
