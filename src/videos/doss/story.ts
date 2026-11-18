// THE MEDIC WHO REFUSED A GUN timeline (lead). 35 shots, each starting on a PHRASE of the narration (timing.ts P()), so any take of
// the same script re-times everything. A shot names its set, light preset, cast (at set marks), optional cobra swarm,
// and camera (anchor mark + offsets). Camera grammar as the template: every frame moves; push-ins 0.1-0.4 %/f, punches
// on key words, pull-outs only for reveals, slow Dutch rolls, impact kicks. 9-frame dissolves centred 2 f before the
// shot's word, hard cuts on impacts and gags.
import type { SetId, LightId, CastId, V3 } from "./contract";
import { FPS, TOTAL, P, wordFrame } from "./timing";
import type { CastPose } from "./cast";
import { lowerAt, ropeMan, BOOT_FRAMES } from "./props";
/** pose fields this film adds: a chalkboard/card text the owner holds, the hoof phase (props.hoofAt), Hans's blinkers */
export type HPose = CastPose & { medal?: boolean };

export { FPS, TOTAL };
export const W = wordFrame;

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

// ---------------- types ----------------
export type Trans = "cut" | "dissolve";
export type PoseFn = HPose | ((f: number) => HPose);
export type CastEntry = {
  id: CastId; at: string; off?: V3; pose?: PoseFn; variant?: number; scale?: number;
  path?: (t: number, f: number) => V3;
};
/** cobra crowds (swarm.ts): mode "scatter" = slithering around `at` within `r`; "flood" = pouring from `at` along `dir`
 *  (m/s) and spreading; "rows" = swaying in the yard's baskets; "eyes" = only glowing eyes in dark baskets;
 *  "aftermath" = coiled everywhere around `at` within `r`. */
export type SwarmSpec = { mode: "scatter" | "flood" | "rows" | "eyes" | "aftermath"; at: string; n: number; r?: number; dir?: V3; seed?: number };
export type Glide = { w?: number; f?: number; dur?: number; at?: string; pos?: V3; look?: V3; fov?: number };
export type CamSpec = {
  at: string; pos: V3; look: V3; fov?: number;
  push?: number; punch?: [number, number, number?][]; pull?: [number, number]; roll?: [number, number];
  glides?: Glide[]; zoom?: boolean;
  /** orbit the camera around the look point: [start deg, end deg] about +Y over the shot */
  orbit?: [number, number];
  hint?: { p: string; l: string; p2?: string; l2?: string; dur?: number };
};
export type Dof = { cInf: number; focus?: { at?: string; off: V3 } };
export type ShotDef = {
  id: number; word: number; a: number; b: number;
  set: SetId; light: LightId; trans: Trans;
  cast: CastEntry[]; swarm?: SwarmSpec[]; cam: CamSpec; dof: Dof; note: string;
};

// ---------------- pose helpers ----------------
const seq = (first: HPose, ...steps: [number, HPose][]) => (f: number) => {
  let p = first;
  for (const [w, q] of steps) if (f >= W(w) - 2) p = q;
  return p;
};
const talking = (base: HPose, a: number, b: number) => (f: number): HPose => ({ ...base, talk: f >= W(a) - 1 && f < W(b + 1) - 2 });
const alt = (a: HPose, b: HPose, n = 8) => (f: number) => (Math.floor(f / n) % 2 ? b : a);
const H = 1.5; // head-centre height of an adult card (m)

