// MINCEMEAT timeline: 35 shots (SPEC table), each timed from words.json via timing.ts. A shot names its set, its light
// preset, its cast (actors placed at the set's named marks) and its camera. Cameras are written RELATIVE TO SET MARKS
// (anchor mark + offsets), so the same numbers work on the graybox and on the real sets as long as the marks agree.
//
// Camera grammar (template motion.md): every frame moves. Holds dolly in 0.1-0.4 %/f (subject grows that much per
// frame), punches up to ~0.85 %/f with 8 f soft edges on key words; pull-outs only to reveal scale (smootherstep);
// slow Dutch rolls (<= ~5 deg) on ~40 % of shots; glides (tilts, pans) are symmetric smootherstep; impact kicks flip
// sign every frame and decay over 7 f (stamp, handcuff click, spit, splash, the yelling letter).
// Transitions: 9-frame dissolves centred on the shot's first frame (= 2 f before its word), hard cuts elsewhere.
import type { SetId, LightId, CastId, Pose, V3 } from "./contract";
import { FPS, TOTAL, SHOT_WORDS, SHOT_STARTS, wordFrame } from "./timing";
import type { CastPose } from "./cast";
import { seaFloat } from "./sets/sea";
import { beachMartin } from "./sets/beach";
import { greeceTank } from "./sets/greece";
import { sicilyBoat } from "./sets/sicily";

export { FPS, TOTAL };
export const W = wordFrame;

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
/** reference camera ease: symmetric smootherstep */
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

// ---------------- types ----------------
export type Trans = "cut" | "dissolve";
/** a pose, or a function of the film frame (for pose changes on words) */
export type PoseFn = CastPose | ((f: number) => CastPose);
export type CastEntry = {
  id: CastId;
  at: string;                                  // set mark name (feet position)
  off?: V3;                                    // offset from the mark (m)
  pose?: PoseFn;
  variant?: number;
  scale?: number;
  path?: (t: number, f: number) => V3;        // extra animated offset; t = seconds into the shot (may be < 0 in a dissolve)
};
/** a glide toward a new framing (pos/look relative to `at`, default the shot anchor), centred on word `w` or starting
 *  `f` frames into the shot */
export type Glide = { w?: number; f?: number; dur?: number; at?: string; pos?: V3; look?: V3; fov?: number };
/** set camera hint marks: start pos/look marks and optional end pos/look marks (eased over `dur` frames or the
 *  whole shot, 50 % linear + 50 % smootherstep so the end of the shot still drifts) */
export type Hint = { p: string; l: string; p2?: string; l2?: string; dur?: number };
export type CamSpec = {
  at: string;                                  // anchor mark (glides default to it)
  hint?: Hint;                                 // when set, pos/look below are OFFSETS added to the hint marks
  pos: V3;                                     // camera position relative to the anchor
  look: V3;                                    // look point relative to the anchor
  fov?: number;
  push?: number;                               // creep-in rate (fraction per frame, 0.0025 = 0.25 %/f)
  punch?: [number, number, number?][];         // [word, rate, frames=24]: faster push starting 3 f before the word
  pull?: [number, number];                     // [distance factor, frames]: smootherstep pull-out from the shot start
  roll?: [number, number];                     // Dutch roll start -> end (rad), smootherstep over the shot
  glides?: Glide[];
  zoom?: boolean;                              // push with the fov instead of a dolly
};
export type Dof = { cInf: number; focus?: { at?: string; off: V3 } };
export type ShotDef = {
  id: number; word: number; a: number; b: number;
  set: SetId; light: LightId; trans: Trans;
  cast: CastEntry[]; cam: CamSpec; dof: Dof; note: string;
};

