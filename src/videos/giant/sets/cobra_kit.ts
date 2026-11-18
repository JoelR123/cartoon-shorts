// COBRA set kit (SETS agent): what the three Cobra sets share on top of _interior_kit / _exterior_kit.
//  - plTone(m): the shared two-tone world shading (shade.ts twoTone) PLUS the scene's point / spot lights added on top,
//    so lanterns, lamps and lit windows really light the cobbles, walls and props (twoTone alone drops them).
//    uPLK (PL.uPLK) scales that practical-light term for every set material at once.
//  - cached materials: pm (Lambert params), pc (flat colour), pp (Phong), pg (HDR glow, colour settable per frame).
//  - AO / grime decals: multiply-blended soft gradient quads at wall bases, ground contact and under eaves (no ink on
//    sets, so contact darkening carries the shape), all merged into one mesh per set.
//  - Practicals: point lights that switch with the shot's LightId (lit at night / in the lamp-lit interiors only),
//    with their bulb glow materials.
//  - small helpers: light id for a shot, flicker, seeded hash, damped wobble.
import * as THREE from "three";
import { twoTone } from "../shade";
import { NOINK } from "../ink";
import { ctex } from "../paint";
import { SHOTS } from "../story";
import type { LightId, V3 } from "../contract";

export const PL = { uPLK: { value: 0.0 } }; // 0: shade.ts twoTone now adds practicals itself (look agent)

/** twoTone + point/spot lights. Wraps twoTone's own onBeforeCompile, so any change the look agent makes to the
 *  two-tone model carries through; only the practical-light term is added. */
export function plTone<T extends THREE.MeshLambertMaterial | THREE.MeshPhongMaterial>(m: T, liftK = 1, key = ""): T {
  twoTone(m, liftK);
  const base = m.onBeforeCompile, baseKey = m.customProgramCacheKey();
  m.onBeforeCompile = (sh, r) => {
    base.call(m, sh, r);
    sh.uniforms.uPLK = PL.uPLK;
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform float uPLK;")
      .replace("#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )", "vec3 plDD = reflectedLight.directDiffuse;\n#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )")
      .replace("#include <aomap_fragment>", "reflectedLight.directDiffuse += plDD * uPLK;\n#include <aomap_fragment>");
  };
  m.customProgramCacheKey = () => baseKey + "_pl" + key;
  return m;
}

const MATS = new Map<string, THREE.Material>();
const cached = <T extends THREE.Material>(key: string, make: () => T): T => {
  let m = MATS.get(key) as T | undefined;
  if (!m) { m = make(); MATS.set(key, m); }
  return m;
};
/** point-lit two-tone Lambert */
export const pm = (key: string, p: () => THREE.MeshLambertMaterialParameters) => cached("L" + key, () => plTone(new THREE.MeshLambertMaterial(p())));
/** flat colour */
export const pc = (hex: string, side: THREE.Side = THREE.FrontSide) => pm("c" + hex + side, () => ({ color: hex, side }));
/** point-lit two-tone Phong (painted highlight) */
export const pp = (key: string, p: () => THREE.MeshPhongMaterialParameters, liftK = 0.7) => cached("P" + key, () => plTone(new THREE.MeshPhongMaterial(p()), liftK));
export const brassM = () => pp("brass", () => ({ color: "#d2a043", specular: "#fff0b8", shininess: 70 }));
export const ironM = () => pp("iron", () => ({ color: "#3a3532", specular: "#8a8a96", shininess: 30 }));
/** printed (signs): albedo map + a little self light from the same map so text never sinks into shade */
export const printedM = (key: string, map: THREE.Texture, glow = 0.22, side: THREE.Side = THREE.FrontSide) =>
  cached("T" + key, () => plTone(new THREE.MeshLambertMaterial({ map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: glow, side, transparent: false, alphaTest: 0.4 })));
/** HDR self-lit material whose colour / strength the set changes per frame (bulbs, lit windows, coals) */
export const pg = (key: string, hex: string, k = 1, extra: THREE.MeshBasicMaterialParameters = {}) => cached("G" + key, () => {
  const m = new THREE.MeshBasicMaterial({ ...extra }); m.color.set(hex).multiplyScalar(k); m.userData.base = new THREE.Color(hex); return m;
});
export const setGlow = (m: THREE.Material, k: number, hex?: string) => {
  const b = m as THREE.MeshBasicMaterial;
  if (hex) b.userData.base = new THREE.Color(hex);
  b.color.copy(b.userData.base as THREE.Color).multiplyScalar(k);
};
export const noInk = <T extends THREE.Object3D>(o: T) => { o.traverse((c) => c.layers.set(NOINK)); return o; };

