// THE COBRA EFFECT cast as lit flat cards in the 3D world (CastApi from contract.ts).
// Every actor is a Group (the caller positions / rotates it; feet / surface contact at the local origin) holding:
//   pivot -> card mesh  (yaw billboard toward the camera, idle sway + breathing on the transform, no redraw)
//   blob               (multiply contact shadow under standing feet)
//   lamp               (only once a character holds a lantern: a warm point light at the lantern, so it LIGHTS him and the ground)
// Each pose() builds a drawing key (character, expression, arms, blink lid, mouth flap, walk phase, light angle,
// resolution tier, visible crop) and looks it up in a shared LRU canvas cache, so a drawing is only painted once.
// Resolution follows the on-screen size: far actors get small canvases, close-ups get a crop of just the visible
// part. People use a 600 x 1000 design frame (soles at y 975, SU m/unit); the COBRA uses its own 800 x 1000 frame at
// half the scale (origin at y 560 = where the body meets the basket / pot / shoe surface; "limp" hangs below it).
// Everything is deterministic per frame (seeded hashes, no Math.random).
// Cards live on layer NOINK (= 3): the world ink pass never outlines them; the camera must have that layer enabled.
import * as THREE from "three";
import type { CastApi, CastActor, CastId, Pose } from "./contract";
import {
  Pen, drawFigure, drawCobra, rnd, Outfit, FigOpts, lanternAt, COBRA_W, COBRA_H, COBRA_OY,
  KID, DAD, OWNER_FIT, SCI_FIT, expertFit, crowdFit, drawHorse, HORSE_W, HORSE_H, HORSE_OY, HorseOpts,
} from "./toon";
import { cardShade, blobMaterial } from "./cardshade";
import { BART_FIT, GENT_FIT, DRIVER_FIT, DETECTIVE_FIT, CLERK_FIT, AGENT_FIT, passengerFit } from "./toon";


export const NOINK = 3;
export const FPS = 30;
/** metres per design unit: an adult (crown y ~215 .. soles y 975) is 1.75 m */
export const SU = 1.75 / 760;
/** metres per cobra design unit (twice the texel density of the people frame) */
export const CU = SU * 0.5;

/** Pose plus optional extras this module understands (all optional; plain contract Pose works everywhere). */
export type CastPose = Pose & {
  /** lying variant when lying = true: "top" flat card face up (camera above), "side" profile on a table, "float" face-down flat on water */
  lie?: "top" | "side" | "float";
  /** cycle phase (0..1, wraps) of a non-walking loop: climbing, rope hauling, crawling */
  cyc?: number;
  /** eye direction -1 (screen left) .. 1 (screen right) */
  look?: number;
  /** extra head tilt in degrees (+ = clockwise on screen) */
  headTilt?: number;
  /** lean of the whole upper body in degrees */
  tilt?: number;
  /** force eyes open (no blink) */
  noBlink?: boolean;
  /** contact blob on/off (default on when standing) */
  blob?: boolean;
  /** GOVERNOR: sticking plaster on his (bitten) nose */
  bandage?: boolean;
  /** COBRA: force the tongue out (1) or in (0); default = a seeded flick every ~1 s */
  tongue?: number;
  /** OWNER arms "board": the text chalked on the held board */
  board?: string;
  /** HANS: front-left hoof, -1 resting, 0..1 lift height (0 = planted on the tap frame), usually props.hoofAt(f) */
  hoof?: number;
  /** DOSS: Medal of Honor on its ribbon at the neck */
  medal?: boolean;
  /** HANS: comic blinkers */
  blinkers?: boolean;
};

