// Light presets for THE COBRA EFFECT (one per LightId), tuned against ricks-latest5-study 2.3: day luma ~.45-.50,
// golden / morning ~.45, interior ~.40, night ~.25-.32 (DEEP SATURATED BLUE, never black), p2 .03-.12, p98 .86-.93,
// saturation .40-.55, warm sun-baked daylight. Field meanings:
//  - the key ("sun"/"moon") is CAMERA-RELATIVE and frozen per shot (world.ts): az = degrees from the shot camera's
//    forward axis (0 = straight ahead = backlight, +90 = from screen right, 180 = from behind the camera), el = elevation.
//    followSky: if the set has its own visible sun/moon ("skyBody" in its "sky" group) the key comes FROM that body.
//  - lit / shade / lift: LINEAR RGB multipliers of the two-tone world shading (shade.ts TONE): key colour = `lit`,
//    shadow colour = `shade`. sunCol / hemi / fill light ONLY the character cards (twoTone ignores them).
//  - prac: gain of the set's PRACTICAL lights (lanterns, lamps, windows, string lights: SetBuild.root.userData.practicals,
//    see Practical below). 0 = practicals off (daylight), 1 = full. They light the world (shade.ts) AND the cards.
//  - face: target LINEAR luma of a white head lit by key + hemi + fill only; world.ts auto-exposes the cards from it.
//    Practicals come ON TOP of that, so a face next to a lantern is brighter and warmer than one in moonlight.
//  - sky = [top, horizon] ON-SCREEN colours (world.ts un-tone-maps them); fog = horizon colour + near/far (m).
//    A set's own env (SetBuild.env) or its own "sky" group overrides these.
//  - disc: visible sun/moon. "" = none. discAz / discEl place it relative to the shot's mean camera direction
//    (discEl = degrees ABOVE the camera's mean pitch, so it lands in the upper frame); discDeg = angular diameter;
//    discK = HDR multiplier (> 1 blooms). Without discAz the disc sits on the key direction.
import type { LightId } from "./contract";

type C3 = [number, number, number];
export type GradeId = LightId;
export type LightPreset = {
  az: number; el: number; followSky?: boolean;
  lit: C3; shade: C3; lift: C3; lambert: number; sideK: number; term: number; sat: number; bounce: C3;
  charTint: C3; charShade: number; charGrad: number; bodyGrad: number; sideTint: C3;
  actorShadow: boolean;
  face: number; card: { lift: number; ramp: number; back: number };
  sky: [string, string]; fog: string; fogNear: number; fogFar: number;
  disc: string; discDeg: number; discK: number; discAz?: number; discEl?: number;
  sunCol: string; sunI: number; hemiSky: string; hemiGround: string; hemiI: number; fillCol: string; fillI: number;
  prac: number;
  bias: number; normalBias: number;
  grade: GradeId;
};

/** A practical light published by a set: `root.userData.practicals = Practical[]` (re-read every frame, so a set's
 *  update() may move / flicker them). Compatible with _interior_kit's setPracticals().
 *  power = how strongly it lights a surface 1 m away, in units of the day sun's lit colour (~1.5 = full sun at 1 m;
 *  falls off as 1/d^2). Typical: candle 1, lantern 5-8, street lamp 12-18, window 10-20, string-light bulb 0.6-1. */
export type Practical = {
  name?: string; pos: [number, number, number]; color: string; power: number;
  kind?: "lantern" | "lamp" | "pendant" | "desk" | "wall" | "window" | "bulb" | "string" | "fire";
  range?: number;      // m, light reaches 0 here (default 1.3 * sqrt(power) + 1.2)
  always?: boolean;    // ignore the preset's prac gain (a lamp that is on even by day)
  halo?: number;       // halo sprite size in m drawn by world.ts (default by kind; 0 = none: the set draws its own glow)
  flicker?: number;    // 0..1 deterministic flicker depth (fire / lanterns)
};

const base = {
  lambert: 0.35, sideK: 0.84, term: 0.2, sat: 1.05, bounce: [0, 0, 0] as C3,
  charShade: 0.86, charGrad: 0.07, bodyGrad: 0.2, actorShadow: false, bias: -0.0004, normalBias: 0.02, fillI: 0.3,
  face: 0.66, card: { lift: 0.06, ramp: 0.16, back: 0.3 }, disc: "", discDeg: 3, discK: 3, prac: 0,
};

