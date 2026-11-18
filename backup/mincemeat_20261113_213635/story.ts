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
export type PoseFn = Pose | ((f: number) => Pose);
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
export type CamSpec = {
  at: string;                                  // anchor mark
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
const after = (w: number, a: Pose, b: Pose) => (f: number) => (f >= W(w) - 2 ? b : a);
/** alternate two poses every n frames (nodding, chewing) */
const alt = (a: Pose, b: Pose, n = 8) => (f: number) => (Math.floor(f / n) % 2 ? b : a);
const LYING: Pose = { lying: true, expr: "dead" };

// ---------------- the shot list (SPEC order; id = index + 1) ----------------
type Def = Omit<ShotDef, "id" | "word" | "a" | "b">;
const DEFS: Def[] = [
  { // 1
    note: "officers button a uniform onto MARTIN on the steel table", set: "morgue", light: "morgue", trans: "cut",
    cast: [
      { id: "MARTIN", at: "table", pose: LYING },
      { id: "HERO", at: "hero", pose: { expr: "sly", arms: "push", facing: "left" } },
      { id: "ASSISTANT", at: "assistant", pose: { expr: "nervous", arms: "push" } },
    ],
    cam: { at: "table", pos: [0.5, 1.8, 4.0], look: [0.05, 0.7, -0.3], fov: 40, push: 0.002, roll: [-0.035, 0.035] },
    dof: { cInf: 6 },
  },
  { // 2
    note: "insert: hand pins a Royal Marines badge on the lapel", set: "morgue", light: "morgue", trans: "cut",
    cast: [{ id: "MARTIN", at: "table", pose: LYING }],
    cam: { at: "table", pos: [-0.15, 0.75, 0.9], look: [-0.35, 0.25, 0], fov: 34, push: 0.005 },
    dof: { cInf: 14 },
  },
  { // 3
    note: "night sub deck: CREW tip MARTIN over the side, splash", set: "sea", light: "nightSea", trans: "cut",
    cast: [
      { id: "CREW", at: "crew1", variant: 0, pose: { arms: "push", expr: "nervous" } },
      { id: "CREW", at: "crew2", variant: 1, pose: { arms: "push" } },
      { id: "MARTIN", at: "edge", pose: LYING, path: (t) => {
        const u = clamp01((t - 0.35) / 0.45);
        return [0, 0.1 - 1.6 * u * u, 1.6 * u];
      } },
    ],
    cam: { at: "edge", pos: [2.5, 1.6, 5.5], look: [0.3, 0, 0.6], fov: 42, pull: [1.7, 30] },
    dof: { cInf: 0 },
  },
  { // 4
    note: "overhead war-room map; a pointer taps SICILY", set: "warroom", light: "office", trans: "dissolve",
    cast: [],
    cam: { at: "mapTable", pos: [0, 3.6, 0.5], look: [0, 0, 0], fov: 40, push: 0.0015, punch: [[23, 0.006, 20]], roll: [0, 0.09] },
    dof: { cInf: 0 },
  },
  { // 5
    note: "GENERAL circles Sicily on his map, smug, red lamp", set: "enemyhq", light: "enemyRed", trans: "dissolve",
    cast: [{ id: "GENERAL", at: "general", pose: { expr: "smug", arms: "point", facing: "right" } }],
    cam: { at: "general", pos: [1.8, 1.7, 3.4], look: [0.5, 1.3, 0.4], fov: 40, push: 0.0025, punch: [[28, 0.007, 24]], roll: [0, -0.06] },
    dof: { cInf: 9, focus: { at: "general", off: [0, 1.55, 0] } },
  },
  { // 6
    note: "HERO raises one finger: idea", set: "office", light: "office", trans: "dissolve",
    cast: [{ id: "HERO", at: "hero", pose: after(38, { expr: "sly", arms: "down" }, { expr: "idea", arms: "fingerUp" }) }],
    cam: { at: "hero", pos: [0.7, 0.6, 2.8], look: [0, 1.45, 0], fov: 40, push: 0.0035, punch: [[38, 0.008, 24]], roll: [0.045, 0] },
    dof: { cInf: 10, focus: { at: "hero", off: [0, 1.55, 0] } },
  },
  { // 7
    note: "BOSS stares, one eyebrow rising", set: "office", light: "office", trans: "cut",
    cast: [{ id: "BOSS", at: "boss", pose: after(42, { expr: "stare", arms: "holdCup" }, { expr: "browRaise", arms: "holdCup" }) }],
    cam: { at: "boss", pos: [0.15, 1.6, 2.0], look: [0, 1.55, 0], fov: 36, push: 0.003, punch: [[43, 0.0085, 20]] },
    dof: { cInf: 12 },
  },
  { // 8
    note: "BOSS deadpan mid-sip, HERO nodding eagerly behind", set: "office", light: "office", trans: "dissolve",
    cast: [
      { id: "BOSS", at: "boss", pose: { expr: "deadpan", arms: "sip" } },
      { id: "HERO", at: "boss", off: [-1.2, 0, -1.1], pose: alt({ expr: "eager", arms: "down" }, { expr: "nod", arms: "down" }) },
    ],
    cam: { at: "boss", pos: [0.6, 1.55, 2.2], look: [-0.35, 1.45, -0.4], fov: 38, push: 0.001, roll: [-0.02, -0.045] },
    dof: { cInf: 9, focus: { at: "boss", off: [0, 1.55, 0] } },
  },
  { // 9
    note: "rainy London night, HERO with umbrella at the MORTUARY door", set: "london", light: "nightRain", trans: "dissolve",
    cast: [{ id: "HERO", at: "hero", pose: { arms: "umbrella", expr: "sly", facing: "left" } }],
    cam: { at: "door", pos: [1.2, 2.4, 7.5], look: [1.6, 4.0, 1.8], fov: 42, push: 0.0015, glides: [{ f: 0, dur: 45, look: [-0.4, 1.3, 1.2] }] },
    dof: { cInf: 0 },
  },
  { // 10
    note: "fridge drawer slides out with mist; toe tag UNCLAIMED", set: "morgue", light: "morgue", trans: "dissolve",
    cast: [{ id: "MARTIN", at: "drawer", pose: LYING }],
    cam: { at: "drawer", pos: [1.3, 1.2, 2.2], look: [0, 0.15, 0.4], fov: 38, push: 0.0035, punch: [[65, 0.007, 24]] },
    dof: { cInf: 12 },
  },
  { // 11
    note: "HERO eats a sandwich by the open drawer: DO NOT EAT", set: "morgue", light: "morgue", trans: "cut",
    cast: [
      { id: "HERO", at: "drawerSide", pose: alt({ expr: "chew", arms: "sandwich" }, { expr: "chew", arms: "sandwich", talk: true }, 5) },
      { id: "MARTIN", at: "drawer", pose: LYING },
    ],
    cam: { at: "drawerSide", pos: [0.9, 1.45, 2.6], look: [-0.3, 1.25, -0.2], fov: 40, push: 0.003, punch: [[78, 0.0085, 22]], roll: [0, 0.06] },
    dof: { cInf: 10 },
  },
  { // 12
    note: "overhead warm desk: documents, typewriter, lamp", set: "desk", light: "office", trans: "dissolve",
    cast: [],
    cam: { at: "desk", pos: [0, 2.3, 0.45], look: [0, 0, 0], fov: 42, push: 0.003, roll: [-0.05, 0] },
    dof: { cInf: 0 },
  },
  { // 13
    note: "macro: ID card MAJOR W. MARTIN gets STAMPED", set: "desk", light: "office", trans: "cut",
    cast: [],
    cam: { at: "idCard", pos: [0, 0.5, 0.28], look: [0, 0, 0], fov: 36, push: 0.004, punch: [[92, 0.008, 16]] },
    dof: { cInf: 12 },
  },
  { // 14
    note: "photo of PAM slides into a wallet", set: "desk", light: "office", trans: "dissolve",
    cast: [{ id: "PAM", at: "wallet", scale: 0.1, pose: { expr: "smile" }, path: (t) => [0, 0.005, 0.22 * (1 - glide(t / 1.2))] }],
    cam: { at: "wallet", pos: [0.15, 0.6, 0.45], look: [0, 0.02, 0], fov: 38, push: 0.003, punch: [[98, 0.006, 20]] },
    dof: { cInf: 12 },
  },
  { // 15
    note: "two love letters with red heart seals (pan)", set: "desk", light: "office", trans: "cut",
    cast: [],
    cam: { at: "letters", pos: [-0.12, 0.55, 0.38], look: [-0.12, 0, 0], fov: 38, push: 0.0015, glides: [{ f: 0, dur: 21, pos: [0.12, 0.55, 0.38], look: [0.12, 0, 0] }] },
    dof: { cInf: 12 },
  },
  { // 16
    note: "ring box snaps shut with a sparkle; receipt 1 DIAMOND RING", set: "desk", light: "office", trans: "cut",
    cast: [],
    cam: { at: "ringBox", pos: [0.1, 0.32, 0.3], look: [0, 0.03, 0], fov: 36, push: 0.004, punch: [[106, 0.0085, 14]] },
    dof: { cInf: 14 },
  },
  { // 17
    note: "bank letter OVERDRAWN! shaking, steam", set: "desk", light: "office", trans: "cut",
    cast: [],
    cam: { at: "bankLetter", pos: [0, 0.62, 0.35], look: [0, 0, 0], fov: 38, push: 0.003, punch: [[112, 0.006, 20]] },
    dof: { cInf: 10 },
  },
  { // 18
    note: "macro: handcuff clicks the briefcase to MARTIN's belt", set: "morgue", light: "morgue", trans: "dissolve",
    cast: [{ id: "MARTIN", at: "table", pose: { ...LYING, arms: "briefcase" } }],
    cam: { at: "table", pos: [0.6, 0.75, 1.0], look: [0.25, 0.12, 0.05], fov: 36, push: 0.004, punch: [[121, 0.0085, 20]] },
    dof: { cInf: 14 },
  },
  { // 19
    note: "TOP SECRET envelope opens; arrow to GREECE on the map", set: "warroom", light: "office", trans: "dissolve",
    cast: [],
    cam: { at: "envelope", pos: [-0.1, 0.45, 0.75], look: [0.35, 0, -0.5], fov: 40, push: 0.0025, punch: [[138, 0.007, 24]], roll: [0, 0.05] },
    dof: { cInf: 8, focus: { at: "envelope", off: [0, 0, 0] } },
  },
  { // 20
    note: "BOSS spits coffee, eyes wide", set: "office", light: "office", trans: "cut",
    cast: [{ id: "BOSS", at: "boss", pose: after(146, { expr: "spitTake", arms: "sip" }, { expr: "stare", arms: "holdCup" }) }],
    cam: { at: "boss", pos: [0.25, 1.55, 2.6], look: [0, 1.5, 0], fov: 38, push: 0.002, punch: [[139, 0.0085, 20]], roll: [0, -0.07],
      glides: [{ w: 145, dur: 20, pos: [0.1, 1.58, 1.5], look: [0, 1.55, 0] }] },
    dof: { cInf: 12 },
  },
  { // 21
    note: "black moonlit sea: the submarine surfaces (darkest)", set: "sea", light: "nightSea", trans: "dissolve",
    cast: [],
    cam: { at: "sub", pos: [7, 2.8, 15], look: [0, 1.2, 0], fov: 42, pull: [1.5, 45] },
    dof: { cInf: 0 },
  },
  { // 22
    note: "CREW salute; MARTIN floats away face-down", set: "sea", light: "nightSea", trans: "dissolve",
    cast: [
      { id: "CREW", at: "crew1", variant: 0, pose: { arms: "salute", expr: "proud" } },
      { id: "CREW", at: "crew2", variant: 1, pose: { arms: "salute", expr: "proud" } },
      { id: "MARTIN", at: "water", pose: LYING, path: (t) => [0.25 * t, 0, 0.1 * t] },
    ],
    cam: { at: "deck", pos: [2.5, 2.4, 9.5], look: [1.0, 1.5, 0.4], fov: 40, push: 0.0012, glides: [{ f: 6, dur: 36, at: "water", look: [0, 0.1, 0] }] },
    dof: { cInf: 0 },
  },
  { // 23
    note: "dawn beach: a wave carries MARTIN ashore; FISHERMAN points", set: "beach", light: "dawn", trans: "dissolve",
    cast: [
      { id: "MARTIN", at: "shore", pose: LYING, path: (t) => { const u = glide(t / 1.4); return [-0.6 + 0.6 * u, 0, -2.2 + 2.2 * u]; } },
      { id: "FISHERMAN", at: "fisherman", pose: { expr: "confused", arms: "point", facing: "left" } },
    ],
    cam: { at: "shore", pos: [2.6, 1.5, 6.5], look: [0.6, 0.7, 0.6], fov: 40, push: 0.0025 },
    dof: { cInf: 5 },
  },
  { // 24
    note: "SPY peeks from behind a palm with binoculars", set: "beach", light: "dawn", trans: "cut",
    cast: [{ id: "SPY", at: "spy", pose: { expr: "peek", arms: "binoculars", facing: "right" } }],
    cam: { at: "spy", pos: [0.9, 1.6, 2.5], look: [0, 1.55, 0], fov: 38, push: 0.0035, punch: [[169, 0.0085, 20]], roll: [0.05, 0] },
    dof: { cInf: 12 },
  },
  { // 25
    note: "OFFICIAL slides the briefcase across; HERO receives it", set: "spainoffice", light: "office", trans: "dissolve",
    cast: [
      { id: "OFFICIAL", at: "official", pose: { expr: "smug", arms: "push", facing: "right" } },
      { id: "HERO", at: "hero", pose: { expr: "sly", arms: "down", facing: "left" } },
    ],
    cam: { at: "desk", pos: [0.3, 1.2, 3.4], look: [0, 0.45, 0], fov: 42, push: 0.002, punch: [[178, 0.006, 20]] },
    dof: { cInf: 6 },
  },
  { // 26
    note: "HERO peers into a brass microscope", set: "lab", light: "lab", trans: "dissolve",
    cast: [{ id: "HERO", at: "hero", pose: { expr: "squint", facing: "right" } }],
    cam: { at: "microscope", pos: [1.0, 0.6, 2.2], look: [-0.35, 0.45, 0.25], fov: 40, push: 0.0035, punch: [[183, 0.006, 22]] },
    dof: { cInf: 12, focus: { at: "hero", off: [0, 1.5, 0] } },
  },
  { // 27
    note: "microscope POV: paper fold opened and refolded", set: "lab", light: "lab", trans: "cut",
    cast: [],
    cam: { at: "macro", pos: [0, 0.38, 0.03], look: [0, 0, 0], fov: 30, push: 0.004, punch: [[188, 0.006, 20]], roll: [0, 0.1] },
    dof: { cInf: 0 },
  },
  { // 28
    note: "SPY inspects a too-perfect document, frowns, tosses it", set: "enemyhq", light: "enemyRed", trans: "dissolve",
    cast: [{ id: "SPY", at: "spy", pose: after(199, { expr: "frown", arms: "magnifier" }, { expr: "frown", arms: "toss" }) }],
    cam: { at: "spy", pos: [-0.7, 1.6, 2.5], look: [0, 1.45, 0], fov: 40, push: 0.0025, punch: [[200, 0.006, 20]], roll: [-0.04, 0.02] },
    dof: { cInf: 10 },
  },
  { // 29
    note: "SPY nods at the overdraft letter, pins it to the GENERAL's wall", set: "enemyhq", light: "enemyRed", trans: "cut",
    cast: [{ id: "SPY", at: "wallSpy", pose: { expr: "nod", arms: "pin", facing: "left" } }],
    cam: { at: "wallSpy", pos: [1.0, 1.6, 2.4], look: [0.3, 1.45, -0.4], fov: 40, push: 0.003, punch: [[204, 0.008, 20]] },
    dof: { cInf: 8 },
  },
  { // 30
    note: "park bench: STRANGER in pilot cap, HERO squints, doubtful", set: "park", light: "parkDay", trans: "dissolve",
    cast: [
      { id: "STRANGER", at: "stranger", pose: { expr: "proud", arms: "down", facing: "right" } },
      { id: "HERO", at: "hero", pose: { expr: "squint", facing: "left" } },
    ],
    cam: { at: "bench", pos: [0, 1.35, 4.4], look: [0, 1.15, 0.4], fov: 40, push: 0.0015, punch: [[213, 0.005, 22]] },
    dof: { cInf: 6 },
  },
  { // 31
    note: "STRANGER's sad tray of grey mush; HERO nods, convinced", set: "park", light: "parkDay", trans: "cut",
    cast: [
      { id: "STRANGER", at: "stranger", pose: { expr: "sad", arms: "tray", facing: "right" } },
      { id: "HERO", at: "hero", pose: alt({ expr: "nod" }, { expr: "convinced" }, 9) },
    ],
    cam: { at: "stranger", pos: [0.35, 1.4, 2.3], look: [0.1, 1.2, 0], fov: 38, push: 0.003, punch: [[217, 0.0085, 20]], roll: [0, 0.06] },
    dof: { cInf: 12 },
  },
  { // 32
    note: "3 grey tanks roll into a white Greek village", set: "greece", light: "medDay", trans: "dissolve",
    cast: [{ id: "TANKMAN", at: "tankman", off: [0, -1.1, 0], pose: { expr: "smug" } }],
    cam: { at: "street", pos: [9, 2.6, 1.2], look: [-3, 1.3, 0], fov: 42, pull: [1.6, 40] }, // down the street axis (houses at |z| >= 4)
    dof: { cInf: 0 },
  },
  { // 33
    note: "golden morning: landing boats hit an empty Sicilian beach; GUARD drops his sandwich", set: "sicily", light: "golden", trans: "dissolve",
    cast: [
      ...[0, 1, 2].flatMap((b) => [-0.5, 0.5].map((dx, j): CastEntry => ({ id: "ALLIES", at: "boat" + b, variant: b * 2 + j, off: [dx, 0.3, 0], pose: { expr: "eager" } }))),
      { id: "GUARD", at: "guard", pose: after(236, { expr: "confused", arms: "sandwich" }, { expr: "confused", arms: "down" }) },
    ],
    cam: { at: "beach", pos: [5, 2.6, 9], look: [0, 1.0, -3], fov: 42, push: 0.002, roll: [0.03, -0.02] },
    dof: { cInf: 0 },
  },
  { // 34
    note: "sunset cemetery: HONOR GUARD salutes the grave of WILLIAM MARTIN", set: "cemetery", light: "sunset", trans: "dissolve",
    cast: [0, 1, 2].map((k): CastEntry => ({ id: "HONORGUARD", at: "guard" + k, variant: k, pose: { expr: "proud", arms: "salute", facing: "right" } })),
    cam: { at: "grave", pos: [2.4, 1.5, 6.2], look: [-1.0, 0.9, 0.4], fov: 40, push: 0.0015 },
    dof: { cInf: 4 },
  },
  { // 35
    note: "close on the headstone with flowers, sunset flare; hard stop", set: "cemetery", light: "sunset", trans: "cut",
    cast: [],
    cam: { at: "headstone", pos: [0.35, 0.15, 1.7], look: [0, 0, 0], fov: 38, push: 0.002 },
    dof: { cInf: 12 },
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
