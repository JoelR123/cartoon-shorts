// THE KANDAHAR GIANT timeline (lead, 45 s cut). 21 shots, each starting on a PHRASE of the narration (timing.ts P()), so any take of
// the same script re-times everything. A shot names its set, light preset, cast (at set marks), optional cobra swarm,
// and camera (anchor mark + offsets). Camera grammar as the template: every frame moves; push-ins 0.1-0.4 %/f, punches
// on key words, pull-outs only for reveals, slow Dutch rolls, impact kicks. 9-frame dissolves centred 2 f before the
// shot's word, hard cuts on impacts and gags.
import type { SetId, LightId, CastId, V3 } from "./contract";
import { FPS, TOTAL, P, wordFrame } from "./timing";
import type { CastPose } from "./cast";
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
const G2 = 2.1; // the giant's card scale (~3.7 m: "twelve feet")
const giant = (pose: PoseFn, at = "cave", off: V3 = [0, 0, 0], path?: CastEntry["path"]): CastEntry => ({ id: "GIANT", at, scale: G2, pose, off, path });
/** the 4-man patrol around mark `team`; walk > 0 = walking toward the cave (-z) */
const PAT: V3[] = [[-1.6, 0, 0.3], [-0.5, 0, -0.4], [0.6, 0, 0.5], [1.7, 0, -0.2]];
const patrol = (expr: string, walk = 0, facing: "left" | "right" | "front" = "left", n = 4, at = "team"): CastEntry[] =>
  PAT.slice(0, n).map((o, k) => sold(k, at, { expr, arms: "rifle", walk: walk || undefined, facing }, o, walk ? (t) => [-0.25 * t, 0, -0.75 * t] : undefined));
