// "How a Dead Man Fooled Hitler" (Operation Mincemeat): 66 s vertical short, 35 shots timed to the voice.
// One World per canvas (world.ts), posed per frame from story.ts. Post chain (as the template Bridge.tsx):
//   InkPass (own pass) -> lens blur pre + main (thin-lens DOF per shot) -> bloom (emissive only) -> NEUTRAL tone map
//   -> colour grade (per LightId), MSAA 4.
// Dissolves stack a second canvas for 9 frames (story.ts layersAt). Captions and the voice sit on top.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { World } from "./world";
import { InkPass, noInkFallback } from "./ink";
import { LensBlur } from "./lensblur";
import { GradeEffect, GRADES, gradeFor } from "./grade";
import { LIGHTS } from "./lights";
import { TOTAL, SHOTS, layersAt, dofFor, XFADE, W } from "./story";
import { Captions } from "./Captions";

export const MINCEMEAT_FRAMES = TOTAL;
/** the soundtrack in public/ (finished mix) */
export const SOUNDTRACK = "mix.wav";

type PostToggles = { ink: boolean; lens: boolean; pre: boolean; bloom: boolean; grade: boolean; captions: boolean };
const toggles = (): PostToggles => ({ ink: true, lens: true, pre: true, bloom: true, grade: true, captions: true, ...((getInputProps() as { post?: Partial<PostToggles> }).post ?? {}) });

/** bloom for emissive sources only; MIP chain pinned to 1920 rows so the glow size is resolution independent */
const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};

const fwd = new THREE.Vector3(), tmp = new THREE.Vector3();

const Inner: React.FC<{ id: number }> = ({ id }) => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const world = useMemo(() => new World(), []);
  const on = useMemo(toggles, []);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    lens: new LensBlur({ maxCoC: 28, nearScale: 1.2 }),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADES.day, 1),
  }), [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);
  const post = useMemo(() => {
    const passes = [
      on.ink && <primitive key="ink" object={fx.ink} dispose={null} />,
      on.lens && on.pre && <primitive key="pre" object={fx.lens.pre} dispose={null} />,
      on.lens && <primitive key="lens" object={fx.lens.main} dispose={null} />,
      on.bloom && <primitive key="bloom" object={fx.bloom} dispose={null} />,
      <primitive key="tone" object={fx.tone} dispose={null} />,
      on.grade && <primitive key="grade" object={fx.grade} dispose={null} />,
    ].filter(Boolean) as React.ReactElement[];
    return <EffectComposer multisampling={4}>{passes}</EffectComposer>;
  }, [fx, on]);
  const cam = camera as THREE.PerspectiveCamera;
  const r = world.update(id, f, cam, scene);
  noInkFallback(world.root);
  cam.getWorldDirection(fwd);
  fx.lens.focus = Math.max(0.1, tmp.copy(r.focus).sub(cam.position).dot(fwd));
  fx.lens.cInf = dofOverride(id) ?? dofFor(id).cInf;
  gradeFor(fx.grade, LIGHTS[SHOTS[id - 1].light].grade);
  return (
    <>
      <primitive object={world.root} dispose={null} />
      {post}
    </>
  );
};

/** test stills only: inputProps `{ post: { dof: { "7": 20 } } }` overrides a shot's cInf (to try values for story.ts) */
const dofOverride = (id: number) => (getInputProps() as { post?: { dof?: Record<string, number> } }).post?.dof?.[String(id)];

/** test stills only: inputProps `{ post: { dpr: 0.5 } }` forces the WebGL buffer size */
const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;

/** shot 27 is the microscope POV: a round eyepiece vignette over that shot's layer */
const Eyepiece: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 48%, rgba(0,0,0,0) 0, rgba(0,0,0,0) 470px, rgba(0,0,0,0.85) 500px, #000 540px)" }} />
);

const ShotView: React.FC<{ id: number; alpha: number }> = ({ id, alpha }) => (
  <AbsoluteFill style={{ opacity: alpha }}>
    <ThreeCanvas width={1080} height={1920} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows
      gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
      camera={{ fov: 40, near: 0.05, far: 1500 }}>
      <Inner id={id} />
    </ThreeCanvas>
    {id === 27 ? <Eyepiece /> : null}
  </AbsoluteFill>
);

// ---------------- light-leak dissolves and impact flashes (screen space, deterministic) ----------------
/** dissolves INTO these shots pass through warm light (the reference dissolves through bloom at dawn/sun moments):
 *  [incoming shot id, rgb, peak opacity]. The leak spans the 9-frame crossfade plus 4 frames each side. */
const LEAKS: [number, string, number][] = [
  [23, "255,170,105", 0.55], // night sea -> dawn beach
  [33, "255,206,130", 0.45], // Greece -> golden Sicily
  [34, "255,150,110", 0.45], // Sicily -> sunset cemetery
];
const leakAt = (f: number) => {
  for (const [id, rgb, peak] of LEAKS) {
    const s = SHOTS[id - 1], h = (XFADE - 1) / 2 + 4, x = (f - s.a) / (h + 1);
    if (Math.abs(x) < 1) return { rgb, a: peak * Math.cos((x * Math.PI) / 2) ** 2, x };
  }
  return null;
};
/** a warm wash entering from the upper right (sun side) and drifting across while the camera keeps moving */
const LightLeak: React.FC<{ rgb: string; a: number; x: number }> = ({ rgb, a, x }) => (
  <AbsoluteFill style={{
    mixBlendMode: "screen", opacity: a,
    background: `radial-gradient(ellipse 85% 60% at ${78 - 18 * x}% ${18 + 6 * x}%, rgba(${rgb},1) 0%, rgba(${rgb},0.55) 38%, rgba(${rgb},0) 75%),`
      + `linear-gradient(200deg, rgba(${rgb},0.35) 0%, rgba(${rgb},0) 60%)`,
  }} />
);
/** short white pops on impacts: [word index, peak]; peak on the word's frame, gone after 4 frames */
const FLASHES: [number, number][] = [[92, 0.3], [127, 0.18]]; // STAMP on "Martin", handcuff click on "belt"
const flashAt = (f: number) => {
  let a = 0;
  for (const [w, p] of FLASHES) { const n = f - W(w); if (n >= 0 && n < 4) a = Math.max(a, p * (1 - n / 4)); }
  return a;
};

export const Mincemeat: React.FC = () => {
  const f = useCurrentFrame();
  const on = useMemo(toggles, []);
  const leak = leakAt(f), flash = flashAt(f);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {layersAt(f).map((l, i) => <ShotView key={i ? "over" : "base"} id={l.id} alpha={l.alpha} />)}
      {leak ? <LightLeak {...leak} /> : null}
      {flash > 0 ? <AbsoluteFill style={{ background: "#fff8ec", opacity: flash, mixBlendMode: "screen" }} /> : null}
      {on.captions ? <Captions /> : null}
      <Audio src={staticFile(SOUNDTRACK)} />
    </AbsoluteFill>
  );
};
