// Look-dev overrides for the KANDAHAR GIANT sets (valley / base / studio). The film never sets these: the sets read
// the shot's LightId and the story states from props.ts. The GiantSetLook sandbox (look/SetLook.tsx) sets them so a
// set renders on its own under any light / battle / lift state.
import * as PROPS from "../props";
import { battleAt } from "../props";
import { lightOf } from "./cobra_kit";
import type { LightId } from "../contract";

export const LOOK: { light?: LightId; battle?: number; lift?: number } = {};

export const lightFor = (shot: number): LightId => LOOK.light ?? lightOf(shot);
export const battleFor = (f: number) => LOOK.battle ?? battleAt(f);
/** props.liftAt (0 = Chinook on the pad, 1 = lifted 25 m, drifting -x). Guarded: the lead adds it to props.ts. */
export const liftFor = (f: number): number => {
  if (LOOK.lift !== undefined) return LOOK.lift;
  const fn = (PROPS as unknown as Record<string, unknown>)["liftAt"];
  return typeof fn === "function" ? (fn as (f: number) => number)(f) : 0;
};
