// Light presets for every LightId (SPEC act colour arc). Plausible first pass by the architect; the lighting agent
// refines the numbers. Same field meanings as the template (bridge/lights.ts):
//  - the key ("sun") is CAMERA-RELATIVE and frozen per shot (world.ts): az = degrees from the shot camera's forward
//    axis (0 = straight ahead = backlight, +90 = from screen right, 180 = from behind the camera), el = elevation.
//  - lit / shade / lift are LINEAR RGB multipliers for the two-tone world shading (shade.ts TONE); the key colour you
//    see on two-tone materials comes from `lit`, the shadow colour from `shade`.
//  - charTint ... sideTint feed the character cards (shade.ts CHAR, read by cardshade.ts).
//  - sky = [top, horizon] ON-SCREEN colours (world.ts un-tone-maps them); fog = horizon-ish colour + near/far (m).
//    A set's own env (SetBuild.env) or its own "sky" group overrides these.
//  - sunDisc: "" = no disc; otherwise the disc/halo colour (moon for nightSea).
//  - grade: which colour-grade preset (grade.ts) this light uses.
import type { LightId } from "./contract";
import type { GradeId } from "./grade";

type C3 = [number, number, number];
export type LightPreset = {
  az: number; el: number;
  lit: C3; shade: C3; lift: C3; lambert: number; sideK: number; term: number; sat: number; bounce: C3;
  charTint: C3; charShade: number; charGrad: number; bodyGrad: number; sideTint: C3;
  actorShadow: boolean;
  sky: [string, string]; fog: string; fogNear: number; fogFar: number; sunDisc: string;
  sunCol: string; sunI: number; hemiSky: string; hemiGround: string; hemiI: number; fillCol: string; fillI: number;
  bias: number; normalBias: number;
  grade: GradeId;
};

const base = {
  lambert: 0.35, sideK: 0.84, term: 0.2, sat: 1.05, bounce: [0, 0, 0] as C3,
  charShade: 0.86, charGrad: 0.07, bodyGrad: 0.2, actorShadow: false, bias: -0.0004, normalBias: 0.02, fillI: 0.3,
};

