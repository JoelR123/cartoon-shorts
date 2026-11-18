// Colour grade for Mincemeat (copied from the bridge template; presets per LightId at the bottom): references/grade/GradeEffect.ts (reports/grade.md) verbatim,
// plus GRADES / GRADE_STRENGTH / gradeFor() so the lead can re-fit the presets after the lighting merge.
// The presets were fitted to the OLD unlit stills: after the WORLD lighting lands they will over-correct; re-fit
// (grade.md 5.C) or lower GRADE_STRENGTH. Each Inner (crossfade layer) grades with its own shot's light, so the DOM
// crossfade at XFADE frames (shots 10->11, 13->14) cross-fades the presets as well.
// GradeEffect: the fitted reference-style colour grade as a postprocessing 6.37 Effect.
// Put it LAST in the EffectComposer, after ToneMappingEffect. It works on display-referred values: the input (linear,
// already tone-mapped to 0..1) is encoded to sRGB, graded exactly like scripts/grade.py (validated on our stills), and
// decoded back to linear for the composer's output encoding.
//   1. RGB tone curve: monotone cubic Hermite through 7 knots at x = 0, .1, .25, .5, .75, .9, 1
//   2. saturation around luma Y' (Rec.709 weights on the encoded values), separately for shadows / mids / highlights
//   3. 3-way tint (split tone): zero-luma RGB offsets in shadows, mids, highlights
//   4. vignette: x (1 - k * smoothstep(r0, 1, r)), r = elliptical radius, corners = 1
// `amount` blends the whole grade (0 = bypass) so it can be dialled back once lighting/albedo work brightens the render.
import { Effect, BlendFunction } from "postprocessing";
import { Uniform, Vector3, Vector2 } from "three";
import type { LightId } from "./contract";

const frag = /* glsl */ `
uniform float gradeKy[7];
uniform float gradeKm[7];
uniform vec3 gradeSat;      // x = shadows, y = mids, z = highlights
uniform vec3 gradeTintS;    // zero-luma RGB offsets (sRGB-encoded units)
uniform vec3 gradeTintM;
uniform vec3 gradeTintH;
uniform vec2 gradeVig;      // x = strength k, y = start radius r0
uniform float gradeAmount;

vec3 gradeEncode(vec3 c) {   // linear -> sRGB
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
}
vec3 gradeDecode(vec3 c) {   // sRGB -> linear
  return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(vec3(0.04045), c));
}
float gradeHermite(float v, float x0, float x1, float y0, float y1, float m0, float m1) {
  float h = x1 - x0, t = (v - x0) / h, t2 = t * t, t3 = t2 * t;
  return (2.0 * t3 - 3.0 * t2 + 1.0) * y0 + (t3 - 2.0 * t2 + t) * h * m0 + (-2.0 * t3 + 3.0 * t2) * y1 + (t3 - t2) * h * m1;
}
float gradeCurve(float v) {
  v = clamp(v, 0.0, 1.0);
  if (v < 0.1)  return gradeHermite(v, 0.0, 0.1, gradeKy[0], gradeKy[1], gradeKm[0], gradeKm[1]);
  if (v < 0.25) return gradeHermite(v, 0.1, 0.25, gradeKy[1], gradeKy[2], gradeKm[1], gradeKm[2]);
  if (v < 0.5)  return gradeHermite(v, 0.25, 0.5, gradeKy[2], gradeKy[3], gradeKm[2], gradeKm[3]);
  if (v < 0.75) return gradeHermite(v, 0.5, 0.75, gradeKy[3], gradeKy[4], gradeKm[3], gradeKm[4]);
  if (v < 0.9)  return gradeHermite(v, 0.75, 0.9, gradeKy[4], gradeKy[5], gradeKm[4], gradeKm[5]);
  return gradeHermite(v, 0.9, 1.0, gradeKy[5], gradeKy[6], gradeKm[5], gradeKm[6]);
}

void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  vec3 src = gradeEncode(inputColor.rgb);
  vec3 c = vec3(gradeCurve(src.r), gradeCurve(src.g), gradeCurve(src.b));
  const vec3 W = vec3(0.2126, 0.7152, 0.0722);
  float y = dot(c, W);
  float wS = 1.0 - smoothstep(0.0, 0.55, y);
  float wH = smoothstep(0.45, 1.0, y);
  float wM = 1.0 - wS - wH;
  float s = gradeSat.y + (gradeSat.x - gradeSat.y) * wS + (gradeSat.z - gradeSat.y) * wH;
  c = vec3(y) + s * (c - vec3(y));
  c += wS * gradeTintS + wM * gradeTintM + wH * gradeTintH;
  vec2 p = uv * 2.0 - 1.0;
  float r = length(p) * 0.70710678;
  c *= 1.0 - gradeVig.x * smoothstep(gradeVig.y, 1.0, r);
  c = clamp(c, 0.0, 1.0);
  outputColor = vec4(gradeDecode(mix(src, c, gradeAmount)), inputColor.a);
}`;

