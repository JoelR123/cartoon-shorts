// Graybox placeholder sets (architect): one recognisable coloured blockout per SetId, built around the origin, exposing
// every mark story.ts uses (see the mark list in ./index.ts). Real sets from the set agents replace these one by one
// in ./index.ts. Materials are two-tone (shade.ts) so the light presets read on the blockout; signs are unlit planes.
// GRAY_MARKS doubles as the fallback mark table: world.ts uses it when a real set lacks a mark.
import * as THREE from "three";
import type { SetBuild, SetBuilder, SetId, V3 } from "../contract";
import { twoTone } from "../shade";
import { NOINK } from "../ink";
import { wordFrame as W } from "../timing";

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const sm = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };

// ---------------- tiny blockout kit ----------------
const mats = new Map<string, THREE.Material>();
const M = (hex: string) => {
  let m = mats.get(hex);
  if (!m) { m = twoTone(new THREE.MeshLambertMaterial({ color: hex })); mats.set(hex, m); }
  return m;
};
const glowMat = (r: number, g: number, b: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), fog: false });

const textTex = (lines: [string, string][], w: number, h: number, bg: string, draw?: (g: CanvasRenderingContext2D, W: number, H: number) => void) => {
  const cw = 512, ch = Math.max(16, Math.round((512 * h) / w));
  const c = document.createElement("canvas"); c.width = cw; c.height = ch;
  const g = c.getContext("2d")!;
  g.fillStyle = bg; g.fillRect(0, 0, cw, ch);
  draw?.(g, cw, ch);
  g.textAlign = "center"; g.textBaseline = "middle";
  const n = lines.length;
  lines.forEach(([t, col], i) => {
    const size = Math.min(ch / (n + 0.6), (cw * 1.6) / Math.max(4, t.length));
    g.font = `bold ${Math.round(size)}px Arial`; g.fillStyle = col;
    g.fillText(t, cw / 2, (ch * (i + 0.5 + 0.3 * (n === 1 ? 0 : 0))) / n + (n === 1 ? 0 : 0), cw * 0.94);
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
};

class Kit {
  g = new THREE.Group();
  constructor(name: string) { this.g.name = "graybox_" + name; }
  private put(m: THREE.Object3D, parent?: THREE.Object3D) { m.castShadow = true; m.receiveShadow = true; (parent ?? this.g).add(m); return m as THREE.Mesh; }
  /** box with its BOTTOM centre at (x, y, z) */
  box(sx: number, sy: number, sz: number, x: number, y: number, z: number, hex: string, ry = 0, parent?: THREE.Object3D) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz).translate(0, sy / 2, 0), M(hex));
    m.position.set(x, y, z); m.rotation.y = ry;
    return this.put(m, parent);
  }
  cyl(r: number, h: number, x: number, y: number, z: number, hex: string, parent?: THREE.Object3D, r2 = r) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, h, 20).translate(0, h / 2, 0), M(hex));
    m.position.set(x, y, z);
    return this.put(m, parent);
  }
  sph(r: number, x: number, y: number, z: number, hex: string, parent?: THREE.Object3D, sy = 1) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), M(hex));
    m.position.set(x, y, z); m.scale.y = sy;
    return this.put(m, parent);
  }
  /** self-lit HDR blob (bulbs, windows, sun glints) for the bloom */
  glow(r: number, x: number, y: number, z: number, rgb: V3, parent?: THREE.Object3D) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 10), glowMat(...rgb));
    m.position.set(x, y, z); (parent ?? this.g).add(m);
    return m;
  }
  /** unlit sign / paper plane; flat = lying on a surface facing up, else upright facing +z (rotated by ry) */
  sign(lines: [string, string][], w: number, h: number, x: number, y: number, z: number, bg: string, o: { flat?: boolean; ry?: number; parent?: THREE.Object3D; draw?: (g: CanvasRenderingContext2D, W: number, H: number) => void } = {}) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: textTex(lines, w, h, bg, o.draw), side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    if (o.flat) m.rotation.x = -Math.PI / 2; else m.rotation.y = o.ry ?? 0;
    m.receiveShadow = true;
    (o.parent ?? this.g).add(m);
    return m;
  }
  /** soft no-ink puff (mist, steam, spray, foam) */
  puff(r: number, x: number, y: number, z: number, opacity = 0.5, hex = "#ffffff", parent?: THREE.Object3D) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity, depthWrite: false }));
    m.position.set(x, y, z); m.layers.set(NOINK); (parent ?? this.g).add(m);
    return m;
  }
  floor(w: number, d: number, hex: string, y = 0) { return this.box(w, 0.1, d, 0, y - 0.1, 0, hex); }
  /** a room: floor + back wall (z = -back) + left/right walls; open toward +z */
  room(w: number, back: number, front: number, h: number, floor: string, wall: string, side = wall) {
    this.box(w, 0.1, back + front, 0, -0.1, (front - back) / 2, floor);
    this.box(w, h, 0.2, 0, 0, -back - 0.1, wall);
    this.box(0.2, h, back + front, -w / 2 - 0.1, 0, (front - back) / 2, side);
    this.box(0.2, h, back + front, w / 2 + 0.1, 0, (front - back) / 2, side);
  }
  tree(x: number, z: number, h: number, leaf = "#3f7a34") {
    this.cyl(0.14, h * 0.55, x, 0, z, "#6a4a2e");
    this.sph(h * 0.3, x, h * 0.7, z, leaf, undefined, 1.1);
  }
}

