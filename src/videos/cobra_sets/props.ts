// Story-driven prop states (lead). Sets and overlays read these per frame; all keyed to script phrases (timing.ts P()).
// Pure functions of the film frame f.
import { P, wordFrame as W, FPS } from "./timing";

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };

// beat words (resolved once)
const B = {
  twelve: P("Twelve"), forty: P("forty"), three: P("three hundred"),
  crazy: P("goes crazy"), melts: P("melts like"), doubles: P("doubles the reward"),
  cancels: P("cancels the reward"), morning: P("The next morning"), newSign: P("nailed up a new sign"),
  nails: P("nails up a sign"), starts: P("starts with two"), spring: P("By spring"), soon: P("and soon every"),
  farms: P("doubles the farms"), open: P("open the baskets"), house: P("your house is full"),
};

/** the big flip counter "COBRAS PAID FOR": shows this number at frame f */
export const counterAt = (f: number): number => {
  if (f < W(B.twelve)) return 0;
  if (f < W(B.forty)) return 12;
  if (f < W(B.three)) return 40;
  if (f < W(B.crazy)) return 300;
  // goes crazy: accelerating spin 300 -> 9,999 over 1.6 s, then pinned
  const u = clamp01((f - W(B.crazy)) / (1.6 * FPS));
  return Math.min(9999, Math.round(300 + 9699 * u * u));
};
/** counter spinning hard (sparks / steam / shake) */
export const counterOverheat = (f: number) => clamp01((f - W(B.crazy) - 0.8 * FPS) / (0.8 * FPS)) * (f < W(B.morning) ? 1 : 0.4);

/** bounty notice board: 0 = blank board, 1 = "1 GOLD COIN", 2 = "2 GOLD COINS" (nailed over), 3 = torn down (night),
 *  4 = "3 GOLD COINS" (the final new sign, nailed on the last line). `nailT` = seconds since the sign was nailed (for
 *  the wobble). */
export const boardAt = (f: number): { sign: 0 | 1 | 2 | 3 | 4; nailT: number } => {
  const steps: [number, 0 | 1 | 2 | 3 | 4][] = [[W(B.nails) + 6, 1], [W(B.doubles) + 6, 2], [W(B.cancels) + 4, 3], [W(B.newSign + 4) + 2, 4]];
  let s: 0 | 1 | 2 | 3 | 4 = 0, t0 = -1e9;
  for (const [fr, v] of steps) if (f >= fr) { s = v; t0 = fr; }
  return { sign: s, nailT: (f - t0) / FPS };
};
export const SIGN_TEXT: Record<1 | 2 | 4, [string, string]> = {
  1: ["1 GOLD COIN", "FOR EVERY DEAD COBRA"],
  2: ["2 GOLD COINS!", "FOR EVERY DEAD COBRA"],
  4: ["3 GOLD COINS!!", "FOR EVERY DEAD COBRA"],
};

/** governor's gold pile height, 1 = overflowing chest .. 0.08 = a few coins (melts during "melts like an ice cube") */
export const goldAt = (f: number) => 1 - 0.92 * ease((f - W(B.melts)) / (2.0 * FPS));

/** basket count level in the hustler's yard + neighbours (sets decide the layout; this is how many are visible):
 *  1 basket (2 baby cobras) -> 200 (by spring) -> every yard (soon) -> doubled (farms) -> stays (night: thousands). */
export const basketsAt = (f: number) => {
  if (f < W(B.nails)) return 200;              // the hook flashes forward: a yard full of baskets
  if (f >= W(B.morning)) return 1;             // after the release: he starts over with one basket (loops into the hook)
  if (f < W(B.spring)) return 1;
  if (f < W(B.soon)) return 200;
  if (f < W(B.farms)) return 600;
  return 1200;
};
/** baskets open (lids off) after "open the baskets" until the next morning; the yard is back to 1 basket at the end */
export const basketsOpen = (f: number) => f >= W(B.open) && f < W(B.morning);

/** bugs crawling in the kid's room (0..1 amount) */
export const bugsAt = (f: number) => ease((f - W(B.house)) / (0.9 * FPS));