// ---------------- the shot list ----------------
type Def = Omit<ShotDef, "id" | "word" | "a" | "b"> & { phrase: string; from?: string };
const D = (p: HPose) => p;
const sold = (k: number, at: string, pose: PoseFn, off: V3 = [0, 0, 0], path?: CastEntry["path"]): CastEntry => ({ id: "SOLDIER", at, variant: k, pose, off, path });
const lowered = (f: number): V3 => ropeMan(lowerAt(f), f);
/** stepped climbing: the body rises in pulls (zero speed between them), one pull per hand; cyc in step with the pulls */
const CLIMB = 18; // frames per full hand-over-hand cycle (two pulls)
const climbY = (v: number, f: number, t: number) => v * t - ((v * CLIMB) / 30 / 2 / (2 * Math.PI)) * Math.sin((4 * Math.PI * f) / CLIMB);
const climber = (p: HPose, k: number, n = CLIMB): PoseFn => (f) => ({ ...p, cyc: f / n + 0.5 * k });
/** hand-over-hand rope hauling: cyc every 16 f, the lean pulses with each haul */
const hauling = (p: HPose): PoseFn => (f) => ({ ...p, cyc: f / 16, tilt: -(10 + 3 * Math.sin((2 * Math.PI * f) / 16)) * (p.facing === "left" ? -1 : 1) });
/** a boot thrower: cocked before each release frame, follow-through (pointing, laughing) after it */
const thrower = (expr: string, rel: number[]) => (f: number): HPose => {
  const next = rel.find((r) => f < r + 7);
  return next !== undefined && f < next ? { expr, arms: "throwBoot", facing: "left" } : { expr: "laugh", arms: "point", facing: "left" };
};
const DEFS: Def[] = [
  { phrase: "He went to war", note: "HOOK: Doss walks across the parade ground with a medic bag while every other soldier carries a rifle", set: "camp", light: "day", trans: "cut",
    cast: [
      { id: "DOSS", at: "ground", pose: { expr: "calm", arms: "medkit", walk: 0.5, facing: "right" }, path: (t) => [0.9 * t, 0, 0] },
      sold(0, "ground", { expr: "neutral", arms: "rifle", walk: 0.5, facing: "right" }, [-1.5, 0, -0.55], (t) => [0.9 * t, 0, 0]),
      sold(1, "ground", { expr: "neutral", arms: "rifle", walk: 0.5, facing: "right" }, [1.4, 0, -1.4], (t) => [0.9 * t, 0, 0]),
      sold(2, "ground", { expr: "neutral", arms: "rifle", walk: 0.5, facing: "right" }, [0.9, 0, -2.3], (t) => [0.9 * t, 0, 0]),
    ],
    cam: { at: "ground", pos: [0.8, 1.5, 5.6], look: [0.6, 1.0, -0.6], fov: 42, push: 0.0015, orbit: [-6, 4] },
    dof: { cInf: 4, focus: { at: "ground", off: [0.5, 1.2, 0] } } },
  { phrase: "and his own men", note: "soldiers point at him and laugh", set: "camp", light: "day", trans: "cut",
    cast: [
      { id: "DOSS", at: "ground", off: [1.8, 0, 0], pose: { expr: "sad", arms: "medkit", facing: "left" } },
      sold(0, "ground", seq(D({ expr: "sneer", arms: "point", facing: "right" }), [P("coward"), { expr: "laugh", arms: "point", facing: "right" }]), [-0.9, 0, 0.1]),
      sold(1, "ground", { expr: "laugh", arms: "crossed", facing: "right" }, [-1.9, 0, -0.55]),
      sold(3, "ground", { expr: "laugh", arms: "belly", facing: "right" }, [0.0, 0, -0.75]),
    ],
    cam: { at: "ground", pos: [0.2, 1.5, 7.6], look: [0.0, 1.0, -0.3], fov: 42, push: 0.0012, punch: [[P("coward"), 0.004, 16]] },
    dof: { cInf: 4 } },
  { phrase: "You see, it's 1942", note: "wide establishing: 1942 training camp, flag, troops drilling, barracks huts", set: "camp", light: "day", trans: "dissolve",
    cast: [...[0, 1, 2, 3, 4, 5].map((k) => sold(k, "ranks", { expr: "neutral", arms: "rifle", walk: 0.5 }, [(k % 3) * 1.1 - 1.1, 0, Math.floor(k / 3) * 1.1], (t) => [0, 0, -0.6 * t]))],
    cam: { at: "ground", pos: [2.5, 9.0, 14.0], look: [-0.5, 1.0, -1.0], fov: 44, glides: [{ f: 0, dur: 60, pos: [2.0, 4.0, 10.0] }], orbit: [-10, 6] },
    dof: { cInf: 0 } },
  { phrase: "Desmond Doss wants", note: "Doss, proud and earnest, salutes", set: "camp", light: "day", trans: "cut",
    cast: [{ id: "DOSS", at: "ground", pose: seq(D({ expr: "earnest", arms: "down", facing: "front" }), [P("serve his country"), { expr: "proud", arms: "salute", facing: "front" }]) }],
    cam: { at: "ground", pos: [0.3, 1.35, 5.2], look: [0, 0.95, 0], fov: 40, push: 0.0012, orbit: [8, -4] },
    dof: { cInf: 8, focus: { at: "ground", off: [0, 1.4, 0] } } },
  { phrase: "but he refuses", note: "the sergeant shoves a rifle at him; Doss raises his palms: no", set: "camp", light: "day", trans: "cut",
    cast: [
      { id: "SERGEANT", at: "ground", off: [1.0, 0, 0.1], pose: { expr: "shout", arms: "offerRifle", facing: "left" } },
      { id: "DOSS", at: "ground", off: [-0.6, 0, 0], pose: seq(D({ expr: "calm", arms: "down", facing: "right" }), [P("touch a rifle"), { expr: "firm", arms: "refuse", facing: "right" }]) },
    ],
    cam: { at: "ground", pos: [0.2, 1.4, 6.4], look: [0.2, 1.0, 0], fov: 42, push: 0.0012, orbit: [-6, 4] },
    dof: { cInf: 6 } },
  { phrase: "He'll go as a medic", note: "Doss lifts his medic bag, quiet smile", set: "camp", light: "day", trans: "cut",
    cast: [{ id: "DOSS", at: "ground", pose: seq(D({ expr: "smile", arms: "medkitUp", facing: "front" }), [P("Unarmed"), { expr: "calm", arms: "medkit", facing: "front" }]) }],
    cam: { at: "ground", pos: [-0.2, 1.3, 5.0], look: [0, 0.95, 0], fov: 40, push: 0.0015, punch: [[P("Unarmed"), 0.005, 14]] },
    dof: { cInf: 8 } },
  { phrase: "His unit thinks", note: "barracks at night: soldiers on their bunks, laughing at him", set: "bunks", light: "night", trans: "dissolve",
    cast: [
      { id: "DOSS", at: "doss", pose: { expr: "sad", arms: "down", facing: "right" } },
      sold(0, "sol0", { expr: "laugh", arms: "belly", facing: "left" }), sold(1, "sol1", { expr: "sneer", arms: "crossed", facing: "left" }, [-0.05, 0, -3.2]),
      sold(2, "sol2", { expr: "laugh", arms: "point", facing: "right" }, [0, 0, -3.2]),
    ],
    cam: { at: "aisle", pos: [0.25, 1.7, 3.3], look: [-0.1, 1.0, -1.8], fov: 54, push: 0.0015, orbit: [3, -3] },
    dof: { cInf: 3 } },
  { phrase: "They throw boots", note: "Doss kneels praying by his bunk as boots fly at him; he doesn't flinch", set: "bunks", light: "night", trans: "cut",
    cast: [
      { id: "DOSS", at: "doss", pose: { expr: "praying", arms: "pray", facing: "front" } },
      sold(0, "sol0", thrower("sneer", [BOOT_FRAMES[0], BOOT_FRAMES[2]])), sold(2, "sol2", (f) => ({ ...thrower("laugh", [BOOT_FRAMES[1]])(f), facing: "right" })),
    ],
    cam: { at: "doss", pos: [0.55, 1.3, 2.6], look: [0.1, 0.7, 0], fov: 46, push: 0.0015 },
    dof: { cInf: 5, focus: { at: "doss", off: [0, 0.9, 0] } } },
  { phrase: "His sergeant tries", note: "day: the sergeant yells in Doss's face, pointing at the camp gate", set: "camp", light: "day", trans: "dissolve",
    cast: [
      { id: "SERGEANT", at: "ground", off: [0.7, 0, 0], pose: talking({ expr: "shout", arms: "point", facing: "left" }, P("His sergeant tries"), P("kicked out")) },
      { id: "DOSS", at: "ground", off: [-0.7, 0, 0], pose: { expr: "firm", arms: "down", facing: "right" } },
    ],
    cam: { at: "ground", pos: [-0.4, 1.45, 6.2], look: [0, 1.0, 0], fov: 42, push: 0.0012, orbit: [5, -5] },
    dof: { cInf: 6 } },
  { phrase: "When the bullets fly", note: "a soldier leans in and sneers his line", set: "camp", light: "day", trans: "cut",
    cast: [sold(1, "ground", talking({ expr: "sneer", arms: "crossed", facing: "front" }, P("When the bullets fly"), P("to save you") + 2))],
    cam: { at: "ground", pos: [0.2, 1.35, 4.6], look: [0, 1.0, 0], fov: 42, push: 0.0015 },
    dof: { cInf: 10 } },
  { phrase: "They even threaten", note: "court-martial: three stern officers behind a table in the command tent; Doss stands alone before them", set: "camp", light: "day", trans: "dissolve",
    cast: [
      ...[0, 1, 2].map((k): CastEntry => ({ id: "OFFICER", at: "officer" + k, variant: k, pose: { expr: "stern", arms: k === 1 ? "read" : "crossed" } })),
      { id: "DOSS", at: "dossHearing", off: [-0.2, 0, 0.5], pose: { expr: "calm", arms: "down", facing: "front" } },
    ],
    cam: { at: "tent", pos: [0.8, 3.0, 5.6], look: [0, 0.8, -1.2], fov: 44, push: 0.0012, orbit: [-5, 5] },
    dof: { cInf: 4 } },
  { phrase: "He still won't", note: "Doss calmly shakes his head", set: "camp", light: "day", trans: "cut",
    cast: [{ id: "DOSS", at: "dossHearing", pose: alt({ expr: "firm", arms: "down", headTilt: -6 }, { expr: "firm", arms: "down", headTilt: 6 }, 9) }],
    cam: { at: "dossHearing", pos: [-0.3, 1.35, 4.4], look: [0, 0.95, 0], fov: 40, push: 0.0015 },
    dof: { cInf: 10 } },
  { phrase: "Then, in 1945", note: "Okinawa: hazy golden morning at the foot of a towering cliff; troops gathered, looking up (crane up)", set: "ridge", light: "golden", trans: "dissolve",
    cast: [...[0, 1, 2, 3, 4].map((k) => sold(k, "troops", { expr: "awe", arms: "rifle", facing: "front" }, [(k % 3) * 1.0 - 1.0, 0, Math.floor(k / 3) * 1.0]))],
    cam: { at: "base", pos: [3.0, 2.2, 17.0], look: [-1.0, 4.2, -2], fov: 46, glides: [{ f: 0, dur: 70, pos: [3.5, 4.2, 20.0], look: [-0.5, 7.0, -2] }] },
    dof: { cInf: 0 } },
  { phrase: "and a cliff", note: "low angle straight up the sheer cliff and its rope ladders", set: "ridge", light: "golden", trans: "cut",
    cast: [],
    cam: { at: "base", pos: [6.0, 0.8, 9.0], look: [0, 10.0, -2.2], fov: 50, push: 0.0015, roll: [0.04, -0.02] },
    dof: { cInf: 0 } },
  { phrase: "They climb up", note: "soldiers climb the cargo-net ladders, Doss among them", set: "ridge", light: "golden", trans: "dissolve",
    cast: [
      sold(0, "ladder0", climber({ expr: "determined", arms: "climb" }, 0), [-0.4, 2.0, 0.2], (t, f) => [0, climbY(1.2, f, t), 0]),
      sold(1, "ladder0", climber({ expr: "determined", arms: "climb" }, 0.5), [0.4, 4.5, 0.2], (t, f) => [0, climbY(1.2, f + 4, t), 0]),
      { id: "DOSS", at: "ladder1", off: [-0.3, 3.0, 0.2], pose: climber({ expr: "determined", arms: "climb" }, 0.25), path: (t, f) => [0, climbY(1.1, f + 2, t), 0] },
      sold(2, "ladder1", climber({ expr: "determined", arms: "climb" }, 0.75), [0.4, 5.5, 0.2], (t, f) => [0, climbY(1.2, f + 6, t), 0]),
    ],
    cam: { at: "base", pos: [6.0, 4.0, 8.0], look: [4.0, 5.0, -2], fov: 46, push: 0.0015, orbit: [5, -3] },
    dof: { cInf: 0 } },
  { phrase: "At the top", note: "NIGHT/BATTLE on the plateau: smoke, flashes, flares; soldiers crouch and run", set: "ridge", light: "night", trans: "cut",
    cast: [
      sold(0, "w0", { expr: "shock", arms: "rifle", walk: 0.5, facing: "right" }, [0, 0, 1.0], (t) => [1.2 * t, 0, 0]),
      sold(3, "w3", { expr: "scared", arms: "rifle", facing: "left" }, [0, 0, 0.5]),
    ],
    cam: { at: "edge", pos: [-1.0, 1.7, 5.5], look: [0, 1.0, -3.0], fov: 46, push: 0.002, roll: [-0.04, 0.03], orbit: [-8, 8] },
    dof: { cInf: 4 } },
  { phrase: "The attack collapses", note: "soldiers turn and run back toward the edge", set: "ridge", light: "night", trans: "cut",
    cast: [0, 1, 2].map((k) => sold(k, "w" + k, { expr: "scared", arms: "rifle", walk: 0.5, facing: "front" }, [0, 0, 0], (t) => [0, 0, 1.6 * t])),
    cam: { at: "edge", pos: [0.5, 2.0, 2.0], look: [0, 1.2, -5.0], fov: 46, push: 0.002 },
    dof: { cInf: 3 } },
  { phrase: "and everyone scrambles", note: "from the foot: soldiers scramble down the ladders", set: "ridge", light: "night", trans: "cut",
    cast: [
      sold(0, "ladder0", climber({ expr: "scared", arms: "climb" }, 0, 12), [-0.4, 9.0, 0.2], (t, f) => [0, -2.4 * t + 0.06 * Math.sin((4 * Math.PI * f) / 12), 0]),
      sold(1, "ladder0", climber({ expr: "scared", arms: "climb" }, 0.5, 12), [0.4, 6.0, 0.2], (t, f) => [0, -2.4 * t + 0.06 * Math.sin((4 * Math.PI * (f + 3)) / 12), 0]),
      sold(2, "ladder1", climber({ expr: "scared", arms: "climb" }, 0.25, 12), [0, 8.0, 0.2], (t, f) => [0, -2.6 * t + 0.06 * Math.sin((4 * Math.PI * (f + 5)) / 12), 0]),
    ],
    cam: { at: "base", pos: [-2.0, 4.0, 8.0], look: [-4.0, 5.5, -2], fov: 46, push: 0.0015 },
    dof: { cInf: 0 } },
  { phrase: "Everyone except Doss", note: "Doss alone on the plateau in the smoke, turning back toward the wounded (slow push)", set: "ridge", light: "night", trans: "cut",
    cast: [{ id: "DOSS", at: "dossTop", pose: seq(D({ expr: "determined", arms: "medkit", facing: "front" }), [P("Doss", P("Everyone except")), { expr: "determined", arms: "medkit", facing: "left" }]) }],
    cam: { at: "dossTop", pos: [0.6, 1.6, 4.2], look: [0, 1.2, 0], fov: 42, push: 0.003 },
    dof: { cInf: 8, focus: { at: "dossTop", off: [0, 1.4, 0] } } },
  { phrase: "Dozens of wounded", note: "wide: wounded men lying in the smoke across the plateau", set: "ridge", light: "night", trans: "cut",
    cast: [0, 1, 2, 3, 4].map((k): CastEntry => ({ id: "WOUNDED", at: "w" + k, variant: k, pose: { expr: "hurt", lying: true, lie: "top" } })),
    cam: { at: "edge", pos: [0.5, 4.5, 2.5], look: [0, 0.2, -5.5], fov: 48, push: 0.0015, orbit: [6, -6] },
    dof: { cInf: 0 } },
  { phrase: "So he ties a rope", note: "Doss kneels and loops the rope around a wounded man", set: "ridge", light: "night", trans: "cut",
    cast: [
      { id: "WOUNDED", at: "dossTop", variant: 0, off: [-0.5, 0, 0.3], pose: { expr: "hurt", lying: true, lie: "side" } },
      { id: "DOSS", at: "dossTop", off: [0.4, 0, 0], pose: { expr: "focused", arms: "tie", facing: "left" } },
    ],
    cam: { at: "dossTop", pos: [-0.3, 2.2, 6.6], look: [-0.3, 0.5, 0], fov: 42, push: 0.0012 },
    dof: { cInf: 6 } },
  { phrase: "and lowers them down", note: "THE SHOT: side view of the whole cliff, Doss braced at the top, a man descending on the rope", set: "ridge", light: "night", trans: "cut",
    cast: [
      { id: "DOSS", at: "dossTop", pose: hauling({ expr: "strain", arms: "rope", facing: "left" }) },
      { id: "WOUNDED", at: "rope", variant: 1, pose: { expr: "hurt", lying: true, lie: "side" }, path: (_t, f) => lowered(f) },
    ],
    cam: { at: "edge", pos: [10.0, -6.0, 6.0], look: [0, -5.0, 0.4], fov: 48, push: 0.001, orbit: [-3, 3] },
    dof: { cInf: 0 } },
  { phrase: "One at a time", note: "at the foot: medics catch the lowered man and carry him off on a stretcher", set: "ridge", light: "night", trans: "cut",
    cast: [
      { id: "WOUNDED", at: "rope", variant: 2, pose: { expr: "grateful", lying: true, lie: "side" }, path: (t, f) => { const u = clamp01((t + 0.55) / 1.7); return ropeMan((11.05 / 11.6) * (1 - (1 - u) * (1 - u)), f); } },
      sold(4, "landing", { expr: "focused", arms: "catch", facing: "front" }, [-0.8, 0, 0.5]),
      sold(5, "landing", { expr: "focused", arms: "catch", facing: "front" }, [0.8, 0, 0.5]),
    ],
    cam: { at: "landing", pos: [0.6, 1.6, 7.6], look: [0, 1.9, -0.6], fov: 48, push: 0.0012 },
    dof: { cInf: 2 } },
  { phrase: "Then he crawls back", note: "Doss crawls back into the smoke for another man", set: "ridge", light: "night", trans: "cut",
    cast: [{ id: "DOSS", at: "dossTop", pose: (f) => ({ expr: "determined", arms: "crawl", lying: true, lie: "side", cyc: f / 20 }), path: (t, f) => { const s = t - (10 / 30 / (2 * Math.PI)) * Math.sin((2 * Math.PI * f) / 10); return [-0.45 * s, 0, -0.55 * s]; } }],
    cam: { at: "dossTop", pos: [-0.2, 2.3, 5.4], look: [-1.4, 0.3, -1.0], fov: 46, push: 0.001 },
    dof: { cInf: 6 } },
  { phrase: "For hours", note: "flare light: Doss drags a wounded man toward the edge through the smoke (orbit)", set: "ridge", light: "night", trans: "dissolve",
    cast: [
      { id: "DOSS", at: "w2", off: [0.5, 0, 1.0], pose: { expr: "strain", arms: "drag", walk: 0.3, facing: "front" }, path: (t) => [0, 0, 0.9 * t] },
      { id: "WOUNDED", at: "w2", variant: 3, off: [0.5, 0, 0.3], pose: { expr: "hurt", lying: true, lie: "side" }, path: (t) => [0, 0, 0.9 * t] },
    ],
    cam: { at: "w2", pos: [-2.0, 2.1, 6.2], look: [0.1, 0.7, 1.4], fov: 44, push: 0.001, orbit: [-12, 12] },
    dof: { cInf: 4 } },
  { phrase: "he keeps praying", note: "Doss at the edge, exhausted, lips moving in prayer", set: "ridge", light: "night", trans: "cut",
    cast: [{ id: "DOSS", at: "dossTop", pose: { expr: "exhausted", arms: "rope", facing: "front" } }],
    cam: { at: "dossTop", pos: [-0.3, 1.4, 4.6], look: [0, 0.95, 0], fov: 40, push: 0.0015 },
    dof: { cInf: 10 } },
  { phrase: "Lord, please", note: "the one close-up: Doss praying, eyes shut, lit by a flare", set: "ridge", light: "night", trans: "cut",
    cast: [{ id: "DOSS", at: "dossTop", pose: talking({ expr: "praying", arms: "pray", facing: "front" }, P("Lord, please"), P("one more") + 1) }],
    cam: { at: "dossTop", pos: [0.1, 1.25, 2.3], look: [0, 1.0, 0], fov: 40, push: 0.003 },
    dof: { cInf: 16, focus: { at: "dossTop", off: [0, 1.5, 0] } } },
  { phrase: "help me get one more", note: "wide: another man goes down the rope; the counter races", set: "ridge", light: "night", trans: "cut",
    cast: [
      { id: "DOSS", at: "dossTop", pose: hauling({ expr: "strain", arms: "rope", facing: "left" }) },
      { id: "WOUNDED", at: "rope", variant: 4, pose: { expr: "hurt", lying: true, lie: "side" }, path: (_t, f) => lowered(f) },
    ],
    cam: { at: "edge", pos: [-10.0, -4.0, 6.0], look: [0, -5.0, 0.4], fov: 48, push: 0.0012, orbit: [3, -3] },
    dof: { cInf: 0 } },
  { phrase: "When it's over", note: "dawn: Doss sits at the cliff edge, spent, the smoke clearing", set: "ridge", light: "morning", trans: "dissolve",
    cast: [{ id: "DOSS", at: "edge", off: [0.3, 0, -0.55], pose: { expr: "exhausted", arms: "pray", facing: "front" } }],
    cam: { at: "edge", pos: [1.5, 1.2, 6.0], look: [0, 0.4, -0.5], fov: 44, push: 0.0015, orbit: [-6, 6] },
    dof: { cInf: 3 } },
  { phrase: "he's lowered seventy-five", note: "the foot of the cliff: rows of rescued men on stretchers (crane up), counter lands on 75", set: "ridge", light: "morning", trans: "cut",
    cast: [0, 1, 2, 3, 4].map((k): CastEntry => ({ id: "WOUNDED", at: "medics", variant: k, off: [k % 2 ? 1.25 : -1.25, 0.2, Math.floor(k / 2) * 1.1], pose: { expr: "grateful", lying: true, lie: "top", facing: k % 2 ? "right" : "left" } })),
    cam: { at: "medics", pos: [0.5, 2.5, 6.0], look: [0, 0.3, 0.6], fov: 46, glides: [{ f: 0, dur: 60, pos: [0.5, 6.5, 8.0] }] },
    dof: { cInf: 0 } },
  { phrase: "Some of them", note: "the soldier who sneered at him, bandaged on a stretcher, looks up toward Doss with tears in his eyes", set: "ridge", light: "morning", trans: "cut",
    cast: [{ id: "WOUNDED", at: "medics", variant: 1, off: [0, 0, -0.9], pose: { expr: "tearful", lying: false, arms: "bandaged", facing: "front" } }],
    cam: { at: "medics", pos: [0.2, 1.35, 3.6], look: [0, 1.0, -0.9], fov: 40, push: 0.0015 },
    dof: { cInf: 8 } },
  { phrase: "He became the first", note: "golden ceremony on the parade ground: a general pins the medal on Doss before the ranks", set: "camp", light: "golden", trans: "dissolve",
    cast: [
      { id: "DOSS", at: "stage", pose: { expr: "humble", arms: "down", facing: "right" } },
      { id: "OFFICER", at: "general", variant: 3, pose: { expr: "proud", arms: "pin", facing: "left" } },
      ...[0, 1, 2, 3, 4, 5].map((k) => sold(k, "ranks", { expr: "proud", arms: "attention", facing: "front" }, [(k % 3) * 1.2 - 1.2, 0, Math.floor(k / 3) * 1.1])),
    ],
    cam: { at: "stage", pos: [1.2, 3.0, 8.4], look: [0.2, 1.0, -0.2], fov: 44, push: 0.0015, orbit: [-5, 5] },
    dof: { cInf: 3 } },
  { phrase: "Medal of Honor", note: "insert: the Medal of Honor on his chest, glinting", set: "camp", light: "golden", trans: "cut",
    cast: [{ id: "DOSS", at: "stage", pose: { expr: "humble", arms: "down", facing: "front", medal: true } }],
    cam: { at: "stage", pos: [0.05, 1.2, 2.5], look: [0, 1.05, 0], fov: 36, push: 0.002 },
    dof: { cInf: 14 } },
  { phrase: "And the man they called", note: "the ranks applaud; the sergeant snaps a salute to Doss", set: "camp", light: "golden", trans: "cut",
    cast: [
      { id: "SERGEANT", at: "ranks", off: [1.6, 0, -1.2], pose: { expr: "grateful", arms: "salute", facing: "left" } },
      ...[0, 1, 2, 3].map((k) => sold(k, "ranks", alt({ expr: "grateful", arms: "clap" }, { expr: "grateful", arms: "clapOut" }, 5 + k), [(k % 2) * 1.2 - 0.8, 0, Math.floor(k / 2) * 1.1])),
    ],
    cam: { at: "ranks", pos: [-0.3, 1.8, -6.2], look: [0.45, 1.1, -0.2], fov: 46, push: 0.001, orbit: [6, -4] },
    dof: { cInf: 3 } },
  { phrase: "never once picked up", note: "final: Doss walks away across the golden parade ground with only his medic bag; slow crane up, hard stop", set: "camp", light: "golden", trans: "cut",
    cast: [{ id: "DOSS", at: "ground", pose: { expr: "calm", arms: "medkit", walk: 0.5, facing: "right" }, path: (t) => [0.8 * t, 0, -0.3 * t] }],
    cam: { at: "ground", pos: [-1.5, 1.6, 6.0], look: [0.6, 1.1, -0.5], fov: 44, glides: [{ f: 0, dur: 75, pos: [-1.5, 4.0, 8.0] }] },
    dof: { cInf: 2 } },
];