// BT.709 zero-luma chroma basis (sRGB-encoded units): unit Cb and unit Cr as RGB offsets with Y' unchanged
const E_CB: [number, number, number] = [0.0, -0.18733, 1.8556];
const E_CR: [number, number, number] = [1.5748, -0.46813, 0.0];
export const tintRGB = (cb: number, cr: number) =>
  new Vector3(cb * E_CB[0] + cr * E_CR[0], cb * E_CB[1] + cr * E_CR[1], cb * E_CB[2] + cr * E_CR[2]);

/** Fritsch-Carlson monotone tangents for the 7 fixed knots (same as scripts/grade.py `tangents`) */
export const KX = [0, 0.1, 0.25, 0.5, 0.75, 0.9, 1];
export function monoTangents(ky: number[]): number[] {
  const n = KX.length, h: number[] = [], d: number[] = [], m = new Array(n).fill(0);
  for (let k = 0; k < n - 1; k++) { h.push(KX[k + 1] - KX[k]); d.push((ky[k + 1] - ky[k]) / h[k]); }
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let k = 1; k < n - 1; k++) {
    if (d[k - 1] * d[k] <= 0) { m[k] = 0; continue; }
    const w1 = 2 * h[k] + h[k - 1], w2 = h[k] + 2 * h[k - 1];
    m[k] = (w1 + w2) / (w1 / d[k - 1] + w2 / d[k]);
  }
  return m;
}

export type GradeParams = {
  ky: number[];                                  // 7 curve values at KX
  sat: [number, number, number];                 // shadows, mids, highlights
  tintS: [number, number]; tintM: [number, number]; tintH: [number, number];   // (Cb, Cr) per zone
  vig: [number, number];                         // strength, start radius
};

// __GRADES__ (fitted by scripts/fit2.py, written by scripts/emit_ts.py)
export const GRADE_DAY: GradeParams = {
  ky: [0.0345, 0.1828, 0.3812, 0.6605, 0.8814, 0.9631, 1],   // tangents: [1.4831, 1.4038, 1.2198, 0.9867, 0.6608, 0.4346, 0.3693]
  sat: [0.9831, 1.2727, 1.4573],
  tintS: [-0.0291, 0.0411], tintM: [0.0376, -0.0104], tintH: [0.0144, -0.0047],
  vig: [0.1, 0.45],
};
//   shadows tint: hue 20 deg, RGB offset (+16.5, -3.5, -13.8)/255
//   mids tint: hue 230 deg, RGB offset (-4.2, -0.6, +17.8)/255
//   highlights tint: hue 228 deg, RGB offset (-1.9, -0.1, +6.8)/255
export const GRADE_GOLDEN: GradeParams = {
  ky: [0.0311, 0.1877, 0.4017, 0.6754, 0.875, 0.9582, 1],   // tangents: [1.5667, 1.498, 1.2526, 0.9235, 0.6445, 0.4724, 0.4183]
  sat: [0.8316, 0.8799, 1.7061],
  tintS: [0.0528, 0.0004], tintM: [0.0583, -0.0003], tintH: [0, 0],
  vig: [0.16, 0.4],
};
//   shadows tint: hue 246 deg, RGB offset (+0.2, -2.6, +25.0)/255
//   mids tint: hue 245 deg, RGB offset (-0.1, -2.7, +27.6)/255
//   highlights tint: hue 0 deg, RGB offset (+0.0, -0.0, +0.0)/255

