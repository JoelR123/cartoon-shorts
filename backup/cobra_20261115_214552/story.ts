// THE COBRA EFFECT timeline (lead). 37 shots, each starting on a PHRASE of the narration (timing.ts P()), so any take of
// the same script re-times everything. A shot names its set, light preset, cast (at set marks), optional cobra swarm,
// and camera (anchor mark + offsets). Camera grammar as the template: every frame moves; push-ins 0.1-0.4 %/f, punches
// on key words, pull-outs only for reveals, slow Dutch rolls, impact kicks. 9-frame dissolves centred 2 f before the
// shot's word, hard cuts on impacts and gags.
import type { SetId, LightId, CastId, V3 } from "./contract";
import { FPS, TOTAL, P, wordFrame } from "./timing";
import type { CastPose } from "./cast";

export { FPS, TOTAL };
export const W = wordFrame;

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

// ---------------- types ----------------
export type Trans = "cut" | "dissolve";
export type PoseFn = CastPose | ((f: number) => CastPose);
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
  hint?: { p: string; l: string; p2?: string; l2?: string; dur?: number };
};
export type Dof = { cInf: number; focus?: { at?: string; off: V3 } };
export type ShotDef = {
  id: number; word: number; a: number; b: number;
  set: SetId; light: LightId; trans: Trans;
  cast: CastEntry[]; swarm?: SwarmSpec[]; cam: CamSpec; dof: Dof; note: string;
};

// ---------------- pose helpers ----------------
const seq = (first: CastPose, ...steps: [number, CastPose][]) => (f: number) => {
  let p = first;
  for (const [w, q] of steps) if (f >= W(w) - 2) p = q;
  return p;
};
const talking = (base: CastPose, a: number, b: number) => (f: number): CastPose => ({ ...base, talk: f >= W(a) - 1 && f < W(b + 1) - 2 });
const alt = (a: CastPose, b: CastPose, n = 8) => (f: number) => (Math.floor(f / n) % 2 ? b : a);
const H = 1.5; // head-centre height of an adult card (m)

