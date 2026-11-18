// WESTERN kit (BLACK BART sets agent): what the 1880s California sets share. Chunky bevelled "toy diorama" pieces
// with glossy paint (Phong), on top of _interior_kit (Batch, T, boxAt...) and kandahar_kit (noise, scatter helpers).
//  - golden-grass blade clumps, poppies, blue oak, ponderosa pine (instanced or batched)
//  - spoked carriage wheel (own group, spins about its local z axis)
//  - stylised toy horse with harness (groups for breathing / head / ears / tail idle motion)
//  - Victorian sign / poster painting helpers
import * as THREE from "three";
import { Batch, T, V, boxAt, cyl, sph, rbox, rod, lam, col, phong, rng, U, ctex, TAU } from "./_interior_kit";
import { hash } from "./cobra_kit";
import { dabs } from "./doss_kit";
import { fbm } from "./kandahar_kit";

export type R = () => number;
/** glossy toy paint */
export const gloss = (hex: string, shin = 38, spec = "#fff4e0") => phong(`wkG${hex}_${shin}`, { color: hex, specular: spec, shininess: shin });
export const satin = (hex: string) => phong(`wkS${hex}`, { color: hex, specular: "#5a5048", shininess: 14 });

// ------------------------------------------------------------------ fonts
export const VFONT = {
  slab: "Rockwell, 'Rockwell Extra Bold', 'Clarendon', Georgia, serif",
  serif: "Georgia, 'Times New Roman', serif",
  wood: "'Bernard MT Condensed', 'Playbill', Impact, Georgia, serif",
  hand: "'Segoe Script', 'Lucida Handwriting', 'Ink Free', cursive",
  bold: "'Arial Black', Impact, sans-serif",
};
/** text with letter-fit (shrinks to maxW), optional dark drop shadow + outline for painted signs */
export const sText = (g: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, font: string, fill: string, o: { maxW?: number; weight?: string; shadow?: string; stroke?: string; sw?: number; align?: CanvasTextAlign; sx?: number } = {}) => {
  let sz = size; const w = o.weight ?? "bold";
  g.font = `${w} ${sz}px ${font}`;
  const sx = o.sx ?? 1;
  while (g.measureText(s).width * sx > (o.maxW ?? 1e9) && sz > 6) { sz *= 0.95; g.font = `${w} ${sz}px ${font}`; }
  g.save(); g.translate(x, y); g.scale(sx, 1);
  g.textAlign = o.align ?? "center"; g.textBaseline = "middle";
  if (o.shadow) { g.fillStyle = o.shadow; g.fillText(s, sz * 0.05, sz * 0.06); }
  if (o.stroke) { g.strokeStyle = o.stroke; g.lineWidth = o.sw ?? sz * 0.08; g.lineJoin = "round"; g.strokeText(s, 0, 0); }
  g.fillStyle = fill; g.fillText(s, 0, 0);
  g.restore();
  return sz;
};
/** aged paint / wood grain over a sign board */
export const weather = (g: CanvasRenderingContext2D, r: R, W: number, H: number, k = 1) => {
  for (let i = 0; i < 30 * k; i++) { g.strokeStyle = `rgba(${r() < 0.5 ? "255,240,210" : "40,24,10"},${U(r, 0.04, 0.12)})`; g.lineWidth = U(r, 1, 3); const y = U(r, 0, H); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(W * 0.3, y + U(r, -6, 6), W * 0.7, y + U(r, -6, 6), W, y); g.stroke(); }
  dabs(g, r, W, H, "255,248,230", "40,26,14", Math.round(140 * k), 18, 5);
};

