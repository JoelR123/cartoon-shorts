// COBRA town builders (SETS agent): plaster houses with REAL window / door holes (extruded walls, so every opening has
// a reveal that catches light and shadow), recessed window interiors that glow at night, painted louvred shutters,
// sills, flower boxes, small iron balconies, arched doors with steps, hip / gable terracotta roofs with ridge caps,
// grime + contact AO at every wall base, plus plank fences, wattle fences and simple backdrop houses.
// Wall / ground uvs are in metres / TILE (3 m per plaster repeat).
import * as THREE from "three";
import { Batch, T, V, boxAt, boxMap, cyl, sph, lathe, rod, TAU, U, pick } from "./_interior_kit";
import { pm, pc, pp, pg, AO, ironM } from "./cobra_kit";
import { plasterCob, shutterCob, plankCob, windowCob, roofHD, rng, jit, wickerCob } from "../paint";
import type { LightId } from "../contract";

export const TILE = 3;
type R = () => number;

// ------------------------------------------------------------------------------------------------ materials
export const wallM = (hex: string, key = "a") => pm("wall" + hex + key, () => ({ color: hex, map: plasterCob(key) }));
export const trimM = (hex: string) => pm("trim" + hex, () => ({ color: hex, map: plasterCob("trim", 0) }));
export const shutterM = (hex: string) => pm("shut" + hex, () => ({ color: hex, map: shutterCob() }));
export const woodM = (hex: string, key = "a") => pm("wood" + hex + key, () => ({ color: hex, map: plankCob(key) }));
export const roofM = (hex: string) => pm("roof" + hex, () => ({ map: roofHD(hex), side: THREE.DoubleSide }));
export const wickerM = (hex = "#e8c48a") => pm("wicker" + hex, () => ({ color: hex, map: wickerCob() }));

/** window interiors: 3 curtain variants x (lit at night | dark at night). Colours are set per LightId in setWindows. */
const CURTAINS = ["#b8463a", "#3f6f9a", "#d8b45a"];
const WIN: { m: THREE.MeshBasicMaterial; lit: boolean }[] = [];
export const winM = (v: number, lit: boolean) => {
  const k = (v % 3) * 2 + (lit ? 1 : 0);
  if (!WIN[k]) WIN[k] = { m: pg("win" + k, "#ffffff", 1, { map: windowCob("c" + (v % 3), CURTAINS[v % 3]) }) as THREE.MeshBasicMaterial, lit };
  return WIN[k].m;
};
const WINCOL: Record<LightId, [string, number, string, number]> = { // [lit colour, k, dark colour, k]
  day: ["#7d8a9c", 0.42, "#7d8a9c", 0.42], golden: ["#c08a6a", 0.55, "#9a7a78", 0.4], morning: ["#b08a7a", 0.5, "#8a7a86", 0.42],
  night: ["#ffb35a", 2.1, "#2a3a66", 0.5], interior: ["#7d8a9c", 0.42, "#7d8a9c", 0.42], kidroom: ["#7d8a9c", 0.42, "#7d8a9c", 0.42],
};
export const setWindows = (light: LightId) => {
  const [lc, lk, dc, dk] = WINCOL[light];
  for (const w of WIN) if (w) w.m.color.set(w.lit ? lc : dc).multiplyScalar(w.lit ? lk : dk);
};