// ---------------- marks (static values; dynamic ones are rewritten in update()) ----------------
export const GRAY_MARKS: Record<SetId, Record<string, V3>> = {
  morgue: { table: [0, 0.86, 0], lamp: [0, 2.68, 0], hero: [0.6, 0, -0.9], assistant: [-0.6, 0, -0.95], drawer: [-2.5, 1.02, -4.0], drawerSide: [-1.55, 0, -2.7], door: [3.5, 0, -4.95] },
  office: { desk: [0.3, 0.78, -1.3], boss: [0.5, 0, -2.3], hero: [-1.2, 0, -0.1], door: [-3.95, 0, -1.5], lamp: [1.1, 1.2, -1.5] },
  desk: { desk: [0, 0.78, 0], idCard: [0, 0.78, 0.12], wallet: [0.45, 0.78, 0.3], letters: [-0.45, 0.78, 0.3], ringBox: [0.3, 0.78, -0.2], receipt: [0.45, 0.78, -0.16], bankLetter: [-0.25, 0.78, -0.12], typewriter: [-0.75, 0.78, -0.42], lamp: [0.95, 0.78, -0.5] },
  warroom: { mapTable: [0, 0.92, 0], sicily: [-0.15, 0.92, 0.2], greece: [0.75, 0.92, 0], envelope: [-0.3, 0.93, 0.65] },
  enemyhq: { mapTable: [0, 0.92, 0], sicily: [-0.15, 0.92, 0.2], wall: [0.6, 1.6, -3.35], general: [-1.0, 0, -0.9], spy: [0.9, 0, 0.5], wallSpy: [0.2, 0, -2.6], lamp: [0, 2.4, 0] },
  london: { street: [0, 0, 0], door: [0, 0.15, -4.45], hero: [-0.5, 0.15, -3.2], lamp: [1.8, 4.1, -2.6] },
  sea: { sub: [0, 0, 0], deck: [2, 1.42, 0], crew1: [1.2, 1.42, -0.4], crew2: [3.2, 1.42, -0.3], edge: [2.3, 1.42, 0.75], water: [3.5, 0, 4.5], splash: [2.3, 0, 2.4] },
  beach: { shore: [0, 0, -1.6], fisherman: [1.7, 0, -0.2], palm: [-2.6, 0, 1.4], spy: [-2.95, 0, 0.9], sea: [0, 0, -8] },
  spainoffice: { desk: [0, 0.78, -1.0], official: [-1.25, 0, -1.0], hero: [1.25, 0, -0.9], briefcase: [-0.45, 0.78, -1.0] },
  lab: { bench: [0, 0.95, -1.0], microscope: [0.1, 0.95, -1.05], hero: [-0.6, 0, -0.5], macro: [3.0, 0.96, -1.0] },
  park: { bench: [0, 0, -1.0], stranger: [-0.5, 0, -0.6], hero: [0.5, 0, -0.6] },
  greece: { street: [0, 0, 0], tank0: [-4, 0, 0], tank1: [-9, 0, 0], tank2: [-14, 0, 0], tankman: [-4, 2.0, 0] },
  sicily: { beach: [0, 0, 0], boat0: [-3.5, 0, -12], boat1: [0, 0, -13], boat2: [3.5, 0, -12], guard: [2.0, 0, 2.0] },
  cemetery: { grave: [0, 0, -1.0], headstone: [0, 0.55, -0.92], guard0: [-1.7, 0, -0.2], guard1: [-2.4, 0, -0.35], guard2: [-3.1, 0, -0.5], flowers: [0, 0, -0.75] },
};
const marksOf = (id: SetId) => Object.fromEntries(Object.entries(GRAY_MARKS[id]).map(([k, v]) => [k, [...v] as V3])) as Record<string, V3>;

// ---------------- map texture (war room / enemy HQ): 3 x 2 m table, u = (x + 1.5) / 3, v = (z + 1) / 2 ----------------
const mapDraw = (circle: boolean) => (g: CanvasRenderingContext2D, w: number, h: number) => {
  g.fillStyle = "#3d7fb0"; g.fillRect(0, 0, w, h);
  g.fillStyle = "#d9c08a"; g.strokeStyle = "#5a4a30"; g.lineWidth = 3;
  const poly = (pts: number[][]) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x * w, y * h) : g.moveTo(x * w, y * h))); g.closePath(); g.fill(); g.stroke(); };
  poly([[0, 0], [1, 0], [1, 0.22], [0.62, 0.25], [0.5, 0.18], [0.3, 0.3], [0.12, 0.28], [0, 0.3]]); // Europe
  poly([[0, 0.3], [0.12, 0.28], [0.2, 0.38], [0.16, 0.55], [0, 0.6]]); // Iberia
  poly([[0.38, 0.22], [0.45, 0.24], [0.52, 0.42], [0.56, 0.5], [0.52, 0.53], [0.47, 0.42], [0.4, 0.3]]); // Italy
  poly([[0.42, 0.57], [0.5, 0.56], [0.47, 0.64]]); // Sicily
  poly([[0.68, 0.22], [0.78, 0.25], [0.8, 0.42], [0.74, 0.55], [0.7, 0.42], [0.66, 0.3]]); // Greece
  poly([[0, 0.82], [0.3, 0.74], [0.55, 0.8], [1, 0.76], [1, 1], [0, 1]]); // Africa
  g.fillStyle = "#1c1420"; g.font = "bold 34px Arial"; g.textAlign = "center";
  g.fillText("SICILY", 0.45 * w, 0.7 * h); g.fillText("GREECE", 0.75 * w, 0.62 * h); g.fillText("SPAIN", 0.08 * w, 0.45 * h);
  if (circle) { g.strokeStyle = "#d42020"; g.lineWidth = 10; g.beginPath(); g.ellipse(0.46 * w, 0.6 * h, 70, 50, 0, 0, 7); g.stroke(); }
};