// ------------------------------------------------------------------------------------------------ AO / grime decals
const aoTex = (key: string, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, w = 256, h = 256) => {
  const t = ctex("cobAO_" + key, w, h, (g) => draw(g, w, h));
  t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.colorSpace = THREE.NoColorSpace;
  return t;
};
/** vertical grime band: v = 0 at the bottom (darkest) -> 1 transparent-white; streaks / drips vary along u */
const grimeTex = () => aoTex("grime", (g, w, h) => {
  const im = g.createImageData(w, h);
  let s = 7;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const streak = Array.from({ length: w }, () => 0);
  for (let k = 0; k < 26; k++) { const x0 = Math.floor(rnd() * w), wd = 2 + rnd() * 10, a = 0.3 + rnd() * 0.7; for (let x = -wd; x <= wd; x++) streak[(x0 + x + w) % w] += a * (1 - Math.abs(x) / (wd + 1)); }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const v = 1 - y / (h - 1); // canvas row 0 = top of texture = v 1
    const st = Math.min(1, streak[x]);
    const d = Math.max((1 - v) ** 2.2 * 0.62, (1 - v) ** 1.1 * 0.18 * st + (v < 0.06 ? 0.25 * (1 - v / 0.06) : 0));
    const c = Math.round(255 * (1 - d)), i = (y * w + x) * 4;
    im.data[i] = c; im.data[i + 1] = Math.round(c * 0.97 + 255 * 0.03 * d); im.data[i + 2] = Math.round(c * 0.93 + 255 * 0.07 * d); im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
});
/** ground contact band: v = 0 at the wall (dark) -> 1 none */
const contactTex = () => aoTex("contact", (g, w, h) => {
  const im = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const v = 1 - y / (h - 1), d = 0.55 * Math.exp(-v * 4.2) + 0.12 * (1 - v);
    const c = Math.round(255 * (1 - d)), i = (y * w + x) * 4;
    im.data[i] = c; im.data[i + 1] = c; im.data[i + 2] = Math.round(c * 0.96 + 10 * d); im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
});
/** round soft blob (under props) */
const blobTex = () => aoTex("blob", (g, w, h) => {
  const im = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const u = Math.hypot(x - w / 2 + 0.5, y - h / 2 + 0.5) / (w / 2), d = 0.62 * Math.max(0, 1 - u) ** 1.6;
    const c = Math.round(255 * (1 - d)), i = (y * w + x) * 4;
    im.data[i] = c; im.data[i + 1] = c; im.data[i + 2] = c; im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
});
const mulMat = (key: string, map: THREE.Texture) => cached("M" + key, () => new THREE.MeshBasicMaterial({
  map, transparent: false, depthWrite: false, fog: false, toneMapped: false,
  blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor,
  polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, side: THREE.DoubleSide,
}));

