// Light presets for every LightId (SPEC act colour arc), tuned by the lighting agent against the reference's measured
// look (ricks-clips-study 3.2: median luma .45, lifted blacks, p98 .90, orange/teal; lighting.md 5: white heads
// V .86-1.0 tinted by the scene light). Field meanings as the template (bridge/lights.ts):
//  - the key ("sun") is CAMERA-RELATIVE and frozen per shot (world.ts): az = degrees from the shot camera's forward
//    axis (0 = straight ahead = backlight, +90 = from screen right, 180 = from behind the camera), el = elevation.
//    followSky: if the set has its own visible sun/moon ("skyBody" in its "sky" group) the key comes FROM that body
//    instead, so cast shadows and the visible sun agree (dawn / golden / sunset / nightSea).
//  - lit / shade / lift are LINEAR RGB multipliers for the two-tone world shading (shade.ts TONE): world key colour
//    = `lit`, shadow colour = `shade`. sunCol / hemi / fill light ONLY the character cards (twoTone ignores them),
//    so they are chosen as the measured head colours of the reference (warm lamp #fcdfbd, moon #c8c8f0, day #f8f1ef).
//  - face: target LINEAR luma of a white head on the card; world.ts auto-exposes the cards per frame (setCardLook gain)
//    from the rig, so heads land at ~.85-.93 on screen under every preset. card: lift / ramp / back for cardshade.
//  - sky = [top, horizon] ON-SCREEN colours (world.ts un-tone-maps them); fog = horizon colour + near/far (m).
//    A set's own env (SetBuild.env) or its own "sky" group overrides these.
//  - sunDisc: "" = no disc; otherwise the disc/halo colour (moon for nightSea). Only drawn when the set has no own sky.
//  - grade: which colour-grade preset (grade.ts) this light uses.
import type { LightId } from "./contract";
import type { GradeId } from "./grade";

type C3 = [number, number, number];
export type LightPreset = {
  az: number; el: number; followSky?: boolean;
  lit: C3; shade: C3; lift: C3; lambert: number; sideK: number; term: number; sat: number; bounce: C3;
  charTint: C3; charShade: number; charGrad: number; bodyGrad: number; sideTint: C3;
  actorShadow: boolean;
  face: number; card: { lift: number; ramp: number; back: number };
  sky: [string, string]; fog: string; fogNear: number; fogFar: number; sunDisc: string;
  sunCol: string; sunI: number; hemiSky: string; hemiGround: string; hemiI: number; fillCol: string; fillI: number;
  bias: number; normalBias: number;
  grade: GradeId;
};

const base = {
  lambert: 0.35, sideK: 0.84, term: 0.2, sat: 1.05, bounce: [0, 0, 0] as C3,
  charShade: 0.86, charGrad: 0.07, bodyGrad: 0.2, actorShadow: false, bias: -0.0004, normalBias: 0.02, fillI: 0.3,
  face: 0.66, card: { lift: 0.06, ramp: 0.16, back: 0.3 },
};

