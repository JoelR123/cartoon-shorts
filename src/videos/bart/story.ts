// BLACK BART timeline (redo, ~50 s). 15 shots of 2.3-4.2 s, each starting on a PHRASE of the narration (timing.ts P());
// every on-screen action is keyed to props.BEATS (the same frames the sound designer uses), expressions change on words
// (K() tracks, ~every 0.5-1 s), and the camera always moves (push / orbit / glide / track). A shot names its set, light preset, cast (at set marks), optional cobra swarm,
// and camera (anchor mark + offsets). Camera grammar as the template: every frame moves; push-ins 0.1-0.4 %/f, punches
// on key words, pull-outs only for reveals, slow Dutch rolls, impact kicks. 9-frame dissolves centred 2 f before the
// shot's word, hard cuts on impacts and gags.
import type { SetId, LightId, CastId, V3 } from "./contract";
import { FPS, TOTAL, P, wordFrame } from "./timing";
import type { CastPose } from "./cast";
import { BEATS, coachXAt, bartStepAt, bartRunAt, detXAt, DET_X0, gentXAt, ladyXAt, tapXAt } from "./props";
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
  /** tracking move: world offset added to pos AND look each frame (follow a walking actor, a rolling coach) */
  track?: (f: number) => V3;
  /** extra offset on the LOOK point only (pan to follow something the camera does not fully travel with) */
  trackLook?: (f: number) => V3;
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
void seq; void talking; void alt;
/** keyframed pose track: base + [frame, partial pose] steps (merged in frame order, later fields win) */
type Step = [number, Partial<HPose>];
const K = (base: HPose, ...steps: Step[]) => {
  const st = [...steps].sort((x, y) => x[0] - y[0]);
  return (f: number): HPose => { let p: HPose = { ...base }; for (const [a, q] of st) if (f >= a) p = { ...p, ...q }; return p; };
};
/** word i's frame minus the 2-frame lead every expression change gets (reads as reacting ON the word) */
const w = (i: number) => W(i) - 2;
const B = BEATS;