// ---------------- the sets ----------------
const morgue: SetBuilder = () => {
  const k = new Kit("morgue"), marks = marksOf("morgue");
  k.room(12, 5, 5, 4, "#4d6e73", "#7a9ea0", "#6d9294");
  k.box(1.6, 0.78, 0.5, 0, 0, 0, "#7f9399"); k.box(2.1, 0.08, 0.85, 0, 0.78, 0, "#b8c6ca"); // steel table
  k.box(0.03, 1.2, 0.03, 0, 2.8, 0, "#202a2e");
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.32, 24, 1, true), M("#2f4f55")); shade.position.set(0, 2.84, 0); k.g.add(shade);
  k.glow(0.12, 0, 2.7, 0, [3.2, 4.2, 4.2]);
  // fridge bank on the back wall
  k.box(4.2, 2.6, 0.9, -2.5, 0, -4.55, "#9fb3b5");
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) if (!(r === 1 && c === 2)) k.box(0.85, 0.6, 0.04, -4.05 + c * 1.05, 0.25 + r * 0.8, -4.08, "#c3d2d3");
  const tray = new THREE.Group(); k.g.add(tray);
  k.box(0.85, 0.12, 1.9, 0, -0.06, -0.95, "#aebfc2", 0, tray);
  k.box(0.9, 0.62, 0.05, 0, -0.32, 0.0, "#c3d2d3", 0, tray);
  k.sign([["DO NOT EAT", "#b01010"]], 0.6, 0.16, 0, 0.1, 0.03, "#f2efe2", { parent: tray });
  k.sign([["UNCLAIMED", "#1c1420"]], 0.26, 0.12, 0.25, 0.12, -0.15, "#e8dcb0", { parent: tray, flat: true });
  const mist = [0, 1, 2, 3, 4].map((i) => k.puff(0.25 + 0.05 * i, -0.3 + 0.15 * i, 0.15, -0.6 + 0.25 * i, 0.3, "#dff6ff", tray));
  k.box(1.2, 2.3, 0.08, 3.5, 0, -4.92, "#3e5559"); // door
  return {
    root: k.g, marks, env: { indoor: true, sky: ["#0b1f25", "#21454d"], fog: ["#183840", 10, 45] },
    update: (f, t, shot) => {
      const open = shot === 10 ? sm(t / 1.2) : shot === 11 ? 1 : 0;
      const z = -4.08 + 1.75 * open;
      tray.position.set(-2.5, 1.02, z);
      marks.drawer = [-2.5, 1.02, z - 0.95];
      mist.forEach((m, i) => { m.visible = shot === 10 || shot === 11; m.position.y = 0.15 + ((f * 0.01 + i * 0.2) % 0.6); });
    },
  };
};

const office: SetBuilder = () => {
  const k = new Kit("office");
  k.room(9, 4, 4, 3.2, "#6a4630", "#c08a55", "#b07a48");
  k.sign([["", "#000"]], 1.6, 1.2, -1.5, 1.7, -3.98, "#ffd9a0"); // window glow
  k.box(2.2, 0.06, 1.0, 0.3, 0.72, -1.3, "#5a341f"); k.box(2.1, 0.7, 0.06, 0.3, 0.02, -0.85, "#4a2a18");
  k.cyl(0.08, 0.4, 1.1, 0.78, -1.5, "#2f6a3a"); k.glow(0.08, 1.1, 1.2, -1.5, [5, 3.6, 2.0]);
  k.box(0.7, 1.1, 0.6, 0.5, 0, -2.95, "#3a2416"); // chair back
  k.box(1.6, 2.2, 0.45, 2.8, 0, -3.7, "#5a3822"); // bookshelf
  for (let r = 0; r < 4; r++) k.box(1.4, 0.35, 0.3, 2.8, 0.2 + r * 0.5, -3.55, ["#7a2a2a", "#2a4a6a", "#6a6a2a", "#3a5a3a"][r]);
  k.box(0.9, 2.1, 0.08, -3.95, 0, -1.5, "#3a2416", Math.PI / 2);
  return { root: k.g, marks: marksOf("office"), env: { indoor: true, sky: ["#2e2018", "#6e4a30"], fog: ["#4e3626", 12, 70] } };
};