// ---------------- pose helpers ----------------
/** pose a until 2 frames before word w, then b */
const after = (w: number, a: CastPose, b: CastPose) => (f: number) => (f >= W(w) - 2 ? b : a);
/** pose sequence: [word, pose] pairs, each from 2 frames before its word */
const seq = (first: CastPose, ...steps: [number, CastPose][]) => (f: number) => {
  let p = first;
  for (const [w, q] of steps) if (f >= W(w) - 2) p = q;
  return p;
};
/** alternate two poses every n frames (nodding, chewing) */
const alt = (a: CastPose, b: CastPose, n = 8) => (f: number) => (Math.floor(f / n) % 2 ? b : a);
/** talk flaps only while the given words are spoken (word a .. word b end) */
const talking = (base: CastPose, a: number, b: number) => (f: number): CastPose => ({ ...base, talk: f >= W(a) - 1 && f < W(b + 1) - 2 });
const LYING: CastPose = { lying: true, expr: "dead" };
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
// sea set: floatStart mark = FLOAT_A (not exported by sea.ts)
const FLOAT_START: V3 = [-3.0, 0, 3.0];

// ---------------- the shot list (SPEC order; id = index + 1) ----------------
// Cameras on the real sets start from the set builders' cam<N> hint marks (hint), with push / punch / roll / kick on
// top; graybox sets (enemyhq, spainoffice, lab) keep anchor-relative cameras.
type Def = Omit<ShotDef, "id" | "word" | "a" | "b">;
const DEFS: Def[] = [
  { // 1
    note: "officers button a uniform onto MARTIN on the steel table", set: "morgue", light: "morgue", trans: "cut",
    cast: [
      { id: "MARTIN", at: "martin", pose: { ...LYING, lie: "side" } },
      { id: "HERO", at: "hero1", pose: { expr: "sly", arms: "push", facing: "right", tilt: 8 } },
      { id: "ASSISTANT", at: "asst1", pose: { expr: "nervous", arms: "push", facing: "left", tilt: -8 } },
    ],
    cam: { at: "table", hint: { p: "cam1Pos", l: "cam1Look", p2: "cam1EndPos" }, pos: [0, 0.25, 1.0], look: [0, 0.35, 0], fov: 40, push: 0.0012, roll: [-0.035, 0.035] },
    dof: { cInf: 6, focus: { at: "martin", off: [0, 0.2, 0] } },
  },
  { // 2
    note: "insert: hand pins a Royal Marines badge on the lapel", set: "morgue", light: "morgue", trans: "cut",
    cast: [
      { id: "MARTIN", at: "martin", pose: { ...LYING, lie: "side" } },
      { id: "HERO", at: "hero1", off: [0.15, 0, 0.25], pose: { expr: "sly", arms: "pin", facing: "right", tilt: 12 } },
    ],
    cam: { at: "martin", pos: [-0.25, 0.55, 1.25], look: [-0.4, 0.3, 0], fov: 36, push: 0.006, roll: [0.04, -0.02] },
    dof: { cInf: 14, focus: { at: "martin", off: [-0.4, 0.3, 0] } },
  },
  { // 3
    note: "night sub deck: CREW tip MARTIN over the side, splash", set: "sea", light: "nightSea", trans: "cut",
    cast: [
      { id: "CREW", at: "crew1Mark", variant: 0, pose: after(12, { arms: "push", expr: "nervous", facing: "right", tilt: 10 }, { arms: "down", expr: "nervous", facing: "right" }) },
      { id: "CREW", at: "crew2Mark", variant: 1, pose: after(12, { arms: "push", expr: "stern", facing: "left", tilt: -10 }, { arms: "salute", expr: "stern", facing: "left" }) },
      { id: "MARTIN", at: "martinMark", pose: { ...LYING, lie: "side" }, path: (t) => {
        const u = clamp01((t - 0.3) / 0.4);
        return [0, 0.25 * Math.sin(Math.PI * u) - 1.2 * u * u - 0.35 * Math.max(0, t - 0.7), 2.25 * u];
      } },
    ],
    cam: { at: "martinMark", hint: { p: "cam3", l: "cam3Look", p2: "cam3End", l2: "cam3EndLook" }, pos: [0, 0, 0], look: [0, 0, 0], fov: 42, push: 0, roll: [0.05, -0.02] },
    dof: { cInf: 0 },
  },
  { // 4
    note: "overhead war-room map; a pointer taps SICILY", set: "warroom", light: "office", trans: "dissolve",
    cast: [],
    cam: { at: "sicily", hint: { p: "cam4Pos", l: "cam4Look" }, pos: [0, -0.25, 0.04], look: [0, 0, 0], fov: 36, push: 0.0015, punch: [[23, 0.006, 20]], roll: [0, 0.09] },
    dof: { cInf: 0 },
  },
  { // 5
    note: "GENERAL circles Sicily on his map, smug, red lamp", set: "enemyhq", light: "enemyRed", trans: "dissolve",
    cast: [{ id: "GENERAL", at: "general", pose: after(28, { expr: "smugAngry", arms: "point", facing: "right" }, { expr: "smug", arms: "point", facing: "right" }) }],
    cam: { at: "general", pos: [-0.5, 1.15, 2.4], look: [-0.1, 1.45, 0], fov: 40, push: 0.0025, punch: [[28, 0.007, 24]], roll: [0, -0.06] },
    dof: { cInf: 9, focus: { at: "general", off: [0, 1.55, 0] } },
  },
  { // 6
    note: "HERO raises one finger: idea (low angle)", set: "office", light: "office", trans: "dissolve",
    cast: [{ id: "HERO", at: "hero6", pose: after(38, { expr: "sly", arms: "down" }, { expr: "idea", arms: "fingerUp" }) }],
    cam: { at: "hero6", hint: { p: "cam6Pos", l: "cam6Look" }, pos: [0, 0, 0], look: [0, 0, 0], fov: 40, push: 0.0035, punch: [[35, 0.0085, 20]], roll: [0.045, 0] },
    dof: { cInf: 10, focus: { at: "hero6", off: [0, 1.55, 0] } },
  },
  { // 7
    note: "BOSS stares, one eyebrow rising", set: "office", light: "office", trans: "cut",
    cast: [{ id: "BOSS", at: "boss", pose: after(42, { expr: "stare", arms: "holdCup" }, { expr: "browRaise", arms: "holdCup" }) }],
    cam: { at: "boss", hint: { p: "cam7Pos", l: "cam7Look" }, pos: [0, 0, 0], look: [0, 0, 0], fov: 36, push: 0.003, punch: [[43, 0.0085, 20]] },
    dof: { cInf: 22, focus: { at: "boss", off: [0, 1.55, 0] } },
  },
  { // 8
    note: "BOSS deadpan mid-sip (speaks 'is a dead guy?'), HERO nodding eagerly behind", set: "office", light: "office", trans: "dissolve",
    cast: [
      { id: "BOSS", at: "boss", pose: seq({ expr: "deadpan", arms: "sip" }, [48, { expr: "deadpan", arms: "holdCup", talk: true }], [51, { expr: "browRaise", arms: "holdCup", talk: true }]) },
      { id: "HERO", at: "hero8", pose: alt({ expr: "eager", arms: "fingerUp" }, { expr: "nod", arms: "fingerUp" }, 7) },
    ],
    cam: { at: "boss", hint: { p: "cam8Pos", l: "cam8Look" }, pos: [0, 0, 0], look: [0, 0, 0], fov: 38, push: 0.0012, punch: [[50, 0.0085, 18]], roll: [-0.02, -0.05] },
    dof: { cInf: 16, focus: { at: "boss", off: [0, 1.55, 0] } },
  },
  { // 9
    note: "rainy London night, HERO with umbrella at the MORTUARY door (tilt down)", set: "london", light: "nightRain", trans: "dissolve",
    cast: [{ id: "HERO", at: "heroMark", pose: { arms: "umbrella", expr: "sly", facing: "left" } }],
    cam: { at: "heroMark", hint: { p: "cam9", l: "cam9Look", p2: "cam9End", l2: "cam9EndLook", dur: 45 }, pos: [0, 0, 0], look: [0, 0, 0], fov: 42, push: 0.0015,
      glides: [{ f: 30, dur: 55, pos: [-0.7, 1.25, 3.4], look: [0.05, 1.3, 0] }] },
    dof: { cInf: 0 },
  },
  { // 10
    note: "fridge drawer slides out with mist; toe tag UNCLAIMED (body is part of the set)", set: "morgue", light: "morgue", trans: "dissolve",
    cast: [],
    cam: { at: "toeTag", hint: { p: "cam10Pos", l: "cam10Look" }, pos: [0, 0, 0], look: [0, 0, 0], fov: 38, push: 0.003, punch: [[65, 0.007, 24]], roll: [0, 0.05] },
    dof: { cInf: 12, focus: { at: "toeTag", off: [0, 0, 0] } },
  },
  { // 11
    note: "HERO eats a sandwich by the open drawer: DO NOT EAT", set: "morgue", light: "morgue", trans: "cut",
    cast: [{ id: "HERO", at: "hero11", pose: { expr: "chew", arms: "sandwich", facing: "right" } }],
    cam: { at: "hero11", hint: { p: "cam11Pos", l: "cam11Look" }, pos: [0, 0, 0], look: [0, 0, 0], fov: 40, push: 0.003, punch: [[78, 0.0085, 22]], roll: [0, 0.06] },
    dof: { cInf: 10, focus: { at: "hero11", off: [0, 1.5, 0] } },
  },
  { // 12
    note: "overhead warm desk: documents, typewriter, lamp", set: "desk", light: "office", trans: "dissolve",
    cast: [],
    cam: { at: "desk", hint: { p: "cam12Pos", l: "cam12Look" }, pos: [0, 0, 0.01], look: [0, 0, 0], fov: 42, push: 0.003, roll: [-0.05, 0] },
    dof: { cInf: 0 },
  },
  { // 13
    note: "macro: ID card MAJOR W. MARTIN gets STAMPED (word 92)", set: "desk", light: "office", trans: "cut",
    cast: [],
    cam: { at: "idCard", hint: { p: "cam13Pos", l: "cam13Look" }, pos: [0, 0, 0], look: [0, 0, 0], fov: 38, push: 0.003, punch: [[92, 0.0085, 14]] },
    dof: { cInf: 10, focus: { at: "idCard", off: [0, 0, 0] } },
  },
  { // 14
    note: "photo of PAM slides into a wallet", set: "desk", light: "office", trans: "dissolve",
    cast: [],
    cam: { at: "wallet", hint: { p: "cam14Pos", l: "cam14Look" }, pos: [0, 0, 0], look: [0, 0, 0], fov: 38, push: 0.003, punch: [[98, 0.006, 20]], roll: [0.03, -0.02] },
    dof: { cInf: 18, focus: { at: "wallet", off: [0, 0, 0] } },
  },
  { // 15
    note: "two love letters with red heart seals (pan)", set: "desk", light: "office", trans: "cut",
    cast: [],
    cam: { at: "letter1", hint: { p: "cam15Pos", l: "cam15Look" }, pos: [-0.06, 0, 0], look: [-0.06, 0, 0], fov: 38, push: 0.0015,
      glides: [{ f: 0, dur: 24, at: "letter2", pos: [0.0, 0.36, 0.42], look: [0, 0, 0] }] },
    dof: { cInf: 10 },
  },
  { // 16
    note: "ring box snaps shut with a sparkle; receipt 1 DIAMOND RING", set: "desk", light: "office", trans: "cut",
    cast: [],
    cam: { at: "ringBox", pos: [0.05, 0.3, 0.36], look: [0.02, 0.02, 0], fov: 38, push: 0.004, punch: [[106, 0.0085, 14]], roll: [0, -0.05] },
    dof: { cInf: 18, focus: { at: "ringBox", off: [0, 0.03, 0] } },
  },
  { // 17
    note: "bank letter OVERDRAWN! shaking, steam", set: "desk", light: "office", trans: "cut",
    cast: [],
    cam: { at: "bankLetter", hint: { p: "cam17Pos", l: "cam17Look" }, pos: [0, 0, 0], look: [0, 0, 0], fov: 38, push: 0.003, punch: [[112, 0.006, 20], [118, 0.0085, 16]] },
    dof: { cInf: 8, focus: { at: "bankLetter", off: [0, 0, 0] } },
  },
  { // 18
    note: "macro: handcuff clicks the briefcase to MARTIN's belt (word 127)", set: "morgue", light: "morgue", trans: "dissolve",
    cast: [{ id: "MARTIN", at: "martin", pose: { ...LYING, lie: "side", arms: "briefcase", chain: false } }],
    cam: { at: "cuff", pos: [0.15, 0.85, 1.35], look: [-0.2, 0.05, 0], fov: 40, push: 0.0035, punch: [[127, 0.0085, 18]], roll: [0.04, 0] },
    dof: { cInf: 18, focus: { at: "cuff", off: [0, 0, 0] } },
  },
  { // 19
    note: "TOP SECRET envelope opens; arrow to GREECE on the wall map", set: "warroom", light: "office", trans: "dissolve",
    cast: [],
    cam: { at: "envelope", hint: { p: "cam19Pos", l: "cam19Look" }, pos: [0.15, 0.05, 0.45], look: [0.35, 0, 0], fov: 46, push: 0.0025, punch: [[138, 0.0085, 22]], roll: [0, 0.05] },
    dof: { cInf: 6 },
  },
  { // 20
    note: "BOSS spits coffee, eyes wide; then 'a fake letter? from a corpse?'", set: "office", light: "office", trans: "cut",
    cast: [{ id: "BOSS", at: "boss", pose: seq({ expr: "spitTake", arms: "sip" }, [140, { expr: "shock", arms: "holdCup", talk: true }], [146, { expr: "stare", arms: "holdCup" }]) }],
    cam: { at: "boss", hint: { p: "cam20Pos", l: "cam20Look" }, pos: [0, 0, 0.5], look: [0, 0, 0], fov: 38, push: 0.002, punch: [[139, 0.0085, 20], [143, 0.006, 16]], roll: [0, -0.07] },
    dof: { cInf: 20, focus: { at: "boss", off: [0, 1.55, 0] } },
  },
  { // 21
    note: "black moonlit sea: the submarine surfaces (darkest), pull-out", set: "sea", light: "nightSea", trans: "dissolve",
    cast: [],
    cam: { at: "tower", hint: { p: "cam21", l: "cam21Look", p2: "cam21End", l2: "cam21EndLook" }, pos: [0, 0, 0], look: [0, 0, 0], fov: 42, push: 0 },
    dof: { cInf: 0 },
  },
  { // 22
    note: "CREW salute; MARTIN floats away face-down (tilt down)", set: "sea", light: "nightSea", trans: "dissolve",
    cast: [
      { id: "CREW", at: "crew1Mark", variant: 0, pose: { arms: "salute", expr: "proud" } },
      { id: "CREW", at: "crew2Mark", variant: 1, pose: { arms: "salute", expr: "proud" } },
      { id: "MARTIN", at: "floatStart", pose: { ...LYING, lie: "float", arms: "briefcase" }, path: (t, f) => sub(seaFloat(t, f).pos, FLOAT_START) },
    ],
    cam: { at: "floatStart", hint: { p: "cam22", l: "cam22Look", p2: "cam22End", l2: "cam22EndLook" }, pos: [0, 0, 0], look: [0, 0, 0], fov: 40, push: 0.001, roll: [-0.03, 0.02] },
    dof: { cInf: 0 },
  },
  { // 23
    note: "dawn beach: a wave carries MARTIN ashore; FISHERMAN points", set: "beach", light: "dawn", trans: "dissolve",
    cast: [
      { id: "MARTIN", at: "martinMark", pose: { ...LYING, lie: "top" }, path: (t, f) => sub(beachMartin(t, f).pos, beachMartin(99, f).pos) },
      { id: "FISHERMAN", at: "fishermanMark", pose: after(162, { expr: "confused", arms: "down", facing: "left" }, { expr: "shock", arms: "point", facing: "left" }) },
    ],
    cam: { at: "martinMark", hint: { p: "cam23", l: "cam23Look", p2: "cam23End", l2: "cam23EndLook" }, pos: [0, 0, 0], look: [0, 0, 0], fov: 44, push: 0.0015, roll: [0.03, -0.01] },
    dof: { cInf: 5 },
  },
  { // 24
    note: "SPY peeks from behind a palm with binoculars", set: "beach", light: "dawn", trans: "cut",
    cast: [{ id: "SPY", at: "spyMark", off: [0.3, 0, 0], pose: { expr: "peek", arms: "binoculars", facing: "left" } }],
    cam: { at: "spyMark", pos: [2.2, 1.25, -2.2], look: [0.3, 1.5, 0], fov: 38, push: 0.0035, punch: [[169, 0.0085, 20]], roll: [0.05, 0] },
    dof: { cInf: 10, focus: { at: "spyMark", off: [0.3, 1.5, 0] } },
  },
  { // 25
    note: "OFFICIAL slides the briefcase across; HERO receives it", set: "spainoffice", light: "office", trans: "dissolve",
    cast: [
      { id: "OFFICIAL", at: "official", pose: { expr: "forced", arms: "slide", facing: "right" } },
      { id: "HERO", at: "hero", pose: after(176, { expr: "sly", arms: "down", facing: "left" }, { expr: "smug", arms: "receive", facing: "left" }) },
    ],
    cam: { at: "desk", hint: { p: "cam25Pos", l: "cam25Look" }, pos: [0.3, 0.1, 0.9], look: [0.35, 0.35, 0], fov: 48, push: 0.0025, punch: [[176, 0.006, 20]] },
    dof: { cInf: 6 },
  },
  { // 26
    note: "HERO peers into a brass microscope", set: "lab", light: "lab", trans: "dissolve",
    cast: [{ id: "HERO", at: "hero", pose: { expr: "squint", arms: "down", facing: "left", tilt: -10 } }],
    cam: { at: "hero", pos: [-0.45, 1.1, 2.0], look: [-0.3, 1.3, -0.3], fov: 40, push: 0.0035, punch: [[183, 0.006, 22]], roll: [0, 0.05] },
    dof: { cInf: 16, focus: { at: "hero", off: [0, 1.5, 0] } },
  },
  { // 27
    note: "microscope POV: paper fold opened and refolded", set: "lab", light: "lab", trans: "cut",
    cast: [],
    cam: { at: "micro", hint: { p: "cam27Pos", l: "cam27Look" }, pos: [0, 0, 0.02], look: [0, 0, 0], fov: 34, push: 0.004, punch: [[188, 0.006, 20]], roll: [0, 0.1] },
    dof: { cInf: 0 },
  },
  { // 28
    note: "SPY inspects a too-perfect document, frowns, tosses it", set: "enemyhq", light: "enemyRed", trans: "dissolve",
    cast: [{ id: "SPY", at: "spy", pose: after(199, { expr: "frown", arms: "magnifier" }, { expr: "frown", arms: "toss" }) }],
    cam: { at: "spy", hint: { p: "cam28Pos", l: "cam28Look" }, pos: [0, 0, 0], look: [0, 0, 0], fov: 40, push: 0.0025, punch: [[194, 0.0085, 18]], roll: [-0.04, 0.02] },
    dof: { cInf: 10, focus: { at: "spy", off: [0, 1.55, 0] } },
  },
  { // 29
    note: "SPY nods at the overdraft letter, pins it to the GENERAL's wall", set: "enemyhq", light: "enemyRed", trans: "cut",
    cast: [{ id: "SPY", at: "spy29", pose: alt({ expr: "convinced", arms: "pin", facing: "left" }, { expr: "nod", arms: "pin", facing: "left" }, 9) }],
    cam: { at: "spy29", hint: { p: "cam29Pos", l: "cam29Look" }, pos: [0, 0, 0], look: [0, 0, 0], fov: 40, push: 0.003, punch: [[204, 0.008, 20]], roll: [0.03, -0.02] },
    dof: { cInf: 8 },
  },
  { // 30
    note: "park bench: STRANGER in pilot cap, HERO squints, doubtful", set: "park", light: "parkDay", trans: "dissolve",
    cast: [
      { id: "STRANGER", at: "strangerMark", pose: talking({ expr: "proud", arms: "down", facing: "right" }, 207, 211) },
      { id: "HERO", at: "heroMark", pose: after(213, { expr: "squint", facing: "left" }, { expr: "doubt", facing: "left" }) },
    ],
    cam: { at: "bench", hint: { p: "cam30", l: "cam30Look", p2: "cam30End", l2: "cam30EndLook" }, pos: [0, 0, 0], look: [0, 0.2, 0], fov: 40, push: 0.001, punch: [[213, 0.005, 22]] },
    dof: { cInf: 6 },
  },
  { // 31
    note: "STRANGER's sad tray of grey mush; HERO nods, convinced", set: "park", light: "parkDay", trans: "cut",
    cast: [
      { id: "STRANGER", at: "strangerMark", pose: talking({ expr: "sad", arms: "tray", facing: "right" }, 216, 220) },
      { id: "HERO", at: "heroMark", pose: after(222, { expr: "squint", facing: "left" }, { expr: "convinced", facing: "left" }) },
    ],
    cam: { at: "strangerMark", hint: { p: "cam31", l: "cam31Look" }, pos: [0.15, 0.15, 0], look: [0.15, 0.35, 0], fov: 40, push: 0.003, punch: [[220, 0.0085, 20]], roll: [0, 0.06] },
    dof: { cInf: 12 },
  },
  { // 32
    note: "3 grey tanks roll into a white Greek village (wide pull-out)", set: "greece", light: "medDay", trans: "dissolve",
    cast: [{ id: "TANKMAN", at: "tank0", off: [0, -1.1, 0], pose: { expr: "grin", arms: "wave" }, path: (t) => sub(greeceTank(0, t).hatch, greeceTank(0, 0).pos) }],
    cam: { at: "tank0", hint: { p: "cam32", l: "cam32Look", p2: "cam32End", l2: "cam32EndLook" }, pos: [0, 0, 0], look: [0, 0, 0], fov: 42, push: 0 },
    dof: { cInf: 0 },
  },
  { // 33
    note: "golden morning: landing boats hit an empty Sicilian beach; GUARD drops his sandwich", set: "sicily", light: "golden", trans: "dissolve",
    cast: [
      ...[0, 1, 2].flatMap((b) => [-0.5, 0.5].map((dx, j): CastEntry => ({ id: "ALLIES", at: "boat" + b, variant: b * 2 + j, off: [dx, 0.3, 0], pose: { expr: "eager" },
        path: (t, f) => sub(sicilyBoat(b, t, f).pos, sicilyBoat(b, 5).pos) }))),
      { id: "GUARD", at: "guardMark", pose: after(236, { expr: "confused", arms: "sandwich", facing: "left" }, { expr: "shock", arms: "sandwichDrop", facing: "left" }) },
    ],
    cam: { at: "guardMark", hint: { p: "cam33", l: "cam33Look", p2: "cam33End", l2: "cam33EndLook" }, pos: [0, 0, 0], look: [0, 0, 0], fov: 42, push: 0.001, roll: [0.03, -0.02] },
    dof: { cInf: 0 },
  },
  { // 34
    note: "sunset cemetery: HONOR GUARD salutes the grave of WILLIAM MARTIN", set: "cemetery", light: "sunset", trans: "dissolve",
    cast: [1, 2, 3].map((k): CastEntry => ({ id: "HONORGUARD", at: `guard${k}Mark`, variant: k - 1, pose: { expr: "proud", arms: "salute", facing: "left" } })),
    cam: { at: "grave", hint: { p: "cam34", l: "cam34Look", p2: "cam34End", l2: "cam34EndLook" }, pos: [-0.3, 0.1, 1.3], look: [0.6, 0.1, 0], fov: 40, push: 0.0008, roll: [-0.03, 0.01] },
    dof: { cInf: 4 },
  },
  { // 35
    note: "close on the headstone with flowers, sunset flare; hard stop", set: "cemetery", light: "sunset", trans: "cut",
    cast: [],
    cam: { at: "headstoneText", hint: { p: "cam35", l: "cam35Look" }, pos: [0, 0, 0], look: [0, 0, 0], fov: 38, push: 0.0018, punch: [[254, 0.004, 16]] },
    dof: { cInf: 10, focus: { at: "headstoneText", off: [0, 0, 0] } },
  },
];
if (DEFS.length !== SHOT_WORDS.length) throw new Error(`story.ts: ${DEFS.length} shots vs ${SHOT_WORDS.length} words`);