export const LIGHTS = <Record<LightId, LightPreset>>{
  // cold teal key pool from the hanging lamp (high, slightly ahead), falloff to deep blue-green
  morgue: { ...base, az: 25, el: 68,
    lit: [1.0, 1.36, 1.38], shade: [0.17, 0.28, 0.4], lift: [0.04, 0.08, 0.12], term: 0.15, sat: 1.0,
    charTint: [0.9, 1.0, 1.02], sideTint: [0.8, 0.9, 1.0],
    sky: ["#0b1f25", "#21454d"], fog: "#2a5258", fogNear: 10, fogFar: 45, sunDisc: "",
    sunCol: "#dcf6f6", sunI: 2.4, hemiSky: "#b4dade", hemiGround: "#3a5862", hemiI: 0.5, fillCol: "#7aa8d8",
    face: 0.64, card: { lift: 0.07, ramp: 0.16, back: 0.3 },
    grade: "cool" },
  // warm tungsten desk lamps, teal-ish ambient in the shadows
  interior: { ...base, az: 60, el: 35,
    lit: [1.72, 1.28, 0.82], shade: [0.29, 0.36, 0.38], lift: [0.05, 0.08, 0.08], sat: 1.08, bounce: [0.05, 0.025, 0],
    charTint: [1.0, 0.88, 0.74], sideTint: [0.82, 0.92, 0.92],
    sky: ["#2e2018", "#6e4a30"], fog: "#5e4430", fogNear: 12, fogFar: 70, sunDisc: "",
    sunCol: "#ffdcb4", sunI: 2.6, hemiSky: "#f2dcc0", hemiGround: "#40625e", hemiI: 0.45, fillCol: "#8cc8c4",
    face: 0.66, card: { lift: 0.06, ramp: 0.16, back: 0.3 },
    grade: "warm" },
  // blue night, yellow sodium streetlamp from screen right, wet reflections
  night: { ...base, az: 105, el: 50,
    lit: [1.6, 1.22, 0.52], shade: [0.11, 0.17, 0.34], lift: [0.03, 0.05, 0.12], term: 0.12,
    charTint: [1.0, 0.88, 0.62], sideTint: [0.62, 0.72, 1.0], charShade: 0.78,
    sky: ["#04081a", "#18264a"], fog: "#22345e", fogNear: 6, fogFar: 55, sunDisc: "",
    sunCol: "#ffe2a8", sunI: 2.2, hemiSky: "#8aa0dc", hemiGround: "#141c30", hemiI: 0.4, fillCol: "#6a84e0",
    face: 0.6, card: { lift: 0.06, ramp: 0.2, back: 0.3 },
    grade: "night" },
  // moonlit blue, the darkest light of the film; key follows the set's moon (rim on the sub, backlit sea)
  nightSea: { ...base, az: 30, el: 22, followSky: true,
    lit: [1.15, 1.4, 2.0], shade: [0.14, 0.2, 0.42], lift: [0.04, 0.07, 0.16], term: 0.12, sat: 0.98,
    charTint: [0.78, 0.84, 1.0], sideTint: [0.6, 0.68, 0.98], charShade: 0.74,
    sky: ["#01030a", "#0c1a34"], fog: "#14264a", fogNear: 30, fogFar: 230, sunDisc: "#dfe8ff",
    sunCol: "#c8d2ff", sunI: 1.6, hemiSky: "#7488c8", hemiGround: "#0c1020", hemiI: 0.45, fillCol: "#5068b0",
    face: 0.52, card: { lift: 0.06, ramp: 0.2, back: 0.3 },
    grade: "night" },
  // low orange sun ahead (backlight), violet shadows, peach haze
  morning: { ...base, az: 15, el: 8, followSky: true,
    lit: [1.6, 0.98, 0.58], shade: [0.28, 0.23, 0.46], lift: [0.06, 0.04, 0.14], term: 0.08, bounce: [0.05, 0.025, 0.02], sat: 1.1,
    charTint: [1.0, 0.84, 0.7], sideTint: [0.82, 0.78, 0.98], charGrad: 0.1, bodyGrad: 0.25, actorShadow: true,
    sky: ["#5a5ea4", "#ffb27a"], fog: "#f0a982", fogNear: 35, fogFar: 320, sunDisc: "#ffc890",
    sunCol: "#ffd8b8", sunI: 3.0, hemiSky: "#d4c0e8", hemiGround: "#7a6080", hemiI: 0.5, fillCol: "#a898e0",
    face: 0.66, card: { lift: 0.07, ramp: 0.16, back: 0.3 },
    bias: -0.0006, normalBias: 0.03, grade: "golden" },
  // red-orange lamps, dark room, high contrast (but never murky: shade lifted to keep median ~.3)
  enemyRed: { ...base, az: 70, el: 42,
    lit: [2.5, 1.16, 0.62], shade: [0.36, 0.17, 0.2], lift: [0.07, 0.025, 0.04], term: 0.12, sat: 1.05,
    charTint: [1.0, 0.76, 0.64], sideTint: [0.78, 0.62, 0.72], charShade: 0.8,
    sky: ["#170705", "#36110b"], fog: "#3a1610", fogNear: 8, fogFar: 45, sunDisc: "",
    sunCol: "#ffc6a6", sunI: 2.6, hemiSky: "#ffb090", hemiGround: "#401818", hemiI: 0.4, fillCol: "#a04858",
    face: 0.62, card: { lift: 0.06, ramp: 0.22, back: 0.3 },
    grade: "warm" },
  // clean white key, warm practicals
  kidroom: { ...base, az: 50, el: 55,
    lit: [1.36, 1.36, 1.32], shade: [0.3, 0.33, 0.4], lift: [0.05, 0.06, 0.09], sat: 1.04,
    charTint: [1.0, 0.98, 0.95], sideTint: [0.9, 0.92, 0.98],
    sky: ["#c8d4d8", "#eef2f0"], fog: "#d8dedc", fogNear: 12, fogFar: 90, sunDisc: "",
    sunCol: "#fff8ee", sunI: 2.6, hemiSky: "#ffffff", hemiGround: "#a0a6ae", hemiI: 0.5, fillCol: "#ffe0b0",
    face: 0.68, card: { lift: 0.06, ramp: 0.16, back: 0.3 },
    grade: "day" },
  // bright daylight, blue sky (template day)
  day: { ...base, az: 75, el: 48,
    lit: [1.58, 1.5, 1.33], shade: [0.34, 0.33, 0.4], lift: [0.05, 0.06, 0.11], sat: 1.1,
    charTint: [1.0, 0.94, 0.92], sideTint: [0.92, 0.9, 0.96],
    sky: ["#3e7fd2", "#b8d0ec"], fog: "#b8d0ec", fogNear: 25, fogFar: 300, sunDisc: "",
    sunCol: "#fff6ee", sunI: 2.8, hemiSky: "#e4f0ff", hemiGround: "#b49a78", hemiI: 0.55, fillCol: "#b8ccff",
    face: 0.7, card: { lift: 0.06, ramp: 0.16, back: 0.3 },
    grade: "day" },
  // strong Mediterranean sun, white walls, deep blue sky
  medDay: { ...base, az: 80, el: 62,
    lit: [1.75, 1.64, 1.46], shade: [0.3, 0.34, 0.54], lift: [0.04, 0.06, 0.16], term: 0.15, sat: 1.14,
    charTint: [1.0, 0.96, 0.92], sideTint: [0.85, 0.9, 1.0],
    sky: ["#1450c8", "#9cc6f0"], fog: "#a8cef2", fogNear: 40, fogFar: 420, sunDisc: "",
    sunCol: "#ffffff", sunI: 3.2, hemiSky: "#dcecff", hemiGround: "#e0d0b0", hemiI: 0.6, fillCol: "#b8ccff",
    face: 0.72, card: { lift: 0.06, ramp: 0.16, back: 0.3 },
    grade: "day" },
  // low warm sun, long shadows (key follows the set's sun)
  golden: { ...base, az: 6, el: 7, followSky: true,
    lit: [1.5, 0.84, 0.42], shade: [0.27, 0.23, 0.42], lift: [0.05, 0.06, 0.16], term: 0.07, bounce: [0.06, 0.03, 0], sat: 1.1,
    charTint: [1.0, 0.84, 0.66], charShade: 0.88, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.85, 0.8, 0.95], actorShadow: true,
    sky: ["#6a4f8c", "#ffd08a"], fog: "#efb489", fogNear: 50, fogFar: 380, sunDisc: "#ffcf9e",
    sunCol: "#ffdcb0", sunI: 3.4, hemiSky: "#e8c8c8", hemiGround: "#8a6a60", hemiI: 0.5, fillCol: "#a898d0",
    face: 0.68, card: { lift: 0.07, ramp: 0.18, back: 0.3 },
    bias: -0.0006, normalBias: 0.03, grade: "golden" },
  // pink-orange sky, backlit by the set's low sun, purple shadows
  sunset: { ...base, az: -4, el: 4, followSky: true,
    lit: [1.85, 0.92, 0.6], shade: [0.34, 0.2, 0.44], lift: [0.07, 0.03, 0.13], term: 0.07, bounce: [0.07, 0.03, 0.02], sat: 1.22,
    charTint: [1.0, 0.8, 0.7], charShade: 0.84, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.85, 0.75, 0.95], actorShadow: true,
    sky: ["#563a7c", "#ff9a6a"], fog: "#f08c6c", fogNear: 30, fogFar: 300, sunDisc: "#ffb48a",
    sunCol: "#ffd6b8", sunI: 3.2, hemiSky: "#ecc0cc", hemiGround: "#7a5070", hemiI: 0.5, fillCol: "#b090d8",
    face: 0.66, card: { lift: 0.07, ramp: 0.18, back: 0.3 },
    bias: -0.0006, normalBias: 0.03, grade: "golden" },
};
