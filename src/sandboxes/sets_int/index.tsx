// INTERIOR SETS sandbox: "SetViewer" shows every interior set from the SPEC shot angles (one view per frame), with a
// simple warm key (directional, shadowed) + cool fill via the two-tone uniforms + hemisphere, the template ink pass,
// bloom and NEUTRAL tone mapping. White stand-in cards (1.75 m) mark actor positions for scale.
// Render: node scripts/stills.mjs src/sandboxes/sets_int/index.tsx SetViewer out/sets_int/v_ 0,1,2 0.5
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, NOINK, noInkFallback } from "../../videos/bridge/ink";
import { TONE } from "../../videos/bridge/shade";
import type { SetBuild, SetBuilder, V3 } from "../../videos/mincemeat/contract";
import { build as morgue } from "../../videos/mincemeat/sets/morgue";
import { build as office } from "../../videos/mincemeat/sets/office";
import { build as desk } from "../../videos/mincemeat/sets/desk";
import { build as warroom } from "../../videos/mincemeat/sets/warroom";
import { build as enemyhq } from "../../videos/mincemeat/sets/enemyhq";
import { build as spainoffice } from "../../videos/mincemeat/sets/spainoffice";
import { build as lab } from "../../videos/mincemeat/sets/lab";
import { triCount } from "../../videos/mincemeat/sets/_interior_kit";

type SetKey = "morgue" | "office" | "desk" | "warroom" | "enemyhq" | "spainoffice" | "lab";
const BUILDERS: Record<SetKey, SetBuilder> = { morgue, office, desk, warroom, enemyhq, spainoffice, lab };
type C3 = [number, number, number];
type Mood = { lit: C3; shade: C3; lift: C3; key: string; bg: string; term?: number };
const MOODS: Record<SetKey, Mood> = {
  morgue: { lit: [1.05, 1.32, 1.3], shade: [0.3, 0.42, 0.56], lift: [0.03, 0.07, 0.1], key: "#dffcff", bg: "#20363c" },
  office: { lit: [1.6, 1.36, 1.02], shade: [0.42, 0.42, 0.56], lift: [0.05, 0.05, 0.08], key: "#ffe2b0", bg: "#3a2a20" },
  desk: { lit: [1.6, 1.38, 1.04], shade: [0.42, 0.42, 0.56], lift: [0.05, 0.05, 0.08], key: "#ffe2b0", bg: "#3a2a20" },
  warroom: { lit: [1.55, 1.36, 1.05], shade: [0.38, 0.42, 0.56], lift: [0.05, 0.06, 0.08], key: "#ffe2b0", bg: "#2a3028" },
  enemyhq: { lit: [1.7, 0.86, 0.5], shade: [0.24, 0.2, 0.32], lift: [0.05, 0.02, 0.05], key: "#ff9a5a", bg: "#1d1214" },
  spainoffice: { lit: [1.75, 1.58, 1.28], shade: [0.5, 0.48, 0.62], lift: [0.06, 0.06, 0.09], key: "#fff0d0", bg: "#e8d8b8" },
  lab: { lit: [1.5, 1.48, 1.4], shade: [0.44, 0.5, 0.6], lift: [0.05, 0.06, 0.08], key: "#f4f8ff", bg: "#cfd6d2" },
};
type View = { set: SetKey; shot: number; t: number; cam: string; fov?: number; up?: V3; pos?: V3; look?: V3; actors?: string[]; flat?: string[] };
// one view per frame (camera hints come from the set marks: cam<cam>Pos / cam<cam>Look)
export const VIEWS: View[] = [
  { set: "morgue", shot: 1, t: 0, cam: "1", actors: ["hero1", "asst1"], flat: ["martin"] },
  { set: "morgue", shot: 2, t: 0, cam: "2", fov: 40, flat: ["martin"] },
  { set: "morgue", shot: 10, t: 0.9, cam: "10" },
  { set: "morgue", shot: 11, t: 0.5, cam: "11", actors: ["hero11"] },
  { set: "morgue", shot: 18, t: 1, cam: "18", fov: 34, flat: ["martin"] },
  { set: "office", shot: 6, t: 0, cam: "6", actors: ["hero6", "boss"] },
  { set: "office", shot: 7, t: 0, cam: "7", actors: ["boss"] },
  { set: "office", shot: 8, t: 0, cam: "8", actors: ["boss", "hero8"] },
  { set: "office", shot: 20, t: 0, cam: "20", actors: ["boss"] },
  { set: "desk", shot: 12, t: 0, cam: "12" },
  { set: "desk", shot: 13, t: 0, cam: "13", fov: 40 },
  { set: "desk", shot: 14, t: 0, cam: "14", fov: 40 },
  { set: "desk", shot: 15, t: 0, cam: "15", fov: 40 },
  { set: "desk", shot: 16, t: 0, cam: "16", fov: 40 },
  { set: "desk", shot: 17, t: 0, cam: "17", fov: 40 },
  { set: "warroom", shot: 4, t: 0, cam: "4" },
  { set: "warroom", shot: 19, t: 1.2, cam: "19" },
  { set: "warroom", shot: 4, t: 0, cam: "W", actors: [] },
  { set: "enemyhq", shot: 5, t: 1.0, cam: "5", actors: ["general"] },
  { set: "enemyhq", shot: 28, t: 0, cam: "28", actors: ["spy"] },
  { set: "enemyhq", shot: 29, t: 1.5, cam: "29", actors: ["spy29"] },
  { set: "spainoffice", shot: 25, t: 0.2, cam: "25", actors: ["official", "hero"] },
  { set: "spainoffice", shot: 25, t: 1.2, cam: "W", actors: ["official", "hero"] },
  { set: "lab", shot: 26, t: 0, cam: "26", actors: ["hero"] },
  { set: "lab", shot: 27, t: 0.5, cam: "27", fov: 36 },
  { set: "lab", shot: 26, t: 0, cam: "W", actors: ["hero"] },
];

