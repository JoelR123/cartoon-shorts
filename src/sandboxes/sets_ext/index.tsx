// Sandbox: SetViewer for the 7 exterior sets. Each frame is one entry of VIEWS (set, camera, shot, shot time).
// Light here is a local stand-in for the lighting agent's presets: one directional key (sun / moon) with shadows,
// the shade.ts two-tone uniforms, fog from the set's env hint, then ink -> bloom -> NEUTRAL tone map (template order).
// Grey placeholder cards (1.75 m) stand at every mark ending in "Mark" to check scale.
import React, { useMemo } from "react";
import * as THREE from "three";
import { Composition, registerRoot, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, noInkFallback, NOINK } from "../../videos/bridge/ink";
import { TONE, untone } from "../../videos/bridge/shade";
import type { SetBuild, SetBuilder, V3 } from "../../videos/mincemeat/contract";
import { build as london } from "../../videos/mincemeat/sets/london";
import { build as sea } from "../../videos/mincemeat/sets/sea";
import { build as beach } from "../../videos/mincemeat/sets/beach";
import { build as park } from "../../videos/mincemeat/sets/park";
import { build as greece } from "../../videos/mincemeat/sets/greece";
import { build as sicily } from "../../videos/mincemeat/sets/sicily";
import { build as cemetery } from "../../videos/mincemeat/sets/cemetery";
import { triCount } from "../../videos/mincemeat/sets/_exterior_kit";

type C3 = [number, number, number];
type L = { dir: V3; lit: C3; shade: C3; lift: C3; term: number; sat: number; bounce?: C3 };
const SETS: Record<string, { b: SetBuilder; l: L }> = {
  london: { b: london, l: { dir: [-0.35, 0.8, 0.45], lit: [0.44, 0.54, 0.98], shade: [0.15, 0.18, 0.42], lift: [0.03, 0.04, 0.1], term: 0.25, sat: 1.1 } },
  sea: { b: sea, l: { dir: [-0.5, 0.55, -0.65], lit: [0.62, 0.75, 1.15], shade: [0.16, 0.2, 0.44], lift: [0.02, 0.04, 0.12], term: 0.2, sat: 1.1 } },
  beach: { b: beach, l: { dir: [0.35, 0.16, -0.92], lit: [1.6, 0.95, 0.55], shade: [0.34, 0.3, 0.56], lift: [0.05, 0.04, 0.12], term: 0.12, sat: 1.1, bounce: [0.05, 0.02, 0] } },
  park: { b: park, l: { dir: [0.55, 0.75, 0.35], lit: [1.58, 1.5, 1.33], shade: [0.3, 0.29, 0.36], lift: [0.05, 0.06, 0.11], term: 0.2, sat: 1.08 } },
  greece: { b: greece, l: { dir: [0.5, 0.78, 0.38], lit: [1.7, 1.6, 1.42], shade: [0.34, 0.36, 0.54], lift: [0.05, 0.06, 0.14], term: 0.18, sat: 1.1 } },
  sicily: { b: sicily, l: { dir: [-0.62, 0.22, -0.75], lit: [1.6, 1.05, 0.6], shade: [0.26, 0.25, 0.48], lift: [0.04, 0.05, 0.14], term: 0.1, sat: 1.1, bounce: [0.04, 0.02, 0] } },
  cemetery: { b: cemetery, l: { dir: [-0.25, 0.12, -0.96], lit: [1.6, 0.78, 0.45], shade: [0.26, 0.2, 0.44], lift: [0.05, 0.04, 0.14], term: 0.1, sat: 1.1, bounce: [0.05, 0.02, 0.0] } },
};
type View = { set: string; shot: number; t: number; cam?: string; pos?: V3; look?: V3; fov?: number };
// camera keys read from the set's marks: cam<k> + cam<k>Look
const VIEWS: View[] = [
  { set: "london", shot: 9, t: 0.0, cam: "cam9" }, { set: "london", shot: 9, t: 1.5, cam: "cam9End" }, { set: "london", shot: 9, t: 1, pos: [6, 2.2, 5.5], look: [0, 2.2, -2.5], fov: 50 },
  { set: "sea", shot: 3, t: 0.3, cam: "cam3" }, { set: "sea", shot: 21, t: 0.2, cam: "cam21" }, { set: "sea", shot: 21, t: 0.6, cam: "cam21" }, { set: "sea", shot: 21, t: 1.1, cam: "cam21End" },
  { set: "sea", shot: 22, t: 0.2, cam: "cam22" }, { set: "sea", shot: 22, t: 1.6, cam: "cam22End" },
  { set: "beach", shot: 23, t: 0.2, cam: "cam23" }, { set: "beach", shot: 23, t: 1.4, cam: "cam23End" }, { set: "beach", shot: 24, t: 0.5, cam: "cam24" },
  { set: "park", shot: 30, t: 0.5, cam: "cam30" }, { set: "park", shot: 31, t: 0.5, cam: "cam31" }, { set: "park", shot: 30, t: 0.5, pos: [-9, 4, 9], look: [0, 1, -2], fov: 50 },
  { set: "greece", shot: 32, t: 0.0, cam: "cam32" }, { set: "greece", shot: 32, t: 1.5, cam: "cam32End" }, { set: "greece", shot: 32, t: 0.8, pos: [3.5, 1.3, 3], look: [0, 1.4, -6], fov: 45 },
  { set: "sicily", shot: 33, t: 0.0, cam: "cam33" }, { set: "sicily", shot: 33, t: 2.0, cam: "cam33End" }, { set: "sicily", shot: 33, t: 1.2, pos: [8, 2.5, 6], look: [0, 1, -8], fov: 50 },
  { set: "cemetery", shot: 34, t: 0.3, cam: "cam34" }, { set: "cemetery", shot: 35, t: 0.5, cam: "cam35" }, { set: "cemetery", shot: 34, t: 1, pos: [6, 3, 8], look: [0, 1, -2], fov: 50 },
];
const built = new Map<string, SetBuild>();
const getSet = (id: string) => {
  let s = built.get(id);
  if (!s) { s = SETS[id].b(); built.set(id, s); console.log(`[sets_ext] ${id}: ${triCount(s.root)} tris`); }
  return s;
};
const cardTex = (() => {
  let t: THREE.CanvasTexture | null = null;
  return () => {
    if (t) return t;
    const c = document.createElement("canvas"); c.width = 200; c.height = 700;
    const g = c.getContext("2d")!;
    g.fillStyle = "#3a3f55"; g.fillRect(60, 200, 80, 300); g.fillRect(66, 500, 20, 196); g.fillRect(114, 500, 20, 196);
    g.fillStyle = "#ffffff"; g.strokeStyle = "#241726"; g.lineWidth = 8; g.beginPath(); g.ellipse(100, 110, 88, 95, 0, 0, 7); g.fill(); g.stroke();
    t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
})();
const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass, setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};