/** Collects AO quads; build() merges them into three meshes (grime / contact / blobs) on the NOINK layer. */
export class AO {
  private parts = { grime: [] as THREE.BufferGeometry[], contact: [] as THREE.BufferGeometry[], blob: [] as THREE.BufferGeometry[] };
  private q(kind: keyof AO["parts"], a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, u1: number) {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute([a, b, c, a, c, d].flatMap((v) => [v.x, v.y, v.z]), 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u1, 0, u1, 1, 0, 0, u1, 1, 0, 1], 2));
    this.parts[kind].push(g);
  }
  /** wall-base grime from (x0,z0) to (x1,z1) along a wall whose OUTWARD normal is n (unit xz), band height h; also the
   *  ground contact strip (width w) on the outside. off = distance off the wall surface. */
  wall(x0: number, z0: number, x1: number, z1: number, n: [number, number], h = 0.9, w = 0.7, y = 0, off = 0.012) {
    const ox = n[0] * off, oz = n[1] * off, L = Math.hypot(x1 - x0, z1 - z0);
    const V = (x: number, yy: number, z: number) => new THREE.Vector3(x, yy, z);
    if (h > 0) this.q("grime", V(x0 + ox, y, z0 + oz), V(x1 + ox, y, z1 + oz), V(x1 + ox, y + h, z1 + oz), V(x0 + ox, y + h, z0 + oz), L / 2.5);
    if (w > 0) this.q("contact", V(x0 + ox, y + 0.004, z0 + oz), V(x1 + ox, y + 0.004, z1 + oz), V(x1 + n[0] * w, y + 0.004, z1 + n[1] * w), V(x0 + n[0] * w, y + 0.004, z0 + n[1] * w), L);
  }
  /** darkening under an overhang: a band hanging down from y0 by h on a wall facing n */
  eave(x0: number, z0: number, x1: number, z1: number, n: [number, number], y0: number, h = 0.45, off = 0.012) {
    const ox = n[0] * off, oz = n[1] * off, L = Math.hypot(x1 - x0, z1 - z0);
    const V = (x: number, yy: number, z: number) => new THREE.Vector3(x, yy, z);
    this.q("contact", V(x0 + ox, y0, z0 + oz), V(x1 + ox, y0, z1 + oz), V(x1 + ox, y0 - h, z1 + oz), V(x0 + ox, y0 - h, z0 + oz), L);
  }
  /** soft round contact shadow on the ground (or on a surface at height y) */
  blob(x: number, z: number, rx: number, rz = rx, y = 0.006) {
    const V = (a: number, b: number) => new THREE.Vector3(x + a, y, z + b);
    this.q("blob", V(-rx, rz), V(rx, rz), V(rx, -rz), V(-rx, -rz), 1);
  }
  /** an arbitrary vertical contact band on a wall plane (corners): from p (bottom) up h, along dir */
  build(parent: THREE.Object3D) {
    const mk = (list: THREE.BufferGeometry[], m: THREE.Material, name: string) => {
      if (!list.length) return;
      const g = mergeList(list), o = new THREE.Mesh(g, m);
      o.name = name; o.renderOrder = 1; o.frustumCulled = false; o.castShadow = false; o.receiveShadow = false;
      parent.add(noInk(o));
    };
    mk(this.parts.grime, mulMat("grime", grimeTex()), "aoGrime");
    mk(this.parts.contact, mulMat("contact", contactTex()), "aoContact");
    mk(this.parts.blob, mulMat("blob", blobTex()), "aoBlob");
  }
}
const mergeList = (list: THREE.BufferGeometry[]) => {
  let n = 0; for (const g of list) n += g.attributes.position.count;
  const p = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  let o = 0;
  for (const g of list) { p.set(g.attributes.position.array as Float32Array, o * 3); uv.set(g.attributes.uv.array as Float32Array, o * 2); o += g.attributes.position.count; }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return g;
};

// ------------------------------------------------------------------------------------------------ practicals
// Lights are published as data (lights.ts Practical) on root.userData.practicals; world.ts pools real point lights
// and gates them with the preset's prac gain. The set only keeps its own HDR glow meshes in step with the LightId.
export type PracticalSpec = { name?: string; pos: [number, number, number]; color: string; power: number; kind?: "lantern" | "lamp" | "pendant" | "desk" | "wall" | "window" | "bulb" | "string" | "fire"; range?: number; always?: boolean; halo?: number; flicker?: number };
export class Practicals {
  list: PracticalSpec[] = [];
  private glows: { on: Partial<Record<LightId, number>>; g: [THREE.Material, number][]; seed: number }[] = [];
  /** on = LightIds under which it is lit (value = power); glows = [material, k when lit] */
  add(_parent: THREE.Object3D, pos: V3, hex: string, on: Partial<Record<LightId, number>>, o: { dist?: number; flick?: number; glows?: [THREE.Material, number][]; name?: string; kind?: PracticalSpec["kind"] } = {}) {
    const power = Math.max(0, ...Object.values(on).map((v) => v ?? 0));
    const p: PracticalSpec = { name: o.name, pos: [pos[0], pos[1], pos[2]], color: hex, power, kind: o.kind ?? "lantern", range: o.dist, halo: 0, flicker: o.flick ?? 0.15 };
    this.list.push(p);
    this.glows.push({ on, g: o.glows ?? [], seed: this.glows.length * 3.7 + 1.3 });
    return p;
  }
  attach(root: THREE.Object3D) { root.userData.practicals = this.list; }
  update(light: LightId, f: number) {
    for (const p of this.glows) {
      const lit = (p.on[light] ?? 0) > 0, fl = 1 + 0.06 * Math.sin(f * 0.83 + p.seed);
      for (const [m, k] of p.g) setGlow(m, lit ? k * fl : k * 0.12);
    }
  }
}
// ------------------------------------------------------------------------------------------------ misc
export const lightOf = (shot: number): LightId => SHOTS[Math.max(0, Math.min(SHOTS.length - 1, shot - 1))]?.light ?? "day";
/** deterministic hash -> [0,1) */
export const hash = (a: number, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
/** damped wobble after an impact at time t (s) */
export const wobble = (t: number, amp = 0.08, freq = 11, damp = 4.5) => (t < 0 ? 0 : amp * Math.sin(t * freq) * Math.exp(-t * damp));
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const TAU = Math.PI * 2;