// ---------------- who's who ----------------
type Spec = { outfit: (v: number) => Outfit; expr: (v: number) => string; arms?: (v: number) => string };
/** HANS is drawn by drawHorse on its own wide card (his entry here is never used). */
void OWNER_FIT; void KID; void DAD; void SCI_FIT; void expertFit; void crowdFit;
const CAST_SPEC: Record<CastId, Spec> = {
  // variant 1 = hatless (the derby was shot off: road.ts flies a 3D derby away on BEATS.gunshot)
  BART: { outfit: (v) => (v === 1 ? BART_BARE : BART_FIT), expr: () => "neutral", arms: () => "rifle" },
  GENT: { outfit: () => GENT_FIT, expr: () => "innocent", arms: () => "cane" },
  DRIVER: { outfit: () => DRIVER_FIT, expr: () => "neutral", arms: () => "reins" },
  DETECTIVE: { outfit: () => DETECTIVE_FIT, expr: () => "determined", arms: () => "magnify" },
  CLERK: { outfit: () => CLERK_FIT, expr: () => "neutral", arms: () => "ledger" },
  AGENT: { outfit: () => AGENT_FIT, expr: () => "angry", arms: () => "shakeFist" },
  PASSENGER: { outfit: passengerFit, expr: (v) => (v % 2 ? "scared" : "neutral"), arms: (v) => (v % 2 ? "clutch" : "fan") },
};
const BART_BARE: Outfit = { ...BART_FIT, name: "bartBare", hat: null as unknown as Outfit["hat"] };
const SEED: Record<CastId, number> = { BART: 3, GENT: 8, DRIVER: 47, DETECTIVE: 11, CLERK: 5, AGENT: 13, PASSENGER: 21 };