export const LIGHTS: Record<LightId, LightPreset> = {
  // cold teal key from the hanging lamp (high, slightly ahead), deep blue shadows
  morgue: { ...base, az: 25, el: 68,
    lit: [0.95, 1.3, 1.32], shade: [0.11, 0.19, 0.3], lift: [0.02, 0.05, 0.09], term: 0.15, sat: 1.0,
    charTint: [0.86, 1.0, 1.02], sideTint: [0.8, 0.9, 1.0],
    sky: ["#0b1f25", "#21454d"], fog: "#183840", fogNear: 10, fogFar: 45, sunDisc: "",
    sunCol: "#bff0ff", sunI: 2.4, hemiSky: "#6fa6b0", hemiGround: "#1d2d3c", hemiI: 0.45, fillCol: "#5c86ff",
    grade: "cool" },
  // warm tungsten desk lamps, teal-ish ambient in the shadows
  office: { ...base, az: 60, el: 35,
    lit: [1.62, 1.18, 0.72], shade: [0.17, 0.25, 0.29], lift: [0.03, 0.07, 0.07], sat: 1.08, bounce: [0.04, 0.02, 0],
    charTint: [1.0, 0.86, 0.7], sideTint: [0.8, 0.92, 0.92],
    sky: ["#2e2018", "#6e4a30"], fog: "#4e3626", fogNear: 12, fogFar: 70, sunDisc: "",
    sunCol: "#ffc27a", sunI: 2.6, hemiSky: "#ffd3a0", hemiGround: "#2c4a4a", hemiI: 0.45, fillCol: "#5fb3b3",
    grade: "warm" },
  // blue night, yellow sodium streetlamp from screen right, wet reflections
  nightRain: { ...base, az: 105, el: 50,
    lit: [1.45, 1.1, 0.45], shade: [0.07, 0.11, 0.24], lift: [0.02, 0.03, 0.09], term: 0.12,
    charTint: [1.0, 0.85, 0.55], sideTint: [0.6, 0.7, 1.0], charShade: 0.75,
    sky: ["#04081a", "#18264a"], fog: "#18264a", fogNear: 6, fogFar: 55, sunDisc: "",
    sunCol: "#ffcc66", sunI: 2.2, hemiSky: "#3a5aa0", hemiGround: "#0a0e18", hemiI: 0.35, fillCol: "#3050c0",
    grade: "night" },
  // moonlit blue, the darkest light of the film (moon low ahead-right)
  nightSea: { ...base, az: 30, el: 22,
    lit: [0.55, 0.72, 1.08], shade: [0.04, 0.06, 0.15], lift: [0.01, 0.02, 0.07], term: 0.12, sat: 0.95,
    charTint: [0.7, 0.8, 1.0], sideTint: [0.55, 0.65, 0.95], charShade: 0.7,
    sky: ["#01030a", "#0c1a34"], fog: "#0c1a34", fogNear: 30, fogFar: 230, sunDisc: "#dfe8ff",
    sunCol: "#a8c4ff", sunI: 1.4, hemiSky: "#2a3c70", hemiGround: "#020408", hemiI: 0.25, fillCol: "#203060",
    grade: "night" },
  // low orange sun ahead, violet shadows
  dawn: { ...base, az: 15, el: 8,
    lit: [1.6, 0.92, 0.52], shade: [0.21, 0.17, 0.38], lift: [0.05, 0.03, 0.13], term: 0.08, bounce: [0.04, 0.02, 0.02], sat: 1.1,
    charTint: [1.0, 0.82, 0.66], sideTint: [0.82, 0.78, 0.98], charGrad: 0.1, bodyGrad: 0.25, actorShadow: true,
    sky: ["#5a5ea4", "#ffb27a"], fog: "#f0a982", fogNear: 35, fogFar: 320, sunDisc: "#ffc890",
    sunCol: "#ffb070", sunI: 4.5, hemiSky: "#c0a0d0", hemiGround: "#6a5070", hemiI: 0.45, fillCol: "#8070d0",
    grade: "golden" },
  // red-orange lamps, dark room
  enemyRed: { ...base, az: 70, el: 42,
    lit: [1.55, 0.58, 0.32], shade: [0.11, 0.05, 0.08], lift: [0.04, 0.01, 0.03], term: 0.12, sat: 1.05,
    charTint: [1.0, 0.7, 0.58], sideTint: [0.75, 0.6, 0.7], charShade: 0.78,
    sky: ["#170705", "#36110b"], fog: "#260c08", fogNear: 8, fogFar: 45, sunDisc: "",
    sunCol: "#ff7a3a", sunI: 2.6, hemiSky: "#ff8a50", hemiGround: "#200808", hemiI: 0.35, fillCol: "#6a2030",
    grade: "warm" },
  // clean white key, warm practicals
  lab: { ...base, az: 50, el: 55,
    lit: [1.5, 1.5, 1.45], shade: [0.3, 0.33, 0.4], lift: [0.05, 0.06, 0.09], sat: 1.0,
    charTint: [1.0, 0.98, 0.95], sideTint: [0.9, 0.92, 0.98],
    sky: ["#c8d4d8", "#eef2f0"], fog: "#d8dedc", fogNear: 12, fogFar: 90, sunDisc: "",
    sunCol: "#ffffff", sunI: 2.6, hemiSky: "#ffffff", hemiGround: "#9aa0a8", hemiI: 0.5, fillCol: "#ffd9a0",
    grade: "day" },
  // bright daylight, blue sky (template day)
  parkDay: { ...base, az: 75, el: 48,
    lit: [1.58, 1.5, 1.33], shade: [0.3, 0.29, 0.36], lift: [0.05, 0.06, 0.11], sat: 1.08,
    charTint: [1.0, 0.94, 0.92], sideTint: [0.92, 0.9, 0.96],
    sky: ["#3e7fd2", "#b8d0ec"], fog: "#b8d0ec", fogNear: 25, fogFar: 300, sunDisc: "",
    sunCol: "#fff3e0", sunI: 2.8, hemiSky: "#dcecff", hemiGround: "#b49a78", hemiI: 0.55, fillCol: "#9fb8ff",
    grade: "day" },
  // strong Mediterranean sun, white walls, deep blue sky
  medDay: { ...base, az: 80, el: 62,
    lit: [1.75, 1.62, 1.42], shade: [0.27, 0.31, 0.5], lift: [0.04, 0.06, 0.16], term: 0.15, sat: 1.12,
    charTint: [1.0, 0.96, 0.92], sideTint: [0.85, 0.9, 1.0],
    sky: ["#1450c8", "#9cc6f0"], fog: "#a8cef2", fogNear: 40, fogFar: 420, sunDisc: "",
    sunCol: "#fff6e6", sunI: 3.2, hemiSky: "#cfe4ff", hemiGround: "#d8c8a8", hemiI: 0.6, fillCol: "#9fb8ff",
    grade: "day" },
  // low warm sun, long shadows (template golden)
  golden: { ...base, az: 6, el: 7,
    lit: [1.5, 0.68, 0.24], shade: [0.15, 0.15, 0.3], lift: [0.04, 0.06, 0.17], term: 0.07, bounce: [0.04, 0.02, 0], sat: 1.1,
    charTint: [1.0, 0.78, 0.56], charShade: 0.88, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.85, 0.8, 0.95], actorShadow: true,
    sky: ["#6a4f8c", "#ffd08a"], fog: "#efb489", fogNear: 50, fogFar: 380, sunDisc: "#ffcf9e",
    sunCol: "#ffab5e", sunI: 5.5, hemiSky: "#d8b0b8", hemiGround: "#8a6a60", hemiI: 0.5, fillCol: "#8f80c0",
    bias: -0.0006, normalBias: 0.03, grade: "golden" },
  // pink-orange sky, backlit
  sunset: { ...base, az: -4, el: 4,
    lit: [1.6, 0.66, 0.5], shade: [0.19, 0.13, 0.3], lift: [0.06, 0.03, 0.12], term: 0.07, bounce: [0.05, 0.02, 0.02], sat: 1.12,
    charTint: [1.0, 0.74, 0.62], charShade: 0.84, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.85, 0.75, 0.95], actorShadow: true,
    sky: ["#563a7c", "#ff9a6a"], fog: "#f08c6c", fogNear: 30, fogFar: 300, sunDisc: "#ffb48a",
    sunCol: "#ff9060", sunI: 5.0, hemiSky: "#e0a0b0", hemiGround: "#6a4060", hemiI: 0.5, fillCol: "#9070c0",
    bias: -0.0006, normalBias: 0.03, grade: "golden" },
};