// ------------------------------------------------------------------------------------------------ geometry helpers
export type Hole = { x: number; y: number; w: number; h: number; arch?: boolean };
const holePath = (p: THREE.Path, h: Hole, cw: boolean) => {
  const { x, y, w } = h, top = y + h.h;
  if (!h.arch) {
    const pts: [number, number][] = [[x - w / 2, y], [x + w / 2, y], [x + w / 2, top], [x - w / 2, top]];
    if (cw) pts.reverse();
    p.moveTo(...pts[0]); for (const q of pts.slice(1)) p.lineTo(...q); p.closePath();
  } else {
    const r = w / 2, sy = top - r;
    if (!cw) { p.moveTo(x - r, y); p.lineTo(x + r, y); p.lineTo(x + r, sy); p.absarc(x, sy, r, 0, Math.PI, false); p.lineTo(x - r, y); }
    else { p.moveTo(x - r, y); p.lineTo(x - r, sy); p.absarc(x, sy, r, Math.PI, 0, true); p.lineTo(x + r, y); p.lineTo(x - r, y); }
  }
};
/** wall slab len x h (local x 0..len, y 0..h), outer face at z = 0 facing +z, thickness t into -z, with holes */
export const wallGeo = (len: number, h: number, holes: Hole[], t = 0.3, topY?: (x: number) => number) => {
  const s = new THREE.Shape();
  s.moveTo(0, 0); s.lineTo(len, 0);
  if (topY) { const n = 12; for (let i = 0; i <= n; i++) { const x = len - (i / n) * len; s.lineTo(x, topY(x)); } }
  else { s.lineTo(len, h); s.lineTo(0, h); }
  s.lineTo(0, 0);
  for (const ho of holes) { const p = new THREE.Path(); holePath(p, ho, true); s.holes.push(p); }
  const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 10 }).translate(0, 0, -t);
  const uv = g.getAttribute("uv") as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / TILE, uv.getY(i) / TILE);
  return g;
};
/** flat shape (rect or arch) w x h with base at y = 0, centred on x, facing +z; uv 0..1 */
export const openingGeo = (w: number, h: number, arch: boolean) => {
  const s = new THREE.Shape(); holePath(s, { x: 0, y: 0, w, h, arch }, false);
  const g = new THREE.ShapeGeometry(s, 12);
  const p = g.getAttribute("position"), uv = g.getAttribute("uv") as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + w / 2) / w, p.getY(i) / h);
  return g;
};
/** a box with metre uvs (tile) */
export const tb = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = TILE) => boxAt(x0, y0, z0, x1, y1, z1, tile);

/** a face frame: origin at (ax, y0, az) walking along d = (n.z, -n.x), local +z = outward normal n */
export const faceM = (ax: number, az: number, n: [number, number], y0 = 0) => T(ax, y0, az, Math.atan2(n[0], n[1]) );
// check: ry = atan2(nx, nz) maps local z (0,0,1) -> (sin ry, 0, cos ry) = n, local x -> (cos ry, 0, -sin ry) = (nz, -nx) = d

// ------------------------------------------------------------------------------------------------ openings
export type WinKind = "rect" | "arch" | "door" | "archDoor" | "shop";
export type Opening = { kind: WinKind; x: number; y: number; w?: number; h?: number; shut?: "open" | "closed" | "none"; box?: boolean; balcony?: boolean; lit?: boolean; lamp?: boolean; step?: boolean; awning?: string };
export type FaceStyle = { wall: THREE.Material; trim: THREE.Material; shutter: THREE.Material; door: THREE.Material; curtain: number; flowers: string[] };
const DIMS: Record<WinKind, [number, number]> = { rect: [0.82, 1.3], arch: [0.9, 1.65], door: [1.0, 2.15], archDoor: [1.15, 2.45], shop: [1.9, 2.7] };
export const holeOf = (o: Opening): Hole => {
  const [w, h] = DIMS[o.kind];
  return { x: o.x, y: o.y, w: o.w ?? w, h: o.h ?? h, arch: o.kind === "arch" || o.kind === "archDoor" || o.kind === "shop" };
};
const flowerCols = [["#e8344a", "#ff6a7a", "#f4f0e8"], ["#ff5fa8", "#e23a8a", "#ffd0e4"], ["#ff8a2a", "#ffcf3a", "#e8344a"], ["#c03ac0", "#ff70d0", "#ffffff"]];
/** flowers: small lobes on a green mound (geraniums / bougainvillea) */
export const flowerMound = (b: Batch, M: THREE.Matrix4, w: number, d: number, h: number, cols: string[], r: R, n = 18) => {
  const leaf = pc("#3f7a32"), leaf2 = pc("#56963e");
  for (let i = 0; i < Math.max(3, Math.round(w / 0.16)); i++) b.at(M, sph(1, 10, 7), i % 2 ? leaf : leaf2, T(-w / 2 + (i + 0.5) * (w / Math.max(3, Math.round(w / 0.16))), h * 0.45, U(r, -d / 4, d / 4), 0, 0, 0, [U(r, 0.09, 0.13), h * 0.55, d * 0.5]));
  for (let i = 0; i < n; i++) b.at(M, sph(1, 8, 6), pc(pick(r, cols)), T(U(r, -w / 2, w / 2), U(r, h * 0.55, h * 1.1), U(r, -d / 2, d / 2), 0, 0, 0, U(r, 0.035, 0.06)));
  for (let i = 0; i < Math.round(n / 3); i++) b.at(M, sph(1, 8, 6), leaf, T(U(r, -w / 2, w / 2), U(r, h * 0.2, h * 0.7), d / 2 + 0.02, 0, 0.4, 0, [0.05, 0.12, 0.03])); // trailing
};
/** terracotta pot with a plant (geranium or small agave), base at origin */
export const pot = (b: Batch, M: THREE.Matrix4, s: number, r: R, kind: "flower" | "spiky" | "bush" = "flower") => {
  const terr = pp("terracotta", () => ({ color: "#c0603c", specular: "#ffcaa0", shininess: 18 }));
  b.at(M, lathe([[0.001, 0], [0.13, 0], [0.17, 0.26], [0.19, 0.27], [0.19, 0.31], [0.15, 0.31], [0.001, 0.28]], 18).scale(s, s, s), terr);
  if (kind === "spiky") {
    for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + U(r, -0.2, 0.2); b.at(M, cyl(0.001, 0.025 * s, 0.45 * s, 5), pc("#5f8f4a"), T(Math.cos(a) * 0.04 * s, 0.28 * s, Math.sin(a) * 0.04 * s, 0, Math.sin(a) * 0.6, -Math.cos(a) * 0.6)); }
  } else if (kind === "bush") {
    for (let i = 0; i < 6; i++) b.at(M, sph(1, 10, 8), i % 2 ? pc("#3f7a32") : pc("#4f8f3a"), T(U(r, -0.08, 0.08) * s, (0.38 + U(r, 0, 0.18)) * s, U(r, -0.08, 0.08) * s, 0, 0, 0, U(r, 0.1, 0.15) * s));
  } else flowerMound(b, M.clone().multiply(T(0, 0.27 * s, 0)), 0.3 * s, 0.3 * s, 0.22 * s, pick(r, flowerCols), r, 12);
};