/** design frames: canvas width / height (design units), origin row, metres per unit, height (m) of the "look point" above the origin */
type Frame = { w: number; h: number; org: number; unit: number; focus: number };
const PERSON: Frame = { w: 600, h: 1000, org: 975, unit: SU, focus: 1.0 };
const SNAKE: Frame = { w: COBRA_W, h: COBRA_H, org: COBRA_OY, unit: CU, focus: 0.2 };
const HORSE: Frame = { w: HORSE_W, h: HORSE_H, org: HORSE_OY, unit: SU, focus: 1.3 };
/** the giant's broad build + spiky mane + arms flung out need a wider card than a normal person (drawing stays centred: x offset (w - 600) / 2) */
const BRUTE: Frame = { w: 900, h: 1000, org: 975, unit: SU, focus: 1.0 };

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
/** cobra tongue flick: out for 5 frames roughly every 26-40 frames, seeded */
export const tongueAt = (f: number, seed: number) => {
  const per = 26 + Math.floor(14 * rnd(seed, 21)), k = ((f + Math.floor(per * rnd(seed, 22))) % per + per) % per;
  return k < 5 ? 1 : 0;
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
const keyLight = (root: THREE.Object3D, f: number, p: THREE.Vector3, out: THREE.Vector3, skip?: THREE.Light) => {
  let rec = LIGHTS.get(root);
  if (!rec || rec.frame !== f) {
    const lights: THREE.Light[] = [];
    root.traverseVisible((o) => { if ((o as THREE.Light).isLight && !(o instanceof THREE.AmbientLight) && !(o instanceof THREE.HemisphereLight)) lights.push(o as THREE.Light); });
    rec = { frame: f, lights }; LIGHTS.set(root, rec);
  }
  let best = 0;
  for (const l of rec.lights) {
    if (l === skip || l.intensity <= 0) continue;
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

const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _c = new THREE.Vector3();
const _r = new THREE.Vector3(), _u = new THREE.Vector3();
const COUNTS = new Map<CastId, number>();
const TIERS = [0.22, 0.35, 0.55, 0.85, 1.3, 2.0, 3.0, 4.5, 6.5];
const NO_BLOB_ARMS = new Set(["fence", "bath", "climb"]);

class Actor implements CastActor {
  object = new THREE.Group();
  private pivot = new THREE.Group();
  private mesh: THREE.Mesh;
  private mat: THREE.MeshLambertMaterial;
  private dmat: THREE.MeshDepthMaterial;
  private blob: THREE.Mesh;
  private lamp: THREE.PointLight | null = null;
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
    const p = p0 as CastPose, id = this.id, v = p.variant ?? this.variant, seed = this.seed;
    const cobra = id === ("COBRA" as string);
    const horse = id === ("HANS" as string);
    const spec = cobra || horse ? null : CAST_SPEC[id];
    const o = spec ? spec.outfit(v) : null;
    const fr = cobra ? SNAKE : horse ? HORSE : o?.build === "brute" ? BRUTE : PERSON;
    const dx = cobra || horse ? 0 : (fr.w - 600) / 2;
    const expr = p.expr ?? (spec ? spec.expr(v) : horse ? "neutral" : "rise"), arms = p.arms ?? (spec?.arms ? spec.arms(v) : "down");
    const facing = p.facing === "left" ? -1 : p.facing === "right" ? 1 : 0;
    if (cobra && expr === "hidden") { this.pivot.visible = false; this.blob.visible = false; this.setLamp(false); return; }
    this.pivot.visible = true;
    this.object.updateWorldMatrix(true, false);
    this.object.getWorldPosition(_p);
    camera.updateMatrixWorld();
    camera.getWorldPosition(_c);
    const persp = camera as THREE.PerspectiveCamera;
    const fov = persp.isPerspectiveCamera ? persp.fov : 40;
    const sc = this.object.getWorldScale(_u).y || 1;
    const dist = Math.max(0.2, _c.distanceTo(_p.clone().setY(_p.y + fr.focus * sc)));
    const ppm = 2560 / (2 * dist * Math.tan(THREE.MathUtils.degToRad(fov) / 2)); // final-output px per metre
    const need = fr.unit * sc * ppm * 1.1;
    const dead = expr === "dead" || expr === "limp";
    const lid = dead || p.noBlink ? 0 : lidAt(f, seed);
    const open = p.talk ? flapAt(f, seed) : 0;
    const walking = (p.walk ?? 0) !== 0;
    // walk phase, or (standing still) the phase of a climb / haul / crawl cycle
    const phase = walking ? q((((p.walk ?? 0) % 1) + 1) % 1, 16) : p.cyc !== undefined ? q(((p.cyc % 1) + 1) % 1, 16) : 0;
    // light: strongest light toward this actor, as a canvas angle on the card (45-degree steps)
    let root: THREE.Object3D = this.object;
    while (root.parent) root = root.parent;
    _r.setFromMatrixColumn(camera.matrixWorld, 0).normalize();
    const lying = !!p.lying && !cobra && !horse;
    const lie = p.lie ?? (arms === "float" ? "float" : facing === 0 ? "top" : "side");
    let light = -Math.PI * 0.75;
    if (keyLight(root, f, _u.copy(_p).setY(_p.y + (cobra ? 0.3 : 1.3) * sc), tv, this.lamp ?? undefined)) {
      if (lying && lie !== "side") {
        this.object.getWorldQuaternion(_q).invert(); tv.applyQuaternion(_q);
        const inPlane = Math.hypot(tv.x, tv.z);
        if (inPlane > 0.25) light = Math.atan2(tv.z, tv.x);
      } else light = Math.atan2(-tv.y, tv.dot(_r));
    }
    light = Math.round(light / (Math.PI / 4)) * (Math.PI / 4);

    let fkey: string, paint: (pen: Pen) => void;
    if (cobra) {
      const swayPose = expr === "sway" || expr === "babySway" || expr === "rise" || expr === "coil";
      const amp = expr === "sway" ? 1 : expr === "rise" ? 0.45 : expr === "coil" ? 0.6 : expr === "babySway" ? 0.9 : 0;
      const sway = swayPose ? q(amp * Math.sin((2 * Math.PI * f) / 40 + seed), 4) + (expr === "babySway" ? 0.6 : 0) : 0;
      const tongue = p.tongue ?? (dead ? 0 : expr === "babySway" ? 1 : tongueAt(f, seed));
      const ph = expr === "slither" ? q(((f / 18 + rnd(seed, 3)) % 1), 8) : 0;
      const clid = lid >= 0.5 ? 1 : 0;
      fkey = `C|${v}|${expr}|${facing}|${sway}|${tongue}|${clid}|${ph}|${q(light, 100)}`;
      paint = (pen) => drawCobra(pen, { pose: expr, variant: v, sway, tongue, lid: clid, light, facing: facing || 1, phase: ph });
    } else if (horse) {
      const hoof = p.hoof === undefined ? -1 : Math.max(-1, q(p.hoof, 24));
      // spark + dust on the landing frame (1) and the frame after (2); derived from the story's tap track
      let spark = 0;
      if (p.hoof !== undefined) {
        // "landed" = first frame back down (<= 0.1) after a raised frame (> 0.25: the eased descent of a 13-14 frame
        // tap gap only reaches ~0.3 one frame before touchdown, so a strict > 0.3 test would miss most slow taps)
        const hoofAt = (_x: number) => -1; // no horse in this film
        const h0 = hoofAt(f), h1 = hoofAt(f - 1), h2 = hoofAt(f - 2);
        spark = h1 > 0.25 && h0 <= 0.1 ? 1 : h2 > 0.25 && h1 <= 0.1 && h0 <= 0.1 ? 2 : 0;
      }
      const swish = Math.round(2 * Math.sin((2 * Math.PI * f) / 70 + seed)) / 2;
      const ho: HorseOpts = { expr, hoof, lid, open, look: q(p.look ?? 0, 4), light, blinkers: !!p.blinkers, spark, swish, seed: 8 };
      fkey = `H|${expr}|${hoof}|${lid}|${open}|${ho.look}|${ho.blinkers ? 1 : 0}|${spark}|${swish}|${q(light, 100)}`;
      paint = (pen) => drawHorse(pen, ho);
    } else {
      const chew = expr === "chew" || expr === "chewing" ? Math.floor(f / 5) % 2 : 0;
      const nod = expr === "nod" || expr === "convinced" ? q(7 * Math.max(0, Math.sin((2 * Math.PI * f) / 14)), 0.5) : 0;
      const fo: FigOpts = {
        expr, arms, facing, phase, walk: walking, lid, open, look: q(p.look ?? 0, 4), seed, headTilt: q((p.headTilt ?? 0) + nod, 1),
        tilt: q(p.tilt ?? (arms === "lean" ? 9 * (facing || 1) : arms === "rope" ? -10 * (facing || 1) : arms === "bow" ? 16 * (facing || 1) : arms === "inspect" ? 8 * (facing || 1) : 0), 1), chew, light, bandage: !!p.bandage, board: p.board, medal: !!p.medal,
      };
      fkey = `${o!.name}|${expr}|${arms}|${facing}|${phase}|${walking ? 1 : 0}|${lid}|${open}|${fo.look}|${fo.headTilt}|${fo.tilt}|${chew}|${fo.bandage ? 1 : 0}|${q(light, 100)}|${seed}|${p.board ?? ""}|${p.medal ? 1 : 0}`;
      paint = (pen) => drawFigure(pen, o!, fo);
    }

    // billboard yaw (in the parent's frame), idle sway + breathing
    this.object.getWorldQuaternion(_q);
    const yaw = Math.atan2(_c.x - _p.x, _c.z - _p.z);
    const sway = walking || dead || cobra ? 0 : THREE.MathUtils.degToRad(0.9) * Math.sin((2 * Math.PI * f) / (80 + (seed % 23)) + seed) + THREE.MathUtils.degToRad(0.3) * Math.sin((2 * Math.PI * f) / 37 + seed * 1.3);
    const breathe = dead || cobra ? 1 : 1 + 0.009 * Math.sin((2 * Math.PI * f) / (84 + (seed % 17)) + seed * 0.7);
    this.blob.visible = !lying && (p.blob ?? (cobra ? expr === "slither" : !NO_BLOB_ARMS.has(arms)));
    if (cobra) this.blob.scale.set(0.5, 0.2, 1); else if (horse) this.blob.scale.set(2.7, 0.8, 1); else this.blob.scale.set(0.62, 0.42, 1);
    // the held lantern lights its holder and the ground
    if (!cobra && arms === "lantern") {
      const [lx, ly] = lanternAt(o!, facing);
      this.setLamp(true, (lx - 300) * SU, (975 - ly) * SU);
    } else this.setLamp(false);

    if (!lying) {
      // visible vertical range of the card (design units) -> crop + resolution
      const U = fr.unit;
      const yOf = (y: number) => _u.copy(_p).addScaledVector(THREE.Object3D.DEFAULT_UP, (fr.org - y) * U * sc * breathe);
      const ny0 = yOf(0).project(camera).y, ny1 = yOf(fr.h).project(camera).y;
      let y0 = 0, y1 = fr.h;
      if (Math.abs(ny0 - ny1) > 1e-4) {
        const at = (n: number) => (n - ny0) / (ny1 - ny0) * fr.h;
        const a = at(1.08), b = at(-1.08);
        y0 = Math.max(0, Math.floor(Math.min(a, b) / 50) * 50); y1 = Math.min(fr.h, Math.ceil(Math.max(a, b) / 50) * 50);
        if (y1 - y0 < 100) { y0 = Math.max(0, y1 - 100); }
      }
      const span = y1 - y0;
      const kMax = Math.min(4096 / fr.w, 4096 / span);
      let k = TIERS.find((t) => t >= need) ?? TIERS[TIERS.length - 1];
      k = Math.min(k, kMax);
      if (k < 2.0) { y0 = 0; y1 = fr.h; k = Math.min(k, 4096 / fr.h); }
      const w = Math.round(fr.w * k), h = Math.round((y1 - y0) * k);
      const key = `F|${fkey}|${y0}|${y1}|${k}`;
      const tex = getTex(key, w, h, f, (g) => { g.setTransform(k, 0, 0, k, dx * k, -y0 * k); paint(new Pen(g)); });
      this.bind(tex);
      this.mesh.scale.set(fr.w * U * (horse && facing > 0 ? -1 : 1), (y1 - y0) * U, 1);
      this.mesh.position.set(0, (fr.org - (y0 + y1) / 2) * U, 0);
      this.mesh.rotation.set(0, 0, 0);
      _e.set(0, yaw, sway, "YXZ"); _q2.setFromEuler(_e);
      this.pivot.quaternion.copy(_q.invert()).multiply(_q2);
      this.pivot.scale.set(1, breathe, 1);
      this.pivot.position.set(0, 0, 0);
      return;
    }
    // ---- lying (people only) ----
    this.pivot.scale.set(1, 1, 1);
    const fo0 = { expr, arms, facing, phase, walk: walking, lid, open, look: q(p.look ?? 0, 4), seed, light } as FigOpts;
    const float = lie === "float";
    const k = Math.min(TIERS.find((t) => t >= need) ?? 4, 4096 / 860);
    const key = `${float ? "B" : "T"}|${fkey}|${k}`;
    const lcx = Math.cos(light) * (lie === "side" && facing > 0 ? -1 : 1), lightD = Math.atan2(lcx, -Math.sin(light));
    const fo2: FigOpts = float ? { ...fo0, light: lightD, facing: 0, back: true, arms: "float", expr: "dead" } : { ...fo0, light: lightD, facing: 0 };
    const tex = getTex(key, Math.round(860 * k), Math.round(600 * k), f, (g) => {
      g.setTransform(0, -k, k, 0, -160 * k, 600 * k);
      drawFigure(new Pen(g), o!, fo2);
    });
    this.bind(tex);
    if (lie === "side") {
      this.mesh.scale.set((facing > 0 ? -1 : 1) * 860 * SU, 600 * SU, 1);
      this.mesh.position.set(0, (432 - 300) * SU, 0);
      this.mesh.rotation.set(0, 0, 0);
      _e.set(0, yaw, 0, "YXZ"); _q2.setFromEuler(_e);
      this.pivot.quaternion.copy(_q.invert()).multiply(_q2);
      this.pivot.position.set(0, 0, 0);
      return;
    }
    this.mesh.scale.set(860 * SU, 600 * SU, 1);
    this.mesh.rotation.set(-Math.PI / 2, 0, 0);
    this.mesh.position.set(0, float ? 0.02 : 0.006, 0);
    const bob = float ? 0.012 * Math.sin((2 * Math.PI * f) / 70) : 0;
    const rock = float ? THREE.MathUtils.degToRad(2.2) * Math.sin((2 * Math.PI * f) / 95) : 0;
    this.pivot.quaternion.setFromEuler(_e.set(0, (facing > 0 ? Math.PI : 0) + rock, 0));
    this.pivot.position.set(0, bob, 0);
  }
  /** warm point light at the held lantern (pivot frame, a little in front of the card); created on first use, then kept at 0 */
  private setLamp(on: boolean, x = 0, y = 0) {
    if (!on) { if (this.lamp) this.lamp.intensity = 0; return; }
    if (!this.lamp) {
      this.lamp = new THREE.PointLight("#ffb45a", 0, 7, 1.6);
      this.lamp.castShadow = false;
      this.pivot.add(this.lamp);
    }
    this.lamp.intensity = 0.18;
    this.lamp.position.set(x, y, 0.3);
  }
  private bind(t: THREE.Texture) {
    if (this.mat.map !== t) { this.mat.map = t; this.dmat.map = t; this.mat.needsUpdate = false; }
  }
  dispose() {
    this.object.removeFromParent();
    this.lamp?.dispose();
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

/** all expression names the people drawing understands (contract names plus extras) */
export const EXPRESSIONS = ["neutral", "smug", "sly", "idea", "stare", "browRaise", "deadpan", "eager", "nervous", "chew", "spitTake", "spit", "salute",
  "peek", "frown", "nod", "squint", "sad", "proud", "confused", "dead", "grin", "laugh", "shock", "smile", "happy", "angry", "stern", "smugAngry", "forced", "doubt",
  "furious", "terror", "scream", "worried", "sweat", "sneaky", "bliss", "wink",
  "innocent", "polite", "cocky", "suspicious", "sheepish", "calm", "earnest", "firm", "determined", "focused", "strain", "exhausted", "praying", "humble", "shout", "grateful", "scared", "tearful", "hurt", "awe", "sneer", "menace", "intrigued", "excited"];
/** all arm poses */
export const ARMS = ["tipHat", "bow", "aim", "cane", "inspect", "magnify", "reins", "whipCrack", "ledger", "folded", "shakeFist", "handsUp", "clutch", "fan", "down", "fingerUp", "point", "hips", "cross", "shrug", "wave", "receive", "paper", "read", "toss",
  "feed", "armsOut", "up", "pay", "holdUp", "ladle", "hammerUp", "hammerDown", "dust", "chin", "cheeks", "slap", "grab", "rip", "lid", "basket", "lantern",
  "climb", "fence", "bath", "dollar", "jar", "jarOpen", "bucket",
  "medkit", "medkitUp", "salute", "refuse", "pray", "tie", "rope", "drag", "crawl", "offerRifle", "crossed", "rifle", "belly", "throwBoot", "catch", "attention", "clap", "clapOut", "bandaged", "pin", "map"];
/** COBRA poses (expr) */
export const COBRA_POSES = ["baby", "babySway", "rise", "sway", "coil", "peek", "hidden", "limp", "slither"];