export const SHOTS: ShotDef[] = DEFS.map((d, k) => ({
  ...d, id: k + 1, word: SHOT_WORDS[k], a: SHOT_STARTS[k], b: k + 1 < DEFS.length ? SHOT_STARTS[k + 1] : TOTAL,
}));

// ---------------- transitions ----------------
/** dissolve length (frames), centred on the incoming shot's first frame */
export const XFADE = 9;
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
/** layers to draw at frame f: the base shot, plus the next shot fading in during a dissolve */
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

/** push-in amount since f0: rate per frame, plus punches (8 f soft edges) starting 3 f before their word */
const pushS = (f: number, f0: number, rate: number, punch: [number, number, number?][] = []) => {
  let s = rate * Math.max(0, f - f0);
  for (const [w, p, n = 24] of punch) {
    const p0 = W(w) - 3, x = f - p0;
    if (x <= 0 || p <= rate) continue;
    for (let i = 0; i < Math.min(x, n); i++) s += (p - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  }
  return s;
};

/** impact kicks: [word, gain]. Image offset flips sign every frame, decays to 0 over 7 f (template v14). */
export const KICKS: [number, number][] = [
  [12, 1.3],   // shot 3 splash ("sea")
  [92, 1.5],   // shot 13 STAMP ("Martin")
  [106, 0.7],  // shot 16 ring box snaps shut ("ring")
  [116, 0.8],  // shot 17 the letter yells ("it's ...
  [118, 1.2],  //          ... yelling")
  [127, 1.2],  // shot 18 handcuff click ("belt")
  [139, 1.5],  // shot 20 spit-take ("Wait")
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
  // pull-out (reveal), then a slow continuing drift back so the end of the shot still moves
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
  const m = (4 / 640) * Math.tan((fov * Math.PI) / 360) * L * a; // ~4 px at 720p per unit gain
  return { ...cam, look: [look[0] - (d[2] / hz) * m, look[1] + 0.6 * m, look[2] + (d[0] / hz) * m], roll: roll + a * 0.006 };
};

/** depth of field for shot id: cInf (px at 1080x1920, 0 = sharp) and the focus point (default: the camera look point) */
export const dofFor = (id: number) => SHOTS[id - 1].dof;
export const focusAt = (id: number, f: number, M: MarkFn): V3 => {
  const d = dofFor(id);
  return d.focus ? add(M(d.focus.at ?? SHOTS[id - 1].cam.at), d.focus.off) : camAt(id, f, M).look;
};