export const LIGHTS: Record<LightId, LightPreset> = {
  // hot bright midday: high warm sun from screen right, saturated blue sky, warm terracotta town, violet-blue shade
  day: { ...base, az: 70, el: 52,
    lit: [1.66, 1.46, 1.12], shade: [0.58, 0.52, 0.5], lift: [0.05, 0.04, 0.06], term: 0.18, sat: 1.18,
    bounce: [0.05, 0.03, 0.01],
    charTint: [1.0, 0.95, 0.88], sideTint: [0.9, 0.9, 1.0],
    sky: ["#2a6fd6", "#a8d2f4"], fog: "#b4d6f2", fogNear: 40, fogFar: 1050,
    sunCol: "#fff1dc", sunI: 2.9, hemiSky: "#d8ecff", hemiGround: "#c8a070", hemiI: 0.6, fillCol: "#b8ccff",
    face: 0.72, card: { lift: 0.06, ramp: 0.16, back: 0.3 },
    grade: "day" },
  // late-afternoon "by spring": low warm sun slightly ahead (backlit), peach haze, violet shadows, sun disc in frame
  golden: { ...base, az: 34, el: 15, followSky: true,
    lit: [1.72, 1.2, 0.72], shade: [0.54, 0.44, 0.38], lift: [0.08, 0.06, 0.04], term: 0.1, bounce: [0.08, 0.04, 0.01], sat: 1.08,
    charTint: [1.0, 0.86, 0.68], charShade: 0.88, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.94, 0.88, 0.86], actorShadow: true,
    sky: ["#6f78c0", "#ffcf8a"], fog: "#f2bc8e", fogNear: 45, fogFar: 950,
    disc: "#ffd49a", discDeg: 3.4, discK: 4,
    sunCol: "#ffd9a8", sunI: 3.3, hemiSky: "#ead0c8", hemiGround: "#8a6a60", hemiI: 0.55, fillCol: "#d0c4b4",
    face: 0.7, card: { lift: 0.07, ramp: 0.18, back: 0.32 }, prac: 0.25,
    bias: -0.0006, normalBias: 0.03, grade: "golden" },
  // DEEP SATURATED BLUE night: cool moon key from a big moon disc ahead in the sky, blue shade (never black),
  // warm practicals (lanterns, windows, string lights) that light the ground, walls and faces
  night: { ...base, az: 20, el: 32,
    lit: [0.2, 0.34, 0.95], shade: [0.07, 0.12, 0.42], lift: [0.02, 0.04, 0.14], term: 0.14, sat: 0.6,
    charTint: [0.85, 0.9, 1.0], sideTint: [0.7, 0.78, 1.0], charShade: 0.8,
    sky: ["#0a1652", "#2a4ea6"], fog: "#22408e", fogNear: 20, fogFar: 425,
    disc: "#eef3ff", discDeg: 4.2, discK: 3.2, discAz: 2, discEl: 14,
    sunCol: "#a8bcff", sunI: 1.5, hemiSky: "#5c78d8", hemiGround: "#1a2450", hemiI: 0.55, fillCol: "#4a64c8", fillI: 0.25,
    face: 0.42, card: { lift: 0.05, ramp: 0.2, back: 0.3 }, prac: 0.8,
    grade: "night" },
  // soft gold morning (the bath, the aftermath): low warm sun from the side, fresh clear sky, lavender shade
  morning: { ...base, az: 55, el: 20,
    lit: [1.62, 1.3, 0.86], shade: [0.46, 0.41, 0.47], lift: [0.05, 0.04, 0.07], term: 0.14, bounce: [0.06, 0.04, 0.02], sat: 1.2,
    charTint: [1.0, 0.92, 0.8], charGrad: 0.08, bodyGrad: 0.22, sideTint: [0.86, 0.84, 1.0], actorShadow: true,
    sky: ["#4a86d8", "#ffe0b4"], fog: "#f4dcc0", fogNear: 40, fogFar: 950,
    sunCol: "#ffe6c4", sunI: 3.0, hemiSky: "#dfe4ff", hemiGround: "#b08a70", hemiI: 0.55, fillCol: "#b0b4ec",
    face: 0.72, card: { lift: 0.07, ramp: 0.16, back: 0.3 },
    bias: -0.0006, normalBias: 0.03, grade: "morning" },
  // governor's house: warm window key + brass lamps (practicals on), warm-brown shade with a teal hint
  interior: { ...base, az: 60, el: 34,
    lit: [1.5, 1.28, 0.98], shade: [0.46, 0.38, 0.32], lift: [0.08, 0.06, 0.04], sat: 1.12, bounce: [0.06, 0.035, 0.01],
    charTint: [1.0, 0.9, 0.78], sideTint: [0.84, 0.86, 0.92],
    sky: ["#4a3020", "#8a6040"], fog: "#6e5038", fogNear: 14, fogFar: 200,
    sunCol: "#ffdcb4", sunI: 2.6, hemiSky: "#f2dcc0", hemiGround: "#5a4a40", hemiI: 0.5, fillCol: "#a0b8c8",
    face: 0.62, card: { lift: 0.06, ramp: 0.16, back: 0.3 }, prac: 1,
    grade: "interior" },
  // cosy kid's bedroom: warm lamp key, soft blue-violet shade, practicals on
  kidroom: { ...base, az: 50, el: 40,
    lit: [1.62, 1.36, 1.02], shade: [0.38, 0.36, 0.5], lift: [0.05, 0.05, 0.1], sat: 1.1, bounce: [0.05, 0.03, 0.01],
    charTint: [1.0, 0.94, 0.84], sideTint: [0.88, 0.88, 1.0],
    sky: ["#6080b0", "#c8d8e8"], fog: "#c8c4c8", fogNear: 14, fogFar: 225,
    sunCol: "#ffe4c0", sunI: 2.6, hemiSky: "#fff0e0", hemiGround: "#8a7a90", hemiI: 0.5, fillCol: "#b8c0f0",
    face: 0.68, card: { lift: 0.06, ramp: 0.16, back: 0.3 }, prac: 1,
    grade: "kidroom" },
};