// ------------------------------------------------------------------ grass + flowers
/** golden grass clump: ~14 thin curved tapering blades (3 segments each), unit height ~1 */
export const grassGeo = (seed: number, n = 14, spread = 0.55) => {
  const r = rng(seed), pos: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = U(r, 0, TAU), lean = U(r, 0.1, spread), h = U(r, 0.55, 1.0), w = U(r, 0.018, 0.03), ox = U(r, -0.08, 0.08), oz = U(r, -0.08, 0.08);
    const dx = Math.cos(a), dz = Math.sin(a), px = -dz, pz = dx;
    const P = (t: number) => { const bend = lean * t * t * h; return [ox + dx * bend, h * t * (1 - 0.15 * lean * t), oz + dz * bend]; };
    const segs = 3;
    for (let s = 0; s < segs; s++) {
      const t0 = s / segs, t1 = (s + 1) / segs, w0 = w * (1 - t0), w1 = w * (1 - t1);
      const p0 = P(t0), p1 = P(t1);
      const a0 = [p0[0] - px * w0, p0[1], p0[2] - pz * w0], b0 = [p0[0] + px * w0, p0[1], p0[2] + pz * w0];
      const a1 = [p1[0] - px * w1, p1[1], p1[2] - pz * w1], b1 = [p1[0] + px * w1, p1[1], p1[2] + pz * w1];
      pos.push(...a0, ...b0, ...b1, ...a0, ...b1, ...a1);
    }
    // seed head on some blades (wild oats)
    if (r() < 0.45) { const p = P(1); const s2 = 0.025; pos.push(p[0] - s2, p[1] - 0.09, p[2], p[0] + s2, p[1] - 0.09, p[2], p[0], p[1] + 0.03, p[2]); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  // normals pointing mostly up so blades read lit like a turf, not flat cards
  const nrm: number[] = []; for (let i = 0; i < pos.length / 3; i++) nrm.push(0.25 * Math.sin(i), 0.92, 0.25 * Math.cos(i * 1.3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nrm, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  return g;
};
/** flower head cluster (poppies / lupine): small spheres on stalk tops, unit ~0.3 high */
export const flowerGeo = (seed: number, n = 5) => {
  const r = rng(seed), parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < n; i++) { const x = U(r, -0.12, 0.12), z = U(r, -0.12, 0.12), h = U(r, 0.18, 0.32); parts.push(new THREE.IcosahedronGeometry(U(r, 0.03, 0.045), 0).scale(1, 0.6, 1).translate(x, h, z).toNonIndexed()); }
  return merge(parts);
};
export const merge = (list: THREE.BufferGeometry[]) => {
  let n = 0; for (const g of list) n += g.getAttribute("position").count;
  const p = new Float32Array(n * 3); let o = 0;
  for (const g of list) { p.set(g.getAttribute("position").array as Float32Array, o * 3); o += g.getAttribute("position").count; }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.computeVertexNormals();
  g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(n * 2), 2));
  return g;
};
/** lumpy foliage clump (jittered icosphere, faceted-soft) */
export const clumpGeo = (seed: number, detail = 1, k = 0.22) => {
  const g = new THREE.IcosahedronGeometry(1, detail), p = g.getAttribute("position") as THREE.BufferAttribute, v = V(), mp = new Map<string, number>();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const key = v.toArray().map((x) => x.toFixed(3)).join(",");
    let d = mp.get(key); if (d === undefined) { d = 1 + (hash(seed + i * 0.013, v.x * 3 + v.y * 5 + v.z * 7) - 0.5) * 2 * k; mp.set(key, d); }
    p.setXYZ(i, v.x * d, v.y * d * 0.82, v.z * d);
  }
  g.computeVertexNormals(); return g;
};

