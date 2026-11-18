// Shared contract between the lead/architect, sets agents, characters agent and lighting agent.
// Change only with the lead's approval.
import * as THREE from "three";

export type V3 = [number, number, number];

export type SetId =
  | "morgue" | "office" | "desk" | "warroom" | "enemyhq" | "london" | "sea" | "beach"
  | "spainoffice" | "lab" | "park" | "greece" | "sicily" | "cemetery";

export type LightId =
  | "morgue" | "office" | "nightRain" | "nightSea" | "dawn" | "enemyRed" | "lab" | "parkDay" | "medDay" | "golden" | "sunset";

export type CastId =
  | "HERO" | "ASSISTANT" | "BOSS" | "MARTIN" | "CREW" | "GENERAL" | "SPY" | "FISHERMAN" | "OFFICIAL"
  | "PAM" | "STRANGER" | "GUARD" | "TANKMAN" | "HONORGUARD" | "ALLIES";

/** What a set builder returns. Built around the origin, metres, Y up, ground y=0. */
export type SetBuild = {
  root: THREE.Group;
  /** named positions for actors, props and camera hints, e.g. "table", "door", "heroMark", "camHook" */
  marks: Record<string, V3>;
  /** optional per-frame animation (water, rain, drawer slide, tanks rolling...). f = frame in the film, t = seconds into the shot */
  update?: (f: number, t: number, shot: number) => void;
  /** sky/fog/background hints for the lighting agent */
  env?: { sky?: [string, string]; fog?: [string, number, number]; indoor?: boolean };
};
export type SetBuilder = () => SetBuild;

/** How a shot asks a character to look this frame. All fields optional; the characters agent may add more. */
export type Pose = {
  expr?: string;          // e.g. "smug" | "sly" | "idea" | "stare" | "browRaise" | "deadpan" | "eager" | "nervous" | "chew" | "spitTake" | "salute" | "peek" | "frown" | "nod" | "squint" | "sad" | "proud" | "confused" | "dead"
  arms?: string;          // e.g. "down" | "fingerUp" | "holdCup" | "sip" | "salute" | "point" | "binoculars" | "magnifier" | "tray" | "umbrella" | "sandwich" | "push"
  facing?: "front" | "left" | "right";
  lying?: boolean;        // MARTIN on the table / floating
  walk?: number;          // walk phase in cycles (0 = standing)
  talk?: boolean;         // mouth flap
  variant?: number;       // crowd variety (CREW 0/1, HONORGUARD 0..2, ALLIES 0..5)
};
/** Character API exported by cast.ts as `CAST` (a stub with the same API exists until the real one is merged). */
export interface CastActor {
  object: THREE.Object3D;                       // add to the scene; feet at local origin; faces the camera each frame
  pose(p: Pose, f: number, camera: THREE.Camera): void; // redraw/billboard for this frame (cache redraws by pose key)
  dispose(): void;
}
export interface CastApi { make(id: CastId, variant?: number): CastActor }

/** Narration timing (voice/words.json). Every beat is a word index + frame offset. */
export type Word = { t: number; w: string; line: number };