const desk: SetBuilder = () => {
  const k = new Kit("desk"), marks = marksOf("desk");
  k.floor(10, 10, "#3a2618");
  k.box(2.6, 0.08, 1.6, 0, 0.7, 0, "#6b3f22"); k.box(2.4, 0.7, 1.4, 0, 0, 0, "#4a2a16");
  k.box(1.1, 0.005, 0.7, 0, 0.78, 0.05, "#2f5a40"); // blotter
  const [tx, , tz] = marks.typewriter;
  k.box(0.42, 0.12, 0.3, tx, 0.78, tz, "#2a2a2e"); k.cyl(0.03, 0.42, tx - 0.21, 0.92, tz - 0.05, "#1a1a1e");
  k.sign([["", "#000"]], 0.3, 0.2, tx, 0.98, tz - 0.1, "#f4f0e0", { ry: 0 });
  const [lx, , lz] = marks.lamp;
  k.cyl(0.12, 0.03, lx, 0.78, lz, "#b08a3a"); k.cyl(0.015, 0.45, lx, 0.81, lz, "#b08a3a"); k.cyl(0.18, 0.14, lx, 1.2, lz, "#2f6a3a", undefined, 0.08);
  k.glow(0.06, lx, 1.2, lz, [6, 4.4, 2.4]);
  // ID card + stamp
  const [ix, , iz] = marks.idCard;
  k.sign([["MAJOR W. MARTIN", "#1c1420"], ["ROYAL MARINES", "#7a1a1a"]], 0.2, 0.13, ix, 0.783, iz, "#efe6c8", { flat: true });
  const stampMark = k.sign([["APPROVED", "#c01818"]], 0.1, 0.04, ix + 0.04, 0.785, iz + 0.035, "#efe6c8", { flat: true });
  const stamp = new THREE.Group(); k.g.add(stamp);
  k.box(0.09, 0.04, 0.06, 0, 0, 0, "#3a1a10", 0, stamp); k.cyl(0.018, 0.1, 0, 0.04, 0, "#6a3a20", stamp); k.sph(0.035, 0, 0.15, 0, "#6a3a20", stamp);
  // wallet (PAM's photo is the cast card sliding in)
  const [wx, , wz] = marks.wallet;
  k.box(0.2, 0.025, 0.12, wx, 0.78, wz, "#5a3018");
  // love letters with heart seals
  const [ex, , ez] = marks.letters;
  for (const [dx, dz, r] of [[-0.06, 0, -0.15], [0.07, 0.02, 0.2]]) {
    const l = k.sign([["My darling", "#3a2a5a"]], 0.16, 0.11, ex + dx, 0.782 + 0.002 * dx, ez + dz, "#f6eedc", { flat: true });
    l.rotation.z = r; k.sph(0.018, ex + dx, 0.79, ez + dz + 0.03, "#c01830", undefined, 0.4);
  }
  // ring box + receipt
  const [rx, , rz] = marks.ringBox;
  k.box(0.07, 0.04, 0.07, rx, 0.78, rz, "#8a1020");
  const lid = new THREE.Group(); lid.position.set(rx, 0.82, rz - 0.035); k.g.add(lid);
  k.box(0.07, 0.025, 0.07, 0, 0, 0.035, "#9a1828", 0, lid);
  const ringGlint = k.glow(0.012, rx, 0.835, rz, [8, 8, 9]);
  const [cx, , cz] = marks.receipt;
  k.sign([["RECEIPT", "#1c1420"], ["1 DIAMOND RING", "#1c1420"]], 0.09, 0.14, cx, 0.782, cz, "#fbf8ee", { flat: true });
  // bank letter
  const bank = k.sign([["BANK", "#1c1420"], ["OVERDRAWN!", "#d01010"]], 0.2, 0.26, ...marks.bankLetter, "#f8f4e8", { flat: true });
  bank.position.y += 0.003;
  const steam = [0, 1, 2].map((i) => k.puff(0.03, marks.bankLetter[0] - 0.06 + 0.06 * i, 0.82, marks.bankLetter[2], 0.6));
  return {
    root: k.g, marks, env: { indoor: true, sky: ["#2a1a10", "#4a2a18"], fog: ["#3a2618", 20, 80] },
    update: (f, t, shot) => {
      // stamp: comes down onto the card on "Martin", lifts off again
      const hit = W(92), x = f - hit;
      const y = x < -10 ? 0.25 : x < 0 ? 0.25 * (-x / 10) ** 2 : x < 6 ? 0 : Math.min(0.25, (x - 6) * 0.03);
      stamp.position.set(ix + 0.04, 0.78 + (shot === 13 ? y : 0.25), iz + 0.035); stamp.visible = shot === 13;
      stampMark.visible = shot !== 13 || x >= 0;
      // ring box snaps shut on "ring"
      const snap = W(106);
      lid.rotation.x = shot === 16 ? -1.9 * (1 - sm((f - snap + 4) / 4)) : 0;
      ringGlint.visible = shot === 16 && f >= snap; ringGlint.scale.setScalar(f >= snap ? 1 + 3 * Math.max(0, 1 - (f - snap) / 10) : 1);
      // the angry letter shakes and steams
      const shake = shot === 17 ? 0.006 * Math.sin(f * 2.7) * (f > W(110) ? 1.6 : 0.5) : 0;
      bank.position.x = marks.bankLetter[0] + shake; bank.rotation.z = shake * 6;
      steam.forEach((m, i) => { m.visible = shot === 17; const u = ((t * 0.8 + i / 3) % 1); m.position.y = 0.8 + u * 0.15; m.scale.setScalar(0.6 + u * 1.5); (m.material as THREE.MeshBasicMaterial).opacity = 0.6 * (1 - u); });
    },
  };
};

