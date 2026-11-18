// Story-driven states for BLACK BART v2 (lead). Pure functions of the film frame f.
// BEATS is the ONE action timeline: picture (sets / cast / story) AND sound (audio_bart) both key to it, so every
// visible action has a matching sound on the same frame. Each beat = frame where the action's main contact lands.
import { P, wordFrame as W, FPS } from "./timing";
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const w = (phrase: string, off = 0) => W(P(phrase)) + off;

export const BEATS = {
  coachIn: w("For eight years"),          // coach rolling in (wheels, hooves, harness) ...
  coachStop: w("never fired", -4),        // ... brakes squeal, coach rocks to a stop, horses whinny/stamp
  bushRustle: w("He'd step out", 2),      // bushes shake, leaves fly, Bart steps out
  gunCock: w("a shotgun in", 4),          // Bart raises + cocks the shotgun
  hatTip: w("very politely", 4),          // Bart tips his derby (bow)
  handsUp: w("Please throw down", 0),     // driver throws hands up
  boxToss: w("always did", -6),           // driver heaves the strongbox off the roof (arc ~14 f)
  boxLand: w("always did", 8),            // strongbox THUD + dust puff + bounce
  poemPin: w("leave a poem", 6),          // poem pinned/tacked to the stump
  quill: w("signed", 0),                  // signature scribble (card overlay)
  agentSlam: w("losing its mind", 2),     // Wells Fargo agent slams fist, papers fly
  posterFlap: w("Nobody had ever", 0),    // wind flaps the wanted poster
  rifleRaise: w("a robbery went wrong", 4), // driver whips up a rifle
  gunshot: w("A shot rang out", 4),       // BANG: flash, smoke, Bart's derby flies off
  runStart: w("Bart ran", 0),             // Bart sprints (footsteps + dust every 7 f)
  hankDrop: w("dropped his", 0),          // handkerchief slips from his pocket, flutters down ~20 f
  magnifier: w("On the corner", 4),       // magnifier slides over the handkerchief
  markDing: w("F.O.X.7.", 0),             // F.O.X.7 callout pops
  detectiveGo: w("So a detective", 0),    // detective strides off down the street (doors + bells)
  clerkPage: w("Until one clerk", 0),     // clerk flips the ledger page
  clerkTalk: w("Oh, that's", 0),          // clerk speaks (mouth) and points
  gentStroll: w("Charles Bolton.", 0),    // gentleman strolls (cane taps)
  gentHatTip: w("well-dressed", 0),       // tips hat to a lady
  shoulderTap: w("The most wanted", 6),   // detective taps him on the shoulder
  cuffs: w("caught by", 2),               // handcuffs snap shut
  gunOpen: w("Bart swore", 0),            // shotgun breaks open: EMPTY chambers, a moth flutters out
};
/** frames since a beat (negative before it) */
export const since = (f: number, beat: keyof typeof BEATS) => f - BEATS[beat];
/** 0..1 progress over n frames after a beat */
export const prog = (f: number, beat: keyof typeof BEATS, n: number) => clamp01(since(f, beat) / n);

/** the coach rolls from coachIn until coachStop (1 = full speed, eases to 0 over the last 20 f) */
export const coachRollAt = (f: number) => (f < BEATS.coachIn ? 0 : f >= BEATS.coachStop ? 0 : Math.min(1, (BEATS.coachStop - f) / 20));
/** the shotgun breaks open on "Bart swore": 0 closed .. 1 open */
export const gunOpenAt = (f: number) => clamp01((f - BEATS.gunOpen + 2) / 10);
/** gunfire flash (0..1) */
export const battleAt = (f: number) => { const a = BEATS.gunshot; return f >= a && f < a + 8 ? 1 - (f - a) / 8 : 0; };
/** overlays: [start, end] frames for the poem signature card and the F.O.X.7 callout; the laundry counter value */
export const signCard = () => [W(P("signed")), W(P("Wells Fargo was"))] as const;
export const markCard = () => [BEATS.markDing, W(P("So a detective"))] as const;
export const laundryCount = (f: number) => {
  const a = W(P("So a detective")), b = W(P("Until one clerk"));
  if (f < a || f >= b + 15) return 0;
  return Math.max(1, Math.round(1 + 90 * clamp01((f - a) / (b - a)) ** 1.3));
};
// ---------------- action helpers (story.ts cast paths AND the sets read these, so picture stays locked to BEATS) ----------------
type V3 = [number, number, number];
const sm = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
/** coach + team offset along the road (m, <= 0): rolls in from -12 m, braking all the way to a dead stop at coachStop */
export const COACH_D = 12;
export const coachXAt = (f: number) => { const u = clamp01((f - BEATS.coachIn + 6) / (BEATS.coachStop - BEATS.coachIn + 6)); return -COACH_D * (1 - u) ** 1.5; };
/** coach speed (m/s) */
export const coachSpeedAt = (f: number) => (coachXAt(f + 1) - coachXAt(f)) * FPS;
/** Bart's sprint on "Bart ran": offset from the bart mark, heading for the trees past the boulder. Speed chosen so
 *  he is exactly over the hank mark on hankDrop ((5.2,4.6) - (2.6,2.6) = 3.28 m in 45 f). */
export const RUN_V = 2.29;
export const RUN_DIR: V3 = [2.6 / 3.28, 0, 2.0 / 3.28];
export const bartRunD = (f: number) => { const n = since(f, "runStart"); return n <= 0 ? 0 : (RUN_V / FPS) * (n < 4 ? (n * n) / 8 : n - 2); };
export const bartRunAt = (f: number): V3 => { const d = bartRunD(f); return [RUN_DIR[0] * d, 0, RUN_DIR[2] * d]; };
/** Bart steps out from behind the bush (offset from the bart mark): hidden until bushRustle+6, then 1.4 m to his mark */
export const bartStepAt = (f: number): V3 => { const k = sm((since(f, "bushRustle") - 6) / 40); return [-1.25 * (1 - k), 0, 0.55 * (1 - k)]; };
/** the detective's stride down the laundry row: world x of his feet (z 1); 2.3 m/s from x 11.6 */
export const DET_X0 = 11.6, DET_V = 2.3;
export const detXAt = (f: number) => DET_X0 - DET_V * Math.max(0, f - BEATS.detectiveGo + 2) / FPS;
/** the gentleman's stroll (offset x from the gent mark): walks -x, stops for the hat tip, strolls on */
export const gentXAt = (f: number) => {
  const a = BEATS.gentStroll - 2, s0 = BEATS.gentHatTip - 12, s1 = BEATS.gentHatTip + 26, v = 0.8 / FPS;
  const walked = Math.max(0, Math.min(f, s0) - a) + Math.max(0, f - s1);
  return 1.6 - v * walked;
};
/** the lady passing the other way (offset x from the gent mark, z -0.7) */
export const ladyXAt = (f: number) => 1.0 + (0.75 / FPS) * (f - BEATS.gentHatTip) - 0.55;
/** the detective steps in from the right and taps (offset x from the gent mark) */
export const tapXAt = (f: number) => 0.8 + 1.3 * (1 - sm((since(f, "shoulderTap") + 10) / 10));
export const smoothstep = sm;
// kept for shared set code from the template
export const lowerAt = (_f: number) => 0;
export const ropeMan = (L: number, f: number, drop = 11.6): [number, number, number] => [0.05 * Math.sin(f / 9), -drop * L, 0.35];
export const BOOT_FRAMES = [1e9, 1e9, 1e9];
export const dawnAt = (_f: number) => 0;
export const liftAt = (_f: number) => 0;
export const stampAt = (_f: number) => [] as number[];
void FPS;