// ------------------------------------------------------------------ trees (batched)
const barkTex = (key: string, base: string, plate: boolean) => ctex("wkBark" + key, 256, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 256, 512);
  if (plate) { // ponderosa: jigsaw orange plates with dark fissures
    for (let i = 0; i < 70; i++) { const x = U(r, 0, 256), y = U(r, 0, 512), w = U(r, 30, 60), h = U(r, 40, 90); g.fillStyle = `rgba(${r() < 0.5 ? "214,138,84" : "190,112,70"},0.7)`; g.beginPath(); g.ellipse(x, y, w / 2, h / 2, 0, 0, TAU); g.fill(); }
    g.strokeStyle = "rgba(40,24,16,0.85)"; g.lineWidth = 4;
    for (let i = 0; i < 40; i++) { let x = U(r, 0, 256), y = U(r, 0, 512); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += U(r, -20, 20); y += U(r, 10, 40); g.lineTo(x, y); } g.stroke(); }
  } else { // blue oak: pale grey checkered bark
    for (let i = 0; i < 220; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "230,226,214" : "90,84,76"},${U(r, 0.2, 0.5)})`; g.fillRect(U(r, 0, 256), U(r, 0, 512), U(r, 8, 26), U(r, 4, 14)); }
  }
  dabs(g, r, 256, 512, "255,240,220", "30,20,14", 200, 14, 4);
});
export const barkM = (oak: boolean) => lam(oak ? "wkBarkOak" : "wkBarkPine", { map: barkTex(oak ? "oak" : "pine", oak ? "#8a8478" : "#9a5a36", !oak) });
const leafM = (hex: string) => phong("wkLeaf" + hex, { color: hex, specular: "#4a5a30", shininess: 10, emissive: hex, emissiveIntensity: 0.12 });
/** California blue oak: short crooked trunk, spreading limbs, rounded grey-blue-green crown of many clumps */
export const blueOak = (b: Batch, x: number, y: number, z: number, h: number, seed: number) => {
  const r = rng(seed), bark = barkM(true);
  const cols = ["#8cb062", "#9cbc70", "#7ea458", "#a8c47a"];
  const top = V(x + U(r, -0.3, 0.3) * h * 0.1, y + h * 0.42, z + U(r, -0.3, 0.3) * h * 0.1);
  b.add(rod(V(x, y - 0.2, z), top, 0.09 * h, 9), bark);
  b.add(cyl(0.12 * h, 0.16 * h, 0.25 * h, 9), bark, T(x, y - 0.1, z));
  const nL = 5 + Math.floor(r() * 3);
  for (let i = 0; i < nL; i++) {
    const a = (i / nL) * TAU + U(r, -0.4, 0.4), L = h * U(r, 0.3, 0.5), up = U(r, 0.35, 0.8);
    const end = V(top.x + Math.cos(a) * L, top.y + L * up, top.z + Math.sin(a) * L);
    b.add(rod(top, end, 0.045 * h, 6), bark);
    for (let k = 0; k < 4; k++) {
      const s = h * U(r, 0.14, 0.24), u = U(r, 0.55, 1.15);
      b.add(clumpGeo(seed * 7 + i * 5 + k, 2, 0.2), leafM(cols[(i + k) % 4]), T(top.x + (end.x - top.x) * u + U(r, -0.3, 0.3) * s, top.y + (end.y - top.y) * u + U(r, -0.1, 0.4) * s, top.z + (end.z - top.z) * u + U(r, -0.3, 0.3) * s, U(r, 0, TAU), 0, 0, [s * 1.2, s, s * 1.2]));
    }
  }
  for (let k = 0; k < 4; k++) { const s = h * U(r, 0.2, 0.28); b.add(clumpGeo(seed * 3 + k, 2, 0.2), leafM(cols[k % 4]), T(top.x + U(r, -0.3, 0.3) * h * 0.3, top.y + h * U(r, 0.3, 0.45), top.z + U(r, -0.3, 0.3) * h * 0.3, U(r, 0, TAU), 0, 0, [s * 1.3, s, s * 1.3])); }
};
/** ponderosa pine: tall straight orange-plated trunk, whorls of drooping needle clumps, open tufted crown */
export const ponderosa = (b: Batch, x: number, y: number, z: number, h: number, seed: number) => {
  const r = rng(seed), bark = barkM(false);
  b.add(cyl(0.035 * h, 0.06 * h, h * 0.96, 10), bark, T(x, y - 0.2, z));
  const cols = ["#4f8044", "#5c904c", "#467840", "#689a52"];
  const whorls = 7 + Math.floor(r() * 3);
  for (let i = 0; i < whorls; i++) {
    const t = i / (whorls - 1), yy = y + h * (0.32 + 0.64 * t), R = h * (0.26 * (1 - t) + 0.07) * U(r, 0.85, 1.1), n = Math.max(3, Math.round(6 - 3 * t));
    for (let k = 0; k < n; k++) {
      const a = (k / n) * TAU + i * 1.7 + U(r, -0.3, 0.3), ex = x + Math.cos(a) * R, ez = z + Math.sin(a) * R;
      if (R > 0.5) b.add(rod(V(x, yy, z), V(ex, yy - 0.15 * R, ez), 0.012 * h, 5), bark);
      const s = h * U(r, 0.07, 0.1) * (1.2 - 0.4 * t);
      b.add(clumpGeo(seed * 11 + i * 7 + k, 1, 0.3), leafM(cols[(i + k) % 4]), T(ex, yy - 0.12 * R, ez, a, 0, 0, [s * 1.6, s * 0.75, s * 1.6]));
    }
  }
  b.add(clumpGeo(seed, 1, 0.3), leafM(cols[1]), T(x, y + h * 1.0, z, 0, 0, 0, [h * 0.06, h * 0.08, h * 0.06]));
};

// ------------------------------------------------------------------ spoked wheel
/** carriage wheel into a fresh Group (axle at the origin, axis = local z, spins with group.rotation.z) */
export const spokedWheel = (rad: number, spokes: number, o: { paint?: string; tire?: string; width?: number; hubR?: number } = {}) => {
  const g = new THREE.Group(), b = new Batch(), paint = gloss(o.paint ?? "#efb92c", 46), iron = phong("wkIron", { color: "#2a2826", specular: "#a0a0a8", shininess: 50 });
  const w = o.width ?? 0.07, hubR = o.hubR ?? rad * 0.16;
  b.add(new THREE.TorusGeometry(rad - 0.012, 0.026, 8, 48), iron, T(0, 0, 0, 0, 0, 0, [1, 1, w / 0.05]));
  b.add(new THREE.TorusGeometry(rad - 0.06, 0.04, 8, 48), paint, T(0, 0, 0, 0, 0, 0, [1, 1, w / 0.08]));
  for (let k = 0; k < spokes; k++) {
    const a = (k / spokes) * TAU, s = new THREE.CylinderGeometry(0.016, 0.026, rad - 0.08 - hubR * 0.8, 7).translate(0, (rad - 0.08 + hubR * 0.8) / 2, 0);
    b.add(s, paint, T(0, 0, (k % 2 ? 0.012 : -0.012), 0, 0, -a));
  }
  b.add(new THREE.LatheGeometry([[0.0, -0.17], [hubR * 0.7, -0.17], [hubR, -0.08], [hubR * 1.05, 0], [hubR, 0.08], [hubR * 0.6, 0.18], [0.0, 0.2]].map(([x, y]) => new THREE.Vector2(x, y)), 16), paint, T(0, 0, 0, 0, Math.PI / 2, 0));
  b.add(cyl(hubR * 0.55, hubR * 0.6, 0.06, 12), iron, T(0, 0, 0.17, 0, Math.PI / 2, 0));
  for (const zz of [-0.06, 0.06]) b.add(new THREE.TorusGeometry(hubR * 1.02, 0.012, 6, 18), iron, T(0, 0, zz));
  b.build(g);
  return g;
};

// ------------------------------------------------------------------ toy horse (with harness)
export type Horse = { root: THREE.Group; body: THREE.Group; neck: THREE.Group; ears: THREE.Object3D[]; tail: THREE.Group; seed: number };
/** stylised glossy toy horse, origin on the ground under mid-body, facing +x, withers ~1.55 m. coat / mane / socks */
export const toyHorse = (coat: string, mane: string, o: { socks?: boolean[]; blaze?: boolean; seed?: number; collar?: string } = {}): Horse => {
  const root = new THREE.Group(), body = new THREE.Group(), neck = new THREE.Group(), tail = new THREE.Group();
  root.add(body); body.add(neck); body.add(tail);
  const C = gloss(coat, 30, "#ffe8c8"), Mn = satin(mane), hoof = gloss("#2a2420", 40), white = gloss("#f2ece0", 30);
  const leather = gloss("#3a2216", 26, "#c8a070"), brassM = phong("wkBrass", { color: "#d8a440", specular: "#fff0b0", shininess: 80 }), collar = gloss(o.collar ?? "#2e1c12", 30, "#d8b080");
  const bb = new Batch(), lb = new Batch();
  // barrel + chest + rump
  bb.add(new THREE.CapsuleGeometry(0.36, 0.78, 8, 16).rotateZ(Math.PI / 2), C, T(0, 1.13, 0, 0, 0, 0, [1, 1, 0.92]));
  bb.add(sph(0.4, 18, 14), C, T(0.5, 1.16, 0, 0, 0, 0, [0.9, 1.0, 0.9]));
  bb.add(sph(0.42, 18, 14), C, T(-0.5, 1.2, 0, 0, 0, 0, [0.95, 1.0, 0.95]));
  // legs: upper (forearm / gaskin) + cannon + fetlock + hoof
  const legs: [number, number, boolean][] = [[0.5, 0.2, true], [0.5, -0.2, true], [-0.52, 0.2, false], [-0.52, -0.2, false]];
  legs.forEach(([lx, lz, front], i) => {
    const sock = o.socks?.[i];
    if (front) bb.add(cyl(0.075, 0.12, 0.5, 10), C, T(lx + 0.02, 0.48, lz));
    else { bb.add(cyl(0.08, 0.15, 0.45, 10), C, T(lx - 0.04, 0.55, lz, 0, 0, -0.12)); bb.add(sph(0.085, 10, 8), C, T(lx - 0.02, 0.5, lz)); }
    bb.add(cyl(0.058, 0.065, 0.42, 10), sock ? white : C, T(lx, 0.1, lz));
    bb.add(sph(0.075, 10, 8), sock ? white : C, T(lx, 0.13, lz));
    bb.add(cyl(0.07, 0.085, 0.09, 12), hoof, T(lx + 0.01, 0, lz));
  });
  // harness on the body: back band / saddle pad, belly band, breeching, hip straps, brass rings
  bb.add(rbox(0.26, 0.08, 0.78, 0.03), leather, T(0.12, 1.5, 0));
  bb.add(new THREE.TorusGeometry(0.38, 0.03, 6, 28), leather, T(0.12, 1.13, 0, Math.PI / 2, 0, 0, [1, 1.08, 0.94]));
  bb.add(new THREE.TorusGeometry(0.4, 0.028, 6, 28, Math.PI), leather, T(-0.62, 1.12, 0, Math.PI / 2, 0, -Math.PI / 2, [1, 1, 0.92]));
  for (const s of [-1, 1]) {
    bb.add(rod(V(-0.4, 1.56, 0), V(-0.62, 1.12, s * 0.37), 0.02, 5), leather);
    bb.add(new THREE.TorusGeometry(0.035, 0.01, 6, 12), brassM, T(0.12, 1.42, s * 0.37, 0, 0, 0));
    bb.add(sph(0.025, 8, 6), brassM, T(-0.3, 1.38, s * 0.36));
  }
  bb.build(body);
  // neck group: pivot at the withers-front (0.62, 1.3)
  neck.position.set(0.62, 1.32, 0);
  lb.add(new THREE.CapsuleGeometry(0.2, 0.55, 6, 14), C, T(0.2, 0.25, 0, 0, 0, -0.85, [1, 1, 0.82]));
  // head
  lb.add(new THREE.CapsuleGeometry(0.15, 0.36, 6, 14), C, T(0.55, 0.5, 0, 0, 0, 0.69, [1, 1, 0.85]));
  lb.add(sph(0.14, 14, 10), C, T(0.69, 0.33, 0, 0, 0, 0, [1.05, 0.9, 0.9]));
  lb.add(sph(0.03, 8, 6), gloss("#1a1410", 60), T(0.79, 0.31, 0.08)); lb.add(sph(0.03, 8, 6), gloss("#1a1410", 60), T(0.79, 0.31, -0.08)); // nostrils
  for (const s of [-1, 1]) { lb.add(sph(0.045, 10, 8), gloss("#120c08", 90, "#ffffff"), T(0.4, 0.64, s * 0.12)); lb.add(sph(0.014, 6, 4), white, T(0.42, 0.66, s * 0.155)); }
  if (o.blaze) lb.add(new THREE.CapsuleGeometry(0.035, 0.32, 4, 8), white, T(0.56, 0.5, 0, 0, 0, -0.95, [1, 1, 1.9]));
  // mane: a crest of soft lumps along the neck top + forelock
  for (let k = 0; k < 7; k++) { const u = k / 6; lb.add(sph(0.085, 10, 8), Mn, T(-0.05 + u * 0.42, 0.32 + u * 0.36, 0, 0, 0, -0.6, [1.3, 0.7, 0.55])); }
  lb.add(sph(0.07, 8, 6), Mn, T(0.47, 0.72, 0, 0, 0, 0.4, [1.2, 0.6, 0.9]));
  // bridle: blinkers, nose band, cheek straps, bit rings + collar & hames round the neck base
  for (const s of [-1, 1]) {
    lb.add(rbox(0.12, 0.1, 0.02, 0.01), leather, T(0.4, 0.62, s * 0.16, s * 0.25));
    lb.add(rod(V(0.32, 0.72, s * 0.11), V(0.66, 0.36, s * 0.11), 0.014, 4), leather);
    lb.add(new THREE.TorusGeometry(0.035, 0.009, 6, 12), brassM, T(0.7, 0.28, s * 0.12));
  }
  lb.add(new THREE.TorusGeometry(0.13, 0.016, 6, 20), leather, T(0.62, 0.38, 0, Math.PI / 2, 0, 0.55));
  const ring = (r0: number, t0: number, arc = TAU) => new THREE.TorusGeometry(r0, t0, 10, 28, arc).rotateX(Math.PI / 2).scale(1.3, 1, 1).rotateZ(-0.85);
  lb.add(ring(0.24, 0.075), collar, T(0.04, 0.06, 0));
  for (const s of [-1, 1]) lb.add(ring(0.3, 0.018, Math.PI), brassM, T(0.04, 0.06, s * 0.06, 0, 0, 0, 1));
  lb.build(neck);
  // ears (own objects so they can twitch)
  const ears: THREE.Object3D[] = [];
  for (const s of [-1, 1]) {
    const e = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 8).translate(0, 0.08, 0), C);
    e.position.set(0.36, 0.76, s * 0.08); e.rotation.set(s * 0.25, 0, -0.35); e.castShadow = true; neck.add(e); ears.push(e);
  }
  // tail: pivot at the dock
  tail.position.set(-0.86, 1.32, 0);
  { const tb = new Batch(); tb.add(new THREE.CapsuleGeometry(0.07, 0.2, 4, 8), Mn, T(-0.06, -0.08, 0, 0, 0, 0.9)); for (let k = 0; k < 5; k++) tb.add(new THREE.ConeGeometry(0.065 - k * 0.006, 0.7, 8).translate(0, -0.35, 0), Mn, T(-0.12 + (k - 2) * 0.012, -0.12, (k - 2) * 0.025, 0, 0, 0.12 + 0.04 * (k - 2))); tb.build(tail); }
  return { root, body, neck, ears, tail, seed: o.seed ?? 1 };
};
/** idle motion: breathing (barrel swell), slow head bob / nod, ear flicks, tail swish. t = seconds */
export const horseIdle = (h: Horse, t: number) => {
  const s = h.seed;
  const br = Math.sin(t * 1.6 + s) * 0.5 + 0.5;
  h.body.scale.set(1, 1 + 0.012 * br, 1 + 0.025 * br);
  h.neck.rotation.z = 0.04 * Math.sin(t * 0.7 + s * 2) + 0.05 * Math.max(0, Math.sin(t * 0.37 + s)) ** 6;
  h.neck.rotation.y = 0.05 * Math.sin(t * 0.43 + s * 1.3);
  h.ears.forEach((e, i) => { const fl = Math.max(0, Math.sin(t * 2.3 + s * 3 + i * 1.7)) ** 12; e.rotation.x = (i ? 1 : -1) * (0.25 + 0.5 * fl); e.rotation.z = -0.35 + 0.15 * Math.sin(t * 0.9 + i + s); });
  h.tail.rotation.x = 0.18 * Math.sin(t * 1.3 + s) * (0.5 + 0.5 * Math.sin(t * 0.31 + s));
  h.tail.rotation.z = 0.06 * Math.sin(t * 0.8 + s);
};

// ------------------------------------------------------------------ painted sign board texture
/** Victorian shop sign: coloured board, inset border, big letters with shadow, optional small line */
export const shopSign = (key: string, text: string, o: { bg: string; ink: string; border?: string; sub?: string; w?: number; h?: number; font?: string; shadow?: string }) =>
  ctex("wkSign" + key, o.w ?? 1024, o.h ?? 192, (g, r) => {
    const W = o.w ?? 1024, H = o.h ?? 192;
    g.fillStyle = o.bg; g.fillRect(0, 0, W, H);
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "rgba(255,255,255,0.16)"); gr.addColorStop(0.5, "rgba(255,255,255,0)"); gr.addColorStop(1, "rgba(0,0,0,0.18)"); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.strokeStyle = o.border ?? o.ink; g.lineWidth = H * 0.035; g.strokeRect(H * 0.08, H * 0.08, W - H * 0.16, H - H * 0.16);
    g.lineWidth = H * 0.012; g.strokeRect(H * 0.14, H * 0.14, W - H * 0.28, H - H * 0.28);
    const main = o.sub ? H * 0.5 : H * 0.6;
    sText(g, text, W / 2, o.sub ? H * 0.43 : H * 0.53, main, o.font ?? VFONT.slab, o.ink, { maxW: W - H * 0.5, shadow: o.shadow ?? "rgba(0,0,0,0.45)" });
    if (o.sub) sText(g, o.sub, W / 2, H * 0.76, H * 0.17, VFONT.serif, o.ink, { maxW: W - H * 0.6, weight: "bold" });
    weather(g, r, W, H, 0.6);
  });
export { fbm };