const warroom: SetBuilder = () => {
  const k = new Kit("warroom");
  k.room(9, 4, 4, 3.2, "#6b4a34", "#a8865c");
  k.box(2.8, 0.88, 1.8, 0, 0, 0, "#4a3020");
  k.sign([["", "#000"]], 3, 2, 0, 0.9, 0, "#3d7fb0", { flat: true, draw: mapDraw(false) });
  const arrow = k.sign([["", "#000"]], 1.2, 0.5, 0.33, 0.903, 0.05, "rgba(0,0,0,0)", { flat: true, draw: (g, w, h) => {
    g.clearRect(0, 0, w, h); g.fillStyle = "#d42020"; g.beginPath();
    g.moveTo(0.02 * w, 0.62 * h); g.lineTo(0.75 * w, 0.42 * h); g.lineTo(0.72 * w, 0.2 * h); g.lineTo(0.98 * w, 0.45 * h); g.lineTo(0.76 * w, 0.75 * h); g.lineTo(0.76 * w, 0.58 * h); g.lineTo(0.03 * w, 0.78 * h); g.closePath(); g.fill();
  } });
  (arrow.material as THREE.MeshBasicMaterial).transparent = true;
  const pointer = new THREE.Group(); k.g.add(pointer);
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.015, 1.2, 8).rotateX(Math.PI / 2).translate(0, 0, 0.6), M("#d8c8a0")); stick.castShadow = true; pointer.add(stick);
  const env = new THREE.Group(); k.g.add(env);
  k.box(0.32, 0.012, 0.22, 0, 0, 0, "#c8b080", 0, env);
  k.sign([["TOP SECRET", "#c01818"]], 0.26, 0.08, 0, 0.014, 0.03, "#c8b080", { flat: true, parent: env });
  const flap = new THREE.Group(); flap.position.set(0, 0.013, -0.11); env.add(flap);
  k.box(0.32, 0.004, 0.12, 0, 0, -0.06, "#b89e6e", 0, flap);
  for (let i = 0; i < 3; i++) k.box(0.9, 0.6, 0.04, -2.5 + i * 2.2, 1.6, -3.98, "#e8dcc0");
  k.glow(0.1, 0, 2.6, 0, [5, 4, 2.6]);
  const marks = marksOf("warroom");
  return {
    root: k.g, marks, env: { indoor: true, sky: ["#2a1a10", "#5a3a22"], fog: ["#3a2618", 12, 60] },
    update: (f, t, shot) => {
      arrow.visible = shot === 19;
      pointer.visible = shot === 4;
      const tap = Math.max(0, Math.sin(t * 9)) * 0.06;
      pointer.position.set(marks.sicily[0] + 0.02, marks.sicily[1] + 0.02 + tap, marks.sicily[2] + 0.03);
      pointer.rotation.set(-0.5, 0.4, 0);
      env.position.set(...marks.envelope); env.visible = shot === 19;
      flap.rotation.x = -2.6 * sm(t / 0.8);
    },
  };
};

const enemyhq: SetBuilder = () => {
  const k = new Kit("enemyhq");
  k.room(9, 3.5, 4, 3.2, "#3a2422", "#6e2a22", "#5a221c");
  k.box(2.8, 0.88, 1.8, 0, 0, 0, "#2a1810");
  k.sign([["", "#000"]], 3, 2, 0, 0.9, 0, "#3d7fb0", { flat: true, draw: mapDraw(true) });
  k.box(1.6, 1.1, 0.06, 0.6, 1.05, -3.45, "#9a6a3a"); // pin board
  const pinned = k.sign([["BANK", "#1c1420"], ["OVERDRAWN!", "#d01010"]], 0.32, 0.4, 0.45, 1.6, -3.41, "#f8f4e8");
  const shiny = k.sign([["PERFECT", "#1c1420"], ["PLANS", "#1c1420"]], 0.22, 0.3, 0, 1.25, 0.25, "#ffffff");
  k.cyl(0.02, 0.9, 0, 2.6, 0, "#1a0a08"); k.glow(0.14, 0, 2.45, 0, [6, 2.2, 0.8]);
  k.glow(0.1, -3.5, 2.2, -3.2, [5, 1.8, 0.6]);
  const marks = marksOf("enemyhq");
  return {
    root: k.g, marks, env: { indoor: true, sky: ["#170705", "#36110b"], fog: ["#260c08", 8, 45] },
    update: (f, t, shot) => {
      pinned.visible = shot === 29 && f >= W(203) - 6;
      shiny.visible = shot === 28 && f < W(200) + 6;
      shiny.position.set(marks.spy[0] + 0.45, 1.25 + (f >= W(200) ? 0.08 * (f - W(200)) : 0), marks.spy[2] + 0.15);
    },
  };
};