/** decorate a face: openings with recessed interiors, frames, sills, shutters, flower boxes, balconies, steps */
export const decorate = (b: Batch, M: THREE.Matrix4, ops: Opening[], st: FaceStyle, r: R, t = 0.3, ao?: { a: AO; fx: (lx: number) => [number, number]; n: [number, number] }) => {
  const frame = pc("#efe6d2"), iron = ironM();
  for (const o of ops) {
    const h = holeOf(o), { x, y, w } = h, H = h.h, door = o.kind === "door" || o.kind === "archDoor";
    const recess = door ? 0.2 : 0.17;
    // interior / door leaf
    if (door) {
      b.at(M, openingGeo(w, H, !!h.arch), st.door, T(x, y, -recess));
      const nP = w > 1.05 ? 2 : 1;
      for (let k = 0; k < nP; k++) { // raised panels
        const cx = x - w / 2 + (k + 0.5) * (w / nP), pw = w / nP - 0.16;
        b.at(M, tb(cx - pw / 2, y + 0.15, -recess, cx + pw / 2, y + H * 0.42, -recess + 0.03, 1), st.door);
        b.at(M, tb(cx - pw / 2, y + H * 0.48, -recess, cx + pw / 2, y + H * (h.arch ? 0.62 : 0.86), -recess + 0.03, 1), st.door);
      }
      b.at(M, sph(0.035, 10, 8), pp("brassK", () => ({ color: "#d6a648", specular: "#fff0c0", shininess: 70 })), T(x + w / 2 - 0.13, y + 1.0, -recess + 0.05));
      if (o.step !== false) b.at(M, tb(x - w / 2 - 0.15, 0, 0, x + w / 2 + 0.15, Math.max(0.02, y), 0.35, 1), st.trim);
    } else {
      b.at(M, openingGeo(w, H, !!h.arch), winM(st.curtain + (o.x > 0 ? 1 : 0), o.lit ?? r() < 0.65), T(x, y, -recess));
      // frame + glazing bars
      b.at(M, tb(x - w / 2, y, -recess, x + w / 2, y + 0.05, -recess + 0.05, 1), frame);
      b.at(M, tb(x - 0.022, y, -recess, x + 0.022, y + H - 0.02, -recess + 0.04, 1), frame);
      b.at(M, tb(x - w / 2, y + H * 0.58, -recess, x + w / 2, y + H * 0.58 + 0.035, -recess + 0.04, 1), frame);
      if (!h.arch) b.at(M, tb(x - w / 2, y + H - 0.05, -recess, x + w / 2, y + H, -recess + 0.05, 1), frame);
    }
    // surround: sill + lintel (rect) or keystone (arch), trim colour
    if (!door) b.at(M, tb(x - w / 2 - 0.1, y - 0.07, -0.05, x + w / 2 + 0.1, y, 0.13, 1), st.trim);
    if (!h.arch) {
      b.at(M, tb(x - w / 2 - 0.12, y + H, -0.02, x + w / 2 + 0.12, y + H + 0.14, 0.05, 1), st.trim);
      for (const s of [-1, 1]) b.at(M, tb(x + s * (w / 2 + 0.06) - 0.06, y, -0.02, x + s * (w / 2 + 0.06) + 0.06, y + H, 0.03, 1), st.trim);
    } else {
      const rr = w / 2, cy = y + H - rr;
      b.at(M, new THREE.ExtrudeGeometry(new THREE.Shape(ringShape(rr, rr + 0.13)), { depth: 0.04, bevelEnabled: false, curveSegments: 14 }), st.trim, T(x, cy, -0.01));
      b.at(M, tb(x - 0.08, y + H - 0.02, -0.01, x + 0.08, y + H + 0.16, 0.06, 1), st.trim); // keystone
      for (const s of [-1, 1]) b.at(M, tb(x + s * (rr + 0.065) - 0.065, y, -0.01, x + s * (rr + 0.065) + 0.065, cy, 0.03, 1), st.trim);
    }
    // shutters
    const shut = o.shut ?? (door ? "none" : "open");
    if (shut !== "none" && !h.arch) {
      for (const s of [-1, 1]) {
        const leaf = new THREE.PlaneGeometry(w / 2, H - 0.02).translate(s * w / 4, (H - 0.02) / 2, 0);
        if (shut === "closed") b.at(M, leaf, st.shutter, T(x, y + 0.01, -0.06));
        else b.at(M, leaf, st.shutter, T(x + s * w / 2 + s * 0.02, y + 0.01, 0.035, -s * U(r, 0.12, 0.45))); // swung open against the wall
      }
    }
    // flower box
    if (o.box) {
      b.at(M, tb(x - w / 2 - 0.05, y - 0.26, 0.02, x + w / 2 + 0.05, y - 0.06, 0.24, 1), woodM("#8a5a36", "box"));
      flowerMound(b, M.clone().multiply(T(x, y - 0.08, 0.13)), w + 0.05, 0.2, 0.2, pick(r, flowerCols), r, 16);
    }
    // little iron balcony (door-height opening upstairs)
    if (o.balcony) {
      const bw = w + 0.5;
      b.at(M, tb(x - bw / 2, y - 0.12, 0, x + bw / 2, y, 0.55, 1), st.trim);
      for (let k = 0; k < 3; k++) b.at(M, tb(x - 0.06 + (k - 1) * (bw / 2 - 0.1), y - 0.32, 0.02, x + 0.06 + (k - 1) * (bw / 2 - 0.1), y - 0.12, 0.45, 1), st.trim); // corbels
      b.at(M, rod(V(x - bw / 2, y + 0.9, 0.53), V(x + bw / 2, y + 0.9, 0.53), 0.02), iron);
      for (const s of [-1, 1]) b.at(M, rod(V(x + s * bw / 2, y + 0.9, 0.53), V(x + s * bw / 2, y + 0.9, 0.02), 0.02), iron);
      for (let k = 0; k <= Math.round(bw / 0.11); k++) b.at(M, rod(V(x - bw / 2 + k * 0.11, y, 0.53), V(x - bw / 2 + k * 0.11, y + 0.9, 0.53), 0.008), iron);
      for (const s of [-1, 1]) for (let k = 1; k < 5; k++) b.at(M, rod(V(x + s * bw / 2, y, 0.53 - k * 0.1), V(x + s * bw / 2, y + 0.9, 0.53 - k * 0.1), 0.008), iron);
      flowerMound(b, M.clone().multiply(T(x - bw / 2 + 0.25, y, 0.35)), 0.35, 0.25, 0.25, pick(r, flowerCols), r, 10);
    }
    if (ao && door) { const [px, pz] = ao.fx(x); ao.a.blob(px + ao.n[0] * 0.2, pz + ao.n[1] * 0.2, 0.7, 0.5); }
  }
  void t;
};
const ringShape = (r0: number, r1: number) => {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 16; i++) { const a = (i / 16) * Math.PI; pts.push(new THREE.Vector2(Math.cos(a) * r1, Math.sin(a) * r1)); }
  for (let i = 16; i >= 0; i--) { const a = (i / 16) * Math.PI; pts.push(new THREE.Vector2(Math.cos(a) * r0, Math.sin(a) * r0)); }
  return pts;
};

