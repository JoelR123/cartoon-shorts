// DOSS shared set kit (SETS agent): painted textures + small props shared by bunks / camp / ridge.
// Everything goes through _interior_kit (two-tone Lambert + practical lights) so materials match the engine.
import * as THREE from "three";
import { Batch, T, V, boxAt, cyl, sph, rbox, rod, lam, col, phong, U, pick, TAU, ctex, text, FONT, noInk } from "./_interior_kit";
import { hash } from "./cobra_kit";
import type { V3 } from "../contract";

export type R = () => number;
const blot = (g: CanvasRenderingContext2D, x: number, y: number, rad: number, rgb: string, a: number) => {
  const gr = g.createRadialGradient(x, y, 0, x, y, rad);
  gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, TAU); g.fill();
};
/** painterly brush dabs over a base: broad blotches + short strokes */
export const dabs = (g: CanvasRenderingContext2D, r: R, S: number, H: number, light: string, dark: string, n = 900, len = 26, wid = 7) => {
  for (let i = 0; i < 30; i++) blot(g, U(r, 0, S), U(r, 0, H), U(r, 60, 220), r() < 0.5 ? light : dark, U(r, 0.1, 0.22));
  g.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const x = U(r, 0, S), y = U(r, 0, H), a = U(r, -0.5, 0.5);
    g.strokeStyle = `rgba(${r() < 0.5 ? light : dark},${U(r, 0.12, 0.3)})`; g.lineWidth = U(r, wid * 0.5, wid);
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len * 0.4); g.stroke();
  }
};