const builds = new Map<SetKey, SetBuild>();
const getSet = (k: SetKey) => {
  let s = builds.get(k);
  if (!s) { s = BUILDERS[k](); builds.set(k, s); console.log(`[sets_int] ${k}: ${triCount(s.root)} tris, marks: ${Object.keys(s.marks).join(",")}`); }
  return s;
};

/** white bean stand-in card, 1.75 m, feet at origin */
const standInTex = (() => {
  let t: THREE.CanvasTexture | null = null;
  return () => {
    if (t) return t;
    const c = document.createElement("canvas"); c.width = 256; c.height = 640;
    const g = c.getContext("2d")!;
    g.fillStyle = "#f4f1ec"; g.strokeStyle = "#2a1c2a"; g.lineWidth = 8;
    g.beginPath(); g.ellipse(128, 100, 84, 92, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = "#7d8fb0"; g.beginPath(); g.ellipse(128, 300, 80, 110, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(100, 400); g.lineTo(96, 630); g.moveTo(156, 400); g.lineTo(160, 630); g.stroke();
    g.fillStyle = "#2a1c2a"; g.beginPath(); g.arc(100, 95, 9, 0, 7); g.arc(156, 95, 9, 0, 7); g.fill();
    t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
})();

const Inner: React.FC<{ v: View }> = ({ v }) => {
  const { camera, scene } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const s = getSet(v.set);
  const mood = MOODS[v.set];
  const rig = useMemo(() => {
    const g = new THREE.Group();
    const key = new THREE.DirectionalLight(mood.key, 2.5);
    key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
    const sc = key.shadow.camera; sc.left = -6; sc.right = 6; sc.top = 6; sc.bottom = -6; sc.near = 0.5; sc.far = 30;
    const hemi = new THREE.HemisphereLight("#cfe0ff", "#6a5a70", 0.6);
    g.add(key, key.target, hemi);
    const cards: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.75).translate(0, 0.875, 0), new THREE.MeshBasicMaterial({ map: standInTex(), transparent: true, alphaTest: 0.5, color: 0xdddddd }));
      m.layers.set(NOINK); m.visible = false; cards.push(m); g.add(m);
    }
    return { g, key, cards };
  }, [mood]);
  const fx = useMemo(() => {
    const bloom = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
    const ink = new InkPass(scene, cam, { concaveGain: 0.3 });
    return { ink, bloom, tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }) };
  }, [scene, cam]);
  // light + tone
  TONE.uLitCol.value.set(...mood.lit); TONE.uShadeCol.value.set(...mood.shade); TONE.uShadeLift.value.set(...mood.lift);
  TONE.uLambert.value = 0.35; TONE.uSideK.value = 0.84; TONE.uTerm.value = mood.term ?? 0.25; TONE.uBounce.value.set(0, 0, 0); TONE.uSat.value = 1.05;
  const kl = s.marks.keyLight ?? [2, 6, 3], kt = s.marks.keyTarget ?? [0, 0.8, 0];
  rig.key.position.set(...kl); rig.key.target.position.set(...kt);
  scene.background = new THREE.Color(mood.bg);
  // camera
  const pos = v.pos ?? s.marks[`cam${v.cam}Pos`] ?? [0, 1.6, 4], look = v.look ?? s.marks[`cam${v.cam}Look`] ?? [0, 1.2, 0];
  const up = v.up ?? s.marks[`cam${v.cam}Up`] ?? [0, 1, 0];
  cam.position.set(...pos); cam.up.set(...up); cam.lookAt(...look);
  cam.fov = v.fov ?? 40; cam.near = 0.03; cam.far = 80; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  // stand-ins
  const names = v.actors ?? [];
  rig.cards.forEach((c, i) => {
    const n = names[i];
    c.visible = !!n && !!s.marks[n];
    if (c.visible) { c.position.set(...s.marks[n]); c.rotation.set(0, Math.atan2(cam.position.x - c.position.x, cam.position.z - c.position.z), 0); }
  });
  s.update?.(0, v.t, v.shot);
  noInkFallback(s.root);
  return (
    <>
      <primitive object={s.root} dispose={null} />
      <primitive object={rig.g} dispose={null} />
      <EffectComposer multisampling={4}>
        <primitive object={fx.ink} dispose={null} />
        <primitive object={fx.bloom} dispose={null} />
        <primitive object={fx.tone} dispose={null} />
      </EffectComposer>
    </>
  );
};

const SetViewer: React.FC = () => {
  const f = useCurrentFrame();
  const v = VIEWS[Math.min(VIEWS.length - 1, f)];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 40, near: 0.03, far: 80 }}>
        <Inner key={v.set} v={v} />
      </ThreeCanvas>
      <div style={{ position: "absolute", left: 20, top: 20, color: "#fff", font: "bold 34px Arial", textShadow: "0 0 6px #000" }}>{`${v.set} / shot ${v.shot} / ${v.cam}`}</div>
    </AbsoluteFill>
  );
};

const Root: React.FC = () => (
  <Composition id="SetViewer" component={SetViewer} durationInFrames={VIEWS.length} fps={30} width={1080} height={1920} />
);
registerRoot(Root);