// ------------------------------------------------------------------------------------------------ roofs
/** hip (or gable) roof over footprint x0..x1, z0..z1 at eave height y, overhang o, rise k (m per m of half-span) */
export const roof = (b: Batch, x0: number, x1: number, z0: number, z1: number, y: number, hex: string, o = 0.35, k = 0.48, gable = false, wallMat?: THREE.Material) => {
  const m = roofM(hex), cap = pp("ridge" + hex, () => ({ color: jit(rng(hex.length), hex, 0.0, 0, 0), specular: "#ffcaa0", shininess: 12 }));
  const X0 = x0 - o, X1 = x1 + o, Z0 = z0 - o, Z1 = z1 + o, alongX = X1 - X0 >= Z1 - Z0;
  const half = (alongX ? Z1 - Z0 : X1 - X0) / 2, rise = half * k, Y = y + rise;
  const tri = (a: THREE.Vector3, bb: THREE.Vector3, c: THREE.Vector3, ua: [number, number], ub: [number, number], uc: [number, number]) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute([a, bb, c].flatMap((v) => [v.x, v.y, v.z]), 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute([...ua, ...ub, ...uc], 2));
    g.computeVertexNormals(); return g;
  };
  const slope = Math.hypot(half, rise) / 4;
  const quad = (a: THREE.Vector3, bb: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, L: number, ia: number, ib: number) => { // a,b on eave; c,d on ridge
    b.add(tri(a, bb, c, [0, 0], [L / 4, 0], [ib / 4, slope]), m); b.add(tri(a, c, d, [0, 0], [ib / 4, slope], [ia / 4, slope]), m);
  };
  if (alongX) {
    const zm = (Z0 + Z1) / 2, rx0 = gable ? X0 : X0 + half, rx1 = gable ? X1 : X1 - half, L = X1 - X0;
    quad(V(X0, y, Z1), V(X1, y, Z1), V(rx1, Y, zm), V(rx0, Y, zm), L, rx0 - X0, rx1 - X0);
    quad(V(X1, y, Z0), V(X0, y, Z0), V(rx0, Y, zm), V(rx1, Y, zm), L, X1 - rx1, X1 - rx0);
    if (!gable) { b.add(tri(V(X0, y, Z0), V(X0, y, Z1), V(rx0, Y, zm), [0, 0], [(Z1 - Z0) / 4, 0], [half / 4, slope]), m); b.add(tri(V(X1, y, Z1), V(X1, y, Z0), V(rx1, Y, zm), [0, 0], [(Z1 - Z0) / 4, 0], [half / 4, slope]), m); }
    else if (wallMat) for (const xx of [x0, x1]) { const e = rise * o / half, s = new THREE.Shape([new THREE.Vector2(z0, 0), new THREE.Vector2(z1, 0), new THREE.Vector2(z1, e), new THREE.Vector2(zm, rise), new THREE.Vector2(z0, e)]); const g = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: false }).translate(0, 0, -0.15); scaleUV(g); b.add(g, wallMat, T(xx, y, 0, -Math.PI / 2)); }
    b.add(rod(V(rx0 - (gable ? 0 : 0.1), Y + 0.04, zm), V(rx1 + (gable ? 0 : 0.1), Y + 0.04, zm), 0.09, 8), cap);
    if (!gable) for (const [ex, ez, rx] of [[X0, Z0, rx0], [X0, Z1, rx0], [X1, Z0, rx1], [X1, Z1, rx1]] as const) b.add(rod(V(ex, y + 0.03, ez), V(rx, Y + 0.03, zm), 0.07, 6), cap);
  } else {
    const xm = (X0 + X1) / 2, rz0 = gable ? Z0 : Z0 + half, rz1 = gable ? Z1 : Z1 - half, L = Z1 - Z0;
    quad(V(X1, y, Z1), V(X1, y, Z0), V(xm, Y, rz0), V(xm, Y, rz1), L, Z1 - rz1, Z1 - rz0);
    quad(V(X0, y, Z0), V(X0, y, Z1), V(xm, Y, rz1), V(xm, Y, rz0), L, rz0 - Z0, rz1 - Z0);
    if (!gable) { b.add(tri(V(X1, y, Z0), V(X0, y, Z0), V(xm, Y, rz0), [0, 0], [(X1 - X0) / 4, 0], [half / 4, slope]), m); b.add(tri(V(X0, y, Z1), V(X1, y, Z1), V(xm, Y, rz1), [0, 0], [(X1 - X0) / 4, 0], [half / 4, slope]), m); }
    else if (wallMat) for (const zz of [z0, z1]) { const e = rise * o / half, s = new THREE.Shape([new THREE.Vector2(x0, 0), new THREE.Vector2(x1, 0), new THREE.Vector2(x1, e), new THREE.Vector2(xm, rise), new THREE.Vector2(x0, e)]); const g = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: false }).translate(0, 0, zz - 0.15); scaleUV(g); b.add(g, wallMat, T(0, y, 0)); }
    b.add(rod(V(xm, Y + 0.04, rz0 - (gable ? 0 : 0.1)), V(xm, Y + 0.04, rz1 + (gable ? 0 : 0.1)), 0.09, 8), cap);
    if (!gable) for (const [ex, ez, rz] of [[X0, Z0, rz0], [X1, Z0, rz0], [X0, Z1, rz1], [X1, Z1, rz1]] as const) b.add(rod(V(ex, y + 0.03, ez), V(xm, Y + 0.03, rz), 0.07, 6), cap);
  }
  // eave fascia (darker timber) + a soffit board
  const fas = woodM("#6a4630", "fascia");
  b.add(tb(X0, y - 0.12, Z0, X1, y, Z0 + 0.06, 1), fas); b.add(tb(X0, y - 0.12, Z1 - 0.06, X1, y, Z1, 1), fas);
  b.add(tb(X0, y - 0.12, Z0, X0 + 0.06, y, Z1, 1), fas); b.add(tb(X1 - 0.06, y - 0.12, Z0, X1, y, Z1, 1), fas);
  return Y;
};
const scaleUV = (g: THREE.BufferGeometry) => { const uv = g.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / TILE, uv.getY(i) / TILE); };

