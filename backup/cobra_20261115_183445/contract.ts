// Shared contract for THE COBRA EFFECT (lead + chars / sets / look agents). Change only with the lead's approval.
import * as THREE from "three";

export type V3 = [number, number, number];

/** ONE town (square + hustler's backyard + neighbours' yards + governor's house facade), the governor's interior
 *  (bath + treasury corner), and the one-shot analogy cutaway (a kid's bedroom). */
export type SetId = "town" | "govhouse" | "kidroom";

export type LightId =
  | "day"        // hot bright midday, saturated sky, warm terracotta town
  | "golden"     // late-afternoon "by spring" warm low sun
  | "night"      // deep saturated blue night, big moon, warm lantern practicals that LIGHT faces and ground
  | "morning"    // soft gold morning (the bath, the aftermath)
  | "interior"   // governor's house: warm window light + brass lamps
  | "kidroom";   // cosy warm bedroom lamp, cutaway

export type CastId =
  | "HUSTLER" | "GOVERNOR" | "CLERK" | "TOWNSFOLK" | "NEIGHBOR" | "COOK" | "WASHER" | "KID" | "DAD"
  | "COBRA";

/** What a set builder returns. Built around the origin, metres, Y up, ground y=0. */
export type SetBuild = {
  root: THREE.Group;
  /** named positions for actors, props and camera hints */
  marks: Record<string, V3>;
  /** per-frame animation. f = film frame, t = seconds into the shot, shot = shot id */
  update?: (f: number, t: number, shot: number) => void;
  env?: { sky?: [string, string]; fog?: [string, number, number]; indoor?: boolean };
};
export type SetBuilder = () => SetBuild;

/** How a shot asks a character to look this frame. All optional; cast.ts may add more fields (CastPose). */
export type Pose = {
  expr?: string;
  arms?: string;
  facing?: "front" | "left" | "right";
  lying?: boolean;
  walk?: number;
  talk?: boolean;
  variant?: number;
};
export interface CastActor {
  object: THREE.Object3D;
  pose(p: Pose, f: number, camera: THREE.Camera): void;
  dispose(): void;
}
export interface CastApi { make(id: CastId, variant?: number): CastActor }

/** Narration timing (public/cobra_words.json). Every beat is a word index + frame offset. */
export type Word = { t: number; w: string; line: number };
