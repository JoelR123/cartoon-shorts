// KANDAHAR kit (sets agent): what the 2002 Afghanistan exteriors (valley, base) share on top of _interior_kit /
// cobra_kit / doss_kit: deterministic noise, painted desert textures, layered hazy mountain ranges, instanced scatter
// (pebbles, rocks, camel-thorn, scrub), an up-armoured M1114 Humvee, jerry cans / ammo cans, a 50-star flag, cloud
// rings, a starfield. All world materials are two-tone (lam / plTone) so they take the film's light presets.
import * as THREE from "three";
import { Batch, T, V, boxAt, cyl, sph, rbox, rod, lam, col, phong, printed, noInk, rng, U, ctex, text, FONT, TAU } from "./_interior_kit";
import { hash, clamp01, smooth } from "./cobra_kit";
import { dabs } from "./doss_kit";
import { cloudHD, CLOUD_DAY, CLOUD_GOLD } from "../paint";
import type { V3 } from "../contract";

export type R = () => number;

// ------------------------------------------------------------------ noise
export const vn = (x: number, y: number) => {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const h = (a: number, b: number) => hash(a * 1.37 + 0.11, b * 2.71 + 0.37);
  const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
};
export const fbm = (x: number, y: number, o = 4) => { let s = 0, a = 0.5, f = 1, n = 0; for (let i = 0; i < o; i++) { s += a * vn(x * f + i * 17.3, y * f - i * 9.1); n += a; a *= 0.5; f *= 2.03; } return s / n; };
/** ridged multifractal: sharp crests (mountain ridges, gullies) */
export const ridged = (x: number, y: number, o = 5) => { let s = 0, a = 0.5, f = 1, n = 0; for (let i = 0; i < o; i++) { const v = 1 - Math.abs(2 * vn(x * f + i * 7.7, y * f + i * 3.3) - 1); s += a * v * v; n += a; a *= 0.5; f *= 2.1; } return s / n; };
export const mixHex = (a: string, b: string, u: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), clamp01(u)).getHexString();
export const near = (x: number, z: number, pts: V3[], r: number) => pts.some((p) => Math.hypot(p[0] - x, p[2] - z) < r);
/** axis-aligned keep-clear boxes [x0, z0, x1, z1] */
export type Box2 = [number, number, number, number];
export const inBox = (x: number, z: number, bs: Box2[], m = 0) => bs.some(([x0, z0, x1, z1]) => x > x0 - m && x < x1 + m && z > z0 - m && z < z1 + m);