const london: SetBuilder = () => {
  const k = new Kit("london");
  k.floor(60, 40, "#262b36");
  k.box(40, 0.15, 3, 0, 0, -3.5, "#454a56"); // pavement
  k.box(40, 8, 1, 0, 0, -5.5, "#5a3a32"); // facade
  for (let i = -6; i <= 6; i++) if (i !== 0) for (let r = 0; r < 2; r++) {
    const lit = (i * 7 + r * 3) % 4 === 0;
    const w = k.sign([["", "#000"]], 1.0, 1.4, i * 2.6, 2.4 + r * 3, -4.98, lit ? "#ffcc66" : "#1a2238");
    if (lit) (w.material as THREE.MeshBasicMaterial).color.setRGB(2.2, 2.2, 2.2);
  }
  k.box(1.2, 2.3, 0.1, 0, 0.15, -5.0, "#3a2a20");
  k.sign([["MORTUARY", "#f4f0e0"]], 1.6, 0.36, 0, 2.75, -4.97, "#1c2a3a");
  k.cyl(0.07, 3.9, 1.8, 0.15, -2.6, "#1c1c22"); k.box(0.36, 0.45, 0.36, 1.8, 3.95, -2.6, "#1c1c22"); k.glow(0.15, 1.8, 4.15, -2.6, [8, 6, 2]);
  const puddle = k.sign([["", "#000"]], 2.4, 1.4, 1.2, 0.002, -0.6, "#3a3a2a", { flat: true }); (puddle.material as THREE.MeshBasicMaterial).color.setRGB(1.6, 1.4, 0.7);
  const N = 500, rain = new THREE.InstancedMesh(new THREE.BoxGeometry(0.008, 0.45, 0.008), new THREE.MeshBasicMaterial({ color: "#9fb4e0", transparent: true, opacity: 0.55, depthWrite: false }), N);
  rain.layers.set(NOINK); rain.frustumCulled = false; k.g.add(rain);
  const seeds = Array.from({ length: N }, (_, i) => [((i * 7919) % 1000) / 1000, ((i * 104729) % 997) / 997, ((i * 1299709) % 991) / 991]);
  const m4 = new THREE.Matrix4();
  return {
    root: k.g, marks: marksOf("london"), env: { sky: ["#04081a", "#18264a"], fog: ["#18264a", 6, 55] },
    update: (f) => {
      seeds.forEach(([a, b, c], i) => { m4.makeTranslation(-6 + 12 * a, ((9 * b - f * 0.32) % 9 + 9) % 9, -4.5 + 12 * c); rain.setMatrixAt(i, m4); });
      rain.instanceMatrix.needsUpdate = true;
    },
  };
};

const sea: SetBuilder = () => {
  const k = new Kit("sea");
  const water = new THREE.Mesh(new THREE.PlaneGeometry(2000, 2000).rotateX(-Math.PI / 2), M("#0c2236")); water.receiveShadow = true; k.g.add(water);
  const sub = new THREE.Group(); k.g.add(sub);
  const hull = new THREE.Mesh(new THREE.CapsuleGeometry(1.4, 16, 8, 20).rotateZ(Math.PI / 2), M("#3a4048")); hull.position.y = -0.1; hull.scale.y = 0.85; hull.castShadow = hull.receiveShadow = true; sub.add(hull);
  k.box(14, 0.12, 1.6, 0, 1.3, 0, "#4a5058", 0, sub);
  k.box(3, 2.4, 1.5, -3, 1.3, 0, "#3a4048", 0, sub); k.cyl(0.05, 1.8, -3.6, 3.7, 0, "#2a3038", sub);
  for (let x = -6; x <= 6; x += 1.2) k.cyl(0.02, 0.6, x, 1.42, 0.78, "#2a3038", sub);
  const splash = [0, 1, 2, 3, 4, 5].map((i) => k.puff(0.25 + 0.08 * (i % 3), 0, 0, 0, 0.7, "#cfe2ff"));
  const foam = [0, 1, 2, 3].map((i) => k.puff(0.6, -4 + 3 * i, 0.05, 1.3, 0.35, "#a8c0e0"));
  const marks = marksOf("sea");
  return {
    root: k.g, marks, env: { sky: ["#01030a", "#0c1a34"], fog: ["#0c1a34", 30, 230] },
    update: (f, t, shot) => {
      const rise = shot === 21 ? -2.2 * (1 - sm(t / 2.2)) : 0;
      sub.position.y = rise + 0.05 * Math.sin(f / 22);
      foam.forEach((m, i) => { m.visible = shot === 21 && t > 0.6; m.scale.set(1.6, 0.25, 0.8); m.position.y = 0.05 + 0.05 * Math.sin(f / 7 + i); });
      const hit = W(12), x = (f - hit) / 30;
      splash.forEach((m, i) => {
        m.visible = shot === 3 && x >= 0 && x < 0.9;
        const a = (i / 6) * Math.PI * 2;
        m.position.set(marks.splash[0] + Math.cos(a) * 0.5 * x * 2, 1.4 * x * 2 - 3 * x * x * 2, marks.splash[2] + Math.sin(a) * 0.4 * x * 2);
      });
    },
  };
};

const beach: SetBuilder = () => {
  const k = new Kit("beach");
  const sand = k.box(80, 0.1, 40, 0, -0.1, 18, "#e6c48a"); sand.position.z = 18;
  const water = new THREE.Mesh(new THREE.PlaneGeometry(2000, 1000).rotateX(-Math.PI / 2).translate(0, -0.03, -502), M("#2a6f8f")); water.receiveShadow = true; k.g.add(water);
  const foam = k.puff(1, 0, 0, -1.9, 0.6, "#f4f0e8"); foam.scale.set(20, 0.06, 0.6);
  // palm
  for (let i = 0; i < 7; i++) k.cyl(0.13 - i * 0.008, 0.62, -2.6 + i * 0.07, i * 0.6, 1.4 + i * 0.02, "#8a6a40");
  for (let i = 0; i < 6; i++) { const lf = k.box(2.0, 0.05, 0.4, -2.1 + 0.9 * Math.cos(i), 4.2, 1.5 + 0.9 * Math.sin(i), "#3f8a3a", i); lf.rotation.z = -0.35; }
  k.box(30, 6, 10, -30, -0.5, -60, "#8a7a6a"); k.box(20, 4, 10, 25, -0.5, -70, "#7a6e66"); // headlands
  k.box(0.9, 0.4, 2.2, 3.2, 0, -0.4, "#4a6a8a", 0.4); // fishing boat
  return {
    root: k.g, marks: marksOf("beach"), env: { sky: ["#5a5ea4", "#ffb27a"], fog: ["#f0a982", 35, 320] },
    update: (f) => { foam.position.z = -1.9 + 0.35 * Math.sin(f / 18); },
  };
};