const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const v = VIEWS[Math.min(f, VIEWS.length - 1)];
  const S = getSet(v.set), L = SETS[v.set].l;
  const rig = useMemo(() => {
    const g = new THREE.Group();
    const sun = new THREE.DirectionalLight("#ffffff", 2.5); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
    sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
    const hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 0.5);
    g.add(sun, sun.target, hemi);
    const cards: THREE.Mesh[] = [];
    for (let i = 0; i < 8; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 1.75).translate(0, 0.875, 0), new THREE.MeshBasicMaterial({ map: cardTex(), transparent: true, alphaTest: 0.5 }));
      m.layers.set(NOINK); cards.push(m); g.add(m);
    }
    return { g, sun, cards };
  }, []);
  const fx = useMemo(() => ({ ink: new InkPass(scene, cam), bloom: makeBloom(), tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }) }), [scene, cam]);
  // camera
  const m = S.marks;
  const pos = v.pos ?? m[v.cam!] ?? [0, 2, 10], look = v.look ?? m[v.cam! + "Look"] ?? [0, 1, 0];
  cam.position.set(...pos); cam.up.set(0, 1, 0); cam.lookAt(...look); cam.fov = v.fov ?? 42; cam.near = 0.1; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  cam.layers.enable(NOINK);
  // light
  const focus = new THREE.Vector3(...look), dir = new THREE.Vector3(...L.dir).normalize();
  rig.sun.position.copy(focus).addScaledVector(dir, 150); rig.sun.target.position.copy(focus);
  const sc = rig.sun.shadow.camera, R = THREE.MathUtils.clamp(cam.position.distanceTo(focus) * 1.3 + 8, 12, 70);
  sc.left = -R; sc.right = R; sc.top = R; sc.bottom = -R; sc.near = 10; sc.far = 400; sc.updateProjectionMatrix();
  TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
  TONE.uLambert.value = 0.35; TONE.uSideK.value = 0.84; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...(L.bounce ?? [0, 0, 0])); TONE.uSat.value = L.sat;
  const fog = S.env?.fog;
  scene.fog = fog ? new THREE.Fog(untone(fog[0]), fog[1], fog[2]) : null;
  scene.background = new THREE.Color(0, 0, 0);
  // set animation
  S.update?.(Math.round(v.t * 30) + 1000, v.t, v.shot);
  // placeholder actors
  const actorMarks = Object.entries(m).filter(([k]) => k.endsWith("Mark"));
  rig.cards.forEach((c, i) => {
    const e = actorMarks[i];
    c.visible = !!e;
    if (e) { c.position.set(...e[1]); c.rotation.set(0, Math.atan2(cam.position.x - e[1][0], cam.position.z - e[1][2]), 0); }
  });
  noInkFallback(S.root);
  const post = useMemo(() => (
    <EffectComposer multisampling={4}>
      <primitive object={fx.ink} dispose={null} />
      <primitive object={fx.bloom} dispose={null} />
      <primitive object={fx.tone} dispose={null} />
    </EffectComposer>
  ), [fx]);
  return (
    <>
      <primitive object={S.root} dispose={null} />
      <primitive object={rig.g} dispose={null} />
      {post}
    </>
  );
};

const SetViewer: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <ThreeCanvas key={VIEWS[Math.min(f, VIEWS.length - 1)].set} width={1080} height={1920} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 42, near: 0.1, far: 1500 }}>
      <Inner />
    </ThreeCanvas>
  );
};

const Root: React.FC = () => <Composition id="SetViewer" component={SetViewer} durationInFrames={VIEWS.length} fps={30} width={1080} height={1920} />;
registerRoot(Root);