// ------------------------------------------------------------------ painted textures
const blot = (g: CanvasRenderingContext2D, x: number, y: number, rad: number, rgb: string, a: number) => {
  const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, TAU); g.fill();
};
/** packed desert earth with pebbles, hairline cracks and dry bits, seamless, 1024 px = 4 m */
export const dustTex = (key: string, base: string, light: string, dark: string, o: { pebbles?: number; cracks?: number; gravel?: boolean } = {}) => ctex("kdDust" + key, 1024, 1024, (g, r) => {
  const S = 1024; g.fillStyle = base; g.fillRect(0, 0, S, S);
  const wrap = (fn: (ox: number, oy: number) => void) => { for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) fn(ox, oy); };
  for (let i = 0; i < 46; i++) { const x = U(r, 0, S), y = U(r, 0, S), rad = U(r, 60, 200), c = r() < 0.5 ? light : dark, a = U(r, 0.025, 0.07); wrap((ox, oy) => blot(g, x + ox, y + oy, rad, c, a)); }
  dabs(g, r, S, S, light, dark, 1500, 18, 6);
  // wind ripples
  g.lineCap = "round";
  for (let i = 0; i < 70; i++) { const x = U(r, 0, S), y = U(r, 0, S), L = U(r, 40, 140); g.strokeStyle = `rgba(${light},${U(r, 0.1, 0.25)})`; g.lineWidth = U(r, 2, 4); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + L / 2, y - U(r, 4, 12), x + L, y); g.stroke(); }
  // hairline cracks (dried crust)
  for (let i = 0; i < (o.cracks ?? 40); i++) {
    let x = U(r, 0, S), y = U(r, 0, S), a = U(r, 0, TAU);
    g.strokeStyle = `rgba(${dark},${U(r, 0.35, 0.6)})`; g.lineWidth = U(r, 1, 2.2); g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 7; k++) { a += U(r, -0.9, 0.9); x += Math.cos(a) * U(r, 10, 28); y += Math.sin(a) * U(r, 10, 28); g.lineTo(x, y); }
    g.stroke();
  }
  // pebbles: shadow + body + sunny top
  const pc = o.gravel ? ["168,160,150", "140,130,118", "196,186,170", "120,108,96", "210,200,186"] : ["150,128,100", "120,100,80", "184,166,138", "98,86,74", "200,186,160"];
  for (let i = 0; i < (o.pebbles ?? 1400); i++) {
    const x = U(r, 0, S), y = U(r, 0, S), s = r() < 0.08 ? U(r, 6, 13) : U(r, 1.5, 5.5), a = U(r, 0, TAU), c = pc[Math.floor(r() * pc.length)];
    wrap((ox, oy) => { if (x + ox < -20 || x + ox > S + 20 || y + oy < -20 || y + oy > S + 20) return;
      g.fillStyle = `rgba(${dark},0.55)`; g.beginPath(); g.ellipse(x + ox + s * 0.35, y + oy + s * 0.45, s, s * 0.72, a, 0, TAU); g.fill();
      g.fillStyle = `rgb(${c})`; g.beginPath(); g.ellipse(x + ox, y + oy, s, s * 0.72, a, 0, TAU); g.fill();
      g.fillStyle = "rgba(255,248,230,0.35)"; g.beginPath(); g.ellipse(x + ox - s * 0.25, y + oy - s * 0.25, s * 0.45, s * 0.3, a, 0, TAU); g.fill(); });
  }
  // dry stalks
  for (let i = 0; i < 160; i++) { const x = U(r, 0, S), y = U(r, 0, S), a = U(r, 0, TAU), L = U(r, 6, 18); g.strokeStyle = r() < 0.5 ? "rgba(214,190,130,0.7)" : "rgba(120,96,60,0.6)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
});
/** rock face: banded sandstone strata with fissures + lichen specks, 1024 px = 6 m */
export const strataTex = () => ctex("kdStrata", 1024, 1024, (g, r) => {
  const S = 1024; g.fillStyle = "#c2ad92"; g.fillRect(0, 0, S, S);
  let y = 0;
  while (y < S) { const h = U(r, 10, 60), c = ["206,186,156", "176,152,124", "222,206,180", "150,128,106", "190,166,136", "138,116,98"][Math.floor(r() * 6)]; g.fillStyle = `rgba(${c},0.45)`; g.fillRect(0, y, S, h); g.fillStyle = "rgba(70,52,40,0.3)"; g.fillRect(0, y + h - 2, S, 2); g.fillStyle = "rgba(255,240,215,0.18)"; g.fillRect(0, y, S, 2); y += h; }
  // cross-bedding: thin slanted laminae inside some beds
  for (let i = 0; i < 40; i++) { const x = U(r, 0, S), yy = U(r, 0, S), a = U(r, -0.4, 0.4); g.strokeStyle = "rgba(110,86,66,0.22)"; g.lineWidth = 1.5; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(x, yy + k * 6); g.lineTo(x + 120, yy + k * 6 + 120 * a); g.stroke(); } }
  dabs(g, r, S, S, "240,224,196", "84,64,50", 1800, 30, 8);
  g.lineCap = "round";
  for (let i = 0; i < 70; i++) { let x = U(r, 0, S), yy = U(r, 0, S); g.strokeStyle = `rgba(56,38,28,${U(r, 0.35, 0.75)})`; g.lineWidth = U(r, 1.5, 4.5); g.beginPath(); g.moveTo(x, yy); for (let k = 0; k < 6; k++) { x += U(r, -12, 12); yy += U(r, 18, 46); g.lineTo(x, yy); } g.stroke(); g.strokeStyle = "rgba(250,226,190,0.25)"; g.lineWidth = 1.5; g.stroke(); }
  for (let i = 0; i < 300; i++) { g.fillStyle = r() < 0.5 ? "rgba(140,130,90,0.35)" : "rgba(90,70,50,0.4)"; g.beginPath(); g.arc(U(r, 0, S), U(r, 0, S), U(r, 1, 4), 0, TAU); g.fill(); }
});
/** 50-star US flag, 1024 x 540 */
export const flag50Tex = () => ctex("kdFlag50", 1024, 540, (g, r) => {
  const W = 1024, H = 540, sh = H / 13;
  for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? "#f4f0e6" : "#b31e2e"; g.fillRect(0, i * sh, W, sh + 1); }
  const cw = W * 0.4, ch = sh * 7; g.fillStyle = "#1f2f66"; g.fillRect(0, 0, cw, ch); g.fillStyle = "#f8f6ee";
  const star = (x: number, y: number, s: number) => { g.beginPath(); for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU - Math.PI / 2, rr = k % 2 ? s * 0.4 : s; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); };
  for (let row = 0; row < 9; row++) { const n = row % 2 ? 5 : 6; for (let c = 0; c < n; c++) star(cw * ((row % 2 ? 1 : 0.5) + c * 2) / 12 + (row % 2 ? 0 : 0), ch * (row + 0.5) / 9, 9.5); }
  dabs(g, r, W, H, "255,255,255", "40,20,30", 160, 30, 6);
});

