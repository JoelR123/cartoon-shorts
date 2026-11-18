// BartCastLook: look-dev sandbox for the Kandahar Giant cast cards (2002 soldiers, officer, 2016 host, the giant).
// Plain ground + sky, simple lights, NO post chain: it shows the drawings exactly as cast.ts paints them.
// Frame i renders VIEWS[i] (clamped):
//   node scripts/stills.mjs src/index.ts BartCastLook out/giant_cast/look_ 0,1,2,3,4,5,6,7,8,9 1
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

const B = (x: number, arms: string, expr: string, extra: Partial<Who> = {}): Who => ({ id: "BART", x, arms, expr, ...extra });
const G = (x: number, arms: string, expr: string, extra: Partial<Who> = {}): Who => ({ id: "GENT", x, arms, expr, ...extra });
const D = (x: number, arms: string, expr: string, extra: Partial<Who> = {}): Who => ({ id: "DRIVER", x, arms, expr, ...extra });
const T = (x: number, arms: string, expr: string, extra: Partial<Who> = {}): Who => ({ id: "DETECTIVE", x, arms, expr, ...extra });
const C = (x: number, arms: string, expr: string, extra: Partial<Who> = {}): Who => ({ id: "CLERK", x, arms, expr, ...extra });
const A = (x: number, arms: string, expr: string, extra: Partial<Who> = {}): Who => ({ id: "AGENT", x, arms, expr, ...extra });
const P = (v: number, x: number, arms: string, expr: string, extra: Partial<Who> = {}): Who => ({ id: "PASSENGER", variant: v, x, arms, expr, ...extra });
const WIDE = { cam: [0, 1.15, 6.2] as V3, look: [0, 0.95, 0] as V3, fov: 40 };
const CLOSE = { cam: [0, 1.4, 2.7] as V3, look: [0, 1.3, 0] as V3, fov: 32 };
const VIEWS: View[] = [
  { ...WIDE, who: [B(-2.4, "rifle", "neutral"), B(-0.8, "tipHat", "smug"), B(0.8, "bow", "polite"), B(2.4, "aim", "determined")] },
  { ...WIDE, who: [B(-2.4, "refuse", "scared"), B(-0.8, "point", "angry"), B(0.8, "down", "laugh", { talk: true }), B(2.4, "handsUp", "shock")] },
  { ...WIDE, who: [G(-2.4, "cane", "innocent"), G(-0.8, "tipHat", "polite"), G(0.8, "bow", "smug"), G(2.4, "point", "cocky")] },
  { ...WIDE, who: [D(-2.4, "reins", "neutral"), D(-0.8, "whipCrack", "angry"), D(0.8, "refuse", "scared"), D(2.4, "down", "laugh", { talk: true })] },
  { ...WIDE, who: [T(-2.4, "magnify", "determined"), T(-0.8, "inspect", "suspicious"), T(0.8, "point", "angry"), T(2.4, "down", "neutral")] },
  { ...WIDE, who: [C(-2.4, "ledger", "neutral"), C(-0.8, "folded", "scared"), A(0.8, "shakeFist", "angry"), A(2.4, "point", "furious")] },
  { ...WIDE, who: [P(0, -2.4, "fan", "neutral"), P(0, -0.8, "handsUp", "scared"), P(1, 0.8, "clutch", "scared"), P(1, 2.4, "refuse", "shock")] },
  { ...CLOSE, who: [B(-0.6, "down", "shock"), B(0.6, "down", "smug")] },
  { ...CLOSE, who: [B(-0.6, "down", "angry"), B(0.6, "down", "awe")] },
  { ...CLOSE, who: [G(-0.6, "down", "innocent"), T(0.6, "down", "determined")] },
  { ...CLOSE, who: [D(-0.6, "down", "angry"), A(0.6, "down", "furious")] },
  { ...CLOSE, who: [P(0, -0.6, "down", "shock"), P(1, 0.6, "down", "scared")] },
  { ...CLOSE, who: [C(-0.6, "down", "laugh"), B(0.6, "down", "laugh", { talk: true })] },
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