const spainoffice: SetBuilder = () => {
  const k = new Kit("spainoffice"), marks = marksOf("spainoffice");
  k.room(9, 3.5, 4, 3.4, "#b5523a", "#e8d8b0", "#dccaa0");
  k.box(2.0, 0.06, 1.0, 0, 0.72, -1.0, "#6a3a20"); k.box(1.9, 0.72, 0.06, 0, 0, -0.55, "#5a2e18");
  k.sign([["", "#000"]], 1.2, 1.8, 0, 1.0, -3.48, "#ffe6b0"); // arched window glow
  k.box(0.5, 2.6, 0.2, -2.6, 0, -3.3, "#7a3a24"); k.box(0.5, 2.6, 0.2, 2.6, 0, -3.3, "#7a3a24"); // pilasters
  const bc = new THREE.Group(); k.g.add(bc);
  k.box(0.45, 0.32, 0.12, 0, 0, 0, "#6a3a1a", 0, bc); k.box(0.12, 0.05, 0.03, 0, 0.32, 0, "#3a2010", 0, bc);
  return {
    root: k.g, marks, env: { indoor: true, sky: ["#4a3020", "#a07850"], fog: ["#6a4a30", 12, 70] },
    update: (f, t, shot) => {
      const u = shot === 25 ? sm((t - 0.3) / 1.6) : 0;
      const x = -0.45 + 0.9 * u;
      bc.position.set(x, 0.78, -1.0); bc.rotation.y = Math.PI / 2;
      marks.briefcase = [x, 0.78, -1.0];
    },
  };
};

const lab: SetBuilder = () => {
  const k = new Kit("lab");
  k.room(10, 3.5, 4, 3.2, "#9aa5a8", "#dfe6e3", "#cfd8d5");
  k.box(2.4, 0.9, 0.9, 0, 0, -1.0, "#7a8a8e"); k.box(2.5, 0.05, 1.0, 0, 0.9, -1.0, "#e8e8e0");
  const [mx, my, mz] = GRAY_MARKS.lab.microscope;
  k.box(0.22, 0.04, 0.26, mx, my, mz, "#b08a3a"); k.cyl(0.025, 0.32, mx, my + 0.04, mz - 0.08, "#b08a3a");
  const tube = k.cyl(0.035, 0.26, mx, my + 0.22, mz - 0.02, "#c9a24a"); tube.rotation.x = 0.35;
  k.box(0.14, 0.02, 0.14, mx, my + 0.14, mz + 0.02, "#2a2a2a");
  for (let i = 0; i < 4; i++) k.cyl(0.04, 0.18 + 0.05 * i, -0.9 + 0.12 * i, 0.95, -1.2, "#9fd0d8");
  k.glow(0.05, 0.9, 1.3, -1.25, [5, 3.8, 2.2]); k.cyl(0.01, 0.35, 0.9, 0.95, -1.25, "#3a3a3a");
  // side table for the microscope POV: paper with a fold crease opened and refolded
  k.box(1.0, 0.95, 0.8, 3.0, 0, -1.0, "#7a8a8e");
  k.sign([["", "#000"]], 0.7, 0.5, 3.0, 0.958, -1.0, "#f2ead6", { flat: true, draw: (g, w, h) => {
    g.strokeStyle = "rgba(90,70,40,0.25)"; g.lineWidth = 2;
    for (let y = 20; y < h; y += 26) { g.beginPath(); g.moveTo(10, y); g.lineTo(w - 10, y); g.stroke(); }
    g.strokeStyle = "#7a6a50"; g.lineWidth = 8; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2 + 6, h); g.stroke();
    g.strokeStyle = "#a08a68"; g.lineWidth = 4; g.beginPath(); g.moveTo(w / 2 + 22, 0); g.lineTo(w / 2 + 30, h); g.stroke();
    g.fillStyle = "#d04040"; g.font = "bold 40px Arial"; g.fillText("OPENED", w / 2 + 40, h * 0.3); g.fillText("REFOLDED", w / 2 + 40, h * 0.75);
  } });
  return { root: k.g, marks: marksOf("lab"), env: { indoor: true, sky: ["#c8d4d8", "#eef2f0"], fog: ["#d8dedc", 12, 90] } };
};

const park: SetBuilder = () => {
  const k = new Kit("park");
  k.floor(200, 200, "#5e9a3e");
  k.box(60, 0.01, 2.0, 0, 0, 1.4, "#d8c8a0");
  k.box(1.8, 0.06, 0.45, 0, 0.42, -1.0, "#8a5a30"); k.box(1.8, 0.4, 0.06, 0, 0.55, -1.22, "#8a5a30");
  for (const x of [-0.8, 0.8]) k.box(0.06, 0.42, 0.4, x, 0, -1.0, "#2a2a2a");
  for (const [x, z, h] of [[-4, -4, 5], [3.5, -5, 6], [-8, -9, 7], [7, -10, 6], [0, -14, 8], [-12, -3, 6], [10, -3, 5]]) k.tree(x, z, h);
  k.cyl(0.25, 0.9, 2.0, 0, -0.8, "#3a4a3a"); // bin
  return { root: k.g, marks: marksOf("park"), env: { sky: ["#3e7fd2", "#b8d0ec"], fog: ["#b8d0ec", 25, 300] } };
};