// ------------------------------------------------------------------ textures
/** cliff rock: warm sandstone strata + vertical fissures, 1024 = 4 m */
export const rockTex = () => ctex("dossRock", 1024, 1024, (g, r) => {
  const S = 1024;
  g.fillStyle = "#9a8068"; g.fillRect(0, 0, S, S);
  for (let y = 0; y < S; y += U(r, 30, 80)) { g.fillStyle = pick(r, ["rgba(176,148,116,0.5)", "rgba(120,96,76,0.45)", "rgba(196,170,136,0.35)", "rgba(100,82,70,0.4)"]); g.fillRect(0, y, S, U(r, 14, 46)); }
  dabs(g, r, S, S, "214,186,150", "70,54,44", 1600, 34, 9);
  g.lineCap = "round";
  for (let i = 0; i < 60; i++) { // fissures
    let x = U(r, 0, S), y = U(r, 0, S); g.strokeStyle = `rgba(48,36,30,${U(r, 0.35, 0.7)})`; g.lineWidth = U(r, 2, 5);
    g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += U(r, -14, 14); y += U(r, 20, 50); g.lineTo(x, y); } g.stroke();
    g.strokeStyle = "rgba(235,210,175,0.25)"; g.lineWidth = 2; g.stroke();
  }
});
/** churned battlefield earth (plateau / foot), 1024 = 6 m */
export const earthTex = (key: string, base: string, light: string, dark: string) => ctex("dossEarth" + key, 1024, 1024, (g, r) => {
  const S = 1024; g.fillStyle = base; g.fillRect(0, 0, S, S);
  dabs(g, r, S, S, light, dark, 1400, 22, 8);
  for (let i = 0; i < 500; i++) { const x = U(r, 0, S), y = U(r, 0, S), s = U(r, 2, 7); g.fillStyle = `rgba(${dark},0.5)`; g.beginPath(); g.ellipse(x + 2, y + 2, s, s * 0.7, 0, 0, TAU); g.fill(); g.fillStyle = `rgba(${light},0.55)`; g.beginPath(); g.ellipse(x, y, s, s * 0.7, 0, 0, TAU); g.fill(); }
});
/** cargo net: rope grid with alpha, 1 tile = 1 m (4 meshes) */
export const netTex = () => ctex("dossNet", 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  for (const [c, w] of [["#4a3a26", 16], ["#b09366", 10]] as const) {
    g.strokeStyle = c; g.lineWidth = w;
    for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke(); }
  }
  g.fillStyle = "#5a4630"; for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) { g.beginPath(); g.arc(i * 64, j * 64, 10, 0, TAU); g.fill(); }
});
/** olive army blanket with a darker stripe */
export const blanketTex = () => ctex("dossBlanket", 512, 512, (g, r) => {
  g.fillStyle = "#5f6a3a"; g.fillRect(0, 0, 512, 512); dabs(g, r, 512, 512, "130,140,90", "40,46,24", 500, 18, 6);
  g.fillStyle = "rgba(40,44,22,0.6)"; g.fillRect(0, 60, 512, 18); g.fillRect(0, 434, 512, 18);
});
/** burlap sandbag cloth */
export const burlapTex = () => ctex("dossBurlap", 256, 256, (g, r) => {
  g.fillStyle = "#a88d62"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 256; i += 4) { g.fillStyle = `rgba(90,70,40,${U(r, 0.1, 0.3)})`; g.fillRect(i, 0, 2, 256); g.fillStyle = `rgba(220,200,150,${U(r, 0.05, 0.2)})`; g.fillRect(0, i, 256, 2); }
  dabs(g, r, 256, 256, "210,190,140", "80,60,35", 120, 14, 5);
});
/** white painted clapboard barracks wall section: 2 m wide x 2.6 m tall, one window in the middle */
export const sidingTex = (key: string, paint: string, win = true) => ctex("dossSiding" + key, 512, 666, (g, r) => {
  const W = 512, H = 666; g.fillStyle = paint; g.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y += 30) { g.fillStyle = "rgba(60,50,40,0.28)"; g.fillRect(0, y + 25, W, 5); g.fillStyle = "rgba(255,255,250,0.35)"; g.fillRect(0, y, W, 4); }
  dabs(g, r, W, H, "255,252,240", "120,105,85", 300, 30, 5);
  for (let i = 0; i < 6; i++) blot(g, U(r, 0, W), H - U(r, 0, 120), U(r, 60, 130), "120,90,60", 0.25); // splash dirt
  if (win) {
    const x0 = 166, x1 = 346, y0 = 130, y1 = 400;
    g.fillStyle = "#f6f2e8"; g.fillRect(x0 - 16, y0 - 16, x1 - x0 + 32, y1 - y0 + 32);
    const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, "#5b7180"); gr.addColorStop(1, "#2e3c48");
    g.fillStyle = gr; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    g.fillStyle = "rgba(220,240,255,0.35)"; g.beginPath(); g.moveTo(x0 + 10, y0 + 40); g.lineTo(x0 + 60, y0); g.lineTo(x0 + 90, y0); g.lineTo(x0 + 10, y0 + 90); g.fill();
    g.fillStyle = "#f6f2e8"; for (const fx of [x0 + 60, x0 + 120]) g.fillRect(fx - 4, y0, 8, y1 - y0); for (const fy of [y0 + 90, y0 + 180]) g.fillRect(x0, fy - 4, x1 - x0, 8);
    g.fillStyle = "rgba(60,50,40,0.35)"; g.fillRect(x0 - 16, y1 + 16, x1 - x0 + 32, 8);
  }
});
/** 48-star US flag (1942), 1024 x 540 */
export const flagTex = () => ctex("dossFlag", 1024, 540, (g, r) => {
  const W = 1024, H = 540, sh = H / 13;
  for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? "#f4f0e6" : "#b8202c"; g.fillRect(0, i * sh, W, sh + 1); }
  const cw = W * 0.4, ch = sh * 7; g.fillStyle = "#24346a"; g.fillRect(0, 0, cw, ch);
  g.fillStyle = "#f8f6ee";
  const star = (x: number, y: number, s: number) => { g.beginPath(); for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU - Math.PI / 2, rr = k % 2 ? s * 0.4 : s; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); };
  for (let row = 0; row < 6; row++) for (let c = 0; c < 8; c++) star(cw * (c + 0.5) / 8, ch * (row + 0.5) / 6, 11);
  dabs(g, r, W, H, "255,255,255", "40,20,30", 200, 30, 6);
});
/** red-white-blue bunting swag strip with scalloped alpha hem, 1024 x 256 (3 swags) */
export const buntingTex = () => ctex("dossBunting", 1024, 256, (g) => {
  g.clearRect(0, 0, 1024, 256);
  for (let i = 0; i < 3; i++) {
    const x0 = i * 341.33, cx = x0 + 170.67;
    const band = (c: string, top: number, depth: number) => { g.fillStyle = c; g.beginPath(); g.moveTo(x0, top); g.quadraticCurveTo(cx, top + depth * 2, x0 + 341.33, top); g.lineTo(x0 + 341.33, 0); g.lineTo(x0, 0); g.fill(); };
    band("#2a3c78", 40, 110); band("#f4f0e6", 26, 80); band("#c02a32", 10, 48);
  }
  g.fillStyle = "#e8c048"; for (let i = 0; i <= 3; i++) { g.beginPath(); g.arc(i * 341.33, 16, 18, 0, TAU); g.fill(); }
});
/** painted sign: off-white board, dark lettering, big and readable */
export const boardTex = (key: string, lines: [string, number, string?][], bg = "#f1e9d6", ink = "#2a2a30", w = 1024, h = 384, border = "#7a2a24") => ctex("dossBoard" + key, w, h, (g, r) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); dabs(g, r, w, h, "255,255,250", "90,80,60", 120, 40, 6);
  g.strokeStyle = border; g.lineWidth = h * 0.05; g.strokeRect(h * 0.05, h * 0.05, w - h * 0.1, h - h * 0.1);
  const tot = lines.reduce((a, l) => a + l[1] * 1.2, 0); let y = h / 2 - tot / 2;
  for (const [s, px, c] of lines) { y += px * 0.6; text(g, s, w / 2, y, px, FONT.bold, c ?? ink, "center", w * 0.88); y += px * 0.6; }
});

