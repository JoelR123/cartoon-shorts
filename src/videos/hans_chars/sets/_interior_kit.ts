// Interior-sets kit (INTERIOR SETS agent): shared materials, geometry helpers, HD Canvas2D painters and props for the
// seven interior sets (morgue, office, desk, warroom, enemyhq, spainoffice, lab).
//
// Conventions
//  - metres, Y up, floor y = 0; every set is built around the origin.
//  - World materials are two-tone Lambert / Phong (bridge shade.ts `twoTone`): only directional light 0 (+ its
//    shadow map) shades them, so practical lamps are drawn as HDR glow materials (bloom) + additive light cones /
//    pools, and their positions are published as set marks ("lamp*") + root.userData.practicals for the lights agent.
//  - Room shells (walls, floor, ceiling) never cast shadows (a key light from outside would otherwise be blocked);
//    they only receive. Props cast and receive.
//  - Printed things (labels, maps, letters) use `printed()`: two-tone + a little self-light from the same map, so the
//    text stays readable in shade.
//  - Glows, light cones, pools, mist and other soft cards are on the NOINK layer (no world ink outline).
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { ctex, rng, jit } from "../paint";
import { twoTone } from "../shade";
import { plTone } from "./cobra_kit"; // COBRA: interior materials also take the practical (point) lights
import { NOINK } from "../ink";
import type { V3 } from "../contract";

export { NOINK, ctex, rng, jit };
export const TAU = Math.PI * 2;
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
type G = CanvasRenderingContext2D;
type R = () => number;
export const U = (r: R, a: number, b: number) => a + (b - a) * r();
export const pick = <T,>(r: R, a: T[]) => a[Math.floor(r() * a.length) % a.length];

// ------------------------------------------------------------------------------------------------ materials
const MATS = new Map<string, THREE.Material>();
const cached = <T extends THREE.Material>(key: string, make: () => T): T => {
  let m = MATS.get(key) as T | undefined;
  if (!m) { m = make(); MATS.set(key, m); }
  return m;
};
/** two-tone Lambert (cached by key) */
export const lam = (key: string, p: THREE.MeshLambertMaterialParameters = {}) => cached("L" + key, () => plTone(new THREE.MeshLambertMaterial(p)));
/** flat colour two-tone Lambert */
export const col = (hex: string, side: THREE.Side = THREE.FrontSide) => lam("c" + hex + side, { color: hex, side });
/** two-tone Phong (keeps a soft painted highlight): metals, glazes, leather, lacquer */
export const phong = (key: string, p: THREE.MeshPhongMaterialParameters) => cached("P" + key, () => plTone(new THREE.MeshPhongMaterial(p)));
export const metal = (hex: string, shin = 40, spec = "#d8d8d8") => phong(`m${hex}_${shin}_${spec}`, { color: hex, specular: spec, shininess: shin });
export const brass = () => metal("#c9973e", 60, "#ffe6a8");
export const chrome = () => metal("#aab3bd", 80, "#ffffff");
/** printed surface: albedo map + a little self light from the same map, so text never sinks in shade */
export const printed = (key: string, map: THREE.Texture, glow = 0.28, side: THREE.Side = THREE.FrontSide) =>
  cached("T" + key, () => plTone(new THREE.MeshLambertMaterial({ map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: glow, side })));
/** HDR glow (bulbs, lit shades, dials): unlit, value k > 1 blooms */
export const glowMat = (hex: string, k = 4) => cached(`g${hex}_${k}`, () => new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k) }));
/** glass: soft Phong, see-through */
export const glass = (hex = "#bfe3e0", op = 0.45) => cached(`gl${hex}${op}`, () => {
  const m = plTone(new THREE.MeshPhongMaterial({ color: hex, specular: "#ffffff", shininess: 90, transparent: true, opacity: op }), 0.5);
  return m;
});
/** additive soft material (light cones, pools, mist) */
const addMat = (key: string, map: THREE.Texture, hex: string, k: number) => cached("A" + key + hex + k, () =>
  new THREE.MeshBasicMaterial({ map, color: new THREE.Color(hex).multiplyScalar(k), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));

/** put an object (and children) on the NOINK layer */
export const noInk = (o: THREE.Object3D) => { o.traverse((c) => c.layers.set(NOINK)); return o; };

// ------------------------------------------------------------------------------------------------ geometry
export const T = (x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s: number | V3 = 1) =>
  new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, "YXZ")), typeof s === "number" ? V(s, s, s) : V(...s));

/** box-project uvs from positions (per-face normals): world-scale texture, `tile` metres per repeat */
export const boxMap = (g: THREE.BufferGeometry, tile: number, tv = tile) => {
  const p = g.getAttribute("position"), n = g.getAttribute("normal");
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), nx = n.getX(i), ny = n.getY(i), nz = n.getZ(i);
    const ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz);
    let u: number, w: number;
    if (ay >= ax && ay >= az) { u = x; w = ny > 0 ? -z : z; }
    else if (ax >= az) { u = nx > 0 ? -z : z; w = y; }
    else { u = nz > 0 ? x : -x; w = y; }
    uv[i * 2] = u / tile; uv[i * 2 + 1] = w / tv;
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return g;
};
/** centred box */
export const box = (w: number, h: number, d: number, tile = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (tile) boxMap(g, tile); return g; };
/** box from min to max corner (world-scale uv when tile > 0) */
export const boxAt = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => {
  const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  if (tile) boxMap(g, tile);
  return g;
};
/** rounded box (smooth corners), centred */
export const rbox = (w: number, h: number, d: number, r: number, seg = 3) => new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2, h / 2, d / 2) * 0.999);
/** plane facing +z, w x h, uv scaled to tiles (u metres per repeat, v metres per repeat; 0 = one image) */
export const plane = (w: number, h: number, ut = 0, vt = ut) => {
  const g = new THREE.PlaneGeometry(w, h);
  if (ut) { const uv = g.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / ut, uv.getY(i) * h / vt); }
  return g;
};
/** horizontal plane facing up */
export const flat = (w: number, d: number, ut = 0, vt = ut) => plane(w, d, ut, vt).rotateX(-Math.PI / 2);
export const cyl = (rt: number, rb: number, h: number, seg = 16, open = false) => new THREE.CylinderGeometry(rt, rb, h, seg, 1, open).translate(0, h / 2, 0);
export const sph = (r: number, ws = 16, hs = 12) => new THREE.SphereGeometry(r, ws, hs);
export const lathe = (pts: [number, number][], seg = 24) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
export const torus = (r: number, t: number, rs = 8, ts = 24, arc = TAU) => new THREE.TorusGeometry(r, t, rs, ts, arc);
/** tube from a to b (cylinder) */
export const rod = (a: THREE.Vector3, b: THREE.Vector3, r: number, seg = 10) => {
  const g = new THREE.CylinderGeometry(r, r, a.distanceTo(b), seg, 1);
  g.applyMatrix4(new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()), V(1, 1, 1)));
  return g;
};
/** extruded 2D shape (in the xy plane, extruded along +z by depth) */
export const extrude = (shape: THREE.Shape, depth: number, bevel = 0, curveSegments = 12) =>
  new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments });
export const heartShape = (s: number) => {
  const h = new THREE.Shape();
  h.moveTo(0, -0.9 * s);
  h.bezierCurveTo(-0.3 * s, -0.6 * s, -1.0 * s, -0.2 * s, -1.0 * s, 0.25 * s);
  h.bezierCurveTo(-1.0 * s, 0.75 * s, -0.4 * s, 0.95 * s, 0, 0.5 * s);
  h.bezierCurveTo(0.4 * s, 0.95 * s, 1.0 * s, 0.75 * s, 1.0 * s, 0.25 * s);
  h.bezierCurveTo(1.0 * s, -0.2 * s, 0.3 * s, -0.6 * s, 0, -0.9 * s);
  return h;
};

const normGeo = (g: THREE.BufferGeometry) => {
  const s = g.index ? g.toNonIndexed() : g;
  const o = new THREE.BufferGeometry();
  const cp = (a: THREE.BufferAttribute | THREE.InterleavedBufferAttribute) => {
    const out = new Float32Array(a.count * a.itemSize);
    for (let i = 0; i < a.count; i++) for (let k = 0; k < a.itemSize; k++) out[i * a.itemSize + k] = a.getComponent(i, k);
    return new THREE.BufferAttribute(out, a.itemSize);
  };
  o.setAttribute("position", cp(s.getAttribute("position")));
  if (s.getAttribute("normal")) o.setAttribute("normal", cp(s.getAttribute("normal"))); else o.computeVertexNormals();
  o.setAttribute("uv", s.getAttribute("uv") ? cp(s.getAttribute("uv")) : new THREE.BufferAttribute(new Float32Array(s.getAttribute("position").count * 2), 2));
  return o;
};

/** collects static pieces by material and merges them into one mesh per material */
export class Batch {
  private g = new Map<THREE.Material, THREE.BufferGeometry[]>();
  add(geo: THREE.BufferGeometry, mat: THREE.Material, m?: THREE.Matrix4) {
    const x = normGeo(geo);
    if (m) x.applyMatrix4(m);
    const l = this.g.get(mat);
    if (l) l.push(x); else this.g.set(mat, [x]);
    return this;
  }
  /** add with a parent transform M and an optional local transform */
  at(M: THREE.Matrix4, geo: THREE.BufferGeometry, mat: THREE.Material, local?: THREE.Matrix4) {
    return this.add(geo, mat, local ? M.clone().multiply(local) : M);
  }
  build(parent: THREE.Object3D, cast = true, name = "") {
    for (const [mat, list] of this.g) {
      const mesh = new THREE.Mesh(mergeGeometries(list, false), mat);
      mesh.castShadow = cast; mesh.receiveShadow = true; mesh.name = name;
      parent.add(mesh);
    }
    this.g.clear();
    return parent;
  }
}
/** single mesh helper */
export const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material, m?: THREE.Matrix4, name = "") => {
  const o = new THREE.Mesh(geo, mat);
  if (m) m.decompose(o.position, o.quaternion, o.scale);
  o.castShadow = true; o.receiveShadow = true; o.name = name;
  return o;
};
/** an animatable group at a position (pivot) */
export const grp = (name: string, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.name = name; g.position.set(x, y, z); g.rotation.y = ry; return g; };
/** build a Batch straight into a group (for animatable multi-material props) */
export const batchInto = (g: THREE.Object3D, fill: (b: Batch) => void, cast = true) => { const b = new Batch(); fill(b); b.build(g, cast); return g; };