const greece: SetBuilder = () => {
  const k = new Kit("greece"), marks = marksOf("greece");
  k.floor(200, 200, "#e8dcc4");
  for (const s of [-1, 1]) for (let i = -5; i <= 5; i++) {
    const h = 3 + ((i * 7 + s * 3 + 20) % 3), x = i * 5 + s, z = s * 6 + ((i * 5) % 3) * s;
    k.box(4, h, 4, x, 0, z, "#f4f1ea");
    if ((i + s) % 3 === 0) k.sph(1.4, x, h, z, "#2a5fbf", undefined, 0.9);
    k.box(0.9, 1.6, 0.05, x, 0, z - s * 2.02, "#2a5fbf");
  }
  k.box(400, 0.1, 200, 0, -0.5, -130, "#2a6fc0");
  const tanks = [0, 1, 2].map(() => {
    const g = new THREE.Group(); k.g.add(g);
    k.box(3.0, 0.9, 1.8, 0, 0.1, 0, "#6f747a", 0, g); k.box(3.2, 0.4, 2.0, 0, 0, 0, "#3a3e44", 0, g);
    k.box(1.4, 0.6, 1.2, -0.2, 1.0, 0, "#7a8088", 0, g);
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.8, 10).rotateZ(Math.PI / 2).translate(1.3, 1.3, 0), M("#5a5e66")); b.castShadow = true; g.add(b);
    return g;
  });
  return {
    root: k.g, marks, env: { sky: ["#1450c8", "#9cc6f0"], fog: ["#a8cef2", 40, 420] },
    update: (f, t, shot) => {
      const x0 = shot === 32 ? -5 + 2.5 * t : -5;
      tanks.forEach((g, i) => { const x = x0 - 5 * i; g.position.set(x, 0.02 * Math.sin(f * 1.3 + i), 0); marks["tank" + i] = [x, 0, 0]; });
      marks.tankman = [x0 - 0.2, 1.6, 0];
    },
  };
};

const sicily: SetBuilder = () => {
  const k = new Kit("sicily"), marks = marksOf("sicily");
  const sand = k.box(80, 0.1, 30, 0, -0.1, 12, "#e0b070"); sand.position.z = 12;
  const water = new THREE.Mesh(new THREE.PlaneGeometry(2000, 1000).rotateX(-Math.PI / 2).translate(0, -0.03, -503), M("#2f7fa0")); water.receiveShadow = true; k.g.add(water);
  k.box(1.6, 0.6, 1.0, 3.2, 0, 2.4, "#a89060"); k.cyl(0.05, 2.4, 2.6, 0, 2.9, "#5a4030"); // sandbags + post
  k.box(40, 8, 10, 0, -0.5, 28, "#9a8a5a"); // hills behind
  const boats = [0, 1, 2].map(() => {
    const g = new THREE.Group(); k.g.add(g);
    k.box(1.8, 0.8, 3.2, 0, -0.3, 0, "#5a6a5a", 0, g); k.box(1.8, 0.9, 0.1, 0, -0.3, 1.6, "#4a5a4a", 0, g);
    return g;
  });
  return {
    root: k.g, marks, env: { sky: ["#6a4f8c", "#ffd08a"], fog: ["#efb489", 50, 380] },
    update: (f, t, shot) => {
      const u = shot === 33 ? sm(t / 1.8) : 1;
      boats.forEach((g, i) => {
        const z = -12 - (i === 1 ? 1 : 0) + 9 * u, x = [-3.5, 0, 3.5][i];
        g.position.set(x, 0.04 * Math.sin(f / 9 + i), z); marks["boat" + i] = [x, 0, z];
      });
    },
  };
};

const cemetery: SetBuilder = () => {
  const k = new Kit("cemetery");
  k.floor(200, 200, "#4f7a3a");
  for (let r = 0; r < 4; r++) for (let c = -4; c <= 4; c++) if (!(r === 0 && c === 0)) k.box(0.55, 0.75, 0.14, c * 1.6 + (r % 2) * 0.5, 0, -1.0 - r * 2.2, "#9a9a98");
  k.box(0.75, 1.0, 0.16, 0, 0, -1.0, "#b0aea8");
  k.sign([["WILLIAM", "#2a2a2a"], ["MARTIN", "#2a2a2a"], ["1943", "#2a2a2a"]], 0.6, 0.6, 0, 0.55, -0.915, "#c8c4ba");
  for (let i = 0; i < 7; i++) k.sph(0.05, -0.18 + i * 0.06, 0.05, -0.78 + 0.03 * (i % 2), ["#d03030", "#f0c030", "#ffffff"][i % 3]);
  for (const [x, z] of [[-6, -6], [5, -8], [-9, -12], [9, -4], [2, -14]]) { k.cyl(0.12, 1, x, 0, z, "#4a3a2a"); const c = new THREE.Mesh(new THREE.ConeGeometry(0.7, 5, 12).translate(0, 3.5, 0), M("#2a4a2a")); c.position.set(x, 0, z); c.castShadow = true; k.g.add(c); }
  k.box(40, 1.0, 0.4, 0, 0, -12, "#c8b8a0"); // low wall
  return { root: k.g, marks: marksOf("cemetery"), env: { sky: ["#563a7c", "#ff9a6a"], fog: ["#f08c6c", 30, 300] } };
};

export const GRAYBOX: Record<SetId, SetBuilder> = {
  morgue, office, desk, warroom, enemyhq, london, sea, beach, spainoffice, lab, park, greece, sicily, cemetery,
};
export const graybox = (id: SetId): SetBuilder => GRAYBOX[id];
export type { SetBuild };