const host = (pose: PoseFn): CastEntry => ({ id: "HOST" as CastId, at: "host", pose });
const DEFS: Def[] = [
  // ---- HOOK
  { phrase: "In 2002", note: "HOOK: low wide, bright day: the patrol walks toward the black cave mouth under a big sky", set: "valley", light: "day", trans: "cut",
    cast: patrol("determined", 0.5, "left"),
    cam: { at: "team", pos: [4.0, 1.1, 16.0], look: [-1.5, 4.5, -9.0], fov: 50, push: 0.0018, orbit: [-4, 3] },
    dof: { cInf: 0 } },
  { phrase: "and came out saying", note: "the soldiers stumble back out of the cave mouth, terrified", set: "valley", light: "day", trans: "cut",
    cast: [0, 1, 2].map((k) => sold(k, "caveOut", { expr: "shock", arms: "rifle", walk: 0.7, facing: "front" }, [k * 1.3 - 1.3, 0, 0.2 + (k % 2) * 0.5], (t) => [0.1 * t * (k - 1), 0, 1.3 * t])),
    cam: { at: "caveOut", pos: [0.8, 1.4, 8.5], look: [0, 1.8, -1.0], fov: 46, push: 0.0015, punch: [[P("killed a giant"), 0.006, 16]] },
    dof: { cInf: 0 } },
  // ---- SETUP
  { phrase: "Deep in the mountains", note: "high establishing: the valley, layered mountains, the Humvee, the patrol tiny on the trail", set: "valley", light: "day", trans: "dissolve",
    cast: patrol("determined", 0.5, "left"),
    cam: { at: "trail", pos: [9.0, 9.0, 20.0], look: [0, 3.0, -6.0], fov: 46, glides: [{ f: 0, dur: 70, pos: [7.0, 6.5, 16.0] }] },
    dof: { cInf: 0 } },
  { phrase: "one of their men vanished", note: "the patrol halts: only three men, looking around, worried", set: "valley", light: "day", trans: "cut",
    cast: [0, 1, 2].map((k) => sold(k, "team", alt({ expr: "scared", arms: "rifle", facing: "left" }, { expr: "scared", arms: "rifle", facing: "right" }, 14 + 3 * k), PAT[k])),
    cam: { at: "team", pos: [0.2, 1.5, 7.0], look: [0, 1.3, 0], fov: 44, push: 0.002 },
    dof: { cInf: 1 } },
  { phrase: "At the entrance", note: "at the cave mouth a soldier points at the giant spear on the ground", set: "valley", light: "day", trans: "cut",
    cast: [
      sold(0, "spear", { expr: "shock", arms: "point", facing: "left" }, [1.5, 0, 1.4]),
      sold(1, "spear", { expr: "scared", arms: "rifle", facing: "left" }, [2.5, 0, 2.0]),
    ],
    cam: { at: "spear", pos: [0.2, 2.4, 6.8], look: [0.4, 0.5, -1.0], fov: 46, push: 0.002 },
    dof: { cInf: 0 } },
  { phrase: "A huge one", note: "low angle along the 4 m spear, a soldier beside it for scale", set: "valley", light: "day", trans: "cut",
    cast: [sold(0, "spear", { expr: "awe", arms: "rifle", facing: "left" }, [1.0, 0, 0.3])],
    cam: { at: "spear", pos: [4.2, 2.6, 5.2], look: [-0.6, 0.3, -1.4], fov: 48, push: 0.002 },
    dof: { cInf: 0 } },
  { phrase: "And footprints longer", note: "high angle: giant bare footprints in the dust lead into the cave; a soldier crouch-points", set: "valley", light: "day", trans: "cut",
    cast: [sold(2, "prints", { expr: "awe", arms: "point", facing: "left" }, [1.3, 0, 0.8])],
    cam: { at: "prints", pos: [1.6, 5.2, 4.5], look: [-0.4, 0, -2.0], fov: 48, push: 0.0018 },
    dof: { cInf: 0 } },
  { phrase: "One soldier laughed", note: "the cocky soldier laughs it off; the others stay nervous", set: "valley", light: "day", trans: "cut",
    cast: [
      sold(3, "caveOut", talking({ expr: "laugh", arms: "crossed", facing: "left" }, P("Relax"), P("bear")), [1.3, 0, 1.0]),
      sold(1, "caveOut", { expr: "scared", arms: "rifle", facing: "left" }, [2.6, 0, 0.5]),
    ],
    cam: { at: "caveOut", pos: [2.4, 1.5, 6.0], look: [1.6, 1.25, 0.4], fov: 44, push: 0.0018 },
    dof: { cInf: 1 } },
  // ---- REVEAL
  { phrase: "Then something stepped out", note: "the pitch-black cave mouth: the giant steps out of the dark into the sun (slow push)", set: "valley", light: "day", trans: "cut",
    cast: [giant({ expr: "menace", arms: "down", facing: "front", walk: 0.3 }, "cave", [0, 0, -0.6], (t) => [0, 0, Math.min(1.6, 0.8 * t)])],
    cam: { at: "cave", pos: [0.4, 1.6, 12.5], look: [0, 2.5, 0], fov: 44, push: 0.0022 },
    dof: { cInf: 0 } },
  { phrase: "Twelve feet tall", note: "low angle: the giant towers over two soldiers in the foreground", set: "valley", light: "day", trans: "cut",
    cast: [
      giant({ expr: "menace", arms: "down", facing: "front" }, "caveOut", [0, 0, -1.0]),
      sold(0, "caveOut", { expr: "shock", arms: "rifle", facing: "left" }, [1.9, 0, 1.2]), sold(1, "caveOut", { expr: "scared", arms: "rifle", facing: "left" }, [3.0, 0, 1.7]),
    ],
    cam: { at: "caveOut", pos: [3.2, 0.7, 10.5], look: [0.6, 2.6, 0], fov: 48, push: 0.0015, roll: [0.03, -0.02] },
    dof: { cInf: 0 } },
  { phrase: "Wild red hair", note: "medium on the giant: wild red mane, glaring", set: "valley", light: "day", trans: "cut",
    cast: [giant({ expr: "menace", arms: "down", facing: "front" }, "caveOut", [0, 0, -1.0])],
    cam: { at: "caveOut", pos: [0.2, 2.6, 6.2], look: [0, 3.0, -1.0], fov: 44, push: 0.002 },
    dof: { cInf: 1 } },
  { phrase: "Six fingers on each hand", note: "the giant raises both huge six-fingered hands", set: "valley", light: "day", trans: "cut",
    cast: [giant({ expr: "menace", arms: "refuse", facing: "front" }, "caveOut", [0, 0, -1.0])],
    cam: { at: "caveOut", pos: [0.6, 2.2, 8.2], look: [0, 2.3, -1.0], fov: 44, push: 0.0025 },
    dof: { cInf: 0 } },
  // ---- CLIMAX
  { phrase: "The team opened fire", note: "the soldiers fire, muzzle flashes, dust kicking at the cave", set: "valley", light: "day", trans: "cut",
    cast: [0, 1, 2, 3].map((k) => sold(k, "team", { expr: "determined", arms: "rifle", facing: "left" }, PAT[k])),
    cam: { at: "team", pos: [2.2, 1.3, 5.2], look: [-1.0, 1.4, -4.0], fov: 46, push: 0.002, orbit: [-6, 6] },
    dof: { cInf: 0 } },
  { phrase: "until the giant finally fell", note: "high wide: the giant lies fallen in the dust, the patrol standing well back", set: "valley", light: "day", trans: "cut",
    cast: [
      { id: "GIANT", at: "fall", scale: G2, off: [0, 0.05, 0], pose: { expr: "menace", lying: true, lie: "top" } as HPose },
      sold(0, "team", { expr: "shock", arms: "rifle", facing: "left" }, PAT[1]), sold(2, "team", { expr: "awe", arms: "rifle", facing: "left" }, PAT[2]),
    ],
    cam: { at: "fall", pos: [3.0, 6.5, 9.0], look: [0.6, 0.3, 0.6], fov: 46, glides: [{ f: 0, dur: 60, pos: [3.0, 8.5, 11.0] }] },
    dof: { cInf: 0 } },
  { phrase: "A helicopter took the body", note: "the base at golden hour: the Chinook lifts off with the huge tarp-covered body", set: "base", light: "golden", trans: "dissolve",
    cast: [0, 1].map((k) => sold(k, "ranks", { expr: "awe", arms: "rifle", facing: "left" }, [k * 1.1 - 0.5, 0, 0])),
    cam: { at: "ramp", pos: [8.5, 1.4, 11.0], look: [0, 4.0, -3.0], fov: 50, push: 0.0012, glides: [{ f: 10, dur: 50, look: [-1.0, 8.0, -4.0] }] },
    dof: { cInf: 0 } },
  { phrase: "Every man was ordered", note: "a stern officer orders silence; the men at attention", set: "base", light: "golden", trans: "cut",
    cast: [
      { id: "OFFICER", at: "officer", variant: 2, pose: talking({ expr: "stern", arms: "point", facing: "front" }, P("Every man"), P("stay silent")) },
      ...[0, 1, 2, 3].map((k) => sold(k, "ranks", { expr: "neutral", arms: "attention", facing: "front" }, [k * 1.0 - 2.0, 0, 0])),
    ],
    cam: { at: "officer", pos: [-3.0, 1.4, -4.5], look: [0, 1.4, 1.2], fov: 46, push: 0.0015, orbit: [-4, 4] },
    dof: { cInf: 1 } },
  // ---- TRUTH
  { phrase: "But here's the problem", note: "2016 late-night radio studio: the host tells the tale into the mic, ON AIR glowing", set: "studio", light: "interior", trans: "dissolve",
    cast: [host(talking({ expr: "excited", arms: "point", facing: "front" }, P("But here's"), P("No photos") - 1))],
    cam: { at: "desk", pos: [0.9, 1.5, 3.4], look: [0, 1.4, -0.9], fov: 46, push: 0.0018, orbit: [5, -3] },
    dof: { cInf: 1 } },
  { phrase: "No photos", note: "the cave mouth in plain daylight, empty; NO PHOTOS / NO RECORDS / NO BODY stamp in", set: "valley", light: "day", trans: "cut",
    cast: [],
    cam: { at: "cave", pos: [0.5, 1.8, 13.0], look: [0, 2.4, 0], fov: 46, push: 0.0012 },
    dof: { cInf: 0 } },
  { phrase: "No other soldier", note: "the base: five soldiers in a line; nobody steps forward", set: "base", light: "day", trans: "cut",
    cast: [0, 1, 2, 3, 4].map((k) => sold(k, "ranks", { expr: "neutral", arms: "attention", facing: "front" }, [k * 1.0 - 2.0, 0, 0])),
    cam: { at: "ranks", pos: [0.2, 1.6, 8.5], look: [0, 1.2, 0], fov: 46, push: 0.0018 },
    dof: { cInf: 0 } },
  // ---- ENDING
  { phrase: "So did they really", note: "night: the giant's silhouette at the cave mouth again, eyes in the dark", set: "valley", light: "night", trans: "dissolve",
    cast: [giant({ expr: "menace", arms: "down", facing: "front" }, "cave", [0, 0, 0])],
    cam: { at: "cave", pos: [-0.6, 2.0, 13.5], look: [0, 2.4, 0], fov: 44, push: 0.002, orbit: [4, -4] },
    dof: { cInf: 0 } },
  { phrase: "Or did a giant story", note: "LOOP/PAYOFF: back in the studio, the host grins; push past him to the ON AIR light; hard stop", set: "studio", light: "interior", trans: "cut",
    cast: [host({ expr: "smug", arms: "down", facing: "front" })],
    cam: { at: "desk", pos: [-0.6, 1.4, 3.6], look: [0, 1.6, -1.2], fov: 44, push: 0.0035 },
    dof: { cInf: 1 } },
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
  [P("Then something stepped out") + 3, 0.5],
  [P("opened fire"), 1.0],
  [P("finally fell"), 0.7],
  [P("No photos"), 0.35],
  [P("No records"), 0.35],
  [P("No body"), 0.5],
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