export class GradeEffect extends Effect {
  constructor(p: GradeParams, amount = 1) {
    super("GradeEffect", frag, {
      blendFunction: BlendFunction.NORMAL,
      uniforms: new Map<string, Uniform>([
        ["gradeKy", new Uniform(p.ky.slice())],
        ["gradeKm", new Uniform(monoTangents(p.ky))],
        ["gradeSat", new Uniform(new Vector3(...p.sat))],
        ["gradeTintS", new Uniform(tintRGB(...p.tintS))],
        ["gradeTintM", new Uniform(tintRGB(...p.tintM))],
        ["gradeTintH", new Uniform(tintRGB(...p.tintH))],
        ["gradeVig", new Uniform(new Vector2(...p.vig))],
        ["gradeAmount", new Uniform(amount)],
      ]),
    });
  }
  /** switch preset per shot (day <-> golden) or blend two presets during a crossfade/time-of-day change */
  set(p: GradeParams, q?: GradeParams, t = 0) {
    const L = (a: number, b: number) => a + (b - a) * t;
    const r: GradeParams = q ? {
      ky: p.ky.map((v, i) => L(v, q.ky[i])),
      sat: [L(p.sat[0], q.sat[0]), L(p.sat[1], q.sat[1]), L(p.sat[2], q.sat[2])],
      tintS: [L(p.tintS[0], q.tintS[0]), L(p.tintS[1], q.tintS[1])], tintM: [L(p.tintM[0], q.tintM[0]), L(p.tintM[1], q.tintM[1])],
      tintH: [L(p.tintH[0], q.tintH[0]), L(p.tintH[1], q.tintH[1])], vig: [L(p.vig[0], q.vig[0]), L(p.vig[1], q.vig[1])],
    } : p;
    const u = this.uniforms;
    u.get("gradeKy")!.value = r.ky.slice();
    u.get("gradeKm")!.value = monoTangents(r.ky);
    (u.get("gradeSat")!.value as Vector3).set(...r.sat);
    u.get("gradeTintS")!.value = tintRGB(...r.tintS);
    u.get("gradeTintM")!.value = tintRGB(...r.tintM);
    u.get("gradeTintH")!.value = tintRGB(...r.tintH);
    (u.get("gradeVig")!.value as Vector2).set(...r.vig);
  }
  get amount() { return this.uniforms.get("gradeAmount")!.value as number; }
  set amount(v: number) { this.uniforms.get("gradeAmount")!.value = v; }
}

/** Grades per LightId (round 2, 2026-11-13): fitted render-free with out/grade/gradefit.py (fit2) on ungraded stills of the
 *  merged MAIN lighting, one still per shot, against the reference stats (median .45, std .19, p2 .11, p98 .90, sat .46)
 *  shaped by the act arc (night darker + more saturated, day/payoff brighter). Deliberately low-dimensional so they stay
 *  robust when lighting moves: raised toe (ky[0] .066-.08: ink lines no longer crush p2), one gamma + one S-contrast,
 *  one saturation scale (x .95/1/1.04 by zone), and FIXED look tints: shadows teal/violet (Cb > 0), highlights and
 *  practicals warm orange (Cb < 0, Cr > 0), kept small so white heads stay near-white (face luma ~.85-.89).
 *  Vignette is ~40 % weaker than round 1 (lens agent: corners were darker than the refs). Display-referred: runs after
 *  ToneMappingEffect(NEUTRAL). Stats table: out/grade/stats_fit2.md. */
