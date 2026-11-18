// Story-driven states for THE MEDIC WHO REFUSED A GUN (lead). Pure functions of the film frame f.
import { P, wordFrame as W, FPS } from "./timing";

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

/** the rescue counter: men lowered so far. 1 on "lowers them down", rising (ever faster) through "one more", 75 on
 *  "seventy-five". 0 = hidden. */
export const rescuedAt = (f: number): number => {
  const a = W(P("lowers them down")) + 6, b = W(P("seventy-five")), end = W(P("Some of them")) + 20;
  if (f < a || f > end) return 0;
  if (f >= b) return 75;
  const u = clamp01((f - a) / (b - a));
  return Math.max(1, Math.min(74, Math.round(1 + 73 * Math.pow(u, 1.8))));
};
/** a lowered man's descent: 0 = at the top lip, 1 = landed at the foot. One descent per `period` seconds while the
 *  rescue runs (the lowering shots use this for the man on the rope). */
export const lowerAt = (f: number, period = 2.2): number => {
  const a = W(P("lowers them down"));
  if (f < a) return 0;
  const t = ((f - a) / FPS) % period, u = clamp01(t / (period * 0.85));
  return 0.35 * u + 0.65 * u * u * (3 - 2 * u); // eases off the lip and settles at the foot
};
/** the lowered man's offset from the rope mark for descent L (0..1, or a hand-made curve): down the face, swinging
 *  gently along the cliff on the taut rope (the sway grows as the rope pays out) */
export const ropeMan = (L: number, f: number, drop = 11.6): [number, number, number] => {
  const len = drop * L, k = Math.min(1, len / 2.5) * (1 - 0.6 * clamp01((L - 0.85) / 0.15));
  return [k * (0.2 * Math.sin((2 * Math.PI * f) / 58) + 0.05 * Math.sin((2 * Math.PI * f) / 21 + 1.3)), -len, 0.35];
};
/** battle intensity on the ridge (smoke, flashes, flare): 0 calm .. 1 chaos */
export const battleAt = (f: number): number => {
  const a = W(P("At the top")), b = W(P("When it's over"));
  if (f < a - 30 || f > b) return 0;
  return clamp01((f - a + 30) / 30) * (f > W(P("For hours")) ? 0.7 : 1);
};
/** boots thrown in the barracks: frames when a boot leaves a hand (sets/cast use them for the throw + flight) */
export const BOOT_FRAMES = [0, 9, 19].map((d) => W(P("They throw boots")) + d);
/** dawn on the ridge after "When it's over" */
export const dawnAt = (f: number) => clamp01((f - W(P("When it's over"))) / 45);