// ------------------------------------------------------------------------------------------------ houses
export type Side = "+x" | "-x" | "+z" | "-z";
export const NRM: Record<Side, [number, number]> = { "+x": [1, 0], "-x": [-1, 0], "+z": [0, 1], "-z": [0, -1] };
export type HouseSpec = {
  x0: number; x1: number; z0: number; z1: number; h: number; wall: string; trim?: string; shutter: string; door?: string; roof?: string;
  gable?: boolean; seed: number; faces: Partial<Record<Side, Opening[] | "auto">>; floors?: number; curtain?: number; chimney?: boolean; base?: boolean;
  plain?: Side[]; // faces built without openings (still built)
};
/** auto openings: ground floor door in the middle + windows, upper floors windows (some with flower boxes / balconies) */
export const autoOps = (len: number, floors: number, r: R, door = true): Opening[] => {
  const ops: Opening[] = [], bays = Math.max(1, Math.floor((len - 0.6) / 1.75)), step = len / bays;
  for (let f = 0; f < floors; f++) for (let i = 0; i < bays; i++) {
    const x = step * (i + 0.5), mid = i === Math.floor(bays / 2);
    if (f === 0) {
      if (door && mid) ops.push({ kind: r() < 0.5 ? "archDoor" : "door", x, y: 0.12, lamp: r() < 0.3 });
      else ops.push({ kind: r() < 0.35 ? "arch" : "rect", x, y: 0.95, shut: r() < 0.25 ? "closed" : "open", box: r() < 0.2 });
    } else {
      const bal = mid && r() < 0.5;
      ops.push(bal ? { kind: "door", x, y: 3.0 * f + 0.05, balcony: true, shut: "open", step: false } : { kind: "rect", x, y: 3.0 * f + 0.85, shut: r() < 0.2 ? "closed" : "open", box: r() < 0.45 });
    }
  }
  return ops;
};
/** build a house into the batch; returns the ridge height */
export const house = (b: Batch, ao: AO, s: HouseSpec) => {
  const r = rng(s.seed * 97 + 13), wm = wallM(s.wall, s.seed % 2 ? "a" : "b"), trim = trimM(s.trim ?? "#f2e2c2");
  const st: FaceStyle = { wall: wm, trim, shutter: shutterM(s.shutter), door: woodM(s.door ?? "#7a4a2c", "door"), curtain: s.curtain ?? s.seed % 3, flowers: [] };
  const floors = s.floors ?? Math.max(1, Math.round(s.h / 3));
  const spans: Record<Side, [number, number, number]> = { // start x, start z, length (walking along d)
    "+z": [s.x0, s.z1, s.x1 - s.x0], "-z": [s.x1, s.z0, s.x1 - s.x0], "+x": [s.x1, s.z1, s.z1 - s.z0], "-x": [s.x0, s.z0, s.z1 - s.z0],
  };
  for (const side of ["+z", "-z", "+x", "-x"] as Side[]) {
    const n = NRM[side], [ax, az, len] = spans[side], M = faceM(ax, az, n);
    const spec = s.faces[side];
    const ops = spec === "auto" ? autoOps(len, floors, r) : spec ?? [];
    b.at(M, wallGeo(len, s.h, ops.map(holeOf)), wm);
    // base band + string course + cornice
    if (s.base !== false) b.at(M, tb(-0.02, 0, -0.02, len + 0.02, 0.32, 0.05, 1), trim);
    for (let f = 1; f < floors; f++) b.at(M, tb(-0.02, 3.0 * f - 0.12, -0.02, len + 0.02, 3.0 * f, 0.06, 1), trim);
    b.at(M, tb(-0.04, s.h - 0.18, -0.04, len + 0.04, s.h, 0.1, 1), trim);
    if (ops.length) decorate(b, M, ops, st, r, 0.3, { a: ao, fx: (lx) => [ax + n[1] * lx, az - n[0] * lx], n });
    const d: [number, number] = [n[1], -n[0]];
    ao.wall(ax, az, ax + d[0] * len, az + d[1] * len, n, 1.0, 0.75);
    ao.eave(ax, az, ax + d[0] * len, az + d[1] * len, n, s.h - 0.18, 0.5);
  }
  const top = roof(b, s.x0, s.x1, s.z0, s.z1, s.h, s.roof ?? pick(r, ["#c8643c", "#b85a3a", "#d07446", "#bf6a48"]), 0.38, U(r, 0.42, 0.55), s.gable, wm);
  if (s.chimney !== false) {
    const cx = U(r, s.x0 + 0.6, s.x1 - 0.8), cz = U(r, s.z0 + 0.6, s.z1 - 0.8);
    b.add(tb(cx, s.h, cz, cx + 0.45, top + 0.5, cz + 0.45), wm);
    b.add(tb(cx - 0.06, top + 0.5, cz - 0.06, cx + 0.51, top + 0.58, cz + 0.51, 1), trim);
    b.add(cyl(0.07, 0.08, 0.25, 8), pp("terracotta", () => ({ color: "#c0603c", specular: "#ffcaa0", shininess: 18 })), T(cx + 0.22, top + 0.58, cz + 0.22));
  }
  return top;
};