// ------------------------------------------------------------------ mountains
export type RingOpts = {
  R: number; depth: number; h: [number, number]; seed: number; col: string; col2: string; haze: string; hazeK: number;
  cx?: number; cz?: number; segs?: number; rows?: number; freq?: number; skip?: (a: number) => number; map?: THREE.Texture; name?: string;
};
/** a full ring of jagged ridges around (cx, cz): front slope from radius R (y -6) to the crest at R + depth * .45, back
 *  slope behind. Vertex colours: rock / ochre by ridged gullies and height, then mixed toward the haze colour. skip(a)
 *  returns a 0..1 height factor per azimuth (0 = open valley mouth). */
export const mountainRing = (parent: THREE.Object3D, o: RingOpts) => {
  const segs = o.segs ?? 560, rows = o.rows ?? 20, cx = o.cx ?? 0, cz = o.cz ?? 0, fr = o.freq ?? 2.2;
  const pos: number[] = [], cols: number[] = [], uv: number[] = [], idx: number[] = [];
  const c1 = new THREE.Color(o.col), c2 = new THREE.Color(o.col2), hz = new THREE.Color(o.haze), c = new THREE.Color(), snow = new THREE.Color("#efe9e0");
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * TAU, ca = Math.cos(a), sa = Math.sin(a);
    const u = (a / TAU) * fr, base = fbm(u + o.seed, o.seed * 0.37, 5), peaks = ridged(u * 4.5 + o.seed * 3, o.seed, 4), saw = 0.84 + 0.32 * ridged(u * 13 + o.seed, o.seed * 2.1, 3);
    const k = o.skip ? o.skip(a) : 1;
    const H = (o.h[0] + (o.h[1] - o.h[0]) * Math.pow(0.5 * base + 0.5 * peaks, 1.3) * 1.4) * k * saw;
    for (let j = 0; j <= rows; j++) {
      const s = j / rows, crest = 0.45, prof = s < crest ? Math.pow(s / crest, 0.75) : Math.pow(1 - (s - crest) / (1 - crest), 0.6);
      const gul = ridged(u * 11 + o.seed, s * 4.5 + o.seed, 4), jag = 0.66 + 0.68 * gul;
      const y = -6 + (H + 6) * prof * jag * (s < crest ? 1 : 0.92), rr = o.R + o.depth * s + (gul - 0.5) * o.depth * 0.06;
      pos.push(cx + sa * rr, Math.max(-6, y), cz - ca * rr); uv.push(u * 8, y / 30);
      c.copy(c1).lerp(c2, clamp01(0.25 + 0.9 * (gul - 0.45) + 0.25 * (base - 0.5)));
      void snow;
      c.lerp(hz, clamp01(o.hazeK + (1 - o.hazeK) * 0.2 * (1 - s)));
      cols.push(c.r, c.g, c.b);
      if (i < segs && j < rows) { const q = i * (rows + 1) + j, n = rows + 1; idx.push(q, q + n, q + 1, q + 1, q + n, q + n + 1); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, lam("kdRing" + (o.name ?? o.seed), { vertexColors: true, side: THREE.DoubleSide, ...(o.map ? { map: o.map } : {}) }));
  m.name = o.name ?? "mountains"; m.castShadow = false; m.receiveShadow = false; m.frustumCulled = false;
  parent.add(m);
  return m;
};

// ------------------------------------------------------------------ instanced scatter
export type Inst = { m: THREE.Matrix4; c: string };
export const instanced = (parent: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, list: Inst[], cast = true, name = "scatter") => {
  if (!list.length) return null;
  const im = new THREE.InstancedMesh(geo, mat, list.length), c = new THREE.Color();
  list.forEach((it, i) => { im.setMatrixAt(i, it.m); im.setColorAt(i, c.set(it.c)); });
  im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
  im.castShadow = cast; im.receiveShadow = true; im.name = name; im.frustumCulled = false;
  parent.add(im);
  return im;
};
/** lumpy rock: icosahedron with seeded vertex jitter (faceted, painted look) */
export const rockGeo = (seed: number, detail = 1, k = 0.28) => {
  const g = new THREE.IcosahedronGeometry(1, detail), p = g.getAttribute("position") as THREE.BufferAttribute, v = V();
  const map = new Map<string, number>();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const key = v.toArray().map((x) => x.toFixed(3)).join(",");
    let d = map.get(key); if (d === undefined) { d = 1 + (hash(seed + i * 0.01, v.x * 3 + v.y * 5 + v.z * 7) - 0.5) * 2 * k; map.set(key, d); }
    p.setXYZ(i, v.x * d, Math.max(v.y * d, -0.35), v.z * d);
  }
  g.computeVertexNormals(); return g;
};
/** camel-thorn / dry tuft: a spray of thin tapering spikes from one root, ~1 m tall unit (scaled per instance) */
export const tuftGeo = (seed: number, n = 22, spread = 0.9) => {
  const r = rng(seed), parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < n; i++) {
    const a = U(r, 0, TAU), lean = U(r, 0.15, spread), h = U(r, 0.45, 1.0);
    const g = new THREE.ConeGeometry(U(r, 0.018, 0.03), h, 4, 1).translate(0, h / 2, 0).rotateZ(lean).rotateY(a);
    parts.push(g.toNonIndexed());
  }
  for (let i = 0; i < 9; i++) parts.push(new THREE.IcosahedronGeometry(U(r, 0.06, 0.11), 0).translate(U(r, -0.18, 0.18), U(r, 0.12, 0.35), U(r, -0.18, 0.18)).toNonIndexed());
  return mergeNonIndexed(parts);
};
/** scrub bush: twiggy branches carrying many small leaf clumps (reads as a fine, airy bush, not a blob), unit ~1 m */
export const scrubGeo = (seed: number) => {
  const r = rng(seed), parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 9; i++) {
    const a = U(r, 0, TAU), lean = U(r, 0.25, 0.85), L = U(r, 0.35, 0.6), tip = V(Math.sin(lean) * Math.cos(a) * L, Math.cos(lean) * L, Math.sin(lean) * Math.sin(a) * L);
    parts.push(new THREE.CylinderGeometry(0.006, 0.016, L, 4).translate(0, L / 2, 0).rotateZ(-lean).rotateY(-a).toNonIndexed());
    for (let k = 0; k < 6; k++) { const u = U(r, 0.45, 1.05), s = U(r, 0.05, 0.11); parts.push(new THREE.IcosahedronGeometry(s, 0).scale(1, 0.7, 1).translate(tip.x * u + U(r, -0.08, 0.08), tip.y * u + U(r, -0.05, 0.08), tip.z * u + U(r, -0.08, 0.08)).toNonIndexed()); }
  }
  return mergeNonIndexed(parts);
};
const mergeNonIndexed = (list: THREE.BufferGeometry[]) => {
  let n = 0; for (const g of list) n += g.getAttribute("position").count;
  const p = new Float32Array(n * 3); let o = 0;
  for (const g of list) { p.set(g.getAttribute("position").array as Float32Array, o * 3); o += g.getAttribute("position").count; }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.computeVertexNormals();
  g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(n * 2), 2));
  return g;
};
export const instMat = (key: string, extra: THREE.MeshLambertMaterialParameters = {}) => lam("kdInst" + key, { color: "#ffffff", ...extra });