export type GradeId = "day" | "golden" | "warm" | "cool" | "night";
type GradeKey = GradeId | LightId;
export const LIGHT_GRADES: Record<LightId, GradeParams> = {
  // cold teal key, deep blue shadows; desaturated a little (raw teal is near-neon)
  morgue: { ky: [0.066, 0.1, 0.17, 0.4226, 0.786, 0.9527, 1.0], sat: [0.82, 0.86, 0.89], tintS: [0.022, -0.012], tintM: [0.006, -0.004], tintH: [-0.004, 0.003], vig: [0.13, 0.4] },
  // tungsten offices / desk: teal shadows, orange practicals
  office: { ky: [0.0795, 0.1161, 0.2253, 0.5069, 0.8119, 0.9485, 1.0], sat: [0.912, 0.96, 0.999], tintS: [0.018, -0.012], tintM: [0.0, 0.0], tintH: [-0.012, 0.008], vig: [0.12, 0.42] },
  // blue night, sodium streetlamp highlights
  nightRain: { ky: [0.0678, 0.0948, 0.2049, 0.5105, 0.8342, 0.9645, 1.0], sat: [1.005, 1.058, 1.101], tintS: [0.028, -0.004], tintM: [0.008, -0.002], tintH: [-0.01, 0.008], vig: [0.17, 0.38] },
  // darkest act: lifted blue blacks, mids opened (lighting now renders ~.20), saturation pulled back from neon
  nightSea: { ky: [0.0682, 0.1329, 0.2991, 0.6101, 0.8716, 0.9724, 1.0], sat: [0.82, 0.86, 0.89], tintS: [0.03, 0.0], tintM: [0.01, -0.002], tintH: [0.0, 0.0], vig: [0.18, 0.38] },
  // low orange sun, violet shadows
  dawn: { ky: [0.0673, 0.0877, 0.1823, 0.4772, 0.817, 0.9604, 1.0], sat: [0.82, 0.86, 0.89], tintS: [0.024, 0.01], tintM: [0.0, 0.0], tintH: [-0.01, 0.008], vig: [0.08, 0.45] },
  // red-orange lamps, dark room: mids lifted, teal-violet in the shadows to keep it from going all-red
  enemyRed: { ky: [0.0689, 0.22, 0.4272, 0.7138, 0.9078, 0.9757, 1.0], sat: [1.109, 1.167, 1.214], tintS: [0.018, -0.006], tintM: [0.0, 0.0], tintH: [-0.008, 0.006], vig: [0.14, 0.4] },
  // clean white key, warm practicals (sat capped: the fit wanted 1.25 to colour a grey set; that is an albedo job)
  lab: { ky: [0.0659, 0.0931, 0.2039, 0.5104, 0.8343, 0.9645, 1.0], sat: [1.07, 1.12, 1.16], tintS: [0.016, -0.006], tintM: [0.0, 0.0], tintH: [-0.008, 0.005], vig: [0.07, 0.48] },
  // bright day: strong mid lift
  parkDay: { ky: [0.08, 0.2745, 0.468, 0.715, 0.8898, 0.9634, 1.0], sat: [1.138, 1.198, 1.246], tintS: [0.016, 0.004], tintM: [0.004, -0.002], tintH: [-0.008, 0.005], vig: [0.06, 0.48] },
  // Mediterranean sun (fit from a flat set; sat capped)
  medDay: { ky: [0.0674, 0.1085, 0.2442, 0.5616, 0.8585, 0.9701, 1.0], sat: [1.07, 1.12, 1.16], tintS: [0.018, 0.0], tintM: [0.006, -0.003], tintH: [-0.008, 0.005], vig: [0.06, 0.48] },
  // lighting now runs bright (~.65): pull mids down, violet shadows, less orange saturation
  golden: { ky: [0.0684, 0.1, 0.17, 0.3904, 0.7113, 0.9, 1.0], sat: [0.82, 0.86, 0.89], tintS: [0.026, 0.01], tintM: [0.006, 0.002], tintH: [-0.008, 0.006], vig: [0.1, 0.42] },
  // pink-orange backlight, violet shadows
  sunset: { ky: [0.0686, 0.0982, 0.2134, 0.5218, 0.8397, 0.9658, 1.0], sat: [1.019, 1.073, 1.116], tintS: [0.026, 0.012], tintM: [0.004, 0.002], tintH: [-0.008, 0.008], vig: [0.11, 0.42] },
};
// family fallbacks (used while Mincemeat still passes LIGHTS[light].grade): the most common light of each family.
// "golden" is both a family and a LightId: dawn and sunset only get their own grades through the per-light call.
export const GRADES: Record<GradeKey, GradeParams> = { ...LIGHT_GRADES, cool: LIGHT_GRADES.morgue, warm: LIGHT_GRADES.office, night: LIGHT_GRADES.nightSea, day: LIGHT_GRADES.parkDay };
export const GRADE_STRENGTH: Partial<Record<GradeKey, number>> = {};
/** Apply a grade preset (only touches uniforms when it changes). Pass the shot's LightId (preferred) or a family GradeId. */
export function gradeFor(fx: GradeEffect, g: GradeKey) {
  const tag = fx as unknown as { _g?: string };
  if (tag._g !== g) { fx.set(GRADES[g] ?? GRADES.office); tag._g = g; }
  fx.amount = GRADE_STRENGTH[g] ?? 1;
}