// ---------------- the shot list ----------------
type Def = Omit<ShotDef, "id" | "word" | "a" | "b"> & { phrase: string; from?: string };
/** cast entry helper */
const C = (id: string, at: string, pose: PoseFn, off: V3 = [0, 0, 0], variant = 0, path?: CastEntry["path"]): CastEntry => ({ id: id as CastId, at, pose, off, variant, path });
const GENT_END = gentXAt(B.shoulderTap - 8);
const DEFS: Def[] = [
  // ---- 1 HOOK: the Wells Fargo coach rolls in; the camera rides alongside, then settles as it brakes
  { phrase: "For eight years", note: "coach + team trot in along the road (wheels, bobbing heads, sway); tracking 3/4 front, braking to coachStop", set: "road", light: "day", trans: "cut",
    cast: [C("DRIVER", "driver", K({ expr: "neutral", arms: "whipCrack", facing: "right" }, [w(3), { expr: "determined", arms: "reins" }], [w(5), { expr: "cocky" }], [w(7), { expr: "happy" }], [w(9), { expr: "worried", arms: "reins" }]))],
    cam: { at: "road", pos: [6.8, 1.6, -5.6], look: [0.4, 1.7, 0], fov: 50, push: 0.0016, orbit: [6, -3],
      track: (f) => [0.45 * coachXAt(f), 0, 0], trackLook: (f) => [0.55 * coachXAt(f), 0, -0.2 * coachXAt(f)] },
    dof: { cInf: 0 } },
  // ---- 2 the masked bandit, medium, the coach rocking to a stop behind him
  { phrase: "and never fired", note: "medium on Bart, shotgun held calm; polite -> smug -> innocent -> wink", set: "road", light: "day", trans: "cut",
    cast: [C("BART", "bart", K({ expr: "polite", arms: "rifle", facing: "left" }, [w(11), { expr: "smug" }], [w(14), { expr: "innocent", arms: "cross" }], [w(15), { expr: "wink" }])),
      C("DRIVER", "driver", K({ expr: "worried", arms: "reins", facing: "right" }, [B.coachStop, { expr: "scared" }]))],
    cam: { at: "bart", pos: [1.0, 1.45, 3.5], look: [-0.25, 1.15, -0.5], fov: 44, push: 0.0022, orbit: [4, -4], punch: [[P("single shot"), 0.005, 14]] },
    dof: { cInf: 1 } },
  // ---- 3 THE M.O.: the bush shakes, Bart steps out and raises the shotgun
  { phrase: "He'd step out", note: "bush shakes + leaves (bushRustle); Bart walks out of it to his mark, raises + cocks the shotgun (gunCock)", set: "road", light: "day", trans: "cut",
    cast: [C("BART", "bart", K({ expr: "sneaky", arms: "rifle", facing: "right", walk: 1 }, [B.bushRustle + 46, { walk: 0, facing: "left" }], [w(24), { expr: "smug" }], [w(28), { expr: "sly" }], [B.gunCock - 3, { arms: "aim", expr: "cocky" }]), [0, 0, 0], 0, (_t, f) => bartStepAt(f)),
      C("DRIVER", "driver", K({ expr: "neutral", arms: "reins", facing: "right" }, [B.bushRustle + 30, { expr: "shock" }], [B.gunCock, { expr: "scared" }]))],
    cam: { at: "bart", pos: [1.0, 1.5, 5.6], look: [-0.7, 1.0, 0.4], fov: 44, push: 0.0012, glides: [{ f: 14, dur: 60, pos: [1.5, 1.45, 4.6], look: [-0.2, 1.1, 0.0] }] },
    dof: { cInf: 0 } },
  // ---- 4 "very politely": hat tip, bow while he speaks; the driver throws his hands up
  { phrase: "and say", note: "over Bart toward the box seat: tipHat (hatTip), talk + bow on 'Please throw down the box'; driver handsUp (handsUp) shock -> sweat", set: "road", light: "day", trans: "cut",
    cast: [C("BART", "bart", K({ expr: "cocky", arms: "aim", facing: "left" }, [B.hatTip - 4, { arms: "tipHat", expr: "polite" }], [w(38), { talk: true }], [B.handsUp + 6, { arms: "bow", expr: "smile" }], [w(42) + 6, { talk: false, arms: "aim", expr: "smug" }])),
      C("DRIVER", "driver", K({ expr: "neutral", arms: "reins", facing: "right" }, [w(36), { expr: "suspicious" }], [B.handsUp - 2, { arms: "handsUp", expr: "shock" }], [B.handsUp + 13, { expr: "sweat" }], [w(42), { expr: "scared" }]))],
    cam: { at: "bart", pos: [1.2, 1.4, 4.0], look: [-1.0, 1.6, -0.8], fov: 48, push: 0.0018, orbit: [-2, 2] },
    dof: { cInf: 0 } },
  // ---- 5 "And the driver always did": the strongbox heave, arc, THUD; Bart bows
  { phrase: "And the driver always", note: "driver heaves the green box (boxToss), camera follows its arc down to the THUD + dust (boxLand); Bart bows", set: "road", light: "day", trans: "cut",
    cast: [C("DRIVER", "driver", K({ expr: "sweat", arms: "handsUp", facing: "right" }, [B.boxToss - 10, { arms: "toss", expr: "strain" }], [B.boxLand - 2, { arms: "handsUp", expr: "worried" }], [w(48) - 6, { expr: "sheepish" }])),
      C("BART", "bart", K({ expr: "polite", arms: "aim", facing: "left" }, [B.boxLand + 2, { expr: "smug" }], [B.boxLand + 10, { arms: "bow", expr: "grin" }]))],
    cam: { at: "box", pos: [0.6, 2.1, 5.2], look: [-0.9, 2.4, -1.4], fov: 48, push: 0.0012,
      glides: [{ f: 20, dur: 20, pos: [1.4, 1.5, 6.4], look: [1.15, 0.8, 0.3] }] },
    dof: { cInf: 0 } },
  // ---- 6 the poem on the stump
  { phrase: "leave a poem", note: "Bart slaps the poem onto the stump (poemPin), proud; signature card on 'signed'", set: "road", light: "day", trans: "cut",
    cast: [C("BART", "stump", K({ expr: "sly", arms: "pin", facing: "left" }, [B.poemPin + 6, { arms: "point", expr: "smug" }], [w(55), { expr: "proud", arms: "cross" }], [w(56), { expr: "wink" }], [w(59), { expr: "laugh", arms: "tipHat" }]), [0.8, 0, 0.35])],
    cam: { at: "stump", pos: [1.5, 1.05, 4.4], look: [0.5, 1.15, 0], fov: 44, push: 0.0018, orbit: [7, -5] },
    dof: { cInf: 1 } },
  // ---- 7 HUNT: the furious Wells Fargo agent slams the barrel, papers fly; glide to the flapping poster
  { phrase: "Wells Fargo was losing", note: "agent stomps + slams fist on the barrel (agentSlam): papers burst; on 'Nobody' glide + push onto the wanted poster flapping (posterFlap)", set: "city", light: "golden", trans: "cut",
    cast: [C("AGENT", "wf", K({ expr: "angry", arms: "shakeFist", facing: "right" }, [w(62), { expr: "furious" }], [B.agentSlam - 3, { arms: "slap", expr: "shout" }], [B.agentSlam + 9, { arms: "shakeFist", expr: "furious" }], [w(65), { expr: "angry", arms: "point" }]), [0.4, 0, 0.85])],
    cam: { at: "wf", pos: [1.3, 1.4, 4.4], look: [0.7, 1.15, 0.6], fov: 46, push: 0.0015,
      glides: [{ f: 52, dur: 26, at: "poster", pos: [0.35, -0.15, 2.5], look: [0, 0, 0], fov: 40 }] },
    dof: { cInf: 0 } },
  // ---- 8 MISTAKE: golden dusk, mid-robbery; the driver whips up a rifle
  { phrase: "Then in 1883", note: "dusk: Bart at the stopped coach, smug; driver whips up the rifle (rifleRaise); Bart caught, shocked", set: "road", light: "golden", trans: "dissolve",
    cast: [C("BART", "bart", K({ expr: "smug", arms: "aim", facing: "left" }, [w(74), { expr: "cocky" }], [B.rifleRaise + 2, { expr: "shock" }], [w(78), { expr: "scared" }])),
      C("DRIVER", "driver", K({ expr: "scared", arms: "handsUp", facing: "right" }, [w(76), { expr: "sneaky" }], [B.rifleRaise - 2, { arms: "aim", expr: "angry" }], [w(78) + 6, { expr: "determined" }]))],
    cam: { at: "bart", pos: [2.6, 1.4, 4.4], look: [-1.9, 1.75, -1.2], fov: 46, push: 0.0022, orbit: [3, -3] },
    dof: { cInf: 0 } },
  // ---- 9 BANG: flash + smoke, the derby flies off, Bart sprints for the trees and drops the handkerchief
  { phrase: "A shot rang out", note: "muzzle flash + smoke (gunshot), derby flies spinning, Bart terror; sprints (runStart, dust each 7 f); hankDrop: the handkerchief flutters down; camera follows, holds on it", set: "road", light: "golden", trans: "cut",
    cast: [C("BART", "bart", K({ expr: "shock", arms: "aim", facing: "left" }, [B.gunshot + 1, { expr: "terror", arms: "handsUp", variant: 1 }], [B.runStart - 1, { facing: "right", walk: 1, expr: "scream" }], [w(87), { expr: "terror" }], [B.hankDrop + 4, { expr: "scared" }]), [0, 0, 0], 0, (_t, f) => bartRunAt(f)),
      C("DRIVER", "driver", K({ expr: "angry", arms: "aim", facing: "right" }, [B.gunshot + 8, { expr: "determined" }], [w(84), { expr: "smug" }]))],
    cam: { at: "bart", pos: [2.2, 1.5, 4.8], look: [-1.1, 1.6, -0.9], fov: 46, push: 0.001,
      glides: [{ f: B.runStart - 753 + 4, dur: 46, at: "hank", pos: [-2.6, 1.9, 3.4], look: [0.3, 0.55, -0.15], fov: 42 }] },
    dof: { cInf: 0 } },
  // ---- 10 the clue: laundry counter macro, the magnifier slides over the mark
  { phrase: "On the corner", note: "macro on the handkerchief; magnifier slides over the F.O.X.7 corner (magnifier); callout on markDing", set: "laundry", light: "interior", trans: "cut",
    cast: [],
    cam: { at: "hank", pos: [0.3, 0.6, 0.72], look: [0.06, 0.0, 0.07], fov: 40, push: 0.0028, orbit: [-8, 6] },
    dof: { cInf: 3 } },
  // ---- 11 the detective strides past laundry after laundry (doors swing, bells bob; counter ticks to 91)
  { phrase: "So a detective", note: "tracking shot along the laundry row with the detective; each door swings + bell bobs as he passes", set: "city", light: "golden", trans: "cut",
    cast: [C("DETECTIVE", "walk", K({ expr: "determined", arms: "magnify", facing: "left", walk: 1 }, [w(106), { expr: "focused" }], [w(109), { expr: "determined" }], [w(111), { expr: "sweat" }], [w(113), { expr: "exhausted" }]), [DET_X0 - 3, 0, -0.6], 0, (_t, f) => [detXAt(f) - DET_X0, 0, 0])],
    cam: { at: "walk", pos: [DET_X0 - 3 + 0.6, 1.45, 3.4], look: [DET_X0 - 3 - 0.8, 1.25, -1.4], fov: 46, track: (f) => [detXAt(f) - DET_X0, 0, 0], orbit: [-5, 5] },
    dof: { cInf: 0 } },
  // ---- 12 the clerk flips the ledger page, then talks and points; the detective's eyes widen
  { phrase: "Until one clerk", note: "laundry interior: clerk flips the page (clerkPage), says 'Oh, that's Mister Bolton's' (clerkTalk) and points; detective awe -> shock", set: "laundry", light: "interior", trans: "cut",
    cast: [C("CLERK", "clerk", K({ expr: "neutral", arms: "receive", facing: "front" }, [w(117), { expr: "intrigued" }], [w(118), { arms: "fingerUp" }], [B.clerkTalk - 1, { expr: "idea", arms: "point", talk: true }], [w(121), { expr: "smile" }], [w(122) + 4, { expr: "grin" }], [w(123), { talk: false }]), [-0.6, 0, 0]),
      C("DETECTIVE", "detective", K({ expr: "exhausted", arms: "magnify", facing: "left" }, [w(117), { expr: "suspicious" }], [B.clerkTalk, { expr: "awe" }], [w(122), { expr: "shock" }]), [0, 0, 0])],
    cam: { at: "counter", pos: [0.6, 1.6, 3.6], look: [0.3, 1.1, -0.6], fov: 50, push: 0.002, orbit: [2, -2] },
    dof: { cInf: 1 } },
  // ---- 13 REVEAL: the dapper gentleman strolls and tips his hat to a lady
  { phrase: "Charles Bolton", note: "golden street: GENT strolls with his cane (gentStroll), stops and tips his derby to a passing lady (gentHatTip); camera tracks", set: "city", light: "golden", trans: "dissolve",
    cast: [C("GENT", "gent", K({ expr: "innocent", arms: "cane", facing: "left", walk: 1 }, [w(124), { expr: "smug" }], [B.gentHatTip - 12, { walk: 0, expr: "polite" }], [B.gentHatTip - 3, { arms: "tipHat" }], [w(128) + 4, { expr: "innocent" }], [B.gentHatTip + 24, { arms: "cane", walk: 1 }], [w(134), { expr: "smug" }], [w(135) + 4, { expr: "innocent" }]), [0, 0, 0], 0, (_t, f) => [gentXAt(f), 0, 0]),
      C("PASSENGER", "gent", K({ expr: "neutral", arms: "fan", facing: "right", walk: 1 }, [B.gentHatTip, { expr: "happy" }], [B.gentHatTip + 30, { expr: "smile" }]), [0, 0, -0.75], 0, (_t, f) => [ladyXAt(f), 0, 0])],
    cam: { at: "gent", pos: [1.9, 1.45, 3.5], look: [1.2, 1.2, -0.3], fov: 46, track: (f) => [0.85 * gentXAt(f) - 0.85 * 1.6, 0, 0], push: 0.001 },
    dof: { cInf: 1 } },
  // ---- 14 caught: shoulder tap, shock -> sweat -> sheepish, handcuffs snap; comic punch-in on "laundry"
  { phrase: "The most wanted", note: "detective steps in and taps his shoulder (shoulderTap); GENT shock -> sweat -> sheepish; cuffs snap (cuffs, overlay); punch on 'laundry'", set: "city", light: "golden", trans: "cut",
    cast: [C("GENT", "gent", K({ expr: "innocent", arms: "cane", facing: "front" }, [B.shoulderTap + 1, { expr: "shock", arms: "handsUp" }], [w(139), { expr: "sweat" }], [w(141), { expr: "worried", arms: "down" }], [w(143), { expr: "sheepish" }], [w(147), { expr: "forced" }]), [GENT_END, 0, 0]),
      C("DETECTIVE", "gent", K({ expr: "smug", arms: "magnify", facing: "left", walk: 1 }, [B.shoulderTap - 4, { walk: 0, arms: "point" }], [B.shoulderTap + 12, { arms: "cross", expr: "determined" }], [B.cuffs - 2, { arms: "hips", expr: "smug" }], [w(147), { expr: "grin" }]), [GENT_END, 0, 0.2], 0, (_t, f) => [tapXAt(f), 0, 0])],
    cam: { at: "gent", pos: [GENT_END + 0.45, 1.45, 3.4], look: [GENT_END + 0.2, 1.2, 0], fov: 44, push: 0.002, orbit: [3, -3], punch: [[P("own laundry") + 1, 0.009, 18]] },
    dof: { cInf: 1 } },
  // ---- 15 TWIST: the shotgun breaks open, EMPTY chambers, a moth flutters out, sparkle
  { phrase: "And that shotgun", note: "the shotgun on its rock; breaks open (gunOpen): two empty chambers, a moth flutters out, then a sparkle on 'never even loaded'", set: "road", light: "golden", trans: "cut",
    cast: [],
    cam: { at: "gun", pos: [0.3, 1.6, 1.5], look: [0.52, 0.76, -0.37], fov: 22, push: 0.0022, orbit: [4, -2] },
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

/** impact kicks: [FRAME (props.BEATS), gain]; image offset flips sign every frame, decays over 7 f */
export const KICKS: [number, number][] = [
  [BEATS.coachStop, 0.25],
  [BEATS.boxLand, 0.6],
  [BEATS.agentSlam, 0.7],
  [BEATS.gunshot, 1.1],
  [BEATS.cuffs, 0.45],
  [BEATS.gunOpen, 0.3],
];
export const kickAt = (f: number) => {
  let a = 0;
  for (const [fr, g] of KICKS) {
    const n = f - fr;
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
  if (c.track) { const d = c.track(f); pos = add(pos, d); look = add(look, d); }
  if (c.trackLook) look = add(look, c.trackLook(f));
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