// ------------------------------------------------------------------ sky
/** cloud cards on a ring (NOT named "sky", so the world keeps its own sky dome / sun disc). */
export const cloudBank = (pal: { lit: string; mid: string; shade: string }, specs: [number, number, number, number][], d = 720, k = 1, name = "clouds") => {
  const g = new THREE.Group(); g.name = name;
  for (const [az, el, w, seed] of specs) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.5), new THREE.MeshBasicMaterial({ map: cloudHD(seed, pal), transparent: true, depthWrite: false, fog: false }));
    m.material.color.setScalar(k);
    const a = THREE.MathUtils.degToRad(az), e = THREE.MathUtils.degToRad(el);
    m.position.set(Math.sin(a) * Math.cos(e) * d, Math.sin(e) * d, -Math.cos(a) * Math.cos(e) * d); m.scale.set(w, w, 1);
    m.lookAt(0, m.position.y, 0); m.renderOrder = -1; m.frustumCulled = false;
    g.add(m);
  }
  return noInk(g);
};
export const CLOUDS = { day: CLOUD_DAY, gold: CLOUD_GOLD };
/** starfield: points on the upper sky sphere (HDR so the brightest bloom a little) */
export const starfield = (n = 2200, d = 950, seed = 7) => {
  const r = rng(seed), pos: number[] = [], cols: number[] = [], c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const a = U(r, 0, TAU), y = Math.pow(r(), 0.7) * 0.97 + 0.03, h = Math.sqrt(1 - y * y), k = Math.pow(r(), 3) * 2.2 + 0.35;
    pos.push(Math.cos(a) * h * d, y * d, Math.sin(a) * h * d);
    c.set(r() < 0.2 ? "#ffe6c8" : r() < 0.4 ? "#c8d8ff" : "#ffffff").multiplyScalar(k * (0.4 + 0.6 * smooth(y * 3))); cols.push(c.r, c.g, c.b);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
  const m = new THREE.PointsMaterial({ size: 2.6, sizeAttenuation: false, vertexColors: true, fog: false, transparent: true, depthWrite: false });
  const pts = new THREE.Points(g, m); pts.name = "stars"; pts.renderOrder = -1; pts.frustumCulled = false;
  return noInk(pts);
};