const IDX = DEFS.map((d) => (d.from ? P(d.phrase, P(d.from)) : P(d.phrase)));
const STARTS = DEFS.map((d, k) => (k === 0 ? 0 : Math.max(0, W(IDX[k]) - 2)));
for (let k = 1; k < STARTS.length; k++) if (STARTS[k] <= STARTS[k - 1]) throw new Error(`story: shot ${k + 1} starts before shot ${k}`);

export const SHOTS: ShotDef[] = DEFS.map(({ phrase, from: _from, ...d }, k) => ({
  ...d, id: k + 1, word: IDX[k], a: STARTS[k], b: k + 1 < DEFS.length ? STARTS[k + 1] : TOTAL,
}));

// ---------------- transitions ----------------
export const XFADE = 9;
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  const h = (XFADE - 1) / 2;
  for (const s of SHOTS) {
    if (s.trans !== "dissolve" || s.id === 1) continue;
    if (f >= s.a - h && f <= s.a + h) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - h) + 1) / (XFADE + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type MarkFn = (name: string) => V3;

const pushS = (f: number, f0: number, rate: number, punch: [number, number, number?][] = []) => {
  let s = rate * Math.max(0, f - f0);
  for (const [w, p, n = 24] of punch) {
    const p0 = W(w) - 3, x = f - p0;
    if (x <= 0 || p <= rate) continue;
    for (let i = 0; i < Math.min(x, n); i++) s += (p - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  }
  return s;
};

/** impact kicks: [word, gain]; image offset flips sign every frame, decays over 7 f */
export const KICKS: [number, number][] = [
  [P("They throw boots") + 1, 0.6],
  [P("At the top"), 1.2],            // the battle hits
  [P("The attack collapses"), 0.9],
  [P("Everyone except Doss") + 2, 0.5],
];
export const kickAt = (f: number) => {
  let a = 0;
  for (const [w, g] of KICKS) {
    const n = f - W(w);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};

export const camAt = (id: number, f: number, M: MarkFn): Cam => {
  const s = SHOTS[id - 1], c = s.cam, x = f - s.a, len = s.b - s.a;
  const A = M(c.at);
  let pos = add(A, c.pos), look = add(A, c.look), fov = c.fov ?? 40;
  if (c.hint) {
    const h = c.hint, u = clamp01(x / (h.dur ?? len)), e = 0.5 * u + 0.5 * glide(u);
    let p = M(h.p), l = M(h.l);
    if (h.p2) p = lerp3(p, M(h.p2), e);
    if (h.l2) l = lerp3(l, M(h.l2), e);
    pos = add(p, c.pos); look = add(l, c.look);
  }
  for (const g of c.glides ?? []) {
    const dur = g.dur ?? 24, start = g.w !== undefined ? W(g.w) - dur / 2 : s.a + (g.f ?? 0);
    const k = glide((f - start) / dur);
    if (k <= 0) continue;
    const B = M(g.at ?? c.at);
    if (g.pos) pos = lerp3(pos, add(B, g.pos), k);
    if (g.look) look = lerp3(look, add(B, g.look), k);
    if (g.fov) fov += (g.fov - fov) * k;
  }
  if (c.orbit) {
    const u = x / Math.max(1, len), ang = ((c.orbit[0] + (c.orbit[1] - c.orbit[0]) * (0.5 * clamp01(u) + 0.5 * glide(u))) * Math.PI) / 180;
    const dx = pos[0] - look[0], dz = pos[2] - look[2];
    pos = [look[0] + dx * Math.cos(ang) - dz * Math.sin(ang), pos[1], look[2] + dx * Math.sin(ang) + dz * Math.cos(ang)];
  }
  let k = 1;
  if (c.pull) k *= 1 + (c.pull[0] - 1) * glide(x / c.pull[1]) + 0.001 * Math.max(0, x - c.pull[1]);
  const push = Math.exp(-pushS(f, s.a, c.push ?? (c.pull ? 0 : 0.0025), c.punch));
  if (c.zoom) fov = (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * push);
  else k *= push;
  pos = lerp3(look, pos, k);
  const roll = c.roll ? c.roll[0] + (c.roll[1] - c.roll[0]) * glide(x / Math.max(1, len)) : 0;
  const cam: Cam = { pos, look, fov, roll };
  const a = kickAt(f);
  if (!a) return cam;
  const d: V3 = [look[0] - pos[0], look[1] - pos[1], look[2] - pos[2]];
  const L = Math.hypot(...d), hz = Math.hypot(d[0], d[2]) || 1;
  const m = (4 / 640) * Math.tan((fov * Math.PI) / 360) * L * a;
  return { ...cam, look: [look[0] - (d[2] / hz) * m, look[1] + 0.6 * m, look[2] + (d[0] / hz) * m], roll: roll + a * 0.006 };
};

export const dofFor = (id: number) => SHOTS[id - 1].dof;
export const focusAt = (id: number, f: number, M: MarkFn): V3 => {
  const d = dofFor(id);
  return d.focus ? add(M(d.focus.at ?? SHOTS[id - 1].cam.at), d.focus.off) : camAt(id, f, M).look;
};