// ------------------------------------------------------------------ props
const leaf = (k: string, hex: string) => lam("dossLeaf" + k, { color: hex });
/** cartoon southern pine: trunk + 4 stacked soft cones */
export const pine = (b: Batch, x: number, z: number, h: number, seed: number, y = 0) => {
  const r = () => hash(seed, x * 3 + z);
  b.add(cyl(0.08 * h / 6, 0.14 * h / 6, h * 0.55, 7), lam("dossBark", { color: "#5a4030" }), T(x, y, z));
  for (let i = 0; i < 4; i++) {
    const rr = (0.32 - i * 0.06) * h * (0.9 + 0.2 * r()), yy = y + h * (0.38 + i * 0.16);
    b.add(new THREE.ConeGeometry(rr, h * 0.3, 9).translate(0, h * 0.15, 0), leaf(String(i % 2), i % 2 ? "#3f6a3a" : "#4f7d40"), T(x, yy, z, seed + i));
  }
};
/** round deciduous tree */
export const oak = (b: Batch, x: number, z: number, h: number, seed: number, hex = "#5f8a3e") => {
  b.add(cyl(0.12 * h / 5, 0.2 * h / 5, h * 0.5, 7), lam("dossBark", { color: "#5a4030" }), T(x, 0, z));
  for (let i = 0; i < 5; i++) { const a = i * 1.3 + seed, rr = h * (0.22 + 0.06 * hash(seed, i)); b.add(sph(1, 10, 8), leaf("o" + hex, hex), T(x + Math.cos(a) * h * 0.15, h * (0.62 + 0.08 * (i % 2)), z + Math.sin(a) * h * 0.15, 0, 0, 0, [rr, rr * 0.85, rr])); }
};
/** low distant hills ring: flattened domes, fogged by distance */
export const hills = (b: Batch, n: number, rad0: number, rad1: number, seed: number, cols: string[], hmin = 10, hmax = 30, skip?: (a: number) => boolean) => {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + hash(seed, i) * 0.3; if (skip?.(a)) continue;
    const d = rad0 + (rad1 - rad0) * hash(seed, i + 50), w = 30 + 50 * hash(seed, i + 90), h = hmin + (hmax - hmin) * hash(seed, i + 7);
    b.add(sph(1, 20, 10), lam("dossHill" + (i % cols.length) + seed, { color: cols[i % cols.length] }), T(Math.cos(a) * d, -h * 0.25, Math.sin(a) * d, -a, 0, 0, [w, h, w * 0.6]));
  }
};
/** army stretcher: two poles + olive canvas + stubby legs. Centre (x,z), yaw ry */
export const stretcher = (b: Batch, x: number, z: number, ry: number, y = 0) => {
  const M = T(x, y, z, ry), pole = lam("dossPole", { color: "#8a6a44" }), canvas = lam("dossCanvas", { color: "#7a7a4a" });
  for (const s of [-0.28, 0.28]) b.at(M, boxAt(-1.1, 0.14, s - 0.025, 1.1, 0.19, s + 0.025), pole);
  b.at(M, boxAt(-0.9, 0.17, -0.27, 0.9, 0.19, 0.27), canvas);
  for (const sx of [-0.8, 0.8]) for (const s of [-0.28, 0.28]) b.at(M, boxAt(sx - 0.02, 0, s - 0.02, sx + 0.02, 0.15, s + 0.02), col("#3a3a30"));
};
/** sandbag course: n bags along a line from (x0,z0) to (x1,z1), `rows` high, staggered */
export const sandbags = (b: Batch, x0: number, z0: number, x1: number, z1: number, rows: number, y = 0, seed = 1) => {
  const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 0.5)), ry = -Math.atan2(z1 - z0, x1 - x0);
  const m = lam("dossBag", { map: burlapTex() });
  for (let k = 0; k < rows; k++) for (let i = 0; i < n - (k % 2); i++) {
    const u = (i + 0.5 + (k % 2) * 0.5) / n, h = hash(seed + i, k);
    b.add(rbox(0.52, 0.18, 0.3, 0.08), m, T(x0 + (x1 - x0) * u, y + 0.09 + k * 0.17, z0 + (z1 - z0) * u, ry + (h - 0.5) * 0.2, 0, (h - 0.5) * 0.1));
  }
};
/** M1 rifle (for racks): stock + barrel, standing up at (x,z) leaning by `lean` */
export const rifle = (b: Batch, M: THREE.Matrix4) => {
  b.at(M, boxAt(-0.035, 0, -0.02, 0.035, 0.75, 0.02), lam("dossStock", { color: "#7a4a2a" }));
  b.at(M, cyl(0.012, 0.012, 0.45, 6), phong("dossGun", { color: "#2a2a2e", specular: "#8a8a9a", shininess: 40 }), T(0, 0.72, 0));
  b.at(M, boxAt(-0.02, 0.45, -0.03, 0.02, 0.62, 0.03), phong("dossGun", { color: "#2a2a2e", specular: "#8a8a9a", shininess: 40 }));
};
/** WWII 2.5 t army truck with a canvas-covered bed, front at +x, centre (x,z), yaw ry */
export const truck = (b: Batch, x: number, z: number, ry: number) => {
  const M = T(x, 0, z, ry), od = lam("dossOD", { color: "#5d6440" }), dark = col("#26281e"), tyre = col("#1e1e1e");
  b.at(M, boxAt(-2.6, 0.6, -1.05, 2.6, 0.75, 1.05), dark);               // chassis
  b.at(M, boxAt(1.4, 0.75, -0.95, 2.7, 1.45, 0.95), od);                 // hood
  b.at(M, boxAt(0.5, 0.75, -1.05, 1.4, 2.2, 1.05), od);                  // cab
  b.at(M, boxAt(1.38, 1.55, -0.9, 1.42, 2.05, 0.9), lam("dossWind", { color: "#2c3a44" }));
  b.at(M, boxAt(2.7, 0.8, -0.8, 2.78, 1.35, 0.8), col("#3a3d2a"));       // grille
  for (const s of [-0.7, 0.7]) b.at(M, cyl(0.1, 0.1, 0.06, 10), col("#d8d0a0"), T(2.79, 1.25, s, 0, 0, Math.PI / 2));
  b.at(M, boxAt(-2.7, 0.75, -1.15, 0.45, 1.3, 1.15), od);                // bed
  const cover = new THREE.CylinderGeometry(1.15, 1.15, 3.1, 14, 1, false, -Math.PI / 2, Math.PI).rotateZ(Math.PI / 2);
  b.at(M, cover, lam("dossTarp", { color: "#6e6e48" }), T(-1.12, 1.3, 0, 0, 0, 0, [1, 0.8, 1]));
  for (const wx of [2.0, -1.0, -2.1]) for (const s of [-1.0, 1.0]) b.at(M, cyl(0.48, 0.48, 0.28, 14).translate(0, -0.14, 0), tyre, T(wx, 0.48, s, 0, Math.PI / 2));
  // white star on the cab door
  b.at(M, new THREE.CircleGeometry(0.28, 20), col("#ece8dc"), T(0.95, 1.45, 1.06));
};
/** additive sprite material helper (unlit glows) */
export const addSprite = (tex: THREE.Texture, hex: string, k: number) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: new THREE.Color(hex).multiplyScalar(k), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); noInk(s); return s; };
export const softDot = () => ctex("dossSoftDot", 128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(255,255,255,0.55)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
export const smokeTex = () => ctex("dossSmoke", 256, 256, (g, r) => {
  for (let i = 0; i < 10; i++) { const x = U(r, 70, 186), y = U(r, 70, 186), rad = U(r, 36, 70); const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, "rgba(255,255,255,0.55)"); gr.addColorStop(0.6, "rgba(235,235,240,0.3)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, TAU); g.fill(); }
});
/** a rope segment mesh: unit cylinder along +Y, aim(a,b) places it */
export const ropeSeg = (mat: THREE.Material, r = 0.018) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 6, 1).translate(0, 0.5, 0), mat); m.castShadow = true; m.frustumCulled = false;
  const up = V(0, 1, 0), d = V();
  const aim = (a: V3, b2: V3) => { d.set(b2[0] - a[0], b2[1] - a[1], b2[2] - a[2]); const L = Math.max(1e-3, d.length()); m.position.set(...a); m.quaternion.setFromUnitVectors(up, d.normalize()); m.scale.set(1, L, 1); };
  return { m, aim };
};
void rod;