// ------------------------------------------------------------------ vehicles + small props
const tanTex = () => ctex("kdTanBody", 1024, 512, (g, r) => {
  const W = 1024, H = 512; g.fillStyle = "#bba57c"; g.fillRect(0, 0, W, H);
  dabs(g, r, W, H, "232,216,182", "120,100,70", 700, 40, 8);
  // dust + mud climbing from the bottom (v = 0 at the bottom of the body)
  const gr = g.createLinearGradient(0, H, 0, H * 0.35); gr.addColorStop(0, "rgba(150,118,80,0.85)"); gr.addColorStop(0.5, "rgba(170,140,100,0.35)"); gr.addColorStop(1, "rgba(170,140,100,0)");
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 200; i++) { const x = U(r, 0, W), y = H - U(r, 0, H * 0.4) ** 1.0; g.fillStyle = `rgba(${r() < 0.5 ? "120,92,62" : "200,176,136"},${U(r, 0.2, 0.5)})`; g.beginPath(); g.ellipse(x, y, U(r, 2, 9), U(r, 2, 6), 0, 0, TAU); g.fill(); }
  for (let i = 0; i < 40; i++) { const x = U(r, 0, W); g.fillStyle = "rgba(120,96,66,0.25)"; g.fillRect(x, U(r, H * 0.2, H * 0.6), U(r, 2, 4), U(r, 30, 120)); }
});
/** body material: tan paint + dust, box-projected (1 m per 0.25 tile wide) */
const tanM = () => lam("kdTan", { map: tanTex(), color: "#ffffff" });
const glassM = () => phong("kdGlass", { color: "#3c4a52", specular: "#cfe4ff", shininess: 90 });
const tyreM = () => lam("kdTyre", { color: "#2b2926" });
const darkM = () => col("#2e2a24");
/** profile (x, y) list -> side-extruded geometry along z, centred, uv = metres (x / 4.9, y / 2) */
const sideExtrude = (pts: [number, number][], w: number, holes: THREE.Path[] = []) => {
  const sh = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))); sh.holes.push(...holes);
  const g = new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2, curveSegments: 10 }).translate(0, 0, -w / 2);
  const p = g.getAttribute("position") as THREE.BufferAttribute, uv = g.getAttribute("uv") as THREE.BufferAttribute, n = g.getAttribute("normal") as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), az = Math.abs(n.getZ(i)); uv.setXY(i, (az > ax ? p.getX(i) : p.getZ(i) * 1.3) / 5 + 0.5, p.getY(i) / 2); }
  return g;
};
const tyreGeo = () => new THREE.LatheGeometry([[0.3, -0.17], [0.4, -0.175], [0.455, -0.155], [0.475, -0.1], [0.478, 0.1], [0.455, 0.155], [0.4, 0.175], [0.3, 0.17]].map(([x, y]) => new THREE.Vector2(x, y)), 24).rotateX(Math.PI / 2);
/** M1114 up-armoured Humvee, desert tan, front at local +x, wheels on y = 0, ~4.9 x 2.3 x 2.5 m (gun shield top) */
export const humvee = (b: Batch, M: THREE.Matrix4, seed = 1, gun = true) => {
  const tan = tanM(), dark = darkM(), glass = glassM(), tyre = tyreM();
  const wx = 1.66, wr = 0.478;
  // lower body + fenders with wheel arches
  const lower: [number, number][] = [[2.42, 0.52], [2.46, 0.98], [2.3, 1.1], [0.72, 1.26], [-2.36, 1.26], [-2.42, 0.6], [-2.3, 0.5]];
  // bottom edge with arches (walk from rear to front)
  const bottom: [number, number][] = [];
  for (const c of [-wx, wx]) { const r0 = 0.6; for (let k = 0; k <= 10; k++) { const a = Math.PI - (k / 10) * Math.PI; bottom.push([c + Math.cos(a) * r0, 0.47 + Math.sin(a) * r0 * 0.95]); } }
  const prof: [number, number][] = [...lower, [-2.3 + 0.0, 0.5], ...bottom.map(([x, y]) => [x, Math.max(0.5, y)] as [number, number]), [2.3, 0.5]];
  b.at(M, sideExtrude(prof, 2.22), tan);
  // cab / armoured rear shell
  const cab: [number, number][] = [[0.8, 1.24], [0.42, 1.86], [-2.18, 1.88], [-2.34, 1.78], [-2.36, 1.24]];
  b.at(M, sideExtrude(cab, 2.02), tan);
  // windshield (two panes) + side windows (armoured, small) + door seams
  for (const s of [-1, 1]) b.at(M, boxAt(-0.012, 0, -0.42, 0.012, 0.5, 0.42), glass, T(0.795, 1.31, s * 0.47, 0, 0, 0.55));
  b.at(M, boxAt(-0.03, 0, -0.04, 0.03, 0.54, 0.04), tan, T(0.8, 1.29, 0, 0, 0, 0.55));
  for (const s of [-1, 1]) {
    for (const [x0, x1] of [[-0.3, 0.32], [-1.45, -0.55]]) b.at(M, boxAt(x0, 1.36, -0.01, x1, 1.74, 0.01), glass, T(0, 0, s * 1.045));
    for (const x of [0.48, -0.4, -1.55]) { b.at(M, boxAt(x - 0.012, 0.62, -0.01, x + 0.012, 1.26, 0.01), dark, T(0, 0, s * 1.142)); b.at(M, boxAt(x - 0.012, 1.26, -0.01, x + 0.012, 1.84, 0.01), dark, T(0, 0, s * 1.042)); }
    for (const x of [0.2, -0.95]) b.at(M, boxAt(x - 0.09, 1.12, -0.02, x + 0.09, 1.16, 0.02), dark, T(0, 0, s * 1.14));
    // mirrors
    b.at(M, rod(V(0.7, 1.5, s * 1.04), V(0.85, 1.55, s * 1.32), 0.015, 5), dark);
    b.at(M, boxAt(-0.03, -0.14, -0.1, 0.03, 0.14, 0.1), dark, T(0.85, 1.55, s * 1.36));
    // fender-mounted rear-view + steps + tail lights
    b.at(M, boxAt(-2.45, 0.95, -0.12, -2.4, 1.1, 0.12), col("#7a2a22"), T(0, 0, s * 0.85));
  }
  // grille: slotted, headlights, blackout lights, bumper with shackles + bumper code
  b.at(M, boxAt(2.44, 0.6, -0.62, 2.5, 1.0, 0.62), col("#3a3426"));
  for (let k = -5; k <= 5; k++) b.at(M, boxAt(2.49, 0.64, k * 0.105 - 0.025, 2.53, 0.96, k * 0.105 + 0.025), tan);
  for (const s of [-1, 1]) {
    b.at(M, cyl(0.1, 0.1, 0.05, 14), col("#e8e2c8"), T(2.47, 0.84, s * 0.85, 0, 0, -Math.PI / 2));
    b.at(M, cyl(0.12, 0.12, 0.04, 14), dark, T(2.45, 0.84, s * 0.85, 0, 0, -Math.PI / 2));
    b.at(M, boxAt(2.44, 1.0, s * 0.95 - 0.07, 2.5, 1.06, s * 0.95 + 0.07), col("#c87830"));
  }
  b.at(M, boxAt(2.48, 0.42, -1.1, 2.66, 0.62, 1.1), tan);
  for (const s of [-1, 1]) b.at(M, new THREE.TorusGeometry(0.06, 0.02, 6, 10), col("#3a3a30"), T(2.69, 0.52, s * 0.5, Math.PI / 2));
  b.at(M, new THREE.PlaneGeometry(0.9, 0.12), printed("kdBumper", ctex("kdBumperT", 512, 64, (g) => { g.fillStyle = "#c9b48a"; g.fillRect(0, 0, 512, 64); text(g, "3-187 IN   HQ-12", 256, 34, 44, FONT.stencil, "#1e1c18", "center", 500); }), 0.15), T(2.665, 0.52, -0.0, Math.PI / 2));
  // hood louvres + windshield wipers + rear hatch hinges
  for (let k = 0; k < 4; k++) b.at(M, boxAt(-0.02, 0, -0.45, 0.02, 0.012, 0.45), col("#8a7856"), T(1.45 + k * 0.14, 1.215 - (1.45 + k * 0.14 - 0.72) * 0.1, 0, 0, 0, -0.06));
  // hood edge, fender flares, rub rails: break up the slab sides
  for (const s of [-1, 1]) {
    for (const x of [-wx, wx]) b.at(M, new THREE.TorusGeometry(0.62, 0.045, 6, 18, Math.PI), col("#a8946c"), T(x, 0.47, s * 1.14, 0, 0, 0, [1, 0.95, 1.6]));
    b.at(M, boxAt(-2.3, 0.98, -0.02, 2.3, 1.02, 0.02), col("#a8946c"), T(0, 0, s * 1.145));
  }
  b.at(M, boxAt(-0.02, -0.02, -0.6, 0.02, 0.02, 0.6), dark, T(-2.37, 1.6, 0));
  // under-body + axles (dark) so you never see through the arches
  b.at(M, boxAt(-2.1, 0.32, -0.75, 2.1, 0.62, 0.75), dark);
  for (const x of [-wx, wx]) b.at(M, cyl(0.07, 0.07, 1.9, 8), dark, T(x, wr, -0.95, 0, Math.PI / 2));
  // wheels: lathe tyres + tan hubs with CTIS cap + bolts
  const tg = tyreGeo();
  for (const x of [-wx, wx]) for (const s of [-1, 1]) {
    const z = s * 0.92;
    b.at(M, tg, tyre, T(x, wr, z));
    for (let k = 0; k < 16; k++) { const a = (k / 16) * TAU; b.at(M, boxAt(-0.05, -0.02, -0.15, 0.05, 0.02, 0.15), tyre, T(x + Math.cos(a) * 0.474, wr + Math.sin(a) * 0.474, z, 0, 0, a)); }
    b.at(M, cyl(0.27, 0.29, 0.08, 18), tan, T(x, wr, z + s * 0.14, 0, s * Math.PI / 2));
    b.at(M, cyl(0.07, 0.09, 0.08, 10), dark, T(x, wr, z + s * 0.2, 0, s * Math.PI / 2));
    for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; b.at(M, sph(0.022, 6, 4), dark, T(x + Math.cos(a) * 0.17, wr + Math.sin(a) * 0.17, z + s * 0.19)); }
  }
  // roof: gun ring + 3-panel gun shield + M2 + ammo can, antennas, roof plates
  b.at(M, boxAt(-2.1, 1.88, -0.95, 0.3, 1.9, 0.95), tan);
  if (gun) {
    const gx = -0.6, gy = 1.9;
    b.at(M, new THREE.TorusGeometry(0.58, 0.06, 8, 32), dark, T(gx, gy + 0.05, 0, 0, Math.PI / 2));
    b.at(M, cyl(0.6, 0.6, 0.1, 28, true), tan, T(gx, gy, 0));
    for (const [a, w] of [[0, 0.9], [0.95, 0.6], [-0.95, 0.6]] as [number, number][]) {
      const px = gx + Math.cos(a) * 0.62, pz = Math.sin(a) * 0.62;
      b.at(M, boxAt(-0.03, 0, -w / 2, 0.03, 0.62, w / 2), tan, T(px, gy + 0.1, pz, -a));
      b.at(M, boxAt(-0.035, 0.62, -w / 2, 0.035, 0.66, w / 2), dark, T(px, gy + 0.1, pz, -a));
    }
    b.at(M, boxAt(-0.04, 0.25, -0.12, 0.04, 0.42, 0.12), glass, T(gx + 0.63, gy + 0.1, 0));
    b.at(M, boxAt(-0.25, -0.07, -0.08, 0.25, 0.07, 0.08), metalDark(), T(gx + 0.2, gy + 0.52, 0));
    b.at(M, cyl(0.025, 0.025, 1.2, 8), metalDark(), T(gx + 0.42, gy + 0.52, 0, 0, 0, -Math.PI / 2));
    b.at(M, cyl(0.045, 0.045, 0.45, 10), metalDark(), T(gx + 0.42, gy + 0.52, 0, 0, 0, -Math.PI / 2));
    b.at(M, cyl(0.035, 0.035, 0.1, 8), metalDark(), T(gx + 1.58, gy + 0.52, 0, 0, 0, -Math.PI / 2));
    b.at(M, boxAt(-0.15, 0, -0.09, 0.15, 0.2, 0.09), col("#4e5638"), T(gx + 0.1, gy + 0.36, 0.22));
    b.at(M, rod(V(gx + 0.1, gy + 0.1, 0), V(gx + 0.15, gy + 0.46, 0), 0.03, 6), metalDark());
  }
  for (const s of [-1, 1]) { b.at(M, cyl(0.05, 0.06, 0.12, 8), dark, T(-2.1, 1.88, s * 0.85)); b.at(M, rod(V(-2.1, 1.98, s * 0.85), V(-2.25 - 0.1 * (s + 1), 4.4 - (s > 0 ? 0.6 : 0), s * 0.95), 0.008, 4), col("#1e1e1e")); }
  // spare jerry can rack on the rear + tow pintle
  b.at(M, boxAt(-2.62, 0.45, -0.25, -2.4, 0.62, 0.25), dark);
  void seed;
};
const metalDark = () => phong("kdGunMetal", { color: "#2a2b2e", specular: "#9aa0aa", shininess: 50 });
/** NATO jerry can, standing, local x = width, ~0.34 x 0.47 x 0.17 */
export const jerryCan = (b: Batch, M: THREE.Matrix4, hex = "#5b6340") => {
  const m = lam("kdJerry" + hex, { map: ctex("kdJerryT", 256, 256, (g) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "rgba(0,0,0,0.28)"; g.lineWidth = 14; g.beginPath(); g.moveTo(20, 30); g.lineTo(236, 226); g.moveTo(236, 30); g.lineTo(20, 226); g.stroke(); g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 5; g.stroke(); g.strokeStyle = "rgba(0,0,0,0.25)"; g.lineWidth = 10; g.strokeRect(8, 8, 240, 240); }), color: hex });
  b.at(M, rbox(0.34, 0.44, 0.17, 0.03), m, T(0, 0.22, 0));
  for (const x of [-0.09, 0, 0.09]) b.at(M, boxAt(x - 0.012, 0.44, -0.02, x + 0.012, 0.5, 0.02), m);
  b.at(M, boxAt(-0.11, 0.49, -0.02, 0.11, 0.51, 0.02), m);
  b.at(M, cyl(0.03, 0.03, 0.05, 8), m, T(0.13, 0.44, 0, 0, 0, -0.5));
};
/** M2A1 ammo can (.50 cal), local x = length */
export const ammoCan = (b: Batch, M: THREE.Matrix4) => {
  const m = lam("kdAmmo", { map: ctex("kdAmmoT", 256, 128, (g) => { g.fillStyle = "#4f5636"; g.fillRect(0, 0, 256, 128); text(g, "CAL .50", 128, 48, 34, FONT.stencil, "#d8c860", "center", 230); text(g, "M2 LINKED 100", 128, 90, 22, FONT.stencil, "#d8c860", "center", 230); }), color: "#ffffff" });
  b.at(M, boxAt(-0.155, 0, -0.08, 0.155, 0.19, 0.08), m);
  b.at(M, boxAt(-0.16, 0.19, -0.085, 0.16, 0.215, 0.085), col("#444a2e"));
  b.at(M, boxAt(-0.07, 0.215, -0.012, 0.07, 0.235, 0.012), col("#2e3220"));
};
/** wooden ammo crate with rope handles + stencil */
export const crate = (b: Batch, M: THREE.Matrix4, w = 0.9, h = 0.4, d = 0.45, label = "AMMUNITION") => {
  const m = lam("kdCrate" + label, { map: ctex("kdCrateT" + label, 512, 256, (g, r) => { g.fillStyle = "#8a7a4e"; g.fillRect(0, 0, 512, 256); for (let y = 0; y < 256; y += 64) { g.fillStyle = "rgba(50,40,20,0.5)"; g.fillRect(0, y, 512, 3); } dabs(g, r, 512, 256, "180,165,110", "60,50,30", 200, 30, 5); text(g, label, 256, 128, 52, FONT.stencil, "#f2ecd4", "center", 460); }), color: "#ffffff" });
  b.at(M, boxAt(-w / 2, 0, -d / 2, w / 2, h, d / 2), m);
  for (const x of [-w / 2 + 0.05, w / 2 - 0.05]) b.at(M, boxAt(x - 0.03, -0.001, -d / 2 - 0.012, x + 0.03, h + 0.012, d / 2 + 0.012), col("#6a5a36"));
};
export { V, T, U, TAU, rng, cyl, sph, boxAt, rbox, rod, lam, col, phong, printed, noInk, ctex, text, FONT, Batch, hash, clamp01, smooth };