// ------------------------------------------------------------------------------------------------ painting helpers
const wrapXY = (W: number, H: number, x: number, y: number, rad: number, fn: (x: number, y: number) => void) => {
  for (const ox of [0, -W, W]) for (const oy of [0, -H, H]) {
    const X = x + ox, Y = y + oy;
    if (X + rad > 0 && X - rad < W && Y + rad > 0 && Y - rad < H) fn(X, Y);
  }
};
export const blotch = (g: G, x: number, y: number, rad: number, sx: number, rgb: string, a: number) => {
  g.save(); g.translate(x, y); g.scale(sx, 1);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, rad);
  gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(-rad, -rad, rad * 2, rad * 2);
  g.restore();
};
export const rr = (g: G, x: number, y: number, w: number, h: number, k: number) => {
  k = Math.max(0, Math.min(k, w / 2, h / 2));
  g.beginPath(); g.moveTo(x + k, y);
  g.arcTo(x + w, y, x + w, y + h, k); g.arcTo(x + w, y + h, x, y + h, k);
  g.arcTo(x, y + h, x, y, k); g.arcTo(x, y, x + w, y, k); g.closePath();
};
/** fit text into maxW (shrinks the font), centred / left / right */
export const text = (g: G, s: string, x: number, y: number, size: number, font: string, color: string, align: CanvasTextAlign = "center", maxW = 1e9, weight = "") => {
  let sz = size;
  g.font = `${weight} ${sz}px ${font}`;
  while (g.measureText(s).width > maxW && sz > 6) { sz *= 0.94; g.font = `${weight} ${sz}px ${font}`; }
  g.fillStyle = color; g.textAlign = align; g.textBaseline = "middle";
  g.fillText(s, x, y);
  return sz;
};
export const FONT = {
  serif: "Georgia, 'Times New Roman', serif",
  type: "'Courier New', Courier, monospace",
  bold: "'Arial Black', Impact, 'Segoe UI', sans-serif",
  sans: "Arial, 'Segoe UI', sans-serif",
  hand: "'Segoe Script', 'Lucida Handwriting', 'Ink Free', cursive",
  stencil: "Impact, 'Arial Black', sans-serif",
};
/** rubber-stamp text: rotated, slightly broken ink, double border */
export const stampText = (g: G, s: string, x: number, y: number, size: number, color: string, rot = -0.12, box = true, r?: R) => {
  g.save(); g.translate(x, y); g.rotate(rot);
  g.font = `${size}px ${FONT.stencil}`;
  const w = g.measureText(s).width;
  g.globalAlpha = 0.9;
  if (box) {
    g.strokeStyle = color; g.lineWidth = size * 0.09; g.strokeRect(-w / 2 - size * 0.3, -size * 0.72, w + size * 0.6, size * 1.44);
    g.lineWidth = size * 0.035; g.strokeRect(-w / 2 - size * 0.42, -size * 0.84, w + size * 0.84, size * 1.68);
  }
  g.fillStyle = color; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, 0, size * 0.04);
  if (r) { // worn specks
    g.globalCompositeOperation = "destination-out";
    for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(0,0,0,${U(r, 0.2, 0.7)})`; g.beginPath(); g.arc(U(r, -w / 2 - size * 0.4, w / 2 + size * 0.4), U(r, -size * 0.8, size * 0.8), U(r, 0.6, 2.4) * size / 40, 0, TAU); g.fill(); }
    g.globalCompositeOperation = "source-over";
  }
  g.restore();
};
/** paper base: warm off-white with soft fibre mottling */
export const paperBase = (g: G, W: number, H: number, r: R, base = "#f3ead6", fibres = true) => {
  g.fillStyle = base; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 12; i++) blotch(g, U(r, 0, W), U(r, 0, H), U(r, W * 0.1, W * 0.4), 1.4, r() < 0.5 ? "190,165,120" : "255,255,245", U(r, 0.04, 0.09));
  if (fibres) {
    g.lineCap = "round";
    const n = Math.round((W * H) / 900);
    for (let i = 0; i < n; i++) {
      const x = U(r, 0, W), y = U(r, 0, H), a = U(r, 0, TAU), l = U(r, 2, 9) * W / 1024;
      g.strokeStyle = r() < 0.5 ? "rgba(150,125,90,0.10)" : "rgba(255,255,255,0.18)"; g.lineWidth = Math.max(0.6, W / 1500);
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
    }
  }
};
/** lines of typed / written text (fake words) */
export const textLines = (g: G, r: R, x: number, y: number, w: number, lines: number, lh: number, size: number, font: string, color: string, words?: string[]) => {
  const pool = words ?? ["the", "of", "and", "to", "his", "on", "with", "Sir", "regard", "report", "dear", "as", "per", "under", "matter", "London", "1943", "kindly", "be", "advised", "our", "that", "it", "is", "not", "further", "will", "must", "sent", "now"];
  g.fillStyle = color; g.textAlign = "left"; g.textBaseline = "middle"; g.font = `${size}px ${font}`;
  for (let l = 0; l < lines; l++) {
    let cx = x, s = "";
    const lw = l === lines - 1 ? w * U(r, 0.3, 0.7) : w * U(r, 0.85, 1);
    while (true) { const wd = pick(r, pool) + " "; if (g.measureText(s + wd).width > lw) break; s += wd; }
    g.fillText(s.trim(), cx, y + l * lh);
    cx += 0;
  }
};
/** clamp-wrapped canvas texture (props, labels) */
export const ptex = (key: string, w: number, h: number, draw: (g: G, r: R) => void) => {
  const t = ctex(key, w, h, draw);
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.anisotropy = 16;
  return t;
};

// ------------------------------------------------------------------------------------------------ surface painters
/** glazed wall / floor tiles, 1024 px tile (seamless). tw x th = tile size in px; stagger for subway bond */
export const tilesTex = (key: string, o: { cols: string[]; grout: string; tw: number; th: number; stagger?: boolean; gloss?: number; S?: number }) =>
  ctex("tiles" + key, o.S ?? 1024, o.S ?? 1024, (g, r) => {
    const S = o.S ?? 1024, J = Math.max(3, Math.round(o.tw * 0.045));
    g.fillStyle = o.grout; g.fillRect(0, 0, S, S);
    for (let row = 0; row < S / o.th; row++) {
      const off = o.stagger && row % 2 ? o.tw / 2 : 0;
      for (let i = -1; i < S / o.tw + 1; i++) {
        const x = i * o.tw + off, y = row * o.th, c = jit(r, pick(r, o.cols), 0.05, 2, 0.08);
        const gl = o.gloss ?? 0.22, chip = r() < 0.05;
        for (const ox of [0, -S, S]) {
          const X = x + ox + J / 2, Y = y + J / 2, w = o.tw - J, h = o.th - J;
          if (X > S || X + w < 0) continue;
          rr(g, X, Y, w, h, J * 0.8); g.fillStyle = c; g.fill();
          const gr = g.createLinearGradient(X, Y, X, Y + h);
          gr.addColorStop(0, `rgba(255,255,255,${gl})`); gr.addColorStop(0.25, "rgba(255,255,255,0)"); gr.addColorStop(1, "rgba(40,50,60,0.10)");
          g.fillStyle = gr; g.fillRect(X, Y, w, h);
          g.fillStyle = `rgba(255,255,255,${gl * 1.3})`; g.fillRect(X + w * 0.1, Y + h * 0.12, w * 0.22, Math.max(2, h * 0.05)); // glaze glint
          if (chip) { g.fillStyle = "rgba(60,60,60,0.25)"; g.beginPath(); g.arc(X + w * 0.9, Y + h * 0.85, J * 0.9, 0, TAU); g.fill(); }
        }
      }
    }
    for (let i = 0; i < 10; i++) wrapXY(S, S, U(r, 0, S), U(r, 0, S), 200, (x, y) => blotch(g, x, y, U(r, 60, 180), 1.3, "90,80,60", 0.06));
  });

/** two-colour checker floor (linoleum / tiles), n tiles per 1024 */
export const checkerTex = (key: string, a: string, b: string, n = 8, grout = "rgba(30,30,30,0.35)") => ctex("chk" + key, 1024, 1024, (g, r) => {
  const S = 1024, t = S / n;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    g.fillStyle = jit(r, (x + y) % 2 ? a : b, 0.04, 2, 0.06); g.fillRect(x * t, y * t, t, t);
    g.fillStyle = "rgba(255,255,255,0.08)"; g.fillRect(x * t + 3, y * t + 3, t - 6, 4);
  }
  g.strokeStyle = grout; g.lineWidth = 2.5;
  for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * t, 0); g.lineTo(i * t, S); g.moveTo(0, i * t); g.lineTo(S, i * t); g.stroke(); }
  for (let i = 0; i < 16; i++) wrapXY(S, S, U(r, 0, S), U(r, 0, S), 260, (x, y) => blotch(g, x, y, U(r, 80, 240), 1.5, r() < 0.6 ? "70,60,50" : "255,255,255", U(r, 0.04, 0.09)));
  for (let i = 0; i < 40; i++) { g.strokeStyle = "rgba(60,50,40,0.12)"; g.lineWidth = 1.5; const x = U(r, 0, S), y = U(r, 0, S); g.beginPath(); g.moveTo(x, y); g.lineTo(x + U(r, -40, 40), y + U(r, -8, 8)); g.stroke(); }
});

/** soft long wood-grain stroke (seamless in x) */
const grain = (g: G, r: R, W: number, x: number, y: number, len: number, amp: number, lw: number, colr: string) => {
  const n = Math.max(2, Math.round(len / 160));
  const dy = Array.from({ length: n + 1 }, () => (r() - 0.5) * 2 * amp);
  for (const ox of [0, -W, W]) {
    const xx = x + ox;
    if (xx > W || xx + len < 0) continue;
    g.strokeStyle = colr; g.lineWidth = lw; g.lineCap = "round";
    g.beginPath(); g.moveTo(xx, y + dy[0]);
    for (let i = 1; i <= n; i++) { const x1 = xx + (len * i) / n; g.quadraticCurveTo(x1 - len / n / 2, y + (dy[i - 1] + dy[i]) / 2, x1, y + dy[i]); }
    g.stroke();
  }
};
/** wood: 1024 px tile, grain along x. planks > 0 = boards of that many px with dark seams (floors), else furniture */
export const woodTex = (key: string, base: string, o: { planks?: number; grainK?: number; seam?: string } = {}) => ctex("wood" + key, 1024, 1024, (g, r) => {
  const S = 1024, P = o.planks ?? 0, k = o.grainK ?? 1;
  const rows = P ? S / P : 1, RH = P || S;
  for (let i = 0; i < rows; i++) {
    const y = i * RH;
    g.save(); g.beginPath(); g.rect(0, y, S, RH); g.clip();
    g.fillStyle = P ? jit(r, base, 0.08, 3, 0.1) : base; g.fillRect(0, y, S, RH);
    for (let j = 0; j < 6; j++) { const x = U(r, 0, S), rad = U(r, 100, 260); for (const ox of [0, -S, S]) blotch(g, x + ox, y + U(r, 0, RH), rad, 3, r() < 0.5 ? "255,230,190" : "70,35,15", 0.1); }
    const nG = Math.round((RH / 14) * k);
    for (let j = 0; j < nG; j++) grain(g, r, S, U(r, 0, S), y + U(r, 4, RH - 4), U(r, 300, 1100), U(r, 2, 7), U(r, 1.5, 3.5), r() < 0.25 ? "rgba(255,230,190,0.16)" : "rgba(70,35,12,0.22)");
    if (P) {
      g.fillStyle = "rgba(255,235,200,0.25)"; g.fillRect(0, y + 4, S, 2);
      const jx = U(r, 60, S - 60); g.fillStyle = o.seam ?? "rgba(40,20,8,0.8)"; g.fillRect(jx - 2, y, 4, RH);
    }
    g.restore();
    if (P) { g.fillStyle = o.seam ?? "rgba(40,20,8,0.8)"; g.fillRect(0, y - 2, S, 4); }
  }
});
/** raised-panel wainscot: 1 tile = 1 m wide x vH m tall (canvas 1024 x 1024*vH clamped to 2048), panel rows given as fractions */
export const panelTex = (key: string, base: string, vH = 2, rows: [number, number][] = [[0.06, 0.34], [0.42, 0.94]]) => ctex("panel" + key, 1024, Math.min(2048, Math.round(1024 * vH)), (g, r) => {
  const W = 1024, H = Math.min(2048, Math.round(1024 * vH));
  g.fillStyle = base; g.fillRect(0, 0, W, H);
  for (let j = 0; j < 30; j++) grain(g, r, W, U(r, 0, W), U(r, 0, H), U(r, 300, 900), U(r, 2, 5), 2, "rgba(60,30,10,0.16)");
  const dark = "rgba(40,18,6,0.55)", lite = "rgba(255,225,180,0.35)";
  for (const [a, b] of rows) {
    const x = W * 0.08, w = W * 0.84, y = H * (1 - b), h = H * (b - a);
    g.fillStyle = "rgba(255,225,180,0.08)"; g.fillRect(x, y, w, h);
    g.fillStyle = lite; g.fillRect(x, y, w, 7); g.fillRect(x, y, 7, h);
    g.fillStyle = dark; g.fillRect(x, y + h - 7, w, 7); g.fillRect(x + w - 7, y, 7, h);
    const ix = x + 40, iy = y + 40, iw = w - 80, ih = h - 80; // inner raised field
    g.fillStyle = dark; g.fillRect(ix, iy, iw, 5); g.fillRect(ix, iy, 5, ih);
    g.fillStyle = lite; g.fillRect(ix, iy + ih - 5, iw, 5); g.fillRect(ix + iw - 5, iy, 5, ih);
    for (let j = 0; j < 8; j++) grain(g, r, W, ix, iy + U(r, 10, ih - 10), iw, U(r, 3, 9), 2.5, "rgba(70,32,10,0.2)");
  }
  g.fillStyle = "rgba(30,14,4,0.6)"; g.fillRect(0, 0, 5, H); g.fillRect(W - 5, 0, 5, H); // stile joints
});
/** painted plaster wall, 1024 px tile */
export const plasterTex = (key: string, base: string, k = 1) => ctex("plaster" + key, 1024, 1024, (g, r) => {
  const S = 1024;
  g.fillStyle = base; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 26; i++) wrapXY(S, S, U(r, 0, S), U(r, 0, S), 300, (x, y) => blotch(g, x, y, U(r, 90, 280), 1.4, r() < 0.5 ? "255,255,250" : "110,90,70", U(r, 0.04, 0.08) * k));
  for (let i = 0; i < 4; i++) {
    let x = U(r, 0, S), y = U(r, 0, S * 0.7);
    g.strokeStyle = "rgba(100,85,70,0.3)"; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y);
    for (let j = 0; j < 5; j++) { x += U(r, -30, 30); y += U(r, 10, 40); g.lineTo(x, y); }
    g.stroke();
  }
  for (let i = 0; i < 300; i++) { g.fillStyle = r() < 0.5 ? "rgba(90,80,70,0.12)" : "rgba(255,255,255,0.15)"; g.fillRect(U(r, 0, S), U(r, 0, S), 2, 2); }
});
/** wallpaper, 512 px tile: motif 'diamond' | 'stripe' | 'leaf' */
export const wallpaperTex = (key: string, bg: string, fg: string, motif: "diamond" | "stripe" | "leaf") => ctex("wp" + key, 512, 512, (g, r) => {
  const S = 512;
  g.fillStyle = bg; g.fillRect(0, 0, S, S);
  g.fillStyle = fg; g.strokeStyle = fg;
  if (motif === "stripe") {
    for (let x = 0; x < S; x += 128) { g.globalAlpha = 0.55; g.fillRect(x, 0, 40, S); g.globalAlpha = 0.3; g.fillRect(x + 56, 0, 8, S); }
    g.globalAlpha = 1;
  } else if (motif === "diamond") {
    g.lineWidth = 3; g.globalAlpha = 0.5;
    for (let y = -128; y <= S; y += 128) for (let x = -128; x <= S; x += 128) {
      g.beginPath(); g.moveTo(x + 64, y); g.lineTo(x + 128, y + 64); g.lineTo(x + 64, y + 128); g.lineTo(x, y + 64); g.closePath(); g.stroke();
      g.beginPath(); g.arc(x + 64, y + 64, 9, 0, TAU); g.fill();
    }
    g.globalAlpha = 1;
  } else {
    g.globalAlpha = 0.5;
    for (let y = 0; y < S; y += 128) for (let x = (y / 128) % 2 ? 64 : 0; x < S + 64; x += 128) {
      for (const ox of [0, -S]) {
        g.save(); g.translate(x + ox, y + 64); g.rotate(0.5);
        g.beginPath(); g.ellipse(0, 0, 13, 30, 0, 0, TAU); g.fill();
        g.lineWidth = 2; g.beginPath(); g.moveTo(0, -30); g.lineTo(0, 30); g.stroke(); g.restore();
      }
    }
    g.globalAlpha = 1;
  }
  for (let i = 0; i < 10; i++) wrapXY(S, S, U(r, 0, S), U(r, 0, S), 140, (x, y) => blotch(g, x, y, U(r, 50, 130), 1.3, "90,70,50", 0.06));
});
/** brushed / stainless steel 512 tile */
export const steelTex = (key: string, base = "#b9c3c8") => ctex("steel" + key, 512, 512, (g, r) => {
  const S = 512;
  g.fillStyle = base; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 260; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.10)" : "rgba(40,50,60,0.08)"; g.fillRect(0, U(r, 0, S), S, U(r, 1, 3)); }
  for (let i = 0; i < 8; i++) wrapXY(S, S, U(r, 0, S), U(r, 0, S), 160, (x, y) => blotch(g, x, y, U(r, 60, 150), 2.5, r() < 0.5 ? "255,255,255" : "60,70,80", 0.1));
});
/** leather grain (seamless 1024) */
export const leatherTex = (key: string, base: string) => ctex("leather" + key, 1024, 1024, (g, r) => {
  const S = 1024;
  g.fillStyle = base; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 20; i++) wrapXY(S, S, U(r, 0, S), U(r, 0, S), 240, (x, y) => blotch(g, x, y, U(r, 80, 230), 1.3, r() < 0.5 ? "255,240,210" : "20,10,5", U(r, 0.05, 0.12)));
  for (let i = 0; i < 9000; i++) { const x = U(r, 0, S), y = U(r, 0, S); g.fillStyle = r() < 0.55 ? "rgba(0,0,0,0.09)" : "rgba(255,255,255,0.07)"; g.beginPath(); g.arc(x, y, U(r, 0.8, 2.2), 0, TAU); g.fill(); }
  for (let i = 0; i < 30; i++) { g.strokeStyle = "rgba(0,0,0,0.1)"; g.lineWidth = 1.2; const x = U(r, 0, S), y = U(r, 0, S); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + U(r, -30, 30), y + U(r, -30, 30), x + U(r, -60, 60), y + U(r, -60, 60)); g.stroke(); }
});
/** concrete / rough stone wall 1024 */
export const concreteTex = (key: string, base: string, blocks = 0) => ctex("conc" + key, 1024, 1024, (g, r) => {
  const S = 1024;
  g.fillStyle = base; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 30; i++) wrapXY(S, S, U(r, 0, S), U(r, 0, S), 260, (x, y) => blotch(g, x, y, U(r, 60, 240), 1.3, r() < 0.5 ? "255,250,240" : "30,25,20", U(r, 0.05, 0.12)));
  for (let i = 0; i < 2500; i++) { g.fillStyle = r() < 0.6 ? "rgba(0,0,0,0.14)" : "rgba(255,255,255,0.12)"; g.beginPath(); g.arc(U(r, 0, S), U(r, 0, S), U(r, 0.8, 2.4), 0, TAU); g.fill(); }
  if (blocks) {
    const bh = S / blocks, bw = bh * 2;
    for (let row = 0; row < blocks; row++) {
      g.fillStyle = "rgba(25,18,14,0.45)"; g.fillRect(0, row * bh - 2, S, 4);
      g.fillStyle = "rgba(255,240,220,0.12)"; g.fillRect(0, row * bh + 3, S, 3);
      for (let x = (row % 2) * bw / 2; x < S; x += bw) { g.fillStyle = "rgba(25,18,14,0.45)"; g.fillRect(x - 2, row * bh, 4, bh); }
    }
  }
});
/** cork board 1024 */
export const corkTex = () => ctex("cork", 1024, 1024, (g, r) => {
  g.fillStyle = "#b98a55"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 14000; i++) { g.fillStyle = pick(r, ["rgba(120,75,35,0.5)", "rgba(220,170,110,0.45)", "rgba(90,55,25,0.4)"]); g.beginPath(); g.arc(U(r, 0, 1024), U(r, 0, 1024), U(r, 1, 3.4), 0, TAU); g.fill(); }
  for (let i = 0; i < 18; i++) wrapXY(1024, 1024, U(r, 0, 1024), U(r, 0, 1024), 200, (x, y) => blotch(g, x, y, U(r, 60, 180), 1.2, "80,50,20", 0.1));
});
/** rug with border and medallion, non-tiling */
export const rugTex = (key: string, field: string, border: string, accent: string) => ptex("rug" + key, 1024, 1536, (g, r) => {
  const W = 1024, H = 1536;
  g.fillStyle = border; g.fillRect(0, 0, W, H);
  g.fillStyle = field; g.fillRect(90, 90, W - 180, H - 180);
  g.strokeStyle = accent; g.lineWidth = 10; g.strokeRect(60, 60, W - 120, H - 120); g.strokeRect(110, 110, W - 220, H - 220);
  for (let y = 75; y < H - 60; y += 46) for (const x of [75, W - 75]) { g.fillStyle = accent; g.beginPath(); g.moveTo(x, y - 14); g.lineTo(x + 12, y); g.lineTo(x, y + 14); g.lineTo(x - 12, y); g.fill(); }
  for (let x = 75; x < W - 60; x += 46) for (const y of [75, H - 75]) { g.fillStyle = accent; g.beginPath(); g.moveTo(x, y - 14); g.lineTo(x + 12, y); g.lineTo(x, y + 14); g.lineTo(x - 12, y); g.fill(); }
  g.save(); g.translate(W / 2, H / 2);
  g.fillStyle = border; g.beginPath(); g.moveTo(0, -330); g.lineTo(230, 0); g.lineTo(0, 330); g.lineTo(-230, 0); g.closePath(); g.fill();
  g.fillStyle = accent; g.beginPath(); g.moveTo(0, -240); g.lineTo(160, 0); g.lineTo(0, 240); g.lineTo(-160, 0); g.closePath(); g.fill();
  g.fillStyle = field; g.beginPath(); g.arc(0, 0, 70, 0, TAU); g.fill();
  g.restore();
  for (const [cx, cy] of [[200, 200], [W - 200, 200], [200, H - 200], [W - 200, H - 200]]) { g.fillStyle = accent; g.beginPath(); g.arc(cx, cy, 50, 0, TAU); g.fill(); g.fillStyle = field; g.beginPath(); g.arc(cx, cy, 24, 0, TAU); g.fill(); }
  for (let i = 0; i < 9000; i++) { g.fillStyle = r() < 0.5 ? "rgba(0,0,0,0.07)" : "rgba(255,255,255,0.06)"; g.fillRect(U(r, 0, W), U(r, 0, H), 2, 3); }
  for (let i = 0; i < 12; i++) blotch(g, U(r, 0, W), U(r, 0, H), U(r, 80, 220), 1.4, "40,25,15", 0.08);
});

/** book spine (per colour) 128 x 512: gold bands and a title block */
export const spineTex = (c: string) => ptex("spine" + c, 128, 512, (g, r) => {
  g.fillStyle = c; g.fillRect(0, 0, 128, 512);
  blotch(g, 64, 200, 140, 0.6, "255,255,255", 0.12);
  g.fillStyle = "#d8b25a";
  for (const y of [40, 56, 440, 456]) g.fillRect(8, y, 112, 6);
  g.fillStyle = "rgba(20,10,5,0.35)"; g.fillRect(20, 110, 88, 120);
  g.fillStyle = "#e8c770"; for (let i = 0; i < 3; i++) g.fillRect(34, 128 + i * 32, U(r, 30, 60), 10);
  g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(0, 0, 10, 512); g.fillRect(118, 0, 10, 512);
});
/** clock face 512 */
export const clockTex = (key: string, h: number, m: number, o: { face?: string; ink?: string; label?: string; roman?: boolean } = {}) => ptex("clock" + key, 512, 512, (g) => {
  const c = 256;
  g.fillStyle = "rgba(0,0,0,0)"; g.clearRect(0, 0, 512, 512);
  g.fillStyle = o.face ?? "#f6efdc"; g.beginPath(); g.arc(c, c, 240, 0, TAU); g.fill();
  blotch(g, c - 60, c - 80, 220, 1, "255,255,255", 0.25);
  const ink = o.ink ?? "#1f1a1a";
  g.strokeStyle = ink; g.lineCap = "round";
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * TAU, big = i % 5 === 0;
    g.lineWidth = big ? 9 : 3;
    g.beginPath(); g.moveTo(c + Math.sin(a) * (big ? 190 : 212), c - Math.cos(a) * (big ? 190 : 212)); g.lineTo(c + Math.sin(a) * 226, c - Math.cos(a) * 226); g.stroke();
  }
  const R = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    text(g, o.roman ? R[i] : String(i === 0 ? 12 : i), c + Math.sin(a) * 158, c - Math.cos(a) * 158 + 4, o.roman ? 36 : 46, FONT.serif, ink, "center", 90, "bold");
  }
  if (o.label) text(g, o.label, c, c + 80, 34, FONT.sans, ink, "center", 200, "bold");
  const hand = (a: number, len: number, w: number) => { g.lineWidth = w; g.beginPath(); g.moveTo(c - Math.sin(a) * 26, c + Math.cos(a) * 26); g.lineTo(c + Math.sin(a) * len, c - Math.cos(a) * len); g.stroke(); };
  hand(((h % 12) + m / 60) / 12 * TAU, 112, 16);
  hand((m / 60) * TAU, 175, 10);
  g.fillStyle = ink; g.beginPath(); g.arc(c, c, 16, 0, TAU); g.fill();
  g.fillStyle = "#c33"; g.beginPath(); g.arc(c, c, 6, 0, TAU); g.fill();
});
/** generic label card: big readable text on a card */
export const labelTex = (key: string, lines: string[], o: { bg?: string; ink?: string; font?: string; w?: number; h?: number; border?: string } = {}) => {
  const W = o.w ?? 1024, H = o.h ?? 384;
  return ptex("label" + key, W, H, (g, r) => {
    paperBase(g, W, H, r, o.bg ?? "#f2ead2", false);
    if (o.border) { g.strokeStyle = o.border; g.lineWidth = H * 0.04; g.strokeRect(H * 0.05, H * 0.05, W - H * 0.1, H * 0.9); }
    const n = lines.length, lh = (H * 0.8) / n;
    lines.forEach((s, i) => text(g, s, W / 2, H * 0.1 + lh * (i + 0.5), lh * 0.78, o.font ?? FONT.bold, o.ink ?? "#1d1a1a", "center", W * 0.88));
  });
};
/** window view (painted, emissive): 'london' | 'spain' | 'night' | 'yard' */
export const viewTex = (kind: "london" | "spain" | "night" | "yard") => ptex("view" + kind, 1024, 1024, (g, r) => {
  const W = 1024, H = 1024;
  const sky = g.createLinearGradient(0, 0, 0, H);
  if (kind === "london") { sky.addColorStop(0, "#9fc2e6"); sky.addColorStop(0.7, "#e6e2d0"); }
  else if (kind === "spain") { sky.addColorStop(0, "#3d8de0"); sky.addColorStop(0.75, "#a6d6f5"); }
  else if (kind === "night") { sky.addColorStop(0, "#0d1a3a"); sky.addColorStop(1, "#2d3f72"); }
  else { sky.addColorStop(0, "#b8cbe0"); sky.addColorStop(1, "#e4e0d4"); }
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  if (kind === "london") {
    for (let i = 0; i < 5; i++) { // clouds
      const x = U(r, 0, W), y = U(r, 60, 380);
      for (let k = 0; k < 5; k++) { g.fillStyle = "rgba(255,255,255,0.75)"; g.beginPath(); g.ellipse(x + k * 40 - 80, y + U(r, -12, 12), U(r, 40, 80), U(r, 22, 36), 0, 0, TAU); g.fill(); }
    }
    for (const [x, y, s] of [[260, 260, 1], [700, 180, 0.7], [860, 360, 0.55]] as const) { // barrage balloons
      g.save(); g.translate(x, y); g.scale(s, s);
      g.fillStyle = "#b7bcc4"; g.beginPath(); g.ellipse(0, 0, 90, 40, 0, 0, TAU); g.fill();
      g.fillStyle = "#9aa0aa"; g.beginPath(); g.ellipse(0, 18, 80, 18, 0, 0, Math.PI); g.fill();
      for (const a of [-1, 1]) { g.fillStyle = "#a9aeb7"; g.beginPath(); g.moveTo(-70, 0); g.lineTo(-120, a * 34); g.lineTo(-95, 0); g.fill(); }
      g.strokeStyle = "rgba(60,60,70,0.5)"; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 40); g.lineTo(10, 600); g.stroke();
      g.restore();
    }
    let x = 0; // skyline
    while (x < W) {
      const w = U(r, 50, 130), h = U(r, 120, 300);
      g.fillStyle = pick(r, ["#7d8597", "#6f7789", "#8a8fa0"]); g.fillRect(x, H - h, w, h);
      g.fillStyle = "rgba(255,240,200,0.35)";
      for (let wy = H - h + 20; wy < H - 20; wy += 34) for (let wx = x + 10; wx < x + w - 14; wx += 24) if (r() < 0.5) g.fillRect(wx, wy, 10, 16);
      x += w + U(r, 0, 10);
    }
    g.fillStyle = "#6b7285"; g.fillRect(470, H - 430, 50, 430); g.beginPath(); g.moveTo(462, H - 430); g.lineTo(495, H - 520); g.lineTo(528, H - 430); g.fill(); // clock tower
    g.fillStyle = "#e9e1c6"; g.beginPath(); g.arc(495, H - 390, 16, 0, TAU); g.fill();
  } else if (kind === "spain") {
    g.fillStyle = "#f4f0e2";
    let x = 0;
    while (x < W) { const w = U(r, 90, 180), h = U(r, 160, 300); g.fillStyle = pick(r, ["#f6f1e4", "#efe2c4", "#f3dcc0"]); g.fillRect(x, H - h, w, h); g.fillStyle = "#c8643f"; g.fillRect(x - 6, H - h - 14, w + 12, 16); g.fillStyle = "#5a87b8"; for (let k = 0; k < 2; k++) g.fillRect(x + 20 + k * (w / 2), H - h + 40, 22, 34); x += w + 8; }
    for (const [px, ph] of [[150, 560], [820, 640]] as const) { // palms
      g.strokeStyle = "#7a5a3a"; g.lineWidth = 22; g.beginPath(); g.moveTo(px, H); g.quadraticCurveTo(px + 40, H - ph / 2, px + 10, H - ph); g.stroke();
      for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; g.strokeStyle = "#3f8a3a"; g.lineWidth = 18; g.beginPath(); g.moveTo(px + 10, H - ph); g.quadraticCurveTo(px + 10 + Math.cos(a) * 90, H - ph - 60 + Math.sin(a) * 30, px + 10 + Math.cos(a) * 170, H - ph + 40 + Math.abs(Math.sin(a)) * 30); g.stroke(); }
    }
  } else if (kind === "night") {
    for (let i = 0; i < 80; i++) { g.fillStyle = "rgba(255,255,230,0.8)"; g.fillRect(U(r, 0, W), U(r, 0, H * 0.6), 2, 2); }
    g.fillStyle = "#152040"; g.fillRect(0, H - 260, W, 260);
  } else {
    g.fillStyle = "#a35b44"; g.fillRect(0, H * 0.35, W, H * 0.65);
    for (let y = H * 0.35; y < H; y += 26) { g.fillStyle = "rgba(240,220,200,0.5)"; g.fillRect(0, y, W, 3); }
    for (let i = 0; i < 4; i++) { g.fillStyle = "#3e4a5c"; g.fillRect(80 + i * 240, H * 0.45, 110, 160); g.fillStyle = "#e9e0cc"; g.fillRect(80 + i * 240 + 52, H * 0.45, 6, 160); }
  }
});
/** soft radial sprite / pool texture */
export const softTex = () => ptex("soft", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,255,255,0.45)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
/** vertical light-cone gradient (top bright, bottom clear, soft sides via u) */
const coneTex = () => ptex("cone", 256, 256, (g) => {
  const im = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const v = y / 255, u = x / 255, side = Math.sin(u * Math.PI * 2) * 0.5 + 0.5; // brighter where the cone faces the lens on both halves
    const a = Math.pow(1 - v, 1.6) * (0.55 + 0.45 * side);
    const i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * a);
  }
  g.putImageData(im, 0, 0);
});
/** cloud puff (mist, steam) */
export const puffTex = () => ptex("puff", 256, 256, (g, r) => {
  for (let i = 0; i < 9; i++) {
    const x = U(r, 80, 176), y = U(r, 90, 170), rad = U(r, 40, 80);
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, "rgba(255,255,255,0.55)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  }
});

// ------------------------------------------------------------------------------------------------ the Mediterranean map
// Equirectangular, lon -10..36, lat 29..47 on a 2048 x 1024 canvas (aspect ~cos 38 deg corrected).
const LON0 = -10, LON1 = 36, LAT0 = 29, LAT1 = 47;
export const mapUV = (lon: number, lat: number): [number, number] => [(lon - LON0) / (LON1 - LON0), (lat - LAT0) / (LAT1 - LAT0)];
const EUROPE: [number, number][] = [[-10, 47.5], [-1.2, 47.5], [-1.2, 46], [-1.5, 44.5], [-1.8, 43.4], [-4, 43.4], [-8, 43.7], [-9.3, 43], [-8.8, 42], [-8.9, 40.5], [-9.5, 38.8], [-8.8, 38.5], [-8.9, 37], [-7.4, 37.2], [-6.3, 36.8], [-5.6, 36], [-4.4, 36.7], [-2, 36.7], [-0.7, 37.6], [0.2, 38.8], [-0.3, 39.5], [0, 40], [0.8, 41], [3.2, 41.9], [3.1, 43], [4.5, 43.4], [6, 43.1], [7.5, 43.8], [8.8, 44.4], [10.2, 43.9], [10.5, 42.9], [11.1, 42.4], [12.5, 41.5], [13.8, 41.2], [15.2, 40.2], [15.7, 39.9], [16.1, 38.9], [15.65, 38], [16.1, 37.9], [16.6, 38.5], [17.1, 39], [17.1, 39.4], [16.5, 39.7], [17.2, 40.5], [18.5, 40.1], [18.4, 40.4], [17.5, 40.8], [16, 41.4], [15.1, 41.9], [14, 42.6], [13.6, 43.5], [12.4, 44.2], [12.3, 45.3], [13.7, 45.7], [13.6, 45.1], [14.5, 45.3], [15.2, 44.3], [16, 43.5], [17.5, 43], [18.5, 42.4], [19.4, 41.9], [19.4, 40.4], [20, 39.6], [20.7, 38.8], [21.1, 38.3], [21.6, 37.6], [21.7, 36.8], [22.4, 36.4], [23.1, 36.5], [22.8, 37.6], [23.4, 37.9], [24, 37.7], [24.1, 38.2], [23, 38.9], [22.6, 39.3], [23.3, 39.4], [22.9, 40.4], [23.8, 40], [24.4, 40.9], [26, 40.8], [26.2, 40], [26.8, 39.4], [26.9, 38.4], [27.3, 37.5], [28, 36.8], [29.5, 36.3], [30.5, 36.6], [32, 36.2], [34, 36.3], [36.5, 36.8], [36.5, 47.5]];
const AFRICA: [number, number][] = [[-10.5, 28.5], [-10, 29.5], [-9.8, 31.5], [-8, 33.3], [-6.8, 34], [-5.9, 35.8], [-5.3, 35.9], [-2, 35.1], [0, 35.9], [3, 36.8], [6, 37], [8.6, 36.9], [9.8, 37.3], [10.2, 37.2], [11.1, 37], [10.6, 36.3], [11.1, 35.2], [10.2, 34.2], [11.5, 33.2], [13, 32.9], [15, 32.4], [15.5, 31.5], [19, 30.3], [20, 31], [21, 32.8], [23, 32.6], [25, 31.6], [29, 30.9], [30, 31.4], [32.3, 31.2], [34.5, 31.5], [35.1, 33.5], [35.9, 35.5], [36.5, 36.8], [36.5, 28.5]];
const BLACKSEA: [number, number][] = [[28, 41.3], [29.1, 41.2], [31.5, 41.2], [33.5, 42], [35, 42], [36.5, 41.7], [36.5, 47.5], [30, 47.5], [29.6, 45.2], [28.6, 44], [28, 42.5]];
const ISLANDS: Record<string, [number, number][]> = {
  sicily: [[12.4, 38.1], [13.3, 38.2], [14.5, 38.05], [15.6, 38.3], [15.1, 37.3], [15.3, 37], [15.1, 36.65], [14.4, 36.8], [12.5, 37.6]],
  sardinia: [[8.4, 41], [9.2, 41.25], [9.8, 40.9], [9.7, 39.2], [9, 39.1], [8.4, 38.9], [8.4, 39.9], [8.5, 40.6]],
  corsica: [[9.4, 43], [9.6, 42.6], [9.4, 41.4], [8.8, 41.5], [8.6, 42.2], [8.7, 42.6]],
  crete: [[23.5, 35.5], [24.3, 35.4], [25.5, 35.3], [26.3, 35.2], [26.2, 35], [24.8, 34.9], [23.6, 35.2]],
  cyprus: [[32.3, 35], [33, 35.4], [34.5, 35.6], [34, 34.9], [33, 34.6], [32.4, 34.7]],
  mallorca: [[2.4, 39.6], [3.4, 39.8], [3.2, 39.3], [2.7, 39.4]],
  rhodes: [[27.8, 36.2], [28.2, 36.4], [28.1, 35.9]],
  peloponnese_gap: [],
};
export type MapStyle = "allied" | "enemy" | "table";
/** painted map of the Mediterranean (2048 x 1024). Labels are big for phone reading. */
export const medMapTex = (style: MapStyle) => ptex("medmap" + style, 2048, 1024, (g, r) => {
  const W = 2048, H = 1024;
  const P = (lon: number, lat: number): [number, number] => [((lon - LON0) / (LON1 - LON0)) * W, (1 - (lat - LAT0) / (LAT1 - LAT0)) * H];
  const pal = style === "enemy"
    ? { sea: "#7d97a0", sea2: "#6c8791", land: "#cdb98e", land2: "#bfa77b", coast: "#3c3a34", ink: "#2a2622", label: "#3a2a1c", grid: "rgba(40,40,40,0.25)" }
    : style === "table"
      ? { sea: "#5fa8c9", sea2: "#4c97bd", land: "#e9d49a", land2: "#d9bf80", coast: "#3a2e22", ink: "#2b2118", label: "#3a2412", grid: "rgba(255,255,255,0.28)" }
      : { sea: "#7dbbd6", sea2: "#68abc9", land: "#efdcaa", land2: "#e0c68e", coast: "#40321f", ink: "#2b2118", label: "#3a2412", grid: "rgba(255,255,255,0.3)" };
  // sea with soft depth bands
  g.fillStyle = pal.sea; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 20; i++) blotch(g, U(r, 0, W), U(r, 0, H), U(r, 100, 300), 1.6, i % 2 ? "255,255,255" : "20,60,90", 0.07);
  const poly = (pts: [number, number][]) => { g.beginPath(); pts.forEach(([lo, la], i) => { const [x, y] = P(lo, la); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); };
  const lands = [EUROPE, AFRICA, ...Object.values(ISLANDS).filter((a) => a.length)];
  // shallow-water halo
  g.save(); g.strokeStyle = "rgba(220,245,250,0.45)"; g.lineWidth = 26; g.lineJoin = "round";
  for (const l of lands) { poly(l); g.stroke(); }
  g.strokeStyle = "rgba(220,245,250,0.35)"; g.lineWidth = 50; for (const l of lands) { poly(l); g.stroke(); }
  g.restore();
  for (const l of lands) { poly(l); g.fillStyle = pal.land; g.fill(); }
  poly(BLACKSEA); g.fillStyle = pal.sea; g.fill();
  // relief dabs + hachure mountains on land (clipped)
  g.save(); g.beginPath();
  for (const l of lands) l.forEach(([lo, la], i) => { const [x, y] = P(lo, la); if (i) g.lineTo(x, y); else { g.closePath(); g.moveTo(x, y); } });
  g.closePath(); g.clip("evenodd");
  for (let i = 0; i < 40; i++) blotch(g, U(r, 0, W), U(r, 0, H), U(r, 60, 200), 1.4, r() < 0.5 ? "160,120,60" : "120,150,70", 0.12);
  g.strokeStyle = "rgba(110,80,40,0.45)"; g.lineWidth = 3;
  for (const [lo, la, n] of [[13, 42.5, 6], [-3.5, 40.6, 5], [21.5, 40.3, 5], [8, 45.8, 7], [33, 37.6, 6], [-4, 37.2, 4], [2, 34.5, 6], [24.5, 36.2, 0]] as const)
    for (let k = 0; k < n; k++) { const [x, y] = P(lo + U(r, -2, 2), la + U(r, -0.8, 0.8)); g.beginPath(); g.moveTo(x - 16, y + 8); g.lineTo(x, y - 12); g.lineTo(x + 16, y + 8); g.stroke(); }
  g.restore();
  poly(BLACKSEA); g.strokeStyle = pal.coast; g.lineWidth = 3.5; g.stroke();
  for (const l of lands) { poly(l); g.strokeStyle = pal.coast; g.lineWidth = 3.5; g.lineJoin = "round"; g.stroke(); }
  // graticule
  g.strokeStyle = pal.grid; g.lineWidth = 2; g.setLineDash([10, 10]);
  for (let lo = -5; lo <= 35; lo += 5) { const [x] = P(lo, 0); g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  for (let la = 30; la <= 46; la += 4) { const [, y] = P(0, la); g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.setLineDash([]);
  // borders of the big countries (dashed, simplified)
  g.strokeStyle = "rgba(120,40,30,0.5)"; g.lineWidth = 3; g.setLineDash([12, 8]);
  const line = (pts: [number, number][]) => { g.beginPath(); pts.forEach(([lo, la], i) => { const [x, y] = P(lo, la); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.stroke(); };
  line([[-1.8, 43.4], [0, 42.7], [3.2, 42.4]]); line([[7.5, 43.8], [7, 45.8], [8.5, 46.4], [12.4, 46.6], [13.7, 45.7]]); line([[-8.8, 42], [-6.5, 41.8], [-7.3, 39.5], [-7.4, 37.2]]);
  line([[19.4, 40.4], [20.9, 40.8], [22.5, 41.2], [26, 41.6], [26.4, 40.9]]); line([[-2, 35.1], [-1.8, 32], [-3, 30]]); line([[8.6, 36.9], [8.3, 33]]); line([[11.5, 33.2], [10, 30]]); line([[25, 31.6], [25, 29]]);
  g.setLineDash([]);
  // labels
  const lab = (s: string, lo: number, la: number, size: number, rot = 0, colr = pal.label, font = FONT.serif, spacing = 0.12) => {
    const [x, y] = P(lo, la);
    g.save(); g.translate(x, y); g.rotate(rot);
    g.font = `bold ${size}px ${font}`; g.textAlign = "center"; g.textBaseline = "middle";
    const chars = s.split(""), widths = chars.map((c) => g.measureText(c).width), sp = size * spacing;
    const tw = widths.reduce((a, b) => a + b, 0) + sp * (chars.length - 1);
    let cx = -tw / 2;
    g.lineWidth = size * 0.16; g.strokeStyle = "rgba(255,248,230,0.85)"; g.lineJoin = "round";
    chars.forEach((c, i) => { g.strokeText(c, cx + widths[i] / 2, 0); cx += widths[i] + sp; });
    cx = -tw / 2; g.fillStyle = colr;
    chars.forEach((c, i) => { g.fillText(c, cx + widths[i] / 2, 0); cx += widths[i] + sp; });
    g.restore();
  };
  lab("SPAIN", -4, 40.2, 74);
  lab("FRANCE", 2.5, 45.6, 64);
  lab("ITALY", 13.2, 42.9, 66, -0.72);
  lab("SICILY", 14.0, 36.1, 60, 0, style === "enemy" ? "#7a1a12" : pal.label);
  lab("SARDINIA", 9.1, 38.1, 36);
  lab("CORSICA", 7.4, 42.4, 26);
  lab("GREECE", 22.2, 39.6, 66, -0.15);
  lab("CRETE", 25, 34.5, 34);
  lab("TURKEY", 32.5, 39.2, 60);
  lab("AFRICA", 7, 31.2, 70);
  lab("LIBYA", 17.5, 29.8, 46);
  lab("EGYPT", 30.5, 29.8, 46);
  lab("MEDITERRANEAN  SEA", 18.5, 34.2, 50, 0, style === "enemy" ? "#2b4650" : "#1f4f6e", FONT.serif, 0.3);
  lab("ATLANTIC", -7.6, 34.5, 34, -1.2, style === "enemy" ? "#2b4650" : "#1f4f6e");
  // towns
  for (const [s, lo, la] of [["Madrid", -3.7, 40.4], ["Rome", 12.5, 41.9], ["Athens", 23.7, 38], ["Tunis", 10.2, 36.8], ["Algiers", 3, 36.7], ["Malta", 14.4, 35.9], ["Palermo", 13.4, 38.1], ["Huelva", -6.9, 37.25], ["Gibraltar", -5.35, 36.1]] as const) {
    const [x, y] = P(lo, la);
    g.fillStyle = pal.ink; g.beginPath(); g.arc(x, y, 7, 0, TAU); g.fill();
    g.fillStyle = "#fff6dc"; g.beginPath(); g.arc(x, y, 3, 0, TAU); g.fill();
    text(g, s, x + 12, y - 16, 28, FONT.serif, pal.ink, "left", 400, "italic");
  }
  // compass rose + border frame
  const [cx, cy] = [W - 170, H - 170];
  g.save(); g.translate(cx, cy);
  for (let k = 0; k < 8; k++) { g.rotate(Math.PI / 4); g.fillStyle = k % 2 ? "#c9a24e" : pal.ink; g.beginPath(); g.moveTo(0, -(k % 2 ? 60 : 100)); g.lineTo(14, 0); g.lineTo(-14, 0); g.fill(); }
  g.fillStyle = "#fff6dc"; g.beginPath(); g.arc(0, 0, 12, 0, TAU); g.fill();
  g.restore();
  text(g, "N", cx, cy - 122, 34, FONT.serif, pal.ink, "center", 60, "bold");
  g.strokeStyle = pal.ink; g.lineWidth = 12; g.strokeRect(6, 6, W - 12, H - 12);
  g.strokeStyle = "#c9a24e"; g.lineWidth = 5; g.strokeRect(22, 22, W - 44, H - 44);
  // age: paper stains
  for (let i = 0; i < 14; i++) blotch(g, U(r, 0, W), U(r, 0, H), U(r, 80, 220), 1.3, "120,90,40", style === "enemy" ? 0.12 : 0.07);
});
/** world position of a lon/lat on a map plane of size w x h centred at c, lying flat (y up) with north = -z */
export const mapFlatPos = (lon: number, lat: number, c: V3, w: number, h: number): V3 => {
  const [u, v] = mapUV(lon, lat);
  return [c[0] + (u - 0.5) * w, c[1], c[2] - (v - 0.5) * h];
};
/** world position of a lon/lat on an upright wall map facing +z centred at c */
export const mapWallPos = (lon: number, lat: number, c: V3, w: number, h: number): V3 => {
  const [u, v] = mapUV(lon, lat);
  return [c[0] + (u - 0.5) * w, c[1] + (v - 0.5) * h, c[2]];
};
/** Union Jack 1024 x 512 with cloth folds */
export const unionJackTex = () => ptex("unionJack", 1024, 512, (g) => {
  const W = 1024, H = 512;
  g.fillStyle = "#1f3d8a"; g.fillRect(0, 0, W, H);
  g.save();
  g.lineCap = "butt";
  g.strokeStyle = "#f5f1e6"; g.lineWidth = H * 0.2;
  g.beginPath(); g.moveTo(0, 0); g.lineTo(W, H); g.moveTo(W, 0); g.lineTo(0, H); g.stroke();
  // red saltire, counterchanged (offset clockwise)
  g.strokeStyle = "#c8202f"; g.lineWidth = H * 0.067;
  const o = H * 0.033, d = Math.hypot(W, H), nx = H / d, ny = W / d;
  g.beginPath(); g.moveTo(0, 0 + 0); g.lineTo(W / 2, H / 2); g.stroke();
  const seg = (ax: number, ay: number, bx: number, by: number, sx: number, sy: number) => { g.beginPath(); g.moveTo(ax + sx, ay + sy); g.lineTo(bx + sx, by + sy); g.stroke(); };
  g.globalCompositeOperation = "source-over";
  // repaint: white saltire again then offset reds
  g.strokeStyle = "#f5f1e6"; g.lineWidth = H * 0.2; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, H); g.moveTo(W, 0); g.lineTo(0, H); g.stroke();
  g.strokeStyle = "#c8202f"; g.lineWidth = H * 0.067;
  seg(0, 0, W / 2, H / 2, o * nx, -o * ny);        // top-left arm, offset up-right
  seg(W / 2, H / 2, W, H, -o * nx, o * ny);        // bottom-right arm
  seg(W, 0, W / 2, H / 2, o * nx, o * ny);         // top-right arm
  seg(W / 2, H / 2, 0, H, -o * nx, -o * ny);       // bottom-left arm
  g.restore();
  g.fillStyle = "#f5f1e6"; g.fillRect(W / 2 - H * 0.167, 0, H * 0.333, H); g.fillRect(0, H / 2 - H * 0.167, W, H * 0.333);
  g.fillStyle = "#c8202f"; g.fillRect(W / 2 - H * 0.1, 0, H * 0.2, H); g.fillRect(0, H / 2 - H * 0.1, W, H * 0.2);
  for (let x = 0; x < W; x++) { const s = Math.sin((x / W) * 7 * Math.PI); g.fillStyle = s > 0 ? `rgba(255,250,240,${0.12 * s})` : `rgba(10,10,30,${-0.18 * s})`; g.fillRect(x, 0, 1, H); }
});

// ------------------------------------------------------------------------------------------------ room shell
export type RoomOpts = {
  w: number; d: number; h: number;              // x -w/2..w/2, z -d/2..d/2
  floor: THREE.Material; floorTile?: number;
  wall: THREE.Material; wallTile?: [number, number]; // u metres, v metres per repeat
  dado?: { mat: THREE.Material; h: number; tile: [number, number] }; // lower wall band (tiles, panels)
  ceiling: THREE.Material; ceilTile?: number;
  skirting?: THREE.Material; cornice?: THREE.Material; rail?: THREE.Material;
  skipFront?: boolean;
};
/** floor, 4 walls (inward), ceiling, skirting, dado rail, cornice. Shell meshes receive but never cast shadows. */
export const room = (parent: THREE.Object3D, o: RoomOpts) => {
  const b = new Batch(), hw = o.w / 2, hd = o.d / 2, wt = o.wallTile ?? [2, 2];
  b.add(flat(o.w, o.d, o.floorTile ?? 2), o.floor);
  b.add(flat(o.w, o.d, o.ceilTile ?? 2).rotateX(Math.PI), o.ceiling, T(0, o.h, 0));
  const walls: [number, number, number, number][] = [ // len, x, z, yaw (wall faces into the room)
    [o.w, 0, -hd, 0], [o.d, -hw, 0, Math.PI / 2], [o.d, hw, 0, -Math.PI / 2], ...(o.skipFront ? [] : [[o.w, 0, hd, Math.PI] as [number, number, number, number]]),
  ];
  const y0 = o.dado ? o.dado.h : 0;
  for (const [len, x, z, yaw] of walls) {
    const M = T(x, 0, z, yaw);
    b.at(M, plane(len, o.h - y0, wt[0], wt[1]).translate(0, y0 + (o.h - y0) / 2, 0), o.wall);
    if (o.dado) b.at(M, plane(len, o.dado.h, o.dado.tile[0], o.dado.tile[1]).translate(0, o.dado.h / 2, 0), o.dado.mat);
    if (o.skirting) b.at(M, boxAt(-len / 2, 0, 0, len / 2, 0.14, 0.025), o.skirting);
    if (o.rail && o.dado) b.at(M, boxAt(-len / 2, o.dado.h - 0.03, 0, len / 2, o.dado.h + 0.04, 0.035), o.rail);
    if (o.cornice) { b.at(M, boxAt(-len / 2, o.h - 0.12, 0, len / 2, o.h, 0.06), o.cornice); b.at(M, boxAt(-len / 2, o.h - 0.17, 0, len / 2, o.h - 0.12, 0.03), o.cornice); }
  }
  const g = new THREE.Group(); g.name = "shell";
  b.build(g, false);
  parent.add(g);
  return g;
};

// ------------------------------------------------------------------------------------------------ lights (practicals)
export type Practical = { name: string; pos: V3; color: string; power: number; kind: "pendant" | "desk" | "wall" | "window" | "bulb" };
/** add a light cone (additive) from a lamp mouth at `top` opening downwards */
export const lightCone = (parent: THREE.Object3D, top: V3, r0: number, r1: number, h: number, hex: string, k = 0.35, name = "lightCone") => {
  const geo = new THREE.CylinderGeometry(r0, r1, h, 32, 1, true).translate(0, -h / 2, 0);
  const m = new THREE.Mesh(geo, addMat("cone", coneTex(), hex, k));
  m.position.set(...top); m.name = name; m.renderOrder = 10;
  return noInk(m), parent.add(m), m;
};
/** soft additive pool of light on a surface (horizontal by default) */
export const lightPool = (parent: THREE.Object3D, pos: V3, rad: number, hex: string, k = 0.35, vertical = false, sx = 1) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(rad * 2 * sx, rad * 2), addMat("pool", softTex(), hex, k));
  if (!vertical) m.rotation.x = -Math.PI / 2;
  m.position.set(...pos); m.renderOrder = 9; m.name = "lightPool";
  return noInk(m), parent.add(m), m;
};
/** a halo sprite around a bulb */
export const halo = (parent: THREE.Object3D, pos: V3, size: number, hex: string, k = 0.6) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex(), color: new THREE.Color(hex).multiplyScalar(k), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  s.position.set(...pos); s.scale.set(size, size, 1); s.renderOrder = 11;
  return noInk(s), parent.add(s), s;
};

/** hanging enamel lamp: cord from the ceiling to y, shade (cone | dome | industrial), glowing bulb, halo, cone */
export const pendantLamp = (parent: THREE.Object3D, x: number, y: number, z: number, ceil: number, o: { shade: string; inner?: string; glow?: string; kind?: "cone" | "dome" | "green"; size?: number; cone?: number; coneLen?: number }) => {
  const g = grp("pendantLamp", x, y, z), s = o.size ?? 1, glow = o.glow ?? "#ffe2a8";
  const prof: [number, number][] = o.kind === "dome"
    ? [[0.03, 0.2], [0.07, 0.19], [0.15, 0.13], [0.21, 0.04], [0.24, 0]]
    : o.kind === "green" ? [[0.03, 0.17], [0.06, 0.16], [0.12, 0.1], [0.25, 0.01], [0.27, 0]]
      : [[0.025, 0.24], [0.05, 0.23], [0.1, 0.16], [0.19, 0.05], [0.23, 0]];
  const p = prof.map(([a, b]) => [a * s, b * s] as [number, number]);
  const outer = new THREE.LatheGeometry(p.map(([a, b]) => new THREE.Vector2(a, b)), 32);
  const shade = new THREE.Mesh(outer, phong("shade" + o.shade, { color: o.shade, specular: "#ffffff", shininess: 70, side: THREE.DoubleSide }));
  shade.castShadow = true; g.add(shade);
  const inner = new THREE.Mesh(new THREE.LatheGeometry(p.map(([a, b]) => new THREE.Vector2(a * 0.97, b - 0.004)), 32), glowMat(o.inner ?? "#fff3d6", 1.6));
  inner.material = new THREE.MeshBasicMaterial({ color: new THREE.Color(o.inner ?? "#fff3d6").multiplyScalar(1.6), side: THREE.BackSide });
  g.add(inner);
  const rim = new THREE.Mesh(torus(p[p.length - 1][0], 0.008 * s, 6, 40).rotateX(Math.PI / 2), metal("#d9d2c0", 50));
  g.add(rim);
  g.add(new THREE.Mesh(sph(0.055 * s, 16, 12).translate(0, 0.02 * s, 0), glowMat(glow, 7)));
  const cap = new THREE.Mesh(cyl(0.03 * s, 0.035 * s, 0.06 * s), metal("#3a3a3a", 30)); cap.position.y = p[0][1]; g.add(cap);
  const cordLen = ceil - y - p[0][1];
  if (cordLen > 0) { const cord = new THREE.Mesh(cyl(0.006, 0.006, cordLen, 6), col("#1d1d1d")); cord.position.y = p[0][1]; g.add(cord); }
  const rose = new THREE.Mesh(cyl(0.06, 0.07, 0.03), col("#e8e2d2")); rose.position.y = ceil - y - 0.03; g.add(rose);
  halo(g, [0, 0.0, 0], 0.5 * s, glow, 0.55);
  if (o.cone !== 0) lightCone(g, [0, 0.0, 0], p[p.length - 1][0] * 0.95, (o.cone ?? 1.1), o.coneLen ?? Math.max(0.5, y - 0.9), glow, 0.12);
  parent.add(g);
  return g;
};
/** desk lamp: 'banker' (green glass shade, brass), 'brass' (adjustable brass cone), 'red' (enemy) */
export const deskLamp = (parent: THREE.Object3D, M: THREE.Matrix4, kind: "banker" | "brass" | "red" | "anglepoise", poolOn?: THREE.Object3D) => {
  const g = new THREE.Group(); g.name = "deskLamp";
  M.decompose(g.position, g.quaternion, g.scale);
  const b = new Batch();
  const br = brass();
  if (kind === "banker") {
    b.add(cyl(0.09, 0.1, 0.025, 24), br);
    b.add(cyl(0.012, 0.012, 0.3, 10), br, T(0, 0.02, 0));
    b.add(rod(V(0, 0.32, 0), V(0, 0.36, 0.06), 0.01), br);
    const sh = new THREE.CylinderGeometry(0.03, 0.03, 0.34, 24, 1, true, Math.PI, Math.PI).rotateZ(Math.PI / 2).scale(1, 3, 3);
    b.add(sh, phong("bankerGreen", { color: "#1f7a4a", specular: "#c8ffe0", shininess: 90, side: THREE.DoubleSide }), T(0, 0.36, 0.08));
    b.add(sph(0.012), br, T(0.17, 0.37, 0.08)); b.add(sph(0.012), br, T(-0.17, 0.37, 0.08));
    b.add(rod(V(0.08, 0.25, 0.02), V(0.08, 0.16, 0.02), 0.003), br); b.add(sph(0.01), br, T(0.08, 0.155, 0.02));
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.28, 16).rotateZ(Math.PI / 2), glowMat("#fff0c8", 5)).translateY(0.335).translateZ(0.08));
    halo(g, [0, 0.31, 0.1], 0.5, "#ffe1a0", 0.5);
  } else if (kind === "brass" || kind === "red" || kind === "anglepoise") {
    const shadeCol = kind === "red" ? "#9c2a1e" : kind === "anglepoise" ? "#2f5d4c" : "#c9973e";
    b.add(cyl(0.08, 0.095, 0.03, 24), kind === "anglepoise" ? col("#2f5d4c") : br);
    const arm = kind === "anglepoise" ? col("#2f5d4c") : br;
    b.add(rod(V(0, 0.03, 0), V(0.02, 0.3, -0.04), 0.01), arm);
    b.add(rod(V(0.02, 0.3, -0.04), V(0.03, 0.42, 0.14), 0.01), arm);
    b.add(sph(0.018), br, T(0.02, 0.3, -0.04));
    const sh = lathe([[0.02, 0.1], [0.04, 0.095], [0.07, 0.05], [0.1, 0], [0.105, -0.005]], 24);
    b.add(sh, phong("lampShade" + shadeCol, { color: shadeCol, specular: "#ffe8c0", shininess: 70, side: THREE.DoubleSide }), T(0.03, 0.36, 0.2, 0, 0.5));
    const bulb = new THREE.Mesh(sph(0.035), glowMat(kind === "red" ? "#ff7a3a" : "#fff0c8", 6));
    bulb.position.set(0.03, 0.37, 0.215); g.add(bulb);
    halo(g, [0.03, 0.33, 0.24], 0.45, kind === "red" ? "#ff6a30" : "#ffe1a0", 0.5);
  }
  b.build(g);
  parent.add(g);
  return g;
};

// ------------------------------------------------------------------------------------------------ furniture & props (static, into a Batch)
export const WOOD = {
  oak: () => lam("woodOak", { map: woodTex("oak", "#9b6a3e") }),
  dark: () => lam("woodDark", { map: woodTex("dark", "#6e4429") }),
  walnut: () => lam("woodWalnut", { map: woodTex("walnut", "#7d4f30") }),
  pine: () => lam("woodPine", { map: woodTex("pine", "#c9945e") }),
  mahog: () => lam("woodMahog", { map: woodTex("mahog", "#8a3f2a") }),
};
/** table: top w x d at height h (top thickness t), 4 legs (square), optional apron */
export const table = (b: Batch, M: THREE.Matrix4, w: number, d: number, h: number, top: THREE.Material, legs: THREE.Material, o: { t?: number; leg?: number; apron?: boolean; inset?: number } = {}) => {
  const t = o.t ?? 0.05, L = o.leg ?? 0.06, ins = o.inset ?? 0.06;
  b.at(M, boxAt(-w / 2, h - t, -d / 2, w / 2, h, d / 2, 0.8), top);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.at(M, boxAt(sx * (w / 2 - ins) - L / 2, 0, sz * (d / 2 - ins) - L / 2, sx * (w / 2 - ins) + L / 2, h - t, sz * (d / 2 - ins) + L / 2, 0.8), legs);
  if (o.apron !== false) {
    b.at(M, boxAt(-w / 2 + ins, h - t - 0.1, -d / 2 + ins - 0.01, w / 2 - ins, h - t, -d / 2 + ins + 0.01, 0.8), legs);
    b.at(M, boxAt(-w / 2 + ins, h - t - 0.1, d / 2 - ins - 0.01, w / 2 - ins, h - t, d / 2 - ins + 0.01, 0.8), legs);
  }
};
/** pedestal desk with drawers and brass pulls; front (knee hole side) faces +z */
export const pedestalDesk = (b: Batch, M: THREE.Matrix4, w: number, d: number, h: number, wood: THREE.Material, top: THREE.Material, o: { leather?: THREE.Material; kneeFront?: boolean } = {}) => {
  const pw = Math.min(0.45, w * 0.28), t = 0.045;
  b.at(M, boxAt(-w / 2 - 0.02, h - t, -d / 2 - 0.02, w / 2 + 0.02, h, d / 2 + 0.02, 0.8), top);
  if (o.leather) b.at(M, flat(w - 0.16, d - 0.16, 0.25), o.leather, T(0, h + 0.001, 0));
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? -w / 2 : w / 2 - pw, x1 = x0 + pw;
    b.at(M, boxAt(x0, 0.05, -d / 2, x1, h - t, d / 2, 0.8), wood);
    b.at(M, boxAt(x0 - 0.01, 0, -d / 2 - 0.01, x1 + 0.01, 0.06, d / 2 + 0.01, 0.8), wood); // plinth
    for (const face of [1, -1]) {
      const n = 3, dh = (h - t - 0.12) / n;
      for (let i = 0; i < n; i++) {
        const y0 = 0.09 + i * dh, z = face * (d / 2 + 0.006);
        b.at(M, boxAt(x0 + 0.025, y0 + 0.012, z - 0.006, x1 - 0.025, y0 + dh - 0.012, z + 0.006, 0.8), wood);
        b.at(M, rod(V((x0 + x1) / 2 - 0.05, y0 + dh / 2, z + face * 0.015), V((x0 + x1) / 2 + 0.05, y0 + dh / 2, z + face * 0.015), 0.007), brass());
        for (const k of [-1, 1]) b.at(M, box(0.012, 0.02, 0.012), brass(), T((x0 + x1) / 2 + k * 0.05, y0 + dh / 2, z + face * 0.008));
      }
    }
  }
  b.at(M, boxAt(-w / 2 + pw, h - t - 0.12, -d / 2, w / 2 - pw, h - t, -d / 2 + 0.02, 0.8), wood); // modesty / centre drawer
  b.at(M, boxAt(-w / 2 + pw, h - t - 0.12, d / 2 - 0.02, w / 2 - pw, h - t, d / 2, 0.8), wood);
  b.at(M, boxAt(-w / 2 + pw, 0.06, -d / 2 + 0.02, w / 2 - pw, h - t - 0.12, -d / 2 + 0.04, 0.8), wood); // back panel
};
/** wooden chair, seat 0.46 high, back to -z */
export const chair = (b: Batch, M: THREE.Matrix4, wood: THREE.Material, seat?: THREE.Material) => {
  const s = 0.44;
  b.at(M, boxAt(-s / 2, 0.42, -s / 2, s / 2, 0.47, s / 2, 0.5), seat ?? wood);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.at(M, boxAt(sx * (s / 2 - 0.03) - 0.02, 0, sz * (s / 2 - 0.03) - 0.02, sx * (s / 2 - 0.03) + 0.02, sz < 0 ? 0.95 : 0.42, sz * (s / 2 - 0.03) + 0.02, 0.5), wood);
  b.at(M, boxAt(-s / 2 + 0.02, 0.62, -s / 2 + 0.01, s / 2 - 0.02, 0.92, -s / 2 + 0.04, 0.5), wood);
  b.at(M, boxAt(-s / 2 + 0.02, 0.15, -s / 2 + 0.02, s / 2 - 0.02, 0.18, -s / 2 + 0.04, 0.5), wood);
};
/** filing cabinet (n drawers) with label holders, front +z; labels = texture per drawer (optional) */
export const filingCabinet = (b: Batch, M: THREE.Matrix4, w: number, h: number, d: number, body: THREE.Material, n: number, labels?: THREE.Material[]) => {
  b.at(M, boxAt(-w / 2, 0, -d / 2, w / 2, h, d / 2), body);
  const dh = (h - 0.06) / n;
  for (let i = 0; i < n; i++) {
    const y0 = 0.03 + i * dh;
    b.at(M, boxAt(-w / 2 + 0.02, y0 + 0.01, d / 2, w / 2 - 0.02, y0 + dh - 0.01, d / 2 + 0.012), body);
    b.at(M, boxAt(-0.07, y0 + dh * 0.42, d / 2 + 0.012, 0.07, y0 + dh * 0.42 + 0.025, d / 2 + 0.04), chrome());
    b.at(M, boxAt(-0.055, y0 + dh * 0.62, d / 2 + 0.012, 0.055, y0 + dh * 0.62 + 0.05, d / 2 + 0.016), chrome());
    if (labels) b.at(M, plane(0.09, 0.036), labels[i % labels.length], T(0, y0 + dh * 0.62 + 0.025, d / 2 + 0.017));
  }
};
const BOOK_COLS = ["#8a2b25", "#2b4f7a", "#2f6b44", "#7a5a2a", "#5a2f5e", "#a8742c", "#2c2c34", "#b04a2c"];
/** bookshelf with books (front +z) */
export const bookshelf = (b: Batch, M: THREE.Matrix4, w: number, h: number, d: number, wood: THREE.Material, seed = 1, shelves = 4) => {
  const r = rng(seed * 31 + 7), t = 0.025;
  b.at(M, boxAt(-w / 2, 0, -d / 2, -w / 2 + t, h, d / 2, 0.8), wood);
  b.at(M, boxAt(w / 2 - t, 0, -d / 2, w / 2, h, d / 2, 0.8), wood);
  b.at(M, boxAt(-w / 2, 0, -d / 2, w / 2, h, -d / 2 + 0.015, 0.8), wood);
  b.at(M, boxAt(-w / 2 - 0.02, h - 0.04, -d / 2, w / 2 + 0.02, h, d / 2 + 0.03, 0.8), wood);
  const sh = (h - 0.1) / shelves;
  for (let i = 0; i < shelves; i++) {
    const y = 0.06 + i * sh;
    b.at(M, boxAt(-w / 2 + t, y - t, -d / 2, w / 2 - t, y, d / 2, 0.8), wood);
    let x = -w / 2 + t + 0.01;
    while (x < w / 2 - t - 0.05) {
      if (r() < 0.08) { x += U(r, 0.05, 0.15); continue; }
      const bw = U(r, 0.025, 0.055), bh = U(r, 0.6, 0.9) * (sh - 0.04), bd = U(r, 0.6, 0.9) * d, c = pick(r, BOOK_COLS);
      if (x + bw > w / 2 - t) break;
      const lean = r() < 0.07 ? 0.2 : 0;
      b.at(M, box(bw, bh, bd), lam("book" + c, { map: spineTex(c) }), T(x + bw / 2 + lean * bh * 0.5, y + bh / 2, d / 2 - bd / 2 - 0.01, 0, 0, -lean));
      x += bw + 0.002 + lean * bh * 0.6;
    }
  }
};
/** coat stand with a coat and a hat */
export const coatStand = (b: Batch, M: THREE.Matrix4, wood: THREE.Material, coatCol = "#6d6150", hat = true) => {
  b.at(M, cyl(0.025, 0.03, 1.85, 10), wood);
  for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU; b.at(M, rod(V(0, 0.25, 0), V(Math.cos(a) * 0.32, 0.01, Math.sin(a) * 0.32), 0.018), wood); }
  for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU + 0.4; b.at(M, rod(V(0, 1.72, 0), V(Math.cos(a) * 0.17, 1.82, Math.sin(a) * 0.17), 0.012), wood); b.at(M, sph(0.02), wood, T(Math.cos(a) * 0.17, 1.82, Math.sin(a) * 0.17)); }
  b.at(M, sph(0.04), wood, T(0, 1.87, 0));
  const coat = lathe([[0.02, 1.78], [0.12, 1.72], [0.2, 1.6], [0.22, 1.3], [0.23, 1.0], [0.25, 0.75], [0.22, 0.72]], 20);
  b.at(M, coat.scale(1, 1, 0.55), lam("coat" + coatCol, { color: coatCol }), T(0.02, 0, 0.1));
  if (hat) {
    b.at(M, cyl(0.16, 0.16, 0.012, 24), col("#2a2522"), T(0.12, 1.83, 0.02, 0, 0, 0.25));
    b.at(M, sph(0.1, 20, 10).scale(1, 0.8, 1), col("#2a2522"), T(0.12, 1.86, 0.02, 0, 0, 0.25));
  }
};
/** framed picture (front +z), w x h incl. frame */
export const picture = (b: Batch, M: THREE.Matrix4, w: number, h: number, art: THREE.Material, frame: THREE.Material, fw = 0.05) => {
  b.at(M, boxAt(-w / 2, -h / 2, 0, w / 2, -h / 2 + fw, 0.04), frame);
  b.at(M, boxAt(-w / 2, h / 2 - fw, 0, w / 2, h / 2, 0.04), frame);
  b.at(M, boxAt(-w / 2, -h / 2 + fw, 0, -w / 2 + fw, h / 2 - fw, 0.04), frame);
  b.at(M, boxAt(w / 2 - fw, -h / 2 + fw, 0, w / 2, h / 2 - fw, 0.04), frame);
  b.at(M, plane(w - 2 * fw, h - 2 * fw), art, T(0, 0, 0.015));
};
/** rotary telephone */
export const telephone = (b: Batch, M: THREE.Matrix4, c = "#1c1b1f") => {
  const m = phong("phone" + c, { color: c, specular: "#9a9aaa", shininess: 60 });
  b.at(M, lathe([[0.001, 0.09], [0.06, 0.088], [0.1, 0.05], [0.11, 0]], 24).scale(1, 1, 0.85), m);
  b.at(M, cyl(0.045, 0.045, 0.01, 24).rotateX(-0.6), col("#e9e1cc"), T(0, 0.055, 0.055));
  b.at(M, torus(0.045, 0.006, 6, 24).rotateX(Math.PI / 2 - 0.6), chrome(), T(0, 0.06, 0.06));
  b.at(M, box(0.03, 0.03, 0.09), m, T(0, 0.1, 0));
  b.at(M, rod(V(-0.11, 0.135, 0), V(0.11, 0.135, 0), 0.018), m);
  for (const s of [-1, 1]) b.at(M, sph(0.035, 14, 10).scale(1, 0.7, 1.1), m, T(s * 0.12, 0.125, 0));
};
/** cup and saucer (cup centre at origin on the surface) */
export const cupSaucer = (b: Batch, M: THREE.Matrix4, c = "#f4efe2", fill = "#5a3418") => {
  const m = phong("china" + c, { color: c, specular: "#ffffff", shininess: 80 });
  b.at(M, lathe([[0.001, 0.004], [0.06, 0.006], [0.075, 0.014], [0.077, 0.016]], 28), m);
  b.at(M, lathe([[0.001, 0.008], [0.03, 0.01], [0.042, 0.03], [0.047, 0.07], [0.044, 0.07], [0.04, 0.03], [0.001, 0.025]], 24), m);
  b.at(M, cyl(0.041, 0.041, 0.002, 20), col(fill), T(0, 0.06, 0));
  b.at(M, torus(0.018, 0.005, 6, 16, Math.PI * 1.3).rotateZ(-Math.PI * 0.65), m, T(0.05, 0.045, 0));
};
/** coffee pot (enamel / silver) */
export const coffeePot = (b: Batch, M: THREE.Matrix4, c = "#d9dde2") => {
  const m = phong("pot" + c, { color: c, specular: "#ffffff", shininess: 90 });
  b.at(M, lathe([[0.001, 0], [0.07, 0], [0.08, 0.02], [0.075, 0.12], [0.06, 0.18], [0.05, 0.2], [0.055, 0.21], [0.001, 0.215]], 28), m);
  b.at(M, sph(0.015), m, T(0, 0.225, 0));
  b.at(M, rod(V(0.06, 0.06, 0), V(0.12, 0.18, 0), 0.012), m);
  b.at(M, torus(0.045, 0.01, 6, 16, Math.PI).rotateZ(-Math.PI / 2), col("#2a2218"), T(-0.08, 0.11, 0));
};
/** stacks / loose sheets of paper */
export const papers = (b: Batch, M: THREE.Matrix4, w: number, d: number, n: number, mats: THREE.Material[], seed = 1) => {
  const r = rng(seed);
  for (let i = 0; i < n; i++) b.at(M, box(w, 0.0025, d), pick(r, mats), T(U(r, -0.01, 0.01), 0.00125 + i * 0.0026, U(r, -0.01, 0.01), U(r, -0.08, 0.08)));
};
/** folder (manila) with a tab, flat */
export const folder = (b: Batch, M: THREE.Matrix4, mat: THREE.Material, edge = "#c69a52") => {
  b.at(M, box(0.24, 0.012, 0.32), lam("folderEdge" + edge, { color: edge }));
  b.at(M, plane(0.24, 0.32).rotateX(-Math.PI / 2), mat, T(0, 0.0065, 0));
  b.at(M, box(0.08, 0.004, 0.02), lam("folderEdge" + edge, { color: edge }), T(-0.06, 0.004, -0.17));
};
/** horizontal pipe run with brackets */
export const pipeRun = (b: Batch, pts: THREE.Vector3[], r: number, mat: THREE.Material) => {
  for (let i = 0; i < pts.length - 1; i++) b.add(rod(pts[i], pts[i + 1], r, 12), mat);
  for (let i = 1; i < pts.length - 1; i++) b.add(sph(r * 1.25, 12, 8), mat, T(pts[i].x, pts[i].y, pts[i].z));
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], c = pts[i + 1], L = a.distanceTo(c);
    for (let k = 0.5; k < L; k += 1.2) { const p = a.clone().lerp(c, k / L); b.add(cyl(r * 1.35, r * 1.35, r * 1.2, 12).translate(0, -r * 0.6, 0), mat, new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), c.clone().sub(a).normalize()), V(1, 1, 1))); }
  }
};
/** cast iron radiator (front +z) */
export const radiator = (b: Batch, M: THREE.Matrix4, w: number, h: number, mat: THREE.Material) => {
  const n = Math.round(w / 0.06);
  for (let i = 0; i < n; i++) b.at(M, rbox(0.045, h, 0.16, 0.02, 2), mat, T(-w / 2 + (i + 0.5) * (w / n), h / 2 + 0.1, 0));
  b.at(M, rod(V(-w / 2, 0.14, 0), V(w / 2, 0.14, 0), 0.02), mat);
  b.at(M, rod(V(-w / 2, h + 0.06, 0), V(w / 2, h + 0.06, 0), 0.02), mat);
  for (const s of [-1, 1]) b.at(M, cyl(0.02, 0.02, 0.1), mat, T(s * (w / 2 - 0.04), 0, 0));
};
/** potted plant (leafy) */
export const pottedPlant = (b: Batch, M: THREE.Matrix4, h: number, pot = "#b8603e", leaf = "#4f9a46", seed = 3) => {
  const r = rng(seed);
  b.at(M, lathe([[0.001, 0], [0.11, 0], [0.13, 0.2], [0.145, 0.22], [0.145, 0.25], [0.12, 0.25], [0.001, 0.23]], 20).scale(h / 0.9, h / 0.9, h / 0.9), phong("pot" + pot, { color: pot, specular: "#ffd0b0", shininess: 25 }));
  const lm = lam("leaf" + leaf, { color: leaf });
  for (let i = 0; i < 9; i++) { const a = U(r, 0, TAU), d = U(r, 0, 0.12) * h, y = U(r, 0.35, 0.9) * h; b.at(M, sph(U(r, 0.08, 0.14) * h, 12, 8).scale(1, 0.75, 1), lm, T(Math.cos(a) * d, y, Math.sin(a) * d)); }
  for (let i = 0; i < 5; i++) { const a = U(r, 0, TAU); b.at(M, rod(V(0, 0.2 * h, 0), V(Math.cos(a) * 0.1 * h, 0.55 * h, Math.sin(a) * 0.1 * h), 0.008), col("#3e6b2f")); }
};
/** globe on a stand */
export const globe = (b: Batch, M: THREE.Matrix4, wood: THREE.Material) => {
  for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU; b.at(M, rod(V(0, 0.55, 0), V(Math.cos(a) * 0.22, 0, Math.sin(a) * 0.22), 0.02), wood); }
  b.at(M, torus(0.22, 0.01, 6, 32, Math.PI).rotateZ(Math.PI / 2 + 0.4), brass(), T(0, 0.85, 0));
  const gm = lam("globeMap", { map: globeTex() });
  b.at(M, sph(0.2, 28, 20).rotateZ(0.4), gm, T(0, 0.85, 0));
  b.at(M, cyl(0.03, 0.04, 0.08), wood, T(0, 0.55, 0));
};
const globeTex = () => ctex("globe", 1024, 512, (g, r) => {
  g.fillStyle = "#6fa9c4"; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 26; i++) { g.fillStyle = pick(r, ["#e2cf96", "#d6bd7f", "#c9d58f"]); g.beginPath(); g.ellipse(U(r, 0, 1024), U(r, 90, 420), U(r, 30, 120), U(r, 20, 80), U(r, 0, 3), 0, TAU); g.fill(); }
  g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 2;
  for (let x = 0; x < 1024; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
  for (let y = 64; y < 512; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
});
/** door (front +z) with frame, panels, brass knob; glassText adds a frosted glass panel with text */
export const door = (b: Batch, M: THREE.Matrix4, w: number, h: number, wood: THREE.Material, frame: THREE.Material, glassText?: THREE.Material) => {
  b.at(M, boxAt(-w / 2 - 0.08, 0, 0, -w / 2, h + 0.08, 0.04), frame);
  b.at(M, boxAt(w / 2, 0, 0, w / 2 + 0.08, h + 0.08, 0.04), frame);
  b.at(M, boxAt(-w / 2 - 0.08, h, 0, w / 2 + 0.08, h + 0.1, 0.045), frame);
  b.at(M, boxAt(-w / 2, 0, 0, w / 2, h, 0.03), wood);
  const panel = (x0: number, y0: number, x1: number, y1: number) => {
    b.at(M, boxAt(x0, y0, 0.03, x1, y0 + 0.02, 0.045), wood); b.at(M, boxAt(x0, y1 - 0.02, 0.03, x1, y1, 0.045), wood);
    b.at(M, boxAt(x0, y0, 0.03, x0 + 0.02, y1, 0.045), wood); b.at(M, boxAt(x1 - 0.02, y0, 0.03, x1, y1, 0.045), wood);
  };
  panel(-w / 2 + 0.1, 0.12, w / 2 - 0.1, h * 0.45);
  if (glassText) b.at(M, plane(w - 0.24, h * 0.4), glassText, T(0, h * 0.72, 0.035));
  else panel(-w / 2 + 0.1, h * 0.5, w / 2 - 0.1, h - 0.12);
  b.at(M, sph(0.035), brass(), T(w / 2 - 0.1, h * 0.47, 0.08));
  b.at(M, cyl(0.012, 0.012, 0.05).rotateX(Math.PI / 2), brass(), T(w / 2 - 0.1, h * 0.47, 0.03));
};
/** window in a wall facing +z: frame, painted view (emissive), muntins, sill, optional venetian blinds */
export const windowUnit = (b: Batch, parent: THREE.Object3D, M: THREE.Matrix4, w: number, h: number, view: THREE.Texture, frame: THREE.Material, o: { blinds?: number; blindCol?: string; arch?: boolean; panesX?: number; panesY?: number; glowK?: number } = {}) => {
  const fw = 0.07;
  const viewM = new THREE.MeshBasicMaterial({ map: view, color: new THREE.Color(1, 1, 1).multiplyScalar(o.glowK ?? 1.25) });
  const vm = new THREE.Mesh(o.arch ? archGeo(w, h) : plane(w, h), viewM);
  M.decompose(vm.position, vm.quaternion, vm.scale); vm.translateZ(-0.04); vm.translateY(h / 2);
  parent.add(vm);
  if (!o.arch) {
    b.at(M, boxAt(-w / 2 - fw, -fw, 0, w / 2 + fw, 0, 0.06), frame);
    b.at(M, boxAt(-w / 2 - fw, h, 0, w / 2 + fw, h + fw, 0.06), frame);
  } else {
    const ar = new THREE.TorusGeometry(w / 2 + fw / 2, fw / 2, 6, 32, Math.PI).scale(1, 1, 1);
    b.at(M, ar, frame, T(0, h - w / 2, 0.03));
    b.at(M, boxAt(-w / 2 - fw, -fw, 0, w / 2 + fw, 0, 0.06), frame);
  }
  const sideH = o.arch ? h - w / 2 : h;
  b.at(M, boxAt(-w / 2 - fw, 0, 0, -w / 2, sideH, 0.06), frame);
  b.at(M, boxAt(w / 2, 0, 0, w / 2 + fw, sideH, 0.06), frame);
  const px = o.panesX ?? 2, py = o.panesY ?? 3;
  for (let i = 1; i < px; i++) b.at(M, boxAt(-w / 2 + (i * w) / px - 0.015, 0, 0.0, -w / 2 + (i * w) / px + 0.015, sideH, 0.035), frame);
  for (let j = 1; j < py; j++) b.at(M, boxAt(-w / 2, (j * sideH) / py - 0.015, 0, w / 2, (j * sideH) / py + 0.015, 0.035), frame);
  b.at(M, boxAt(-w / 2 - fw - 0.04, -fw - 0.04, 0, w / 2 + fw + 0.04, -fw, 0.16), frame); // sill
  if (o.blinds) { // venetian blinds: slats tilted, lowered to `blinds` fraction of the height
    const sm = phong("slat" + (o.blindCol ?? "#e8dcc0"), { color: o.blindCol ?? "#e8dcc0", specular: "#ffffff", shininess: 30, side: THREE.DoubleSide });
    const n = Math.round((h * o.blinds) / 0.045);
    for (let i = 0; i < n; i++) b.at(M, box(w + 0.02, 0.003, 0.05), sm, T(0, h - 0.04 - i * 0.045, 0.09, 0, 0.55));
    b.at(M, boxAt(-w / 2 - 0.03, h - 0.03, 0.06, w / 2 + 0.03, h + 0.03, 0.13), sm);
    b.at(M, boxAt(-w / 2 - 0.01, h - 0.05 - n * 0.045, 0.07, w / 2 + 0.01, h - 0.035 - n * 0.045, 0.12), sm);
    for (const s of [-0.3, 0.3]) b.at(M, box(0.004, h * o.blinds, 0.004), col("#f2ead6"), T(s * w, h - (h * o.blinds) / 2, 0.11));
  }
};
const archGeo = (w: number, h: number) => {
  const s = new THREE.Shape(), r = w / 2;
  s.moveTo(-r, -h / 2); s.lineTo(r, -h / 2); s.lineTo(r, h / 2 - r); s.absarc(0, h / 2 - r, r, 0, Math.PI, false); s.lineTo(-r, -h / 2);
  const g = new THREE.ShapeGeometry(s, 24);
  const p = g.getAttribute("position"), uv = g.getAttribute("uv") as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + r) / w, (p.getY(i) + h / 2) / h);
  return g;
};
/** wall clock (round, wood rim); returns the mesh group (face can be swapped) */
export const wallClock = (parent: THREE.Object3D, M: THREE.Matrix4, r: number, face: THREE.Texture, rim: THREE.Material) => {
  const g = new THREE.Group(); g.name = "wallClock";
  M.decompose(g.position, g.quaternion, g.scale);
  g.add(mesh(cyl(r + 0.03, r + 0.03, 0.06, 32).rotateX(Math.PI / 2).translate(0, 0, 0.03), rim));
  g.add(mesh(new THREE.CircleGeometry(r, 40).translate(0, 0, 0.061), printed("clockFace" + face.uuid, face, 0.3)));
  g.add(mesh(torus(r + 0.015, 0.012, 8, 40).translate(0, 0, 0.065), brass()));
  parent.add(g);
  return g;
};
/** glass bottle (body r, height h) with a label band and a cork / stopper */
export const bottle = (b: Batch, M: THREE.Matrix4, h: number, r: number, glassCol: string, label?: THREE.Material, stopper = "#b58a5a", kind: "round" | "square" | "flask" = "round") => {
  const gm = glass(glassCol, 0.55);
  if (kind === "flask") b.at(M, lathe([[0.001, 0], [r, 0], [r * 1.02, r * 0.3], [r * 0.25, h * 0.7], [r * 0.25, h], [0.001, h]], 24), gm);
  else if (kind === "square") b.at(M, rbox(r * 1.8, h * 0.72, r * 1.8, r * 0.2, 2), gm, T(0, h * 0.36, 0));
  else b.at(M, lathe([[0.001, 0], [r, 0.004], [r, h * 0.62], [r * 0.4, h * 0.78], [r * 0.32, h * 0.92], [0.001, h * 0.92]], 24), gm);
  if (kind !== "flask") b.at(M, lathe([[0.001, 0.003], [r * 0.93, 0.004], [r * 0.93, h * (0.25 + 0.3 * ((r * 97) % 1))], [0.001, h * 0.3]], 20), col(glassCol === "#5a3a1e" ? "#3a2210" : "#d8c48a"));
  if (label) b.at(M, kind === "square" ? plane(r * 1.6, h * 0.3) : new THREE.CylinderGeometry(r * 1.01, r * 1.01, h * 0.28, 24, 1, true, -Math.PI / 2, Math.PI), label, kind === "square" ? T(0, h * 0.35, r * 0.91) : T(0, h * 0.33, 0));
  b.at(M, cyl(r * 0.33, r * 0.3, h * 0.1, 12), col(stopper), T(0, h * (kind === "flask" ? 0.98 : 0.9), 0));
};
/** books lying flat (a stack) */
export const bookStack = (b: Batch, M: THREE.Matrix4, n: number, seed = 1) => {
  const r = rng(seed * 13 + 1);
  let y = 0;
  for (let i = 0; i < n; i++) {
    const t = U(r, 0.025, 0.05), w = U(r, 0.18, 0.26), d = U(r, 0.13, 0.18), c = pick(r, BOOK_COLS);
    b.at(M, box(w, t, d), lam("book" + c, { map: spineTex(c) }), T(U(r, -0.015, 0.015), y + t / 2, U(r, -0.015, 0.015), U(r, -0.2, 0.2)));
    b.at(M, box(w - 0.01, t - 0.006, d - 0.004), col("#efe6cc"), T(U(r, -0.002, 0.002) + 0.006, y + t / 2, 0, 0));
    y += t;
  }
  return y;
};
/** sandwich of the right shape for a desk / tray (not used by characters) */
export const pushPin = (b: Batch, M: THREE.Matrix4, c: string) => {
  b.at(M, cyl(0.012, 0.014, 0.012, 12).rotateX(Math.PI / 2), phong("pin" + c, { color: c, specular: "#ffffff", shininess: 80 }), T(0, 0, 0.004));
  b.at(M, sph(0.014, 12, 8), phong("pin" + c, { color: c, specular: "#ffffff", shininess: 80 }), T(0, 0, 0.022));
};

// ------------------------------------------------------------------------------------------------ shared hero props
const leatherBrown = () => phong("caseLeather", { color: "#ffffff", map: leatherTex("case", "#8a4d2a"), specular: "#ffd9b0", shininess: 22 });
/** briefcase: upright, bottom at y = 0, front +z, w 0.44 x h 0.32 x d 0.1, with handle, brass clasps, chain + handcuff.
 *  userData.setCuff(k): 0 = cuff open, 1 = closed. Children: "caseBody", "chain", "cuff", "cuffJaw". */
export const makeBriefcase = (o: { chain?: boolean; cuffOpen?: number } = {}) => {
  const g = new THREE.Group(); g.name = "briefcase";
  const L = leatherBrown(), dark = phong("caseDark", { color: "#5a2f18", specular: "#ffcfa0", shininess: 18 }), br = brass();
  const body = new THREE.Group(); body.name = "caseBody"; g.add(body);
  batchInto(body, (b) => {
    b.add(rbox(0.44, 0.3, 0.1, 0.025, 3), L, T(0, 0.15, 0));
    b.add(rbox(0.445, 0.11, 0.104, 0.02, 3), dark, T(0, 0.255, 0)); // flap
    b.add(box(0.44, 0.006, 0.105), dark, T(0, 0.2, 0)); // stitch line
    for (const s of [-1, 1]) {
      b.add(rbox(0.04, 0.05, 0.016, 0.006, 2), br, T(s * 0.12, 0.215, 0.052));
      b.add(box(0.012, 0.03, 0.006), dark, T(s * 0.12, 0.248, 0.056));
      b.add(rbox(0.03, 0.02, 0.112, 0.004, 2), dark, T(s * 0.205, 0.008, 0)); // feet
    }
    for (const s of [-1, 1]) b.add(box(0.02, 0.012, 0.03), br, T(s * 0.06, 0.305, 0));
    b.add(torus(0.06, 0.012, 8, 24, Math.PI).scale(1, 0.75, 1), dark, T(0, 0.305, 0));
    // embossed initials plate
    b.add(box(0.07, 0.022, 0.003), br, T(0, 0.12, 0.051));
  });
  if (o.chain !== false) {
    const chain = new THREE.Group(); chain.name = "chain"; g.add(chain);
    const cm = metal("#9aa3ad", 70, "#ffffff");
    const N = 12;
    batchInto(chain, (b) => {
      for (let i = 0; i < N; i++) {
        const u = i / (N - 1);
        const p = V(0.06 + u * 0.22, 0.31 - Math.sin(u * Math.PI) * 0.05 - u * 0.06, 0.02 + u * 0.08);
        b.add(torus(0.012, 0.003, 6, 12).scale(1.4, 1, 1), cm, T(p.x, p.y, p.z, 0.3, i % 2 ? Math.PI / 2 : 0, -0.4));
      }
    });
    const cuff = new THREE.Group(); cuff.name = "cuff"; cuff.position.set(0.3, 0.17, 0.11); g.add(cuff);
    batchInto(cuff, (b) => {
      b.add(torus(0.045, 0.007, 8, 28, Math.PI), cm, T(0, 0, 0, 0, Math.PI / 2));
      b.add(box(0.03, 0.022, 0.016), cm, T(0, 0.045, 0));
    });
    const jaw = new THREE.Group(); jaw.name = "cuffJaw"; jaw.position.set(0, -0.045, 0); cuff.add(jaw);
    jaw.add(mesh(torus(0.045, 0.006, 8, 28, Math.PI).translate(0, 0.045, 0), cm, T(0, 0, 0, 0, Math.PI / 2)));
    // jaw hinge: rotate about the hinge (local x) -> open swings down/out
    const set = (k: number) => { jaw.rotation.x = (1 - k) * 1.6; };
    set(1 - (o.cuffOpen ?? 1));
    g.userData.setCuff = set;
  }
  return g;
};
/** manila envelope lying flat (top face +y), 0.34 x 0.24, "TOP SECRET" stamp, string-and-button fastener, flap
 *  hinge "envFlap" at the far edge (-z). userData.setOpen(k): 0 closed .. 1 flap open + letter half out ("envLetter") */
export const makeEnvelope = () => {
  const g = new THREE.Group(); g.name = "envelope";
  const W = 0.34, D = 0.24;
  const front = ptex("envFront", 1536, 1084, (c, r) => {
    paperBase(c, 1536, 1084, r, "#d9b77c");
    for (let i = 0; i < 6; i++) blotch(c, U(r, 0, 1536), U(r, 0, 1084), U(r, 100, 300), 1.4, "150,100,40", 0.12);
    stampText(c, "TOP SECRET", 768, 560, 220, "#c0161b", -0.1, true, r);
    text(c, "MOST SECRET  -  BY HAND OF OFFICER ONLY", 768, 160, 54, FONT.type, "#2a2018", "center", 1300, "bold");
    text(c, "Gen. Sir H. Alexander", 768, 860, 66, FONT.hand, "#1d2340", "center", 1200);
    c.strokeStyle = "rgba(90,60,20,0.5)"; c.lineWidth = 4; c.strokeRect(24, 24, 1488, 1036);
  });
  const fm = printed("envFront", front, 0.25), edge = col("#c9a465");
  const base = new THREE.Group(); base.name = "envBody"; g.add(base);
  batchInto(base, (b) => {
    b.add(box(W, 0.008, D), edge, T(0, 0.004, 0));
    b.add(flat(W, D), fm, T(0, 0.0085, 0));
  });
  const letter = new THREE.Group(); letter.name = "envLetter"; g.add(letter);
  const lt = ptex("envLetterTex", 1024, 720, (c, r) => {
    paperBase(c, 1024, 720, r, "#f4eedd");
    text(c, "OPERATION HUSKY", 512, 90, 64, FONT.type, "#1a1a1a", "center", 900, "bold");
    text(c, "Target:  GREECE", 512, 200, 78, FONT.type, "#a1121a", "center", 900, "bold");
    textLines(c, r, 90, 300, 840, 7, 52, 34, FONT.type, "#2a2a2a");
  });
  letter.add(mesh(box(W * 0.9, 0.002, D * 0.85), col("#f4eedd"), T(0, 0.006, 0)));
  letter.add(mesh(flat(W * 0.9, D * 0.85), printed("envLetter", lt, 0.3), T(0, 0.0072, 0)));
  const flap = new THREE.Group(); flap.name = "envFlap"; flap.position.set(0, 0.009, -D / 2); g.add(flap);
  const fs = new THREE.Shape(); fs.moveTo(-W / 2, 0); fs.lineTo(W / 2, 0); fs.lineTo(W * 0.06, D * 0.55); fs.quadraticCurveTo(0, D * 0.6, -W * 0.06, D * 0.55); fs.lineTo(-W / 2, 0);
  const fg = new THREE.ShapeGeometry(fs).rotateX(Math.PI / 2); // into +z (towards the front), lying flat
  const flapM = col("#cfaa6d", THREE.DoubleSide);
  flap.add(mesh(fg, flapM));
  flap.add(mesh(cyl(0.018, 0.018, 0.004, 20), col("#7a1f16"), T(0, 0.002, D * 0.45))); // button
  g.add(mesh(cyl(0.018, 0.018, 0.004, 20), col("#7a1f16"), T(0, 0.0085, D * 0.25)));
  const set = (k: number) => {
    flap.rotation.x = -Math.min(1, k * 1.6) * 2.4;
    letter.position.z = -Math.max(0, k - 0.5) * 2 * D * 0.55; letter.position.y = Math.max(0, k - 0.5) * 0.02;
  };
  set(0);
  g.userData.setOpen = set;
  return g;
};

// ------------------------------------------------------------------------------------------------ misc
/** generic document texture (letterhead + body text), key-cached */
export const docTex = (key: string, o: { head?: string; sub?: string; stamp?: string; stampCol?: string; paper?: string; lines?: number; hand?: boolean } = {}) =>
  ptex("doc" + key, 768, 1024, (g, r) => {
    paperBase(g, 768, 1024, r, o.paper ?? "#f3ecd8");
    if (o.head) text(g, o.head, 384, 90, 44, FONT.serif, "#1f1f2a", "center", 680, "bold");
    if (o.sub) text(g, o.sub, 384, 140, 26, FONT.type, "#333", "center", 680);
    g.fillStyle = "#333"; g.fillRect(70, 170, 628, 3);
    textLines(g, r, 70, 230, 628, o.lines ?? 14, 46, o.hand ? 30 : 24, o.hand ? FONT.hand : FONT.type, o.hand ? "#1d2a5a" : "#2a2a2a");
    if (o.stamp) stampText(g, o.stamp, 470, 820, 70, o.stampCol ?? "#b8141a", -0.2, true, r);
  });
/** marks helper: round a V3 */
export const v3 = (x: number, y: number, z: number): V3 => [Math.round(x * 1000) / 1000, Math.round(y * 1000) / 1000, Math.round(z * 1000) / 1000];
/** a set's practical lamps (for the lights agent) */
export const setPracticals = (root: THREE.Object3D, list: Practical[]) => { root.userData.practicals = list; };
/** count triangles under an object (for the < 300k budget) */
export const triCount = (o: THREE.Object3D) => {
  let n = 0;
  o.traverse((c) => { const m = c as THREE.Mesh; if (m.isMesh && m.geometry) { const g = m.geometry; n += (g.index ? g.index.count : g.getAttribute("position").count) / 3; } });
  return Math.round(n);
};
