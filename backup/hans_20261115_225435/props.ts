// Story-driven prop states for CLEVER HANS (lead). Pure functions of the film frame f.
import TAPS_JSON from "../../../public/hans_taps.json";
import { P, wordFrame as W } from "./timing";

const TAPS = (TAPS_JSON as { taps: number[]; count: [number, number, number][] });

/** hoof animation phase: 0 = hoof down (just landed), rises to 1 at mid-air, back to 0 on the next tap.
 *  Returns -1 when Hans isn't tapping (hoof resting). A tap lands ON its frame. */
export const hoofAt = (f: number): number => {
  let prev = -1e9, next = 1e9;
  for (const t of TAPS.taps) { if (t <= f) prev = t; else { next = t; break; } }
  const gap = next - prev;
  if (gap > 24 || prev < -1e8) {
    // lift for the first tap of a run (6 frames before it), rest otherwise
    if (next - f <= 6) return Math.sin(Math.PI * (0.5 + 0.5 * (1 - (next - f) / 6))); // lift before the first tap
    return -1;
  }
  const u = (f - prev) / gap;
  return Math.sin(Math.PI * Math.min(1, u * 1.15));
};
/** number of taps so far in the current counted run, or 0 when no counter should show */
export const tapCountAt = (f: number): number => {
  for (const [a, b, first] of TAPS.count) {
    if (f < a || f > b) continue;
    let n = 0;
    for (const t of TAPS.taps) if (t >= a && t <= f) n++;
    return n > 0 ? n + first - 1 : 0;
  }
  return 0;
};
/** frames of every tap (sound + kick use) */
export const TAP_FRAMES = TAPS.taps;

/** the wall chalkboard: what's written on it */
export const boardAt = (f: number): string[] => {
  if (f >= W(P("When the asker"))) return f >= W(P("When nobody did")) ? ["KNEW THE ANSWER: 89%", "NOBODY KNEW: 6%"] : ["KNEW THE ANSWER: 89%"];
  if (f >= W(P("Spelling"))) return ["H-A-N-S"];
  if (f >= W(P("Dates"))) return ["MON? TUE? 16th?"];
  if (f >= W(P("Fractions"))) return ["1/2 + 1/4 = ?"];
  return ["3 + 2 = ?"];
};
/** evening for the test: the gas lamp is lit from "So the scientist tries" until "It's like a game" */
export const lampOn = (f: number) => f >= W(P("So the scientist tries")) - 4 && f < W(P("It's like a game"));

/** the kid's room is reused from the cobra film: no bugs in this story */
export const bugsAt = (_f: number) => 0;
