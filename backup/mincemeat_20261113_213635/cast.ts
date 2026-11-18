// MINCEMEAT cast as lit flat cards in the 3D world (CastApi from contract.ts).
// Every actor is a Group (the caller positions / rotates it; feet at the local origin) holding:
//   pivot -> card mesh  (yaw billboard toward the camera, idle sway + breathing on the transform, no redraw)
//   blob               (multiply contact shadow under standing feet)
// Each pose() builds a drawing key (character, expression, arms, blink lid, mouth flap, walk phase, light angle,
// resolution tier, visible crop) and looks it up in a shared LRU canvas cache, so a drawing is only painted once.
// Resolution follows the on-screen size: far actors get small canvases, close-ups get a crop of just the visible
// part at up to ~6.8 texels per design unit. Everything is deterministic per frame (seeded hashes, no Math.random).
// Cards live on layer NOINK (= 3, same as bridge/ink.ts): the world ink pass never outlines them; the camera must
// have that layer enabled (the template's InkPass does this; sandboxes call camera.layers.enable(NOINK)).
import * as THREE from "three";
import type { CastApi, CastActor, CastId, Pose } from "./contract";
import {
  Pen, drawFigure, drawPamPhoto, rnd, Outfit, FigOpts,
  HERO, ASSISTANT, BOSS, MARTIN, crew, GENERAL, SPY, FISHERMAN, OFFICIAL, PAM, STRANGER, GUARD, TANKMAN, honorGuard, ally,
} from "./toon";
import { cardShade, blobMaterial } from "./cardshade";

export const NOINK = 3;
export const FPS = 30;
/** metres per design unit: an adult (crown y ~215 .. soles y 975) is 1.75 m */
export const SU = 1.75 / 760;

/** Pose plus optional extras this module understands (all optional; plain contract Pose works everywhere). */
export type CastPose = Pose & {
  /** lying variant when lying = true: "top" flat card face up (camera above), "side" profile on a table, "float" face-down flat on water */
  lie?: "top" | "side" | "float";
  /** eye direction -1 (screen left) .. 1 (screen right) */
  look?: number;
  /** extra head tilt in degrees (+ = clockwise on screen) */
  headTilt?: number;
  /** lean of the whole upper body in degrees */
  tilt?: number;
  /** MARTIN: briefcase handcuff chain to the belt (default true for MARTIN with arms "briefcase") */
  chain?: boolean;
  /** force eyes open (no blink) */
  noBlink?: boolean;
  /** contact blob on/off (default on when standing) */
  blob?: boolean;
  /** steam on BOSS's cup (default true) */
  steam?: boolean;
};

// ---------------- who's who ----------------
type Spec = { outfit: (v: number) => Outfit; expr: (v: number) => string; arms?: (v: number) => string };
const CAST_SPEC: Record<CastId, Spec> = {
  HERO: { outfit: () => HERO, expr: () => "smug" },
  ASSISTANT: { outfit: () => ASSISTANT, expr: () => "nervous" },
  BOSS: { outfit: () => BOSS, expr: () => "deadpan", arms: () => "holdCup" },
  MARTIN: { outfit: () => MARTIN, expr: () => "dead" },
  CREW: { outfit: crew, expr: (v) => (v % 2 ? "stern" : "neutral") },
  GENERAL: { outfit: () => GENERAL, expr: () => "smugAngry" },
  SPY: { outfit: () => SPY, expr: () => "sly" },
  FISHERMAN: { outfit: () => FISHERMAN, expr: () => "shock", arms: () => "point" },
  OFFICIAL: { outfit: () => OFFICIAL, expr: () => "forced" },
  PAM: { outfit: () => PAM, expr: () => "happy" },
  STRANGER: { outfit: () => STRANGER, expr: () => "neutral" },
  GUARD: { outfit: () => GUARD, expr: () => "confused", arms: () => "sandwich" },
  TANKMAN: { outfit: () => TANKMAN, expr: () => "grin", arms: () => "wave" },
  HONORGUARD: { outfit: honorGuard, expr: () => "salute", arms: () => "salute" },
  ALLIES: { outfit: ally, expr: (v) => (["stern", "nervous", "grin", "eager", "frown", "neutral"] as const)[v % 6] },
};
const SEED: Record<CastId, number> = { HERO: 3, ASSISTANT: 5, BOSS: 8, MARTIN: 2, CREW: 11, GENERAL: 13, SPY: 17, FISHERMAN: 19, OFFICIAL: 23, PAM: 31,
  STRANGER: 29, GUARD: 37, TANKMAN: 41, HONORGUARD: 43, ALLIES: 47 };