/** cheap backdrop house: box walls with recessed window quads (no holes), hip roof */
export const farHouse = (b: Batch, x0: number, x1: number, z0: number, z1: number, h: number, seed: number) => {
  const r = rng(seed * 31 + 3), wall = wallM(pick(r, ["#e4b06a", "#d98a5c", "#efd3a2", "#e39a74", "#d7a85a", "#f0c88e"]), "a");
  b.add(tb(x0, 0, z0, x1, h, z1), wall);
  const win = winM(seed % 3, r() < 0.6), dark = pc("#5a3a2a");
  for (const side of ["+z", "-z", "+x", "-x"] as Side[]) {
    const n = NRM[side], along = side[1] === "z" ? x1 - x0 : z1 - z0;
    const nb = Math.max(1, Math.floor(along / 1.8)), fl = Math.max(1, Math.round(h / 3));
    for (let f = 0; f < fl; f++) for (let i = 0; i < nb; i++) {
      const u = (i + 0.5) / nb, wy = f * 3 + 1.0;
      const px = side[1] === "z" ? x0 + u * (x1 - x0) : side === "+x" ? x1 : x0, pz = side[1] === "x" ? z0 + u * (z1 - z0) : side === "+z" ? z1 : z0;
      const M = T(px + n[0] * 0.012, wy, pz + n[1] * 0.012, Math.atan2(n[0], n[1]));
      b.at(M, new THREE.PlaneGeometry(0.8, 1.2).translate(0, 0.6, 0), f === 0 && i === Math.floor(nb / 2) && r() < 0.6 ? dark : win);
    }
  }
  roof(b, x0, x1, z0, z1, h, pick(r, ["#c8643c", "#b85a3a", "#d07446"]), 0.3, U(r, 0.4, 0.55));
};

