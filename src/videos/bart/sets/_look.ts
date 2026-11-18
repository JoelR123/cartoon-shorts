// Look-dev overrides for the BLACK BART sets. The film never sets these: the sets read the shot's LightId and the
// story states from props.ts (guarded: the lead adds coachRollAt / gunOpenAt). The SetLook sandbox sets them so a set
// renders on its own under any light / state.
import * as PROPS from "../props";
import { lightOf } from "./cobra_kit";
import type { LightId } from "../contract";

export const LOOK: { light?: LightId; roll?: number; gun?: number } = {};

const prop = (name: string, f: number): number => {
  const fn = (PROPS as unknown as Record<string, unknown>)[name];
  if (typeof fn !== "function") return 0;
  const v = (fn as (f: number) => number)(f);
  return Number.isFinite(v) ? v : 0;
};
export const lightFor = (shot: number): LightId => LOOK.light ?? lightOf(shot);
/** props.coachRollAt: > 0 = the coach is rolling (wheel spokes turn), value = speed in m/s (1 if it is just a flag) */
export const rollFor = (f: number): number => LOOK.roll ?? prop("coachRollAt", f);
/** props.gunOpenAt: 0 = shotgun closed, 1 = broken open showing the two empty chambers */
export const gunFor = (f: number): number => Math.max(0, Math.min(1, LOOK.gun ?? prop("gunOpenAt", f)));