// ---------------- life: blinks, mouth flap ----------------
const LID = [0.5, 1, 1, 0.5];
/** eyelid 0 open .. 1 shut: 4-frame blinks (half / shut / shut / half), gaps 0.5-2.3 s, seeded per actor */
export const lidAt = (f: number, seed: number) => {
  let s = Math.round(-60 * rnd(seed, 9));
  for (let n = 0; s <= f && n < 2000; n++) {
    const k = f - s;
    if (k >= 0 && k < 4) return LID[k];
    s += Math.round(15 + 54 * rnd(seed * 31 + n, 13));
  }
  return 0;
};
/** mouth flap while talking: 0 closed, 1 half, 2 open; changes every 3 frames, seeded */
export const flapAt = (f: number, seed: number) => {
  const r = rnd(seed * 7 + Math.floor(f / 3), 3);
  return r < 0.28 ? 0 : r < 0.68 ? 1 : 2;
};
const q = (v: number, n: number) => Math.round(v * n) / n;

// ---------------- shared canvas cache ----------------
type Entry = { tex: THREE.CanvasTexture; px: number; last: number };
const CACHE = new Map<string, Entry>();
let PX = 0;
const PX_MAX = 160e6;
const getTex = (key: string, w: number, h: number, f: number, paint: (g: CanvasRenderingContext2D) => void): THREE.CanvasTexture => {
  const hit = CACHE.get(key);
  if (hit) { hit.last = f; CACHE.delete(key); CACHE.set(key, hit); return hit.tex; }
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const g = cv.getContext("2d")!;
  paint(g);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const e: Entry = { tex, px: w * h, last: f };
  CACHE.set(key, e); PX += e.px;
  for (const [k, old] of CACHE) {
    if (PX <= PX_MAX) break;
    if (old.last === f) continue;
    CACHE.delete(k); PX -= old.px; old.tex.dispose();
  }
  return tex;
};

// ---------------- light direction for the painted crescent ----------------
type LightRec = { frame: number; lights: THREE.Light[] };
const LIGHTS = new WeakMap<THREE.Object3D, LightRec>();
const tv = new THREE.Vector3(), tw = new THREE.Vector3();
const lum = (c: THREE.Color) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
/** world direction toward the strongest light reaching point p (directional / point / spot), or null */
const keyLight = (root: THREE.Object3D, f: number, p: THREE.Vector3, out: THREE.Vector3) => {
  let rec = LIGHTS.get(root);
  if (!rec || rec.frame !== f) {
    const lights: THREE.Light[] = [];
    root.traverseVisible((o) => { if ((o as THREE.Light).isLight && !(o instanceof THREE.AmbientLight) && !(o instanceof THREE.HemisphereLight)) lights.push(o as THREE.Light); });
    rec = { frame: f, lights }; LIGHTS.set(root, rec);
  }
  let best = 0;
  for (const l of rec.lights) {
    let w = l.intensity * lum(l.color);
    l.getWorldPosition(tv);
    if (l instanceof THREE.DirectionalLight) { l.target.getWorldPosition(tw); tv.sub(tw); }
    else { tv.sub(p); const d = tv.length(); const range = (l as THREE.PointLight).distance || 0; w /= 1 + d * d; if (range > 0 && d > range) w = 0; }
    if (w > best && tv.lengthSq() > 1e-8) { best = w; out.copy(tv).normalize(); }
  }
  return best > 0;
};

// ---------------- geometry / materials ----------------
const PLANE = new THREE.PlaneGeometry(1, 1);
const BLOB_TEX = (() => {
  const cv = document.createElement("canvas"); cv.width = cv.height = 128;
  const g = cv.getContext("2d")!;
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, c] of [[0, "#7a6e8e"], [0.3, "#857a98"], [0.55, "#b3abc2"], [0.75, "#ddd8e6"], [1, "#ffffff"]] as const) gr.addColorStop(r, c);
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter;
  return t;
})();
const BLOB_MAT = blobMaterial(BLOB_TEX);
const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();

