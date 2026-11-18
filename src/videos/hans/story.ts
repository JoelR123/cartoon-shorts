// CLEVER HANS timeline (lead). 38 shots, each starting on a PHRASE of the narration (timing.ts P()), so any take of
// the same script re-times everything. A shot names its set, light preset, cast (at set marks), optional cobra swarm,
// and camera (anchor mark + offsets). Camera grammar as the template: every frame moves; push-ins 0.1-0.4 %/f, punches
// on key words, pull-outs only for reveals, slow Dutch rolls, impact kicks. 9-frame dissolves centred 2 f before the
// shot's word, hard cuts on impacts and gags.
import type { SetId, LightId, CastId, V3 } from "./contract";
import { FPS, TOTAL, P, wordFrame } from "./timing";
import type { CastPose } from "./cast";
import { hoofAt } from "./props";
/** pose fields this film adds: a chalkboard/card text the owner holds, the hoof phase (props.hoofAt), Hans's blinkers */
export type HPose = CastPose & { board?: string; hoof?: number; blinkers?: boolean };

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
const DEFS: Def[] = [
  { phrase: "He taught his horse", note: "HOOK: the owner points at a chalkboard '3 + 2 = ?'; Hans taps his hoof", set: "courtyard", light: "day", trans: "cut",
    cast: [
      { id: "OWNER", at: "owner", pose: { expr: "proud", arms: "board", facing: "right", board: "3 + 2 = ?" } },
      { id: "HANS", at: "hans", pose: (f) => ({ expr: "focus", hoof: hoofAt(f) }) },
    ],
    cam: { at: "hans", pos: [-0.6, 1.5, 4.6], look: [-0.6, 1.2, 0], fov: 42, push: 0.003, roll: [-0.03, 0.02], orbit: [-8, 5] },
    dof: { cInf: 6, focus: { at: "hans", off: [-0.6, 1.3, 0] } } },
  { phrase: "to do math", note: "macro: the hoof stamps the cobbles, dust puffs", set: "courtyard", light: "day", trans: "cut",
    cast: [{ id: "HANS", at: "hans", pose: (f) => ({ expr: "focus", hoof: hoofAt(f) }) }],
    cam: { at: "hoof", pos: [0.15, 0.3, 1.2], look: [0, 0.25, 0], fov: 36, push: 0.004 },
    dof: { cInf: 16, focus: { at: "hoof", off: [0, 0.2, 0] } } },
  { phrase: "and the horse almost", note: "Hans grins smugly as the crowd applauds", set: "courtyard", light: "day", trans: "cut",
    cast: [
      { id: "HANS", at: "hans", pose: { expr: "smug" } },
      ...[2, 3, 4].map((k): CastEntry => ({ id: "CROWD", at: "crowd" + k, variant: k, off: [0, 0, -0.8], pose: alt({ expr: "amazed", arms: "clap" }, { expr: "amazed", arms: "clapOut" }, 5) })),
    ],
    cam: { at: "hans", pos: [-0.5, 1.75, 2.6], look: [-0.6, 1.6, 0], fov: 40, push: 0.0035 },
    dof: { cInf: 10, focus: { at: "hans", off: [-0.9, 1.8, 0] } } },
  { phrase: "You see, it's 1904", note: "wide: the Berlin courtyard, banner CLEVER HANS - THE THINKING HORSE, crowd packed in", set: "courtyard", light: "day", trans: "dissolve",
    cast: [
      { id: "HANS", at: "hans", pose: { expr: "smug" } },
      { id: "OWNER", at: "owner", pose: { expr: "proud", arms: "present", facing: "right" } },
      ...[0, 1, 2, 3, 4, 5, 6, 7].map((k): CastEntry => ({ id: "CROWD", at: "crowd" + k, variant: k, pose: { expr: k % 2 ? "amazed" : "grin", facing: "front" } })),
    ],
    cam: { at: "yard", pos: [0.5, 7.5, 10.0], look: [0, 1.0, -1.5], fov: 44, glides: [{ f: 0, dur: 70, pos: [0.3, 3.2, 7.5] }], orbit: [-14, 10] },
    dof: { cInf: 0 } },
  { phrase: "Ask Clever Hans", note: "the owner holds up '3 + 2 = ?' to Hans", set: "courtyard", light: "day", trans: "cut",
    cast: [
      { id: "OWNER", at: "owner", pose: talking({ expr: "eager", arms: "board", facing: "right", board: "3 + 2 = ?" }, P("Ask Clever Hans"), P("three plus two") + 3) },
      { id: "HANS", at: "hans", pose: { expr: "focus" } },
    ],
    cam: { at: "owner", pos: [0.9, 1.55, 3.0], look: [0.15, 1.4, 0], fov: 42, push: 0.003 },
    dof: { cInf: 8, focus: { at: "owner", off: [0.2, 1.5, 0] } } },
  { phrase: "and he taps his hoof", note: "low macro: the hoof taps five times; a counter badge counts 1..5", set: "courtyard", light: "day", trans: "cut",
    cast: [{ id: "HANS", at: "hans", pose: (f) => ({ expr: "focus", hoof: hoofAt(f) }) }],
    cam: { at: "hoof", pos: [-0.4, 0.35, 1.5], look: [0.1, 0.35, 0], fov: 38, push: 0.003 },
    dof: { cInf: 12, focus: { at: "hoof", off: [0, 0.3, 0] } } },
  { phrase: "five times", note: "Hans stops and nods proudly; crowd gasps", set: "courtyard", light: "day", trans: "cut",
    cast: [
      { id: "HANS", at: "hans", pose: { expr: "proud" } },
      { id: "OWNER", at: "owner", pose: { expr: "proud", arms: "board", facing: "right", board: "3 + 2 = 5" } },
    ],
    cam: { at: "hans", pos: [-0.9, 1.7, 3.2], look: [-0.9, 1.55, 0], fov: 40, push: 0.003, punch: [[P("five times") + 1, 0.008, 14]] },
    dof: { cInf: 8, focus: { at: "hans", off: [-0.8, 1.7, 0] } } },
  { phrase: "Fractions", note: "fractions on the board, Hans taps", set: "courtyard", light: "day", trans: "cut",
    cast: [{ id: "OWNER", at: "owner", pose: { expr: "eager", arms: "board", facing: "right", board: "1/2 + 1/4 = ?" } }, { id: "HANS", at: "hans", pose: (f) => ({ expr: "focus", hoof: hoofAt(f) }) }],
    cam: { at: "owner", pos: [0.9, 1.5, 2.2], look: [0.5, 1.45, 0], fov: 38, push: 0.004 }, dof: { cInf: 10, focus: { at: "owner", off: [0.3, 1.45, 0] } } },
  { phrase: "Dates", note: "a calendar page held up, Hans taps", set: "courtyard", light: "day", trans: "cut",
    cast: [{ id: "OWNER", at: "owner", pose: { expr: "eager", arms: "board", facing: "right", board: "WHAT DAY IS THE 16th?" } }, { id: "HANS", at: "hans", pose: (f) => ({ expr: "focus", hoof: hoofAt(f) }) }],
    cam: { at: "hans", pos: [-1.8, 1.3, 2.6], look: [-1.1, 1.3, 0], fov: 40, push: 0.004 }, dof: { cInf: 8 } },
  { phrase: "Spelling", note: "letter board 'H A N S', Hans taps", set: "courtyard", light: "day", trans: "cut",
    cast: [{ id: "OWNER", at: "owner", pose: { expr: "proud", arms: "board", facing: "right", board: "SPELL: H-A-N-S" } }, { id: "HANS", at: "hans", pose: (f) => ({ expr: "smug", hoof: hoofAt(f) }) }],
    cam: { at: "owner", pos: [0.3, 1.55, 2.0], look: [0.35, 1.5, 0], fov: 38, push: 0.004 }, dof: { cInf: 10 } },
  { phrase: "The crowds go wild", note: "the crowd cheers, hats fly, confetti", set: "courtyard", light: "day", trans: "cut",
    cast: [...[0, 1, 2, 3, 4, 5].map((k): CastEntry => ({ id: "CROWD", at: "crowd" + k, variant: k, pose: alt({ expr: "cheer", arms: "up" }, { expr: "cheer", arms: "hatUp" }, 6 + k) }))],
    cam: { at: "crowd", pos: [0.3, 1.9, -5.2], look: [0, 1.3, 0], fov: 50, push: 0.003, roll: [0.04, -0.03], orbit: [12, -12] }, dof: { cInf: 3 } },
  { phrase: "So Germany sends", note: "a line of 13 stern experts files into the courtyard", set: "courtyard", light: "day", trans: "dissolve",
    cast: [...Array.from({ length: 13 }, (_, k): CastEntry => ({ id: "EXPERT", at: "experts", variant: k, off: [k * 0.62, 0, -0.08 * k], pose: { expr: "stern", walk: 0.5 }, path: (t) => [0.55 * t, 0, 0] }))],
    cam: { at: "experts", pos: [3.2, 1.7, 5.2], look: [3.4, 1.3, 0], fov: 44, push: 0.002, orbit: [-10, 10] }, dof: { cInf: 3 } },
  { phrase: "A vet", note: "the vet listens to Hans with a stethoscope", set: "courtyard", light: "day", trans: "cut",
    cast: [{ id: "EXPERT", at: "hans", variant: 0, off: [-0.2, 0, 0.5], pose: { expr: "squint", arms: "stethoscope", facing: "left" } }, { id: "HANS", at: "hans", pose: { expr: "bored" } }],
    cam: { at: "hans", pos: [0.2, 1.5, 2.6], look: [-0.1, 1.3, 0], fov: 40, push: 0.004 }, dof: { cInf: 8 } },
  { phrase: "a zoo director", note: "the zoo director peers at Hans through binoculars", set: "courtyard", light: "day", trans: "cut",
    cast: [{ id: "EXPERT", at: "owner", variant: 1, off: [0.2, 0, 1.2], pose: { expr: "squint", arms: "binoculars", facing: "right" } }],
    cam: { at: "owner", pos: [-0.6, 1.6, 3.4], look: [0.2, 1.5, 1.2], fov: 38, push: 0.004 }, dof: { cInf: 10 } },
  { phrase: "even a circus trainer", note: "a moustached circus trainer cracks his whip; Hans doesn't flinch", set: "courtyard", light: "day", trans: "cut",
    cast: [{ id: "EXPERT", at: "scientist", variant: 2, off: [-0.3, 0, 0.4], pose: { expr: "showman", arms: "whip", facing: "left" } }, { id: "HANS", at: "hans", pose: { expr: "bored" } }],
    cam: { at: "scientist", pos: [0.8, 1.5, 3.2], look: [-0.6, 1.35, 0], fov: 40, push: 0.004 }, dof: { cInf: 6 } },
  { phrase: "They poke", note: "experts poke, measure and peer under Hans's hooves; Hans annoyed", set: "courtyard", light: "day", trans: "cut",
    cast: [
      { id: "HANS", at: "hans", pose: { expr: "annoyed" } },
      { id: "EXPERT", at: "hans", variant: 3, off: [-1.3, 0, 0.6], pose: { expr: "squint", arms: "poke", facing: "right" } },
      { id: "EXPERT", at: "hans", variant: 4, off: [1.1, 0, 0.6], pose: { expr: "stern", arms: "magnifier", facing: "left" } },
      { id: "EXPERT", at: "hans", variant: 5, off: [0, 0, 1.1], pose: { expr: "squint", arms: "measure", facing: "front" } },
    ],
    cam: { at: "hans", pos: [-0.3, 1.6, 4.4], look: [-0.3, 1.2, 0], fov: 42, push: 0.003, roll: [0.03, -0.02], orbit: [-18, 14] }, dof: { cInf: 5 } },
  { phrase: "and they find no trick", note: "the experts shrug in a row, holding a report 'NO TRICK FOUND'", set: "courtyard", light: "day", trans: "cut",
    cast: [...[0, 1, 2, 3, 4].map((k): CastEntry => ({ id: "EXPERT", at: "experts", variant: k, off: [2.6 + k * 0.62, 0, 0.6], pose: { expr: "shrug", arms: k === 2 ? "report" : "shrug" } }))],
    cam: { at: "experts", pos: [3.9, 1.6, 4.4], look: [3.9, 1.4, 0.6], fov: 40, push: 0.003, orbit: [6, -6] }, dof: { cInf: 4 } },
  { phrase: "But one young scientist", note: "golden light: the young scientist (glasses, notebook) squints, unconvinced", set: "courtyard", light: "golden", trans: "dissolve",
    cast: [{ id: "SCIENTIST", at: "scientist", pose: { expr: "skeptic", arms: "notebook", facing: "left" } }],
    cam: { at: "scientist", pos: [-0.3, 1.5, 2.2], look: [0, 1.45, 0], fov: 38, push: 0.0035, roll: [0, -0.03] }, dof: { cInf: 12, focus: { at: "scientist", off: [0, 1.5, 0] } } },
  { phrase: "My horse is smarter", note: "the owner laughs in the scientist's face", set: "courtyard", light: "golden", trans: "cut",
    cast: [
      { id: "OWNER", at: "owner", off: [1.6, 0, 0.2], pose: talking({ expr: "laugh", arms: "point", facing: "right" }, P("My horse is smarter"), P("the owner laughs") - 1) },
      { id: "SCIENTIST", at: "scientist", pose: { expr: "deadpan", arms: "notebook", facing: "left" } },
    ],
    cam: { at: "scientist", pos: [-0.9, 1.55, 2.6], look: [-0.6, 1.45, 0], fov: 40, push: 0.003, orbit: [8, -6] }, dof: { cInf: 8 } },
  { phrase: "So the scientist tries", note: "evening, gas lamp lit: the scientist sets down a top hat full of number cards", set: "courtyard", light: "night", trans: "dissolve",
    cast: [{ id: "SCIENTIST", at: "scientist", pose: { expr: "sly", arms: "hat", facing: "left" } }, { id: "HANS", at: "hans", pose: { expr: "focus" } }],
    cam: { at: "scientist", pos: [-0.4, 1.6, 3.4], look: [-0.3, 1.3, 0], fov: 42, push: 0.003 }, dof: { cInf: 6 } },
  { phrase: "He pulls a number", note: "macro: a hand draws a card from the hat, face down", set: "courtyard", light: "night", trans: "cut",
    cast: [{ id: "SCIENTIST", at: "scientist", pose: { expr: "sly", arms: "drawCard", facing: "left" } }],
    cam: { at: "hat", pos: [0.3, 0.55, 1.5], look: [0, 0.2, 0], fov: 38, push: 0.004 }, dof: { cInf: 14, focus: { at: "hat", off: [0, 0.15, 0] } } },
  { phrase: "without looking", note: "the scientist holds the card to his chest, eyes shut, grinning", set: "courtyard", light: "night", trans: "cut",
    cast: [{ id: "SCIENTIST", at: "scientist", pose: { expr: "eyesShut", arms: "cardChest", facing: "front" } }],
    cam: { at: "scientist", pos: [0.1, 1.55, 1.7], look: [0, 1.45, 0], fov: 38, push: 0.004, punch: [[P("looking at it") + 1, 0.009, 14]] }, dof: { cInf: 14 } },
  { phrase: "Hans starts tapping", note: "lamplit: Hans taps; the counter badge starts counting", set: "courtyard", light: "night", trans: "cut",
    cast: [{ id: "HANS", at: "hans", pose: (f) => ({ expr: "focus", hoof: hoofAt(f) }) }],
    cam: { at: "hoof", pos: [-0.6, 0.6, 2.2], look: [0, 0.5, 0], fov: 40, push: 0.004, roll: [0.03, -0.02] }, dof: { cInf: 10 } },
  { phrase: "Ten", note: "the crowd leans in, lamplit faces", set: "courtyard", light: "night", trans: "cut",
    cast: [...[2, 3, 4].map((k): CastEntry => ({ id: "CROWD", at: "crowd" + k, variant: k, off: [0, 0, -0.8], pose: { expr: "tense", facing: "front" } }))],
    cam: { at: "crowd3", pos: [0, 1.6, -2.6], look: [0, 1.5, 0], fov: 40, push: 0.004 }, dof: { cInf: 6 } },
  { phrase: "twenty", note: "the owner starts sweating", set: "courtyard", light: "night", trans: "cut",
    cast: [{ id: "OWNER", at: "owner", pose: { expr: "sweat", facing: "right" } }],
    cam: { at: "owner", pos: [0.5, 1.6, 1.6], look: [0, 1.5, 0], fov: 38, push: 0.005 }, dof: { cInf: 14 } },
  { phrase: "thirty", note: "close on the madly tapping hoof, sparks off the horseshoe", set: "courtyard", light: "night", trans: "cut",
    cast: [{ id: "HANS", at: "hans", pose: (f) => ({ expr: "panic", hoof: hoofAt(f) }) }],
    cam: { at: "hoof", pos: [0.25, 0.3, 1.0], look: [0, 0.25, 0], fov: 36, push: 0.006 }, dof: { cInf: 16 } },
  { phrase: "and he just keeps going", note: "wide: Hans tapping away, everyone baffled; the badge spins up", set: "courtyard", light: "night", trans: "cut",
    cast: [
      { id: "HANS", at: "hans", pose: (f) => ({ expr: "panic", hoof: hoofAt(f) }) },
      { id: "OWNER", at: "owner", pose: { expr: "shock", arms: "cheeks", facing: "right" } },
      { id: "SCIENTIST", at: "scientist", pose: { expr: "smug", arms: "cardChest", facing: "left" } },
    ],
    cam: { at: "hans", pos: [0, 2.2, 6.0], look: [0, 1.1, 0], fov: 42, push: 0.002, roll: [0, 0.04], orbit: [22, -16] }, dof: { cInf: 3 } },
  { phrase: "You see, Hans", note: "extreme close on Hans's eye, watching", set: "courtyard", light: "night", trans: "dissolve",
    cast: [{ id: "HANS", at: "hans", pose: { expr: "watch" } }],
    cam: { at: "hans", pos: [-0.55, 1.7, 1.7], look: [-0.6, 1.65, 0], fov: 36, push: 0.003 }, dof: { cInf: 18, focus: { at: "hans", off: [-0.6, 1.65, 0] } } },
  { phrase: "He was reading faces", note: "Hans's POV: the owner's face, chalk arrows point at his eyebrows", set: "courtyard", light: "night", trans: "cut",
    cast: [{ id: "OWNER", at: "owner", pose: { expr: "tense", facing: "right" } }],
    cam: { at: "owner", pos: [0.9, 1.65, 1.1], look: [0, 1.6, 0], fov: 36, push: 0.004 }, dof: { cInf: 18 } },
  { phrase: "Every time his hoof", note: "the owner leans in, tense, as Hans taps", set: "courtyard", light: "night", trans: "cut",
    cast: [{ id: "OWNER", at: "owner", pose: { expr: "tense", arms: "lean", facing: "right" } }, { id: "HANS", at: "hans", pose: (f) => ({ expr: "watch", hoof: hoofAt(f) }) }],
    cam: { at: "owner", pos: [0.25, 1.5, 3.3], look: [0.4, 1.3, 0], fov: 42, push: 0.003 }, dof: { cInf: 6 } },
  { phrase: "relaxed, just", note: "the owner exhales, eyebrows lift, a tiny smile; Hans stops dead", set: "courtyard", light: "night", trans: "cut",
    cast: [{ id: "OWNER", at: "owner", pose: { expr: "relief", facing: "right" } }],
    cam: { at: "owner", pos: [0.3, 1.6, 1.4], look: [0, 1.55, 0], fov: 36, push: 0.004, punch: [[P("stopped"), 0.01, 14]] }, dof: { cInf: 16 } },
  { phrase: "It's like a game", note: "cutaway: a blindfolded kid gropes around while dad says 'warmer'", set: "kidroom", light: "kidroom", trans: "dissolve",
    cast: [{ id: "KID", at: "kid", pose: { expr: "blindfold", arms: "grope", facing: "front" } }, { id: "DAD", at: "dad", pose: talking({ expr: "grin", arms: "point", facing: "right" }, P("hot and cold"), P("hot and cold") + 2) }],
    cam: { at: "kid", pos: [-0.5, 1.2, 2.7], look: [-0.25, 0.95, 0], fov: 40, push: 0.003 }, dof: { cInf: 6 } },
  { phrase: "When the asker", note: "the scientist chalks the results on the wall board: KNEW 89%", set: "courtyard", light: "golden", trans: "dissolve",
    cast: [{ id: "SCIENTIST", at: "board", off: [0.55, -1.5, 0.7], pose: { expr: "proud", arms: "chalk", facing: "left" } }],
    cam: { at: "board", pos: [0.5, -0.1, 4.2], look: [0.15, -0.1, 0], fov: 42, push: 0.0025 }, dof: { cInf: 6 } },
  { phrase: "When nobody did", note: "close: '6%' circled hard on the board", set: "courtyard", light: "golden", trans: "cut",
    cast: [],
    cam: { at: "board", pos: [0.1, -0.25, 1.4], look: [0, -0.25, 0], fov: 36, push: 0.004, punch: [[P("just six") + 1, 0.01, 14]] }, dof: { cInf: 0 } },
  { phrase: "Scientists still call it", note: "the plaque over the stable door: THE CLEVER HANS EFFECT", set: "courtyard", light: "golden", trans: "dissolve",
    cast: [{ id: "HANS", at: "hans", pose: { expr: "sheepish" } }],
    cam: { at: "plaque", pos: [0.2, -0.9, 5.8], look: [0, -0.6, 0], fov: 42, push: 0.003, punch: [[P("Clever Hans effect") + 1, 0.007, 18]] }, dof: { cInf: 0 } },
  { phrase: "It's why big experiments", note: "Hans in a pair of comical blinkers, the asker behind a screen", set: "courtyard", light: "golden", trans: "cut",
    cast: [{ id: "HANS", at: "hans", pose: { expr: "grumpy", blinkers: true } }],
    cam: { at: "hans", pos: [-0.5, 1.75, 2.3], look: [-0.6, 1.65, 0], fov: 40, push: 0.004 }, dof: { cInf: 12 } },
  { phrase: "And the owner", note: "morning: the owner, beaming, loads Hans onto the CLEVER HANS WORLD TOUR wagon", set: "courtyard", light: "morning", trans: "dissolve",
    cast: [{ id: "OWNER", at: "wagon", off: [-1.5, 0, 0.6], pose: { expr: "proud", arms: "present", facing: "right" } }, { id: "HANS", at: "wagon", off: [-0.2, 0, 0.9], pose: { expr: "smug" } }],
    cam: { at: "wagon", pos: [-1.6, 1.6, 4.8], look: [-0.4, 1.3, 0], fov: 42, push: 0.0025, orbit: [12, -6] }, dof: { cInf: 4 } },
  { phrase: "and the horse almost never", from: "And the owner", note: "a new crowd cheers as Hans taps again (loops to the hook)", set: "courtyard", light: "morning", trans: "cut",
    cast: [
      { id: "OWNER", at: "owner", pose: { expr: "proud", arms: "board", facing: "right", board: "3 + 2 = ?" } },
      { id: "HANS", at: "hans", pose: (f) => ({ expr: "smug", hoof: hoofAt(f) }) },
    ],
    cam: { at: "hans", pos: [-0.6, 1.5, 4.4], look: [-0.6, 1.2, 0], fov: 42, push: 0.0035, orbit: [-6, 6] }, dof: { cInf: 6 } },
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
  [P("five times") + 1, 0.8],        // Hans's proud stop
  [P("The crowds go wild"), 0.9],
  [P("looking at it") + 1, 0.8],
  [P("stopped"), 1.3],               // Hans stops dead
  [P("just six") + 1, 1.0],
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