// ------------------------------------------------------------------------------------------------ fences
/** vertical-plank fence from a to b (top height h), posts every ~2 m, two rails on the back side (-n) */
export const plankFence = (b: Batch, ao: AO, ax: number, az: number, bx: number, bz: number, h: number, hex: string, seed: number, n?: [number, number]) => {
  const r = rng(seed), L = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / L, dz = (bz - az) / L;
  const nn = n ?? [dz, -dx] as [number, number], ry = Math.atan2(dx, dz) + Math.PI / 2;
  const wood = woodM(hex, "fence"), post = woodM("#6e4a30", "post");
  const nb = Math.round(L / 0.16);
  for (let i = 0; i < nb; i++) {
    const u = (i + 0.5) / nb, x = ax + dx * L * u, z = az + dz * L * u, hh = h + U(r, -0.06, 0.04), w = L / nb - 0.012;
    const g = new THREE.BoxGeometry(w, hh, 0.035); boxMap(g, 1.2);
    b.add(g.translate(0, hh / 2, 0), wood, T(x, 0, z, ry, 0, U(r, -0.025, 0.025)));
    if (r() < 0.25) b.add(new THREE.ConeGeometry(w * 0.6, 0.08, 4).rotateY(Math.PI / 4).translate(0, hh + 0.04, 0), wood, T(x, 0, z, ry));
  }
  const np = Math.max(2, Math.round(L / 2) + 1);
  for (let i = 0; i < np; i++) { const u = i / (np - 1), x = ax + dx * L * u - nn[0] * 0.06, z = az + dz * L * u - nn[1] * 0.06; b.add(tb(x - 0.06, 0, z - 0.06, x + 0.06, h + 0.08, z + 0.06, 1), post); }
  for (const y of [0.3, h - 0.3]) b.add(new THREE.BoxGeometry(L, 0.08, 0.05).translate(0, y, 0), post, T((ax + bx) / 2 - nn[0] * 0.045, 0, (az + bz) / 2 - nn[1] * 0.045, ry));
  ao.wall(ax + nn[0] * 0.02, az + nn[1] * 0.02, bx + nn[0] * 0.02, bz + nn[1] * 0.02, nn, 0.5, 0.45);
  ao.wall(ax - nn[0] * 0.04, az - nn[1] * 0.04, bx - nn[0] * 0.04, bz - nn[1] * 0.04, [-nn[0], -nn[1]], 0.5, 0.45);
};
/** low woven wattle fence (hazel), height h */
export const wattle = (b: Batch, ao: AO, ax: number, az: number, bx: number, bz: number, h: number) => {
  const L = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / L, dz = (bz - az) / L, ry = Math.atan2(dx, dz) + Math.PI / 2;
  const g = new THREE.BoxGeometry(L, h, 0.06); boxMap(g, 0.7);
  b.add(g.translate(0, h / 2, 0), pm("wattle", () => ({ color: "#b48a56", map: wickerCob() })), T((ax + bx) / 2, 0, (az + bz) / 2, ry));
  const stake = pc("#6a4a2e");
  for (let i = 0; i <= Math.round(L / 0.6); i++) { const u = i / Math.round(L / 0.6); b.add(cyl(0.025, 0.03, h + 0.12, 6), stake, T(ax + dx * L * u, 0, az + dz * L * u)); }
  ao.wall(ax, az, bx, bz, [-dz, dx], 0, 0.3); ao.wall(ax, az, bx, bz, [dz, -dx], 0, 0.3);
};