let PAM_TEX: THREE.CanvasTexture | null = null;
/** PAM's framed portrait (512 x 640, sepia studio photo with "Love, Pam" on the border) as an sRGB texture, cached */
export const pamPhotoTexture = (): THREE.Texture => {
  if (PAM_TEX) return PAM_TEX;
  const cv = document.createElement("canvas"); cv.width = 512; cv.height = 640;
  drawPamPhoto(cv.getContext("2d")!);
  PAM_TEX = new THREE.CanvasTexture(cv); PAM_TEX.colorSpace = THREE.SRGBColorSpace; PAM_TEX.anisotropy = 8;
  return PAM_TEX;
};

const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _c = new THREE.Vector3();
const _r = new THREE.Vector3(), _u = new THREE.Vector3(), _ndc = new THREE.Vector3();
const COUNTS = new Map<CastId, number>();
const TIERS = [0.22, 0.35, 0.55, 0.85, 1.3, 2.0, 3.0, 4.5, 6.5];

class Actor implements CastActor {
  object = new THREE.Group();
  private pivot = new THREE.Group();
  private mesh: THREE.Mesh;
  private mat: THREE.MeshLambertMaterial;
  private dmat: THREE.MeshDepthMaterial;
  private blob: THREE.Mesh;
  private seed: number;
  constructor(private id: CastId, private variant: number, index: number) {
    this.seed = SEED[id] * 97 + variant * 13 + index * 7 + 1;
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(PLANE, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    this.mesh.castShadow = false; this.mesh.receiveShadow = false; this.mesh.renderOrder = 1;
    this.mesh.layers.set(NOINK);
    this.blob = new THREE.Mesh(PLANE, BLOB_MAT);
    this.blob.rotation.x = -Math.PI / 2; this.blob.position.y = 0.012; this.blob.scale.set(0.62, 0.42, 1);
    this.blob.renderOrder = 0.5; this.blob.layers.set(NOINK);
    this.pivot.add(this.mesh);
    this.object.add(this.pivot, this.blob);
    this.object.name = `cast:${id}:${variant}`;
  }
  /** the card mesh (e.g. to enable castShadow: its customDepthMaterial already cuts out the drawing) */
  get card() { return this.mesh; }

  pose(p0: Pose, f: number, camera: THREE.Camera) {
    const p = p0 as CastPose, id = this.id, v = p.variant ?? this.variant, spec = CAST_SPEC[id];
    const o = spec.outfit(v);
    const expr = p.expr ?? spec.expr(v), arms = p.arms ?? (spec.arms ? spec.arms(v) : "down");
    const facing = p.facing === "left" ? -1 : p.facing === "right" ? 1 : 0;
    const seed = this.seed;
    this.object.updateWorldMatrix(true, false);
    this.object.getWorldPosition(_p);
    camera.updateMatrixWorld();
    camera.getWorldPosition(_c);
    const persp = camera as THREE.PerspectiveCamera;
    const fov = persp.isPerspectiveCamera ? persp.fov : 40;
    const dist = Math.max(0.3, _c.distanceTo(_p.clone().setY(_p.y + 1.0)));
    const ppm = 2560 / (2 * dist * Math.tan(THREE.MathUtils.degToRad(fov) / 2)); // final-output px per metre
    const need = SU * ppm * 1.1;
    const dead = expr === "dead";
    const lid = dead || p.noBlink ? 0 : lidAt(f, seed);
    const open = p.talk ? flapAt(f, seed) : 0;
    const chew = expr === "chew" || expr === "chewing" ? Math.floor(f / 5) % 2 : 0;
    const nod = expr === "nod" || expr === "convinced" ? q(7 * Math.max(0, Math.sin((2 * Math.PI * f) / 14)), 0.5) : 0;
    const glint = arms === "briefcase" || arms === "holdCase" || arms === "slide" ? q(Math.max(0, Math.sin((2 * Math.PI * f) / 40)) ** 6, 4) : 0;
    const walking = (p.walk ?? 0) !== 0;
    const phase = walking ? q((((p.walk ?? 0) % 1) + 1) % 1, 16) : 0;
    const fo: FigOpts = {
      expr, arms, facing, phase, walk: walking, lid, open, look: q(p.look ?? 0, 4), seed, headTilt: q((p.headTilt ?? 0) + nod, 1), tilt: q(p.tilt ?? 0, 1),
      chew, glint, chain: p.chain ?? (id === "MARTIN"), steam: p.steam ?? true,
    };
    // light: strongest light toward this actor, as a canvas angle on the card (45-degree steps)
    let root: THREE.Object3D = this.object;
    while (root.parent) root = root.parent;
    _r.setFromMatrixColumn(camera.matrixWorld, 0).normalize();
    const lying = !!p.lying;
    const lie = p.lie ?? (arms === "float" ? "float" : facing === 0 ? "top" : "side");
    let light = -Math.PI * 0.75;
    if (keyLight(root, f, _u.copy(_p).setY(_p.y + 1.3), tv)) {
      if (lying && lie !== "side") {
        // flat card: canvas x = group X, canvas y (down) = group +Z
        this.object.getWorldQuaternion(_q).invert(); tv.applyQuaternion(_q);
        const inPlane = Math.hypot(tv.x, tv.z);
        if (inPlane > 0.25) light = Math.atan2(tv.z, tv.x);
      } else {
        const sx = tv.dot(_r), sy = -tv.y;
        light = Math.atan2(sy, sx);
      }
    }
    light = Math.round(light / (Math.PI / 4)) * (Math.PI / 4);
    fo.light = light;
    const fkey = `${o.name}|${expr}|${arms}|${facing}|${phase}|${walking ? 1 : 0}|${lid}|${open}|${fo.look}|${fo.headTilt}|${fo.tilt}|${chew}|${glint}|${fo.chain ? 1 : 0}|${fo.steam ? 1 : 0}|${q(light, 100)}|${seed}`;

    // billboard yaw (in the parent's frame), idle sway + breathing
    this.object.getWorldQuaternion(_q);
    const yaw = Math.atan2(_c.x - _p.x, _c.z - _p.z);
    const sway = walking || dead ? 0 : THREE.MathUtils.degToRad(0.55) * Math.sin((2 * Math.PI * f) / (80 + (seed % 23)) + seed);
    const breathe = dead ? 1 : 1 + 0.006 * Math.sin((2 * Math.PI * f) / (96 + (seed % 17)) + seed * 0.7);
    this.blob.visible = !lying && (p.blob ?? true) && id !== "TANKMAN";

    if (!lying) {
      // visible vertical range of the card (design units) -> crop + resolution
      const yOf = (y: number) => _u.copy(_p).addScaledVector(THREE.Object3D.DEFAULT_UP, (975 - y) * SU * breathe);
      const ny0 = yOf(0).project(camera).y, ny1 = yOf(1000).project(camera).y;
      let y0 = 0, y1 = 1000;
      if (Math.abs(ny0 - ny1) > 1e-4) {
        const at = (n: number) => (n - ny0) / (ny1 - ny0) * 1000;
        const a = at(1.08), b = at(-1.08);
        y0 = Math.max(0, Math.floor(Math.min(a, b) / 50) * 50); y1 = Math.min(1000, Math.ceil(Math.max(a, b) / 50) * 50);
        if (y1 - y0 < 100) { y0 = Math.max(0, y1 - 100); }
      }
      const span = y1 - y0;
      const kMax = Math.min(4096 / 600, 4096 / span);
      let k = TIERS.find((t) => t >= need) ?? TIERS[TIERS.length - 1];
      k = Math.min(k, kMax);
      if (k < 2.0) { y0 = 0; y1 = 1000; k = Math.min(k, 4096 / 1000); }
      const w = Math.round(600 * k), h = Math.round((y1 - y0) * k);
      const key = `F|${fkey}|${y0}|${y1}|${k}`;
      const tex = getTex(key, w, h, f, (g) => { g.setTransform(k, 0, 0, k, 0, -y0 * k); drawFigure(new Pen(g), o, fo); });
      this.bind(tex);
      this.mesh.scale.set(600 * SU, (y1 - y0) * SU, 1);
      this.mesh.position.set(0, (975 - (y0 + y1) / 2) * SU, 0);
      this.mesh.rotation.set(0, 0, 0);
      _e.set(0, yaw, sway, "YXZ"); _q2.setFromEuler(_e);
      this.pivot.quaternion.copy(_q.invert()).multiply(_q2);
      this.pivot.scale.set(1, breathe, 1);
      this.pivot.position.set(0, 0, 0);
      return;
    }
    // ---- lying ----
    this.pivot.scale.set(1, 1, 1);
    // the lying drawing = the standing drawing turned -90 deg: design (x, y) -> canvas (y - 160, 600 - x), crown left
    const float = lie === "float";
    const k = Math.min(TIERS.find((t) => t >= need) ?? 4, 4096 / 860);
    const key = `${float ? "B" : "T"}|${fkey}|${k}`;
    // light was measured as a canvas angle of the lying card; turn it into the design frame (canvas (cx, cy) = design (dy, -dx))
    const lcx = Math.cos(light) * (lie === "side" && facing > 0 ? -1 : 1), lightD = Math.atan2(lcx, -Math.sin(light));
    const fo2: FigOpts = float ? { ...fo, light: lightD, facing: 0, back: true, arms: arms === "briefcase" ? "briefcase" : "float", expr: "dead" } : { ...fo, light: lightD, facing: 0 };
    const tex = getTex(key, Math.round(860 * k), Math.round(600 * k), f, (g) => {
      g.setTransform(0, -k, k, 0, -160 * k, 600 * k);
      drawFigure(new Pen(g), o, fo2);
    });
    this.bind(tex);
    if (lie === "side") {
      // on a table seen from the side: camera-facing (yaw) card, body horizontal, face to the camera; the body's lower
      // edge (canvas row ~432) sits on the local origin = the table top. facing "right" puts the head on the right.
      this.mesh.scale.set((facing > 0 ? -1 : 1) * 860 * SU, 600 * SU, 1);
      this.mesh.position.set(0, (432 - 300) * SU, 0);
      this.mesh.rotation.set(0, 0, 0);
      _e.set(0, yaw, 0, "YXZ"); _q2.setFromEuler(_e);
      this.pivot.quaternion.copy(_q.invert()).multiply(_q2);
      this.pivot.position.set(0, 0, 0);
      return;
    }
    // top / float: flat card in the group's XZ plane, head toward -X (facing right: head toward +X), body centre at the origin
    this.mesh.scale.set(860 * SU, 600 * SU, 1);
    this.mesh.rotation.set(-Math.PI / 2, 0, 0);
    this.mesh.position.set(0, float ? 0.02 : 0.006, 0);
    const bob = float ? 0.012 * Math.sin((2 * Math.PI * f) / 70) : 0;
    const rock = float ? THREE.MathUtils.degToRad(2.2) * Math.sin((2 * Math.PI * f) / 95) : 0;
    this.pivot.quaternion.setFromEuler(_e.set(0, (facing > 0 ? Math.PI : 0) + rock, 0));
    this.pivot.position.set(0, bob, 0);
  }
  private bind(t: THREE.Texture) {
    if (this.mat.map !== t) { this.mat.map = t; this.dmat.map = t; this.mat.needsUpdate = false; }
  }
  dispose() {
    this.object.removeFromParent();
    this.mat.dispose(); this.dmat.dispose();
  }
}

export const CAST: CastApi = {
  make(id: CastId, variant = 0): CastActor {
    const n = COUNTS.get(id) ?? 0;
    COUNTS.set(id, n + 1);
    return new Actor(id, variant, n);
  },
};

/** all expression names the drawing understands (contract names plus extras) */
export const EXPRESSIONS = ["neutral", "smug", "sly", "idea", "stare", "browRaise", "deadpan", "eager", "nervous", "chew", "spitTake", "spit", "salute",
  "peek", "frown", "nod", "squint", "sad", "proud", "confused", "dead", "grin", "laugh", "shock", "smile", "happy", "angry", "stern", "smugAngry", "forced", "doubt"];
/** all arm poses */
export const ARMS = ["down", "fingerUp", "holdCup", "sip", "salute", "point", "pointer", "binoculars", "magnifier", "tray", "umbrella", "sandwich", "sandwichDrop",
  "push", "briefcase", "holdCase", "slide", "paper", "read", "pin", "toss", "hips", "cross", "shrug", "wave", "receive", "float"];