// ---------------- the shot list ----------------
type Def = Omit<ShotDef, "id" | "word" | "a" | "b"> & { phrase: string; from?: string };
const DEFS: Def[] = [
  { phrase: "He was breeding", note: "HOOK: hustler hand-feeds a baby cobra rising from a basket in his yard", set: "town", light: "day", trans: "cut",
    cast: [
      { id: "HUSTLER", at: "hustler", pose: seq({ expr: "proud", arms: "feed", facing: "right" }, [P("breeding") + 1, { expr: "grin", arms: "feed", facing: "right" }]) },
      { id: "COBRA", at: "basketA", variant: 0, pose: alt({ expr: "baby" }, { expr: "babySway" }, 9) },
    ],
    cam: { at: "basketA", pos: [-0.9, 0.55, 1.5], look: [-0.45, 0.35, 0], fov: 38, push: 0.004, roll: [-0.03, 0.02] },
    dof: { cInf: 12, focus: { at: "basketA", off: [-0.3, 0.3, 0] } } },
  { phrase: "in his backyard", note: "reveal: rows of baskets, cobras swaying (crane up)", set: "town", light: "day", trans: "cut",
    cast: [{ id: "HUSTLER", at: "hustler", pose: { expr: "proud", arms: "armsOut" } }],
    swarm: [{ mode: "rows", at: "rows", n: 120 }],
    cam: { at: "yard", pos: [-4.5, 1.4, 6.5], look: [1.0, 0.6, -0.5], fov: 44, push: 0, glides: [{ f: 0, dur: 50, pos: [-4.2, 4.2, 7.5], look: [1.5, 0.4, -1.0] }] },
    dof: { cInf: 0 } },
  { phrase: "because the town", note: "macro: a gold coin slaps onto the bounty desk next to a bucket of limp cobras", set: "town", light: "day", trans: "cut",
    cast: [{ id: "CLERK", at: "clerk", pose: { expr: "deadpan", arms: "pay" } }],
    cam: { at: "desk", pos: [0.15, 0.32, 0.75], look: [0, 0.02, 0], fov: 34, push: 0.005, punch: [[P("paying") , 0.012, 14]] },
    dof: { cInf: 16, focus: { at: "desk", off: [0, 0.03, 0] } } },
  { phrase: "to kill them", note: "hustler at the desk holds up a limp cobra by the tail, grinning; clerk slides a coin", set: "town", light: "day", trans: "cut",
    cast: [
      { id: "HUSTLER", at: "queue0", pose: { expr: "grin", arms: "holdUp", facing: "left" } },
      { id: "COBRA", at: "queue0", off: [0.35, 1.25, 0.1], variant: 1, pose: { expr: "limp" } },
      { id: "CLERK", at: "clerk", pose: { expr: "deadpan", arms: "pay", facing: "right" } },
    ],
    cam: { at: "queue0", pos: [-1.6, 1.45, 2.6], look: [-0.5, 1.25, -0.6], fov: 40, push: 0.003, roll: [0.03, 0] },
    dof: { cInf: 8, focus: { at: "queue0", off: [0, H, 0] } } },
  { phrase: "You see, the town", note: "square wide: cobras slither over the cobbles, townsfolk leap onto barrels", set: "town", light: "day", trans: "dissolve",
    cast: [
      { id: "TOWNSFOLK", at: "queue2", variant: 0, off: [-2.5, 0.6, 1.0], pose: { expr: "shock", arms: "up" } },
      { id: "TOWNSFOLK", at: "queue3", variant: 2, off: [1.8, 0, 0.5], pose: { expr: "scream", arms: "up", walk: 0.5 } },
      { id: "TOWNSFOLK", at: "queue1", variant: 4, off: [-1.2, 0, -0.4], pose: { expr: "shock", arms: "up", facing: "left" } },
    ],
    swarm: [{ mode: "scatter", at: "square", n: 40, r: 6, seed: 3 }],
    cam: { at: "square", pos: [1.5, 5.5, 11.0], look: [0, 0.6, -0.5], fov: 42, push: 0.0018, roll: [0, -0.04] },
    dof: { cInf: 0 } },
  { phrase: "in the shoes", note: "macro: a cobra pops out of a boot on a doorstep", set: "town", light: "day", trans: "cut",
    cast: [{ id: "COBRA", at: "shoe", variant: 2, pose: (f) => ({ expr: f < W(P("shoes")) - 1 ? "hidden" : "peek" }) }],
    cam: { at: "shoe", pos: [0.25, 0.22, 0.75], look: [0, 0.18, 0], fov: 34, push: 0.004, punch: [[P("shoes"), 0.012, 12]] },
    dof: { cInf: 14, focus: { at: "shoe", off: [0, 0.2, 0] } } },
  { phrase: "the laundry", note: "a cobra rises out of the laundry basket; the washer shrieks", set: "town", light: "day", trans: "cut",
    cast: [
      { id: "WASHER", at: "washer", pose: { expr: "scream", arms: "up", facing: "left" } },
      { id: "COBRA", at: "laundry", variant: 1, pose: { expr: "rise" } },
    ],
    cam: { at: "laundry", pos: [-0.9, 0.85, 2.0], look: [0.25, 0.8, 0], fov: 38, push: 0.003, roll: [-0.04, 0] },
    dof: { cInf: 8, focus: { at: "laundry", off: [0, 0.4, 0] } } },
  { phrase: "the soup", note: "a cobra rises out of the soup pot; the cook just stares", set: "town", light: "day", trans: "cut",
    cast: [
      { id: "COOK", at: "cook", pose: { expr: "deadpan", arms: "ladle", facing: "right" } },
      { id: "COBRA", at: "pot", variant: 1, pose: { expr: "rise" } },
    ],
    cam: { at: "pot", pos: [0.6, 0.7, 1.7], look: [-0.25, 0.6, 0], fov: 38, push: 0.0035, punch: [[P("soup"), 0.01, 16]] },
    dof: { cInf: 9, focus: { at: "pot", off: [0, 0.4, 0] } } },
  { phrase: "So the governor nails", note: "low angle: the governor hammers the bounty sign onto the board", set: "town", light: "day", trans: "dissolve",
    cast: [{ id: "GOVERNOR", at: "governor", pose: alt({ expr: "proud", arms: "hammerUp", facing: "left" }, { expr: "proud", arms: "hammerDown", facing: "left" }, 6) }],
    cam: { at: "governor", pos: [1.3, 0.55, 2.6], look: [-0.15, 1.75, -0.6], fov: 42, push: 0.0025, roll: [0.05, 0.02] },
    dof: { cInf: 6, focus: { at: "board", off: [0, 0, 0] } } },
  { phrase: "one gold coin", note: "insert: the freshly nailed sign '1 GOLD COIN FOR EVERY DEAD COBRA', still wobbling", set: "town", light: "day", trans: "cut",
    cast: [],
    cam: { at: "board", pos: [0.25, -0.15, 1.9], look: [0, 0, 0], fov: 38, push: 0.004, punch: [[P("dead cobra"), 0.008, 16]], roll: [-0.03, 0.01] },
    dof: { cInf: 0 } },
  { phrase: "Problem solved", note: "governor close-up, smug, dusting his hands", set: "town", light: "day", trans: "cut",
    cast: [{ id: "GOVERNOR", at: "governor", pose: talking({ expr: "smug", arms: "dust", facing: "front" }, P("Problem solved"), P("Problem solved") + 1) }],
    cam: { at: "governor", pos: [0.2, 1.55, 1.6], look: [0, 1.5, 0], fov: 36, push: 0.003 },
    dof: { cInf: 18, focus: { at: "governor", off: [0, H, 0] } } },
  { phrase: "and runs himself", note: "the brass tap fills a clawfoot bath, bubbles rising, rubber duck", set: "govhouse", light: "interior", trans: "dissolve",
    cast: [],
    cam: { at: "tub", pos: [0.9, 0.75, 1.3], look: [0, 0.05, -0.3], fov: 40, push: 0.003, roll: [-0.03, 0.02] },
    dof: { cInf: 8, focus: { at: "tub", off: [0, 0, -0.2] } } },
  { phrase: "And it works", note: "square: a queue of townsfolk with buckets of cobras; the clerk pays out", set: "town", light: "day", trans: "dissolve",
    cast: [
      { id: "CLERK", at: "clerk", pose: alt({ expr: "deadpan", arms: "pay" }, { expr: "deadpan", arms: "down" }, 10) },
      ...[0, 1, 2, 3, 4].map((k): CastEntry => ({ id: "TOWNSFOLK", at: "queue" + k, variant: k, pose: { expr: k % 2 ? "grin" : "eager", arms: "bucket", facing: "left" } })),
    ],
    cam: { at: "queue2", pos: [3.2, 1.7, 3.4], look: [-1.2, 1.2, -2.2], fov: 42, push: 0.002, glides: [{ f: 0, dur: 60, pos: [2.4, 1.6, 2.4] }] },
    dof: { cInf: 6, focus: { at: "queue1", off: [0, H, 0] } } },
  { phrase: "Twelve", note: "insert: the big flip counter 12 -> 40 -> 300", set: "town", light: "day", trans: "cut",
    cast: [],
    cam: { at: "counter", pos: [0, -0.25, 2.6], look: [0, 0, 0], fov: 36, push: 0.003, punch: [[P("forty"), 0.008, 12], [P("three hundred"), 0.01, 14]] },
    dof: { cInf: 0 } },
  { phrase: "But our guy", note: "hustler in the queue with a bucket stops and squints: chalk math appears around his head", set: "town", light: "day", trans: "dissolve",
    cast: [{ id: "HUSTLER", at: "queue2", pose: seq({ expr: "neutral", arms: "bucket", facing: "left" }, [P("does the math"), { expr: "squint", arms: "chin" }]) }],
    cam: { at: "queue2", pos: [0.3, 1.5, 2.0], look: [0, 1.45, 0], fov: 38, push: 0.0035, roll: [0, -0.04] },
    dof: { cInf: 14, focus: { at: "queue2", off: [0, H, 0] } } },
  { phrase: "Why hunt", note: "close: sly grin, then a wink on 'grow them'", set: "town", light: "day", trans: "cut",
    cast: [{ id: "HUSTLER", at: "queue2", pose: seq({ expr: "sly", arms: "chin" }, [P("grow them"), { expr: "wink", arms: "fingerUp" }]) }],
    cam: { at: "queue2", pos: [-0.15, 1.55, 1.25], look: [0, 1.5, 0], fov: 34, push: 0.003, punch: [[P("grow them"), 0.009, 18]] },
    dof: { cInf: 20, focus: { at: "queue2", off: [0, H, 0] } } },
  { phrase: "He starts with two", note: "macro: two baby cobras pop out of one basket", set: "town", light: "day", trans: "dissolve",
    cast: [
      { id: "COBRA", at: "basketA", off: [-0.08, 0, 0], variant: 0, pose: (f) => ({ expr: f < W(P("two")) - 3 ? "hidden" : "baby" }) },
      { id: "COBRA", at: "basketA", off: [0.09, 0, 0.02], variant: 3, pose: (f) => ({ expr: f < W(P("two")) + 2 ? "hidden" : "babySway" }) },
    ],
    cam: { at: "basketA", pos: [0, 0.35, 0.95], look: [0, 0.18, 0], fov: 34, push: 0.004 },
    dof: { cInf: 14, focus: { at: "basketA", off: [0, 0.2, 0] } } },
  { phrase: "By spring", note: "golden yard: 200 baskets, cobras swaying in unison, petals; hustler proud, arms out", set: "town", light: "golden", trans: "dissolve",
    cast: [{ id: "HUSTLER", at: "hustler", pose: { expr: "proud", arms: "armsOut", facing: "front" } }],
    swarm: [{ mode: "rows", at: "rows", n: 200 }],
    cam: { at: "yard", pos: [-3.0, 1.2, 5.5], look: [0.5, 0.9, -0.5], fov: 42, pull: [1.45, 70], roll: [0.02, -0.02] },
    dof: { cInf: 4, focus: { at: "hustler", off: [0, H, 0] } } },
  { phrase: "Then the neighbors", note: "two neighbours peek over the side fence, eyes wide, then sly", set: "town", light: "golden", trans: "cut",
    cast: [
      { id: "NEIGHBOR", at: "nbrPeek", variant: 0, off: [-0.4, -0.55, 0], pose: seq({ expr: "shock", arms: "fence" }, [P("catch on"), { expr: "sly", arms: "fence" }]) },
      { id: "NEIGHBOR", at: "nbrPeek", variant: 1, off: [0.45, -0.6, 0.05], pose: seq({ expr: "shock", arms: "fence" }, [P("catch on") + 1, { expr: "sly", arms: "fence" }]) },
    ],
    cam: { at: "nbrPeek", pos: [0.1, 1.15, 2.2], look: [0, 1.0, 0], fov: 38, push: 0.003 },
    dof: { cInf: 10, focus: { at: "nbrPeek", off: [0, 1.0, 0] } } },
  { phrase: "and soon every", note: "high crane over the rooftops: every backyard is full of baskets", set: "town", light: "golden", trans: "dissolve",
    cast: [],
    swarm: [{ mode: "rows", at: "nbrYard", n: 160, seed: 7 }],
    cam: { at: "square", pos: [6.0, 9.0, 16.0], look: [9.0, 0, 2.0], fov: 46, push: 0, glides: [{ f: 0, dur: 75, pos: [5.0, 15.5, 17.0], look: [10.0, 0, 0] }] },
    dof: { cInf: 0 } },
  { phrase: "The counter goes crazy", note: "insert: the counter spins to 9,999, smoking and sparking", set: "town", light: "golden", trans: "cut",
    cast: [],
    cam: { at: "counter", pos: [0.25, -0.2, 2.2], look: [0, 0, 0], fov: 36, push: 0.006, roll: [0.02, 0.07] },
    dof: { cInf: 0 } },
  { phrase: "and the governor's gold", note: "governor by his treasure chest: the gold pile melts away; sweat drop", set: "govhouse", light: "interior", trans: "cut",
    cast: [{ id: "GOVERNOR", at: "govChest", pose: seq({ expr: "worried", arms: "down", facing: "right" }, [P("ice cube"), { expr: "sweat", arms: "cheeks", facing: "front" }]) }],
    cam: { at: "govChest", pos: [-0.9, 1.4, 2.4], look: [0.4, 1.1, -0.5], fov: 40, push: 0.003, roll: [-0.03, 0.03] },
    dof: { cInf: 6, focus: { at: "govChest", off: [0, H, 0] } } },
  { phrase: "So he doubles", note: "governor slaps a '2 GOLD COINS!' sign over the old one, furious red eyes", set: "town", light: "golden", trans: "cut",
    cast: [{ id: "GOVERNOR", at: "governor", pose: seq({ expr: "angry", arms: "slap", facing: "left" }, [P("reward"), { expr: "furious", arms: "slap", facing: "left" }]) }],
    cam: { at: "governor", pos: [1.4, 1.5, 2.1], look: [-0.5, 1.75, -0.6], fov: 38, push: 0.004, punch: [[P("doubles the reward"), 0.01, 14]] },
    dof: { cInf: 8, focus: { at: "board", off: [0, 0, 0] } } },
  { phrase: "Which, of course", note: "yard: neighbours carry in stacks of new baskets; hustler holds two", set: "town", light: "golden", trans: "cut",
    cast: [
      { id: "HUSTLER", at: "hustler", pose: seq({ expr: "grin", arms: "basket" }, [P("doubles the farms") + 1, { expr: "wink", arms: "basket" }]) },
      { id: "NEIGHBOR", at: "hustler", variant: 0, off: [1.6, 0, -1.2], pose: { expr: "grin", arms: "basket", walk: 0.5 }, path: (t) => [-0.45 * t, 0, 0] },
      { id: "NEIGHBOR", at: "hustler", variant: 1, off: [2.6, 0, -2.4], pose: { expr: "eager", arms: "basket", walk: 0.5 }, path: (t) => [-0.4 * t, 0, 0] },
    ],
    swarm: [{ mode: "rows", at: "rows", n: 160, seed: 11 }],
    cam: { at: "hustler", pos: [-1.6, 1.6, 3.6], look: [0.6, 1.1, -0.8], fov: 42, push: 0.0025 },
    dof: { cInf: 5, focus: { at: "hustler", off: [0, H, 0] } } },
  { phrase: "Then one night", note: "NIGHT: the governor, lantern in hand, sneaks to the fence and climbs", set: "town", light: "night", trans: "dissolve",
    cast: [{ id: "GOVERNOR", at: "fenceClimb", pose: seq({ expr: "sneaky", arms: "lantern", walk: 0.25 }, [P("over a fence"), { expr: "sneaky", arms: "climb" }]),
      path: (t) => [Math.min(0.35, 0.25 * t), 0.5 * clamp01((t - 1.0) / 0.6), 0] }],
    cam: { at: "fenceClimb", pos: [-2.2, 1.2, 3.0], look: [0.4, 1.4, -0.2], fov: 40, push: 0.002, roll: [0.04, -0.01] },
    dof: { cInf: 6, focus: { at: "fenceClimb", off: [0, H, 0] } } },
  { phrase: "and sees baskets", note: "over-the-fence reveal: endless baskets, glowing eyes in the dark (crane up on 'Thousands')", set: "town", light: "night", trans: "cut",
    cast: [{ id: "GOVERNOR", at: "fence", off: [-0.35, -1.25, 0], pose: { expr: "shock", arms: "fence", facing: "front" } }],
    swarm: [{ mode: "eyes", at: "rows", n: 400, seed: 5 }],
    cam: { at: "fence", pos: [-1.6, 0.45, 0.9], look: [4.5, -0.7, -0.6], fov: 46, push: 0.0015, glides: [{ w: P("Thousands"), dur: 40, pos: [-1.3, 2.6, 1.3], look: [6.0, -1.3, -1.0] }] },
    dof: { cInf: 3, focus: { at: "rows", off: [0, 0, 0] } } },
  { phrase: "He cancels", note: "night square: the governor rips the bounty sign off the board; paper pieces fly", set: "town", light: "night", trans: "cut",
    cast: [{ id: "GOVERNOR", at: "governor", pose: seq({ expr: "furious", arms: "grab", facing: "left" }, [P("on the spot"), { expr: "furious", arms: "rip", facing: "left" }]) }],
    cam: { at: "governor", pos: [1.1, 1.2, 2.3], look: [-0.4, 1.7, -0.5], fov: 40, push: 0.003, punch: [[P("on the spot") + 2, 0.01, 12]] },
    dof: { cInf: 6, focus: { at: "board", off: [0, 0, 0] } } },
  { phrase: "Now every farmer", note: "night yard: hustler and neighbours slump on their baskets by a lantern, glum", set: "town", light: "night", trans: "dissolve",
    cast: [
      { id: "HUSTLER", at: "hustler", pose: { expr: "sad", arms: "down" } },
      { id: "NEIGHBOR", at: "hustler", variant: 0, off: [-1.1, 0, -0.5], pose: { expr: "sad", arms: "down", facing: "right" } },
      { id: "NEIGHBOR", at: "hustler", variant: 1, off: [1.0, 0, -0.7], pose: { expr: "sad", arms: "down", facing: "left" } },
    ],
    swarm: [{ mode: "eyes", at: "rows", n: 120, seed: 9 }],
    cam: { at: "hustler", pos: [0, 1.2, 3.4], look: [0, 1.0, 0], fov: 40, push: 0.0025, roll: [0, 0.03] },
    dof: { cInf: 6, focus: { at: "hustler", off: [0, H, 0] } } },
  { phrase: "so they open", note: "night wide: lids fly, cobras POUR out of the yards into the moonlit street", set: "town", light: "night", trans: "cut",
    cast: [{ id: "HUSTLER", at: "hustler", pose: seq({ expr: "sly", arms: "lid" }, [P("open the baskets") + 1, { expr: "grin", arms: "up" }]) }],
    swarm: [{ mode: "flood", at: "yard", n: 500, dir: [-2.2, 0, 1.4], seed: 13 }],
    cam: { at: "street", pos: [7.0, 6.5, 9.5], look: [2.0, 0.3, -1.5], fov: 46, push: 0, glides: [{ w: P("open the baskets") + 1, dur: 45, pos: [5.0, 9.0, 13.0] }] },
    dof: { cInf: 0 } },
  { phrase: "The next morning", note: "morning bath: the governor sinks blissfully into the bubbles, rubber duck", set: "govhouse", light: "morning", trans: "dissolve",
    cast: [{ id: "GOVERNOR", at: "govInTub", pose: { expr: "bliss", arms: "bath" }, path: (t) => [0, -0.12 * glide(t / 1.2), 0] }],
    cam: { at: "tub", pos: [0.1, 1.05, 1.9], look: [0, 0.75, -0.6], fov: 38, push: 0.0025 },
    dof: { cInf: 8, focus: { at: "govInTub", off: [0, 1.15, 0] } } },
  { phrase: "and something rises", note: "a cobra rises out of the bubbles right in front of his face; his eyes go huge", set: "govhouse", light: "morning", trans: "cut",
    cast: [
      { id: "GOVERNOR", at: "govInTub", off: [0, -0.12, 0], pose: seq({ expr: "bliss", arms: "bath" }, [P("rises") + 1, { expr: "terror", arms: "bath" }]) },
      { id: "COBRA", at: "rise", variant: 1, pose: { expr: "rise" }, path: (t) => [0, -0.6 + 0.6 * glide((t - 0.15) / 0.9), 0] },
    ],
    cam: { at: "rise", pos: [0.6, 0.55, 1.5], look: [-0.1, 0.55, -0.3], fov: 38, push: 0.003, punch: [[P("bubbles"), 0.012, 18]] },
    dof: { cInf: 10, focus: { at: "rise", off: [0, 0.5, 0] } } },
  { phrase: "You see, he wasn't", note: "morning aftermath: the square is overrun, cobras on the desk, the counter, the balcony", set: "town", light: "morning", trans: "cut",
    cast: [{ id: "CLERK", at: "clerk", off: [0, 0.95, 0], pose: { expr: "shock", arms: "up" } }],
    swarm: [{ mode: "aftermath", at: "square", n: 220, r: 9, seed: 17 }],
    cam: { at: "square", pos: [2.0, 3.2, 9.5], look: [0, 1.4, -2.5], fov: 44, push: 0.002, roll: [0, -0.03] },
    dof: { cInf: 0 } },
  { phrase: "He was paying for", note: "insert: the bounty board, a cobra coiled on top of the sign", set: "town", light: "morning", trans: "cut",
    cast: [{ id: "COBRA", at: "board", off: [0.4, 0.5, 0.15], variant: 1, pose: { expr: "sway" } }],
    cam: { at: "board", pos: [0.2, -0.1, 2.0], look: [0, 0.1, 0], fov: 38, push: 0.003, punch: [[P("paying for cobras") + 2, 0.01, 14]] },
    dof: { cInf: 0 } },
  { phrase: "Pay a kid", note: "cutaway: dad hands the kid a dollar; the kid grins", set: "kidroom", light: "kidroom", trans: "dissolve",
    cast: [
      { id: "DAD", at: "dad", pose: { expr: "neutral", arms: "dollar", facing: "right" } },
      { id: "KID", at: "kid", pose: { expr: "eager", arms: "jar", facing: "left" } },
    ],
    cam: { at: "kid", pos: [-0.6, 1.2, 2.6], look: [-0.2, 0.95, 0], fov: 40, push: 0.0025 },
    dof: { cInf: 6, focus: { at: "kid", off: [0, 1.0, 0] } } },
  { phrase: "and suddenly", note: "the kid opens his jar with a cheeky grin: bugs all over the room", set: "kidroom", light: "kidroom", trans: "cut",
    cast: [{ id: "KID", at: "kid", pose: { expr: "sly", arms: "jarOpen", facing: "front" } }],
    cam: { at: "kid", pos: [0.15, 1.0, 1.6], look: [0, 0.95, 0], fov: 38, push: 0.0035, punch: [[P("full of bugs") + 2, 0.009, 14]] },
    dof: { cInf: 10, focus: { at: "kid", off: [0, 1.0, 0] } } },
  { phrase: "It's called", note: "the town gate sign: THE COBRA EFFECT, a cobra wrapped round the post", set: "town", light: "morning", trans: "dissolve",
    cast: [{ id: "COBRA", at: "townSign", off: [1.25, -0.6, 0.1], variant: 1, pose: { expr: "sway" } }],
    cam: { at: "townSign", pos: [-0.4, -1.3, 4.2], look: [0, -0.1, 0], fov: 40, push: 0.003, punch: [[P("cobra effect"), 0.008, 18]] },
    dof: { cInf: 0 } },
  { phrase: "And our guy", note: "mirror of the hook: hustler back in his yard feeding a baby cobra, glances at camera", set: "town", light: "morning", trans: "dissolve",
    cast: [
      { id: "HUSTLER", at: "hustler", pose: seq({ expr: "proud", arms: "feed", facing: "right" }, [P("breeding cobras", P("And our guy")), { expr: "wink", arms: "feed", facing: "front" }]) },
      { id: "COBRA", at: "basketA", variant: 0, pose: alt({ expr: "baby" }, { expr: "babySway" }, 9) },
    ],
    cam: { at: "basketA", pos: [-0.9, 0.6, 1.6], look: [-0.45, 0.4, 0], fov: 38, push: 0.0035 },
    dof: { cInf: 12, focus: { at: "basketA", off: [-0.3, 0.3, 0] } } },
  { phrase: "Because the governor", note: "the governor (sweaty, bitten nose plaster) nails up '3 GOLD COINS!!'; hard stop on the hammer", set: "town", light: "morning", trans: "cut",
    cast: [{ id: "GOVERNOR", at: "governor", pose: alt({ expr: "angry", arms: "hammerUp", facing: "left", bandage: true }, { expr: "angry", arms: "hammerDown", facing: "left", bandage: true }, 5) }],
    cam: { at: "governor", pos: [1.2, 1.1, 2.6], look: [-0.3, 1.75, -0.6], fov: 40, push: 0.004, punch: [[P("new sign") + 1, 0.012, 14]] },
    dof: { cInf: 6, focus: { at: "board", off: [0, 0, 0] } } },
];

const STARTS = DEFS.map((d, k) => (k === 0 ? 0 : Math.max(0, W(P(d.phrase)) - 2)));
for (let k = 1; k < STARTS.length; k++) if (STARTS[k] <= STARTS[k - 1]) throw new Error(`story: shot ${k + 1} starts before shot ${k}`);

export const SHOTS: ShotDef[] = DEFS.map(({ phrase, from: _from, ...d }, k) => ({
  ...d, id: k + 1, word: P(phrase), a: STARTS[k], b: k + 1 < DEFS.length ? STARTS[k + 1] : TOTAL,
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
  [P("paying"), 1.0],                    // coin slaps the desk
  [P("soup"), 0.9],                      // cobra out of the soup
  [P("nails up a sign") + 4, 1.2],       // hammer
  [P("doubles the reward"), 1.3],        // sign slapped on
  [P("on the spot") + 2, 1.0],           // sign ripped
  [P("rises") + 1, 1.4],                 // the cobra in the bath
  [P("new sign") + 1, 1.5],              // final hammer, hard stop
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
