// Story-driven states for THE KANDAHAR GIANT (lead). Pure functions of the film frame f.
import { P, wordFrame as W, FPS } from "./timing";

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

/** kept for the ridge set's rope code (the giant film has no rescue rope: never starts) */
export const lowerAt = (_f: number, _period = 2.2): number => 0;
export const ropeMan = (L: number, f: number, drop = 11.6): [number, number, number] => [0.05 * Math.sin(f / 9), -drop * L, 0.35];
/** gunfire on the ridge (muzzle flashes, smoke): from "opened fire" until the giant falls, then thinning */
export const battleAt = (f: number): number => {
  const a = W(P("opened fire")), b = W(P("finally fell")) + 20;
  if (f < a - 4 || f > b + 30) return 0;
  return f > b ? 0.5 * (1 - (f - b) / 30) : clamp01((f - a + 4) / 8);
};
/** barracks boots: unused in this film */
export const BOOT_FRAMES = [1e9, 1e9, 1e9];
/** (45 s cut: no dawn beat) */
export const dawnAt = (_f: number) => 0;
/** the Chinook at the base: 0 = on the pad, 1 = lifted ~25 m and drifting off (from "took the body") */
export const liftAt = (f: number) => { const a = W(P("A helicopter")) + 12; return clamp01((f - a) / 75) ** 1.6; };
/** "NO PHOTOS. NO RECORDS. NO BODY." stamps: frame each one lands */
export const stampAt = (f: number) => {
  const ks = [P("No photos"), P("No records"), P("No body")].map(W);
  const end = W(P("No other soldier"));
  if (f >= end) return [] as number[];
  return ks.filter((k) => f >= k).map((k) => f - k);
};
void FPS;
