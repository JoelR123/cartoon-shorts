// "The Kandahar Giant": ~63 s vertical short, 25 shots timed to the ElevenLabs narration (story.ts phrases).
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
import { P } from "./timing";
import { Overlays } from "./Overlays";
import { Captions } from "./Captions";

export const GIANT_FRAMES = TOTAL;
/** the soundtrack in public/ (finished mix) */
export const SOUNDTRACK = "giant_mix.wav";

type PostToggles = { ink: boolean; lens: boolean; pre: boolean; bloom: boolean; grade: boolean; captions: boolean; overlays: boolean; audio: boolean };
const toggles = (): PostToggles => ({ ink: true, lens: true, pre: true, bloom: true, grade: true, captions: true, overlays: true, audio: true, ...((getInputProps() as { post?: Partial<PostToggles> }).post ?? {}) });

/** bloom for emissive sources only; MIP chain pinned to 1920 rows so the glow size is resolution independent */
const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.25, luminanceThreshold: 1.2, /* crispness-study: less halo softening */ luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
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
  // crispness-study: reference keeps sets in focus; cap DOF so backgrounds stay sharp (override still wins)
  fx.lens.cInf = dofOverride(id) ?? Math.min(dofFor(id).cInf * 0.3, 2.5);
  gradeFor(fx.grade, SHOTS[id - 1].light);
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

/** whip-pan cuts: [incoming shot phrase (+ optional search start), direction +1 = image flies left]. Over 7 frames
 *  centred on the cut the picture slides hard sideways with a horizontal motion blur, then lands on the new shot. */
const WHIP_DEFS: [string, number, string?][] = [["The team opened fire", 1], ["But here's the problem", -1]];
const WHIPS = WHIP_DEFS.map(([ph, dir, from]) => {
  const w = from ? P(ph, P(from)) : P(ph);
  const s = SHOTS.find((x) => x.word === w);
  return s ? { a: s.a, dir } : null;
}).filter(Boolean) as { a: number; dir: number }[];
const whipAt = (f: number) => {
  for (const { a, dir } of WHIPS) {
    const d = f - a + 3.5; // 0..7 across the cut
    if (d < 0 || d >= 7) continue;
    const k = d / 7, out = k < 0.5;
    const x = (out ? -k * 2 : (1 - k) * 2) * 520 * dir; // outgoing leaves, incoming arrives from the other side
    return { x, blur: 26 * Math.sin(Math.PI * k) };
  }
  return null;
};

const ShotView: React.FC<{ id: number; alpha: number }> = ({ id, alpha }) => {
  const f = useCurrentFrame();
  const w = whipAt(f);
  return (
  <AbsoluteFill style={{ opacity: alpha, ...(w ? { transform: `translateX(${w.x}px) scale(1.06)`, filter: `blur(${w.blur.toFixed(1)}px)` } : {}) }}>
    <ThreeCanvas width={1080} height={1920} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows
      gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
      camera={{ fov: 40, near: 0.05, far: 1500 }}>
      <Inner id={id} />
    </ThreeCanvas>
  </AbsoluteFill>
  );
};

// ---------------- light leaks and impact flashes (screen space, deterministic) ----------------
/** dissolves INTO these shots pass through warm light: [incoming shot phrase, rgb, peak opacity] */
const LEAK_DEFS: [string, string, number][] = [
  ["A helicopter took the body", "255,200,140", 0.35],
  ["But here's the problem", "255,120,110", 0.3],
];
const LEAKS = LEAK_DEFS.map(([ph, rgb, peak]) => [SHOTS.findIndex((s) => s.word === P(ph)) + 1, rgb, peak] as [number, string, number]);
const leakAt = (f: number) => {
  for (const [id, rgb, peak] of LEAKS) {
    const s = SHOTS[id - 1], h = (XFADE - 1) / 2 + 4, x = (f - s.a) / (h + 1);
    if (Math.abs(x) < 1) return { rgb, a: peak * Math.cos((x * Math.PI) / 2) ** 2, x };
  }
  return null;
};
const LightLeak: React.FC<{ rgb: string; a: number; x: number }> = ({ rgb, a, x }) => (
  <AbsoluteFill style={{
    mixBlendMode: "screen", opacity: a,
    background: `radial-gradient(ellipse 85% 60% at ${78 - 18 * x}% ${18 + 6 * x}%, rgba(${rgb},1) 0%, rgba(${rgb},0.55) 38%, rgba(${rgb},0) 75%),`
      + `linear-gradient(200deg, rgba(${rgb},0.35) 0%, rgba(${rgb},0) 60%)`,
  }} />
);
/** short white pops on impacts: [word index, peak] */
const FLASHES: [number, number][] = [[P("opened fire"), 0.4], [P("fire until"), 0.35], [P("until the giant"), 0.35], [P("the giant finally"), 0.3], [P("finally fell"), 0.3]];
const flashAt = (f: number) => {
  let a = 0;
  for (const [w, p] of FLASHES) { const n = f - W(w); if (n >= 0 && n < 4) a = Math.max(a, p * (1 - n / 4)); }
  return a;
};

export const Giant: React.FC = () => {
  const f = useCurrentFrame();
  const on = useMemo(toggles, []);
  const leak = leakAt(f), flash = flashAt(f);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {layersAt(f).map((l, i) => <ShotView key={i ? "over" : "base"} id={l.id} alpha={l.alpha} />)}
      {leak ? <LightLeak {...leak} /> : null}
      {flash > 0 ? <AbsoluteFill style={{ background: "#fff8ec", opacity: flash, mixBlendMode: "screen" }} /> : null}
      {on.overlays ? <Overlays /> : null}
      {on.captions ? <Captions /> : null}
      {on.audio ? <Audio src={staticFile(SOUNDTRACK)} /> : null}
    </AbsoluteFill>
  );
};
