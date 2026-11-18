// CLEVER HANS: the cobbled 1904 Berlin tenement courtyard (sets agent).
// Layout (m, Y up): yard x -6.5..6.5, z -4.1..10.4. Back block (5 storeys) facade z = -4.1 facing +z with the stable
// door (0, 0..2.5), the plaque (STABLE -> THE CLEVER HANS EFFECT) at y 2.7, the banner at y 4.2 and the hay loft above.
// Side blocks at x = +-6.5, front block facade z = 10.4 (roofCam sits just in front of it). Chalkboard on trestles at
// (-3.2, 1.5, -3.6); gas lamp post (2.6, -2.4); tour wagon x 3.1..5.5, z -2.25..-0.95; hat on a crate (1.1, 0.95, 0.2).
// Laundry lines + bunting across the yard, cart wheel against the west wall. Night = evening test: lit windows +
// window practicals + the gas lamp (props.lampOn) as a real practical with an HDR mantle/glass for the bloom.
import * as THREE from "three";
import { Batch, T, V, cyl, sph, lathe, torus, rod, U, ptex, FONT, rbox, mesh } from "./_interior_kit";
import { pm, pc, pp, pg, setGlow, AO, ironM, brassM, printedM, noInk, Practicals, lightOf, hash, TAU } from "./cobra_kit";
import { house, autoOps, tb, wallM, woodM, wickerM, trimM, setWindows, pot, Opening } from "./cobra_build";
import { moonTex, haloTex, dirAE } from "./_exterior_kit";
import { rng, ctex, cobbleCob } from "../paint";
import { GRAY_MARKS } from "./_graybox";
import { boardAt, lampOn } from "../props";
import { P, wordFrame as W } from "../timing";
import type { SetBuilder, V3 } from "../contract";

const G = GRAY_MARKS.courtyard;
type R = () => number;

const groundPlane = (b: Batch, x0: number, x1: number, z0: number, z1: number, m: THREE.Material, tile: number, y = 0) => {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, y, (z0 + z1) / 2);
  const p = g.getAttribute("position"), uv = g.getAttribute("uv") as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / tile, -p.getZ(i) / tile);
  b.add(g, m);
};
/** mark some windows lit at night (deterministic) */
const lightUp = (ops: Opening[], seed: number, k = 0.4) => ops.map((o, i) => (o.kind === "door" && o.y < 1 ? o : { ...o, lit: hash(i, seed) < k }));

// ------------------------------------------------------------------------------------------------ painted signs
const chalk = (g: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, r: R, maxW = 900) => {
  let sz = size; g.font = `bold ${sz}px ${FONT.hand}`;
  while (g.measureText(s).width > maxW && sz > 10) { sz *= 0.94; g.font = `bold ${sz}px ${FONT.hand}`; }
  g.textAlign = "center"; g.textBaseline = "middle";
  for (let k = 0; k < 4; k++) { g.fillStyle = `rgba(250,248,236,${k === 0 ? 0.9 : 0.22})`; g.fillText(s, x + U(r, -2.5, 2.5), y + U(r, -2.5, 2.5)); }
};
const boardTex = (lines: string[]) => ptex("hansBoard_" + lines.join("|"), 1024, 704, (g, r) => {
  g.fillStyle = "#2c3a33"; g.fillRect(0, 0, 1024, 704);
  for (let i = 0; i < 26; i++) { // old smudges / erased chalk
    const x = r() * 1024, y = r() * 704, gr = g.createRadialGradient(x, y, 0, x, y, 60 + r() * 140);
    gr.addColorStop(0, `rgba(210,220,210,${0.05 + r() * 0.07})`); gr.addColorStop(1, "rgba(210,220,210,0)"); g.fillStyle = gr; g.fillRect(0, 0, 1024, 704);
  }
  g.strokeStyle = "rgba(240,240,230,0.12)"; g.lineWidth = 3;
  for (let i = 0; i < 40; i++) { const x = r() * 1024, y = r() * 704; g.beginPath(); g.moveTo(x, y); g.lineTo(x + U(r, -90, 90), y + U(r, -20, 20)); g.stroke(); }
  // tiny tally marks + a horseshoe doodle in the corners (old lessons)
  g.fillStyle = "rgba(245,245,235,0.35)"; g.font = `bold 34px ${FONT.hand}`; g.textAlign = "left"; g.fillText("IIII IIII II", 40, 660);
  g.strokeStyle = "rgba(245,245,235,0.4)"; g.lineWidth = 6; g.beginPath(); g.arc(940, 80, 34, 0.2 * Math.PI, 0.8 * Math.PI, true); g.stroke();
  const cx = 548;
  if (lines.length === 1) chalk(g, lines[0], cx, 352, 170, r, 880);
  else {
    const res = lines.map((s) => { const i = s.lastIndexOf(":"); return [s.slice(0, i + 1), s.slice(i + 1).trim()]; });
    chalk(g, res[0][0], cx, 120, 66, r, 760); chalk(g, res[0][1], cx, 250, 130, r);
    if (res[1]) {
      chalk(g, res[1][0], cx, 420, 66, r, 760); chalk(g, res[1][1], cx, 560, 120, r);
      // the hand-drawn circle around the 6%: two wobbly loops, overshooting
      g.strokeStyle = "rgba(255,236,120,0.95)"; g.lineWidth = 11; g.lineCap = "round";
      for (let k = 0; k < 2; k++) {
        g.beginPath();
        for (let i = 0; i <= 64; i++) { const a = -0.6 + (i / 64) * (TAU + 0.5), w = 1 + 0.06 * Math.sin(a * 3 + k * 2); const x = cx + Math.cos(a) * 150 * w + k * 6, y = 560 + Math.sin(a) * 92 * w - k * 5; if (i) g.lineTo(x, y); else g.moveTo(x, y); }
        g.stroke(); g.lineWidth = 7;
      }
      g.lineWidth = 9; g.beginPath(); g.moveTo(cx - 330, 640); g.lineTo(cx - 200, 600); g.moveTo(cx - 225, 585); g.lineTo(cx - 200, 600); g.lineTo(cx - 222, 622); g.stroke(); // arrow
    }
  }
});
const bannerTex = () => ptex("hansBanner", 2048, 384, (g, r) => {
  g.fillStyle = "#f3e6c8"; g.fillRect(0, 0, 2048, 384);
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(150,110,60,${0.03 + r() * 0.04})`; g.fillRect(r() * 2048, 0, 3 + r() * 10, 384); }
  g.fillStyle = "#c8323a"; g.fillRect(0, 0, 2048, 34); g.fillRect(0, 350, 2048, 34);
  g.fillStyle = "#2f5aa8"; g.fillRect(0, 34, 2048, 10); g.fillRect(0, 340, 2048, 10);
  g.textAlign = "center"; g.textBaseline = "middle";
  g.font = `900 176px ${FONT.bold}`; g.fillStyle = "#7a1d22"; g.fillText("CLEVER HANS", 1024 + 6, 150 + 6); g.fillStyle = "#c8323a"; g.fillText("CLEVER HANS", 1024, 150);
  g.font = `bold 84px ${FONT.serif}`; g.fillStyle = "#24427e"; g.fillText("- THE THINKING HORSE -", 1024, 285);
  for (const x of [170, 1878]) { g.strokeStyle = "#d9a133"; g.lineWidth = 26; g.beginPath(); g.arc(x, 190, 70, 0.25 * Math.PI, 0.75 * Math.PI, true); g.stroke(); }
});
const plaqueTex = (fx: boolean) => ptex(fx ? "hansPlaqueFx" : "hansPlaqueStable", 1024, 400, (g, r) => {
  if (fx) {
    g.fillStyle = "#1f4a3a"; g.fillRect(0, 0, 1024, 400);
    g.strokeStyle = "#e2b552"; g.lineWidth = 18; g.strokeRect(20, 20, 984, 360); g.lineWidth = 4; g.strokeRect(48, 48, 928, 304);
    g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#f3cf6a";
    g.font = `bold 112px ${FONT.serif}`; g.fillText("THE CLEVER HANS", 512, 150, 880); g.font = `bold 128px ${FONT.serif}`; g.fillText("EFFECT", 512, 275);
  } else {
    g.fillStyle = "#8a5a32"; g.fillRect(0, 0, 1024, 400);
    for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(60,30,10,${0.08 + r() * 0.1})`; g.fillRect(0, r() * 400, 1024, 2 + r() * 4); }
    g.fillStyle = "rgba(40,20,8,0.6)"; g.fillRect(0, 130, 1024, 4); g.fillRect(0, 265, 1024, 4);
    g.textAlign = "center"; g.textBaseline = "middle"; g.font = `900 190px ${FONT.bold}`; g.fillStyle = "#f4e2b8"; g.fillText("STABLE", 512, 210);
  }
});
const tourTex = () => ptex("hansTour", 1024, 352, (g) => {
  g.fillStyle = "#1f3f8a"; g.fillRect(0, 0, 1024, 352);
  g.strokeStyle = "#f2c230"; g.lineWidth = 16; g.strokeRect(14, 14, 996, 324);
  g.fillStyle = "#f2c230"; for (let i = 0; i < 14; i++) { const x = 60 + i * 70, y = i % 2 ? 40 : 312; g.beginPath(); for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU - Math.PI / 2, rr = k % 2 ? 9 : 22; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); }
  g.textAlign = "center"; g.textBaseline = "middle";
  g.font = `900 132px ${FONT.bold}`; g.fillStyle = "#7a1414"; g.fillText("CLEVER HANS", 517, 135); g.fillStyle = "#ffffff"; g.fillText("CLEVER HANS", 512, 130);
  g.font = `bold 92px ${FONT.serif}`; g.fillStyle = "#f2c230"; g.fillText("WORLD TOUR", 512, 250);
});
const cardTex = (n: string) => ptex("hansCard" + n, 128, 176, (g) => {
  g.fillStyle = "#fbf6e8"; g.fillRect(0, 0, 128, 176); g.strokeStyle = "#c8323a"; g.lineWidth = 6; g.strokeRect(8, 8, 112, 160);
  g.fillStyle = "#1c1c28"; g.font = `bold 92px ${FONT.serif}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(n, 64, 92);
});
const clothTex = (key: string, a: string, b2: string, kind: number) => ctex("hansCloth" + key, 256, 256, (g) => {
  g.fillStyle = a; g.fillRect(0, 0, 256, 256); g.fillStyle = b2;
  if (kind === 0) for (let x = 0; x < 256; x += 48) g.fillRect(x, 0, 20, 256);
  if (kind === 1) { g.globalAlpha = 0.5; for (let x = 0; x < 256; x += 64) { g.fillRect(x, 0, 28, 256); g.fillRect(0, x, 256, 28); } g.globalAlpha = 1; }
  if (kind === 2) for (let y = 16; y < 256; y += 40) for (let x = 16 + (y % 80 ? 20 : 0); x < 256; x += 40) { g.beginPath(); g.arc(x, y, 7, 0, TAU); g.fill(); }
  g.fillStyle = "rgba(0,0,0,0.08)"; for (let y = 0; y < 256; y += 24) g.fillRect(0, y, 256, 3);
});

// ------------------------------------------------------------------------------------------------ props
/** Berlin gas lantern (4-sided glass box) at bulb position p; returns its HDR materials */
const gasLantern = (b: Batch, root: THREE.Object3D, p: V3, key: string, s = 1) => {
  const glassM = pg("hansGlass" + key, "#ffcf7a", 0.3), bulbM = pg("hansMantle" + key, "#fff2c8", 0.35), iron = ironM(), [x, y, z] = p;
  b.add(cyl(0.07 * s, 0.1 * s, 0.05 * s, 4), iron, T(x, y - 0.22 * s, z, Math.PI / 4));
  b.add(new THREE.ConeGeometry(0.24 * s, 0.2 * s, 4).translate(0, 0.1 * s, 0), iron, T(x, y + 0.2 * s, z, Math.PI / 4));
  b.add(sph(0.04 * s, 8, 6), brassM(), T(x, y + 0.43 * s, z));
  for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU + Math.PI / 4; b.add(cyl(0.01 * s, 0.01 * s, 0.42 * s, 5), iron, T(x + Math.cos(a) * 0.15 * s, y - 0.21 * s, z + Math.sin(a) * 0.15 * s)); }
  const gl = new THREE.Mesh(cyl(0.18 * s, 0.13 * s, 0.4 * s, 4, true).rotateY(Math.PI / 4), glassM); gl.position.set(x, y - 0.2 * s, z); root.add(noInk(gl));
  const bl = new THREE.Mesh(sph(0.05 * s, 10, 8).scale(1, 1.3, 1), bulbM); bl.position.set(x, y - 0.02 * s, z); root.add(noInk(bl));
  return { glassM, bulbM };
};
const cartWheel = (b: Batch, M: THREE.Matrix4, rad: number, hex = "#8a5a34") => {
  const w = woodM(hex, "wheel");
  b.at(M, torus(rad, 0.045, 6, 28), w); b.at(M, torus(rad + 0.01, 0.02, 4, 28), ironM());
  b.at(M, cyl(0.09, 0.09, 0.16, 10).rotateX(Math.PI / 2).translate(0, 0, -0.08), w);
  for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; b.at(M, rod(V(0, 0, 0), V(Math.cos(a) * rad, Math.sin(a) * rad, 0), 0.018, 5), w); }
};
const crate = (b: Batch, x: number, z: number, w: number, h: number, d: number, yaw = 0, y = 0) => {
  const m = woodM("#b08050", "crate"), M = T(x, y, z, yaw), bd = woodM("#8a5a34", "crateB");
  b.at(M, tb(-w / 2, 0, -d / 2, w / 2, h, d / 2, 0.6), m);
  for (const v of [0.1, 0.78]) b.at(M, tb(-w / 2 - 0.012, h * v, -d / 2 - 0.012, w / 2 + 0.012, h * (v + 0.12), d / 2 + 0.012, 0.6), bd);
};
const barrel = (b: Batch, x: number, z: number, h = 0.8, hex = "#8a5a34") => {
  b.add(lathe([[0.001, 0], [0.28, 0], [0.34, h * 0.5], [0.28, h], [0.001, h]], 18), woodM(hex, "barrel"), T(x, 0, z));
  for (const y of [0.1, 0.5, 0.9]) b.add(torus(0.29 + 0.05 * Math.sin(Math.PI * y), 0.013, 5, 20).rotateX(Math.PI / 2), ironM(), T(x, h * y, z));
};
const hayM = () => pm("hay", () => ({ color: "#f0c860", map: wickerM("#f0c860").map }));
const bale = (b: Batch, x: number, y: number, z: number, yaw: number) => {
  b.add(rbox(1.0, 0.45, 0.55, 0.08), hayM(), T(x, y + 0.225, z, yaw));
  for (const s of [-0.25, 0.25]) b.add(tb(s - 0.015, -0.005, -0.285, s + 0.015, 0.455, 0.285, 1), pc("#a0703a"), T(x, y, z, yaw));
};
/** catenary a -> c sagging by `sag`, returns point fn */
const cat = (a: V3, c: V3, sag: number) => (u: number) => V(a[0] + (c[0] - a[0]) * u, a[1] + (c[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (c[2] - a[2]) * u);
const bunting = (b: Batch, a: V3, c: V3, sag: number, seed: number) => {
  const pt = cat(a, c, sag), r = rng(seed), cols = ["#e8423a", "#f2c230", "#2f7fd0", "#3fae5a", "#f28ac0", "#ffffff"];
  for (let i = 0; i < 20; i++) b.add(rod(pt(i / 20), pt((i + 1) / 20), 0.008, 4), pc("#e8e0d0"));
  const L = Math.hypot(c[0] - a[0], c[2] - a[2]), n = Math.round(L / 0.42), sh = new THREE.Shape([new THREE.Vector2(-0.15, 0), new THREE.Vector2(0.15, 0), new THREE.Vector2(0, -0.34)]);
  const yaw = Math.atan2(-(c[2] - a[2]), c[0] - a[0]);
  for (let i = 1; i < n; i++) { const p = pt(i / n); b.add(new THREE.ShapeGeometry(sh), pc(cols[(i + seed) % cols.length], THREE.DoubleSide), T(p.x, p.y, p.z, yaw, U(r, -0.15, 0.15))); }
};

// ------------------------------------------------------------------------------------------------ build
export const build: SetBuilder = () => {
  const root = new THREE.Group(); root.name = "courtyard";
  const b = new Batch(), ao = new AO(), pr = new Practicals(), r = rng(1904);

  // ---- ground: cobbles in the yard, granite kerb + a gutter down the middle
  const [cob, cobN] = cobbleCob();
  const cobM = pm("hansCobbles", () => ({ map: cob, normalMap: cobN, normalScale: new THREE.Vector2(0.9, 0.9), color: "#e6dccb" }));
  groundPlane(b, -6.6, 6.6, -4.2, 10.5, cobM, 2.6);
  groundPlane(b, -60, 60, -60, 60, pm("hansStreet", () => ({ color: "#9a8f80" })), 4, -0.03);
  b.add(tb(-0.22, 0, -4.1, 0.22, 0.012, 10.4, 1), trimM("#b8ad9c"));
  ao.wall(-6.5, -4.1, 6.5, -4.1, [0, 1], 1.1, 0.8); ao.wall(-6.5, -4.1, -6.5, 10.4, [1, 0], 1.1, 0.8); ao.wall(6.5, 10.4, 6.5, -4.1, [-1, 0], 1.1, 0.8); ao.wall(6.5, 10.4, -6.5, 10.4, [0, -1], 1.1, 0.8);

  // ---- tenement walls (5 storeys, 3 m floors)
  const back: Opening[] = [
    { kind: "door", x: 1.2, y: 0.1 }, { kind: "rect", x: 10.6, y: 0.95, box: true }, { kind: "rect", x: 12.6, y: 0.95, lit: true },
    { kind: "rect", x: 1.2, y: 3.85, box: true, lit: true }, { kind: "rect", x: 3.2, y: 3.85 }, { kind: "rect", x: 10.8, y: 3.85, box: true }, { kind: "rect", x: 12.8, y: 3.85, lit: true },
  ];
  for (const [f, y] of [[2, 6.85], [3, 9.85], [4, 12.85]] as const) for (const x of [1.2, 3.2, 5.2, 7, 8.8, 10.8, 12.8]) {
    if (f === 2 && x === 7) continue;
    back.push({ kind: "rect", x, y, box: hash(x, f) < 0.45, balcony: f === 3 && x === 7, shut: hash(x, f + 9) < 0.2 ? "closed" : "open", lit: hash(x, f + 3) < 0.4 });
  }
  house(b, ao, { x0: -7, x1: 7, z0: -11, z1: -4.1, h: 15, floors: 5, wall: "#e3c79a", shutter: "#3f6a4e", roof: "#8a4a3a", seed: 41, faces: { "+z": back }, chimney: true });
  house(b, ao, { x0: -12, x1: -6.5, z0: -4.1, z1: 10.4, h: 14, floors: 5, wall: "#d99a7e", shutter: "#2f5f86", roof: "#7a4636", seed: 42, faces: { "+x": lightUp(autoOps(14.5, 5, rng(42)), 42) }, chimney: true });
  house(b, ao, { x0: 6.5, x1: 12, z0: -4.1, z1: 10.4, h: 15.5, floors: 5, wall: "#c9c6a6", shutter: "#8a3a32", roof: "#8a4a3a", seed: 43, faces: { "-x": lightUp(autoOps(14.5, 5, rng(43)), 43) }, chimney: true });
  house(b, ao, { x0: -7, x1: 7, z0: 10.4, z1: 16, h: 13.5, floors: 4, wall: "#e8b97a", shutter: "#365e8e", roof: "#7a4636", seed: 44, faces: { "-z": lightUp(autoOps(14, 4, rng(44)), 44) } });
  // string courses + cornices on the back wall (Gruenderzeit stucco bands)
  for (const y of [2.95, 5.95, 8.95, 11.95]) b.add(tb(-6.5, y, -4.1, 6.5, y + 0.16, -3.98, 2), trimM("#f1e2c4"));
  b.add(tb(-6.5, 0, -4.1, 6.5, 0.55, -4.0, 2), trimM("#a99a86"));
  b.add(tb(-7, 0, -4.62, 7, 15, -4.42, 3), wallM("#e3c79a", "b")); // backing plaster (holes never show sky)
  // stable door (applied plank double door with arched head) + dark hay-loft opening
  const dw = woodM("#7a4a2c", "stableDoor"), sd = G.stable;
  b.add(tb(sd[0] - 1.02, 0, -4.1, sd[0] - 0.01, 2.1, -4.0, 1.2), dw); b.add(tb(sd[0] + 0.01, 0, -4.1, sd[0] + 1.02, 2.1, -4.0, 1.2), dw);
  b.add(new THREE.CircleGeometry(1.02, 20, 0, Math.PI), dw, T(sd[0], 2.1, -4.03));
  for (const y of [0.35, 1.05, 1.75]) b.add(tb(sd[0] - 1.0, y, -4.0, sd[0] + 1.0, y + 0.12, -3.97, 1), woodM("#5e3a22", "stableBrace"));
  for (const s of [-1, 1]) b.add(cyl(0.035, 0.035, 0.02, 10).rotateX(Math.PI / 2), brassM(), T(sd[0] + s * 0.12, 1.15, -3.96));
  b.add(tb(-0.78, 5.5, -4.1, 0.78, 7.5, -4.02, 1), woodM("#5e3a22", "loftFrame")); b.add(tb(-0.68, 5.6, -4.06, 0.68, 7.4, -4.0, 1), pc("#2a1c14"));

  // ---- stable: dutch-door frame, hay bales, horseshoe, wall lantern
  const S = G.stable;
  b.add(tb(S[0] - 1.25, 0, -4.12, S[0] - 1.05, 2.6, -3.92, 1), woodM("#6e4628", "jamb")); b.add(tb(S[0] + 1.05, 0, -4.12, S[0] + 1.25, 2.6, -3.92, 1), woodM("#6e4628", "jamb"));
  b.add(tb(S[0] - 1.3, 2.45, -4.12, S[0] + 1.3, 2.62, -3.9, 1), woodM("#6e4628", "jamb"));
  b.add(torus(0.09, 0.02, 6, 14, Math.PI * 1.3).rotateZ(-0.15 * Math.PI), ironM(), T(S[0], 2.25, -3.89, 0, 0, Math.PI));
  bale(b, -1.9, 0, -3.55, 0.05); bale(b, -1.75, 0.45, -3.6, -0.1); bale(b, 1.8, 0, -3.55, -0.08);
  for (let i = 0; i < 26; i++) b.add(new THREE.ConeGeometry(0.02, U(r, 0.15, 0.3), 3).rotateZ(U(r, -1.3, 1.3)), pc("#e8be58"), T(U(r, -2.4, 2.4), 0.02, U(r, -3.7, -2.9), U(r, 0, 6)));
  ao.blob(-1.85, -3.55, 0.7, 0.45); ao.blob(1.8, -3.55, 0.65, 0.4);
  // hay loft: hay inside the open loft door, hoist beam + pulley + rope
  b.add(tb(-0.66, 5.6, -4.0, 0.66, 6.2, -3.85, 1), hayM());
  for (let i = 0; i < 30; i++) b.add(new THREE.ConeGeometry(0.025, U(r, 0.2, 0.4), 3).rotateX(Math.PI / 2 - U(r, 0, 0.5)).rotateY(U(r, -0.5, 0.5)), pc("#f0c860"), T(U(r, -0.6, 0.6), U(r, 5.62, 6.3), -3.9));
  b.add(tb(-0.1, 7.75, -4.1, 0.1, 7.95, -2.9, 1), woodM("#6e4628", "hoist"));
  b.add(torus(0.1, 0.03, 6, 14), ironM(), T(0, 7.55, -3.05, Math.PI / 2)); b.add(rod(V(0.1, 7.55, -3.05), V(0.1, 4.95, -3.05), 0.012, 4), pc("#c8a870"));
  const wl = gasLantern(b, root, [S[0] + 1.75, 2.35, -3.8], "stable", 0.75);
  b.add(tb(S[0] + 1.73, 2.6, -4.1, S[0] + 1.77, 2.64, -3.8, 1), ironM());
  pr.add(root, [S[0] + 1.75, 2.3, -3.7], "#ffb45a", { night: 3.2 }, { dist: 6, kind: "wall", glows: [[wl.glassM, 2.4], [wl.bulbM, 6]] });

  // ---- plaque (STABLE -> THE CLEVER HANS EFFECT)
  const PL = G.plaque;
  const plStable = mesh(new THREE.PlaneGeometry(1.3, 0.5), printedM("hansPlaqueS", plaqueTex(false), 0.18), T(PL[0], PL[1], PL[2] + 0.04));
  const plFx = mesh(new THREE.PlaneGeometry(1.3, 0.5), printedM("hansPlaqueF", plaqueTex(true), 0.25), T(PL[0], PL[1], PL[2] + 0.04));
  b.add(rbox(1.42, 0.62, 0.05, 0.02), brassM(), T(PL[0], PL[1], PL[2] + 0.0));
  root.add(plStable, plFx);

  // ---- banner (gently waving canvas) + ropes
  const BN = G.banner, bg = new THREE.PlaneGeometry(6.0, 1.12, 30, 2), bp = bg.getAttribute("position");
  for (let i = 0; i < bp.count; i++) { const x = bp.getX(i); bp.setZ(i, 0.06 * Math.sin(x * 2.1) + 0.02 * Math.sin(x * 5.3)); bp.setY(i, bp.getY(i) - 0.05 * Math.cos((x / 3) * Math.PI * 0.5)); }
  bg.computeVertexNormals();
  root.add(mesh(bg, printedM("hansBanner", bannerTex(), 0.18), T(BN[0], BN[1], BN[2] + 0.06)));
  for (const s of [-1, 1]) { b.add(rod(V(s * 3.0, BN[1] + 0.55, BN[2] + 0.06), V(s * 3.35, BN[1] + 0.85, -4.1), 0.012, 4), pc("#c8a870")); b.add(rod(V(s * 3.0, BN[1] - 0.55, BN[2] + 0.06), V(s * 3.35, BN[1] - 0.8, -4.1), 0.012, 4), pc("#c8a870")); }

  // ---- chalkboard on trestle legs
  const BD = G.board;
  b.add(tb(BD[0] - 1.1, BD[1] - 0.78, BD[2] - 0.06, BD[0] + 1.1, BD[1] + 0.78, BD[2] - 0.0, 1), woodM("#7a4e2c", "boardF"));
  for (const s of [-1, 1]) { b.add(tb(BD[0] + s * 0.95 - 0.05, 0, BD[2] - 0.12, BD[0] + s * 0.95 + 0.05, BD[1] + 0.85, BD[2] - 0.04, 1), woodM("#6e4628", "boardL")); b.add(tb(BD[0] + s * 0.95 - 0.04, 0, BD[2] - 0.6, BD[0] + s * 0.95 + 0.04, 0.06, BD[2] + 0.1, 1), woodM("#6e4628", "boardL")); }
  b.add(tb(BD[0] - 1.05, BD[1] - 0.76, BD[2], BD[0] + 1.05, BD[1] - 0.7, BD[2] + 0.1, 1), woodM("#8a5a34", "tray"));
  for (let i = 0; i < 4; i++) b.add(cyl(0.012, 0.012, 0.09, 6).rotateZ(Math.PI / 2), pc(["#f8f6ee", "#f8f6ee", "#ffe27a", "#f8f6ee"][i]), T(BD[0] - 0.6 + i * 0.18, BD[1] - 0.68, BD[2] + 0.05));
  ao.blob(BD[0], BD[2] - 0.2, 1.2, 0.45);
  const boardMats = new Map<string, THREE.Material>();
  const boardMat = (lines: string[]) => { const k = lines.join("|"); let m = boardMats.get(k); if (!m) { m = printedM("hansBoardM_" + k, boardTex(lines), 0.3); boardMats.set(k, m); } return m; };
  const boardMesh = mesh(new THREE.PlaneGeometry(2.0, 1.375), boardMat(boardAt(0)), T(BD[0], BD[1], BD[2] + 0.008));
  root.add(boardMesh);

  // ---- top hat full of number cards on a crate
  const H = G.hat;
  crate(b, H[0], H[2], 0.62, H[1], 0.52, 0.12);
  const felt = pp("hatFelt", () => ({ color: "#26232a", specular: "#8a8aa0", shininess: 25 }));
  b.add(cyl(0.135, 0.12, 0.2, 18, true), felt, T(H[0], H[1], H[2]));
  b.add(cyl(0.12, 0.12, 0.005, 18), felt, T(H[0], H[1] + 0.005, H[2]));
  b.add(torus(0.17, 0.035, 6, 22).rotateX(Math.PI / 2).scale(1, 0.5, 0.85), felt, T(H[0], H[1] + 0.2, H[2]));
  b.add(cyl(0.137, 0.137, 0.035, 18, true), pc("#8a2a3a"), T(H[0], H[1] + 0.03, H[2]));
  ["7", "3", "12", "5", "9", "2", "15", "8"].forEach((n, i) => {
    const a = (i / 8) * TAU + 0.3, rr = 0.05 + (i % 2) * 0.03;
    root.add(mesh(new THREE.PlaneGeometry(0.075, 0.105), printedM("hansCardM" + n, cardTex(n), 0.2, THREE.DoubleSide), T(H[0] + Math.cos(a) * rr, H[1] + 0.2 + (i % 3) * 0.015, H[2] + Math.sin(a) * rr, -a + Math.PI / 2, U(r, -0.4, 0.4), U(r, -0.3, 0.3))));
  });
  ao.blob(H[0], H[2], 0.45, 0.38);

  // ---- gas lamp post (a real practical while props.lampOn)
  const LP = G.lamp, iron = ironM();
  b.add(cyl(0.13, 0.18, 0.35, 8), iron, T(LP[0], 0, LP[2])); b.add(cyl(0.05, 0.075, LP[1] - 0.55, 10), iron, T(LP[0], 0.35, LP[2]));
  for (const y of [0.9, LP[1] - 0.5]) b.add(torus(0.08, 0.018, 6, 12).rotateX(Math.PI / 2), iron, T(LP[0], y, LP[2]));
  b.add(tb(LP[0] - 0.32, LP[1] - 0.62, LP[2] - 0.02, LP[0] + 0.32, LP[1] - 0.58, LP[2] + 0.02, 1), iron); // ladder bar
  const gl = gasLantern(b, root, [LP[0], LP[1], LP[2]], "lamp", 1.0);
  ao.blob(LP[0], LP[2], 0.35);
  const lampP = pr.add(root, [LP[0], LP[1] - 0.05, LP[2]], "#ffb45a", {}, { dist: 11, kind: "lamp", flick: 0.08, name: "gasLamp" });

  // ---- tour wagon (length along x, painted side toward +z)
  const WG = G.wagon, wx0 = WG[0] - 1.2, wx1 = WG[0] + 1.2, wz0 = WG[2] - 0.62, wz1 = WG[2] + 0.62, wy = 0.6;
  const red = pm("wagonRed", () => ({ color: "#c8323a", map: woodM("#ffffff", "wagon").map })), yel = pp("wagonYel", () => ({ color: "#f2c230", specular: "#fff0b0", shininess: 40 }));
  b.add(tb(wx0, wy, wz0, wx1, wy + 1.35, wz1, 1.2), red);
  b.add(tb(wx0 - 0.05, wy - 0.06, wz0 - 0.05, wx1 + 0.05, wy + 0.06, wz1 + 0.05, 1), yel);
  b.add(tb(wx0 - 0.05, wy + 1.33, wz0 - 0.05, wx1 + 0.05, wy + 1.42, wz1 + 0.05, 1), yel);
  const rg = new THREE.CylinderGeometry(0.78, 0.78, wx1 - wx0 + 0.24, 20, 1, false, Math.PI / 2 - Math.PI * 0.425, Math.PI * 0.85).rotateZ(Math.PI / 2);
  b.add(rg, pm("wagonRoof", () => ({ color: "#2f7fd0", side: THREE.DoubleSide })), T(WG[0], wy + 1.4 - 0.78 * Math.cos(Math.PI * 0.425), WG[2]));
  root.add(mesh(new THREE.PlaneGeometry(2.1, 0.72), printedM("hansTourM", tourTex(), 0.2), T(WG[0], wy + 0.72, wz1 + 0.012)));
  b.add(tb(wx1 - 0.02, wy + 0.2, wz0 + 0.3, wx1 + 0.02, wy + 1.2, wz1 - 0.3, 1), woodM("#2f7fd0", "wagonDoor"));
  for (const [x, rad] of [[wx0 + 0.45, 0.45], [wx1 - 0.45, 0.55]] as const) for (const z of [wz0 - 0.05, wz1 + 0.05]) cartWheel(b, T(x, rad, z), rad, "#f2c230");
  b.add(cyl(0.04, 0.04, wz1 - wz0 + 0.2, 6).rotateX(Math.PI / 2).translate(0, 0, -(wz1 - wz0 + 0.2) / 2), iron, T(wx0 + 0.45, 0.45, wz1 + 0.1));
  for (const z of [WG[2] - 0.35, WG[2] + 0.35]) b.add(rod(V(wx0, 0.62, z), V(wx0 - 1.0, 0.05, z + (z - WG[2]) * 0.3), 0.035, 6), woodM("#8a5a34", "shaft"));
  for (let i = 0; i < 9; i++) b.add(sph(0.05, 8, 6), pg("wagonBulb" + (i % 3), ["#ffe08a", "#ff9a7a", "#ffffff"][i % 3], 0.9), T(wx0 + 0.15 + i * 0.26, wy + 1.47, wz1 + 0.06));
  ao.blob(WG[0], WG[2], 1.7, 0.95);

  // ---- yard dressing: cart wheel, trough + pump, barrels, crates, pots, flower boxes, bench
  cartWheel(b, T(-6.3, 0.62, 3.6, Math.PI / 2, 0, 0).multiply(T(0, 0, 0, 0, -0.12)), 0.62);
  ao.blob(-6.25, 3.6, 0.35, 0.7);
  b.add(tb(-6.3, 0, -2.9, -5.6, 0.55, -1.3, 1), woodM("#7a5236", "trough")); b.add(tb(-6.22, 0.42, -2.82, -5.68, 0.43, -1.38, 1), pp("troughW", () => ({ color: "#6fa6b8", specular: "#ffffff", shininess: 80 })));
  b.add(cyl(0.07, 0.09, 1.3, 10), pp("pump", () => ({ color: "#2e5a46", specular: "#a0c0b0", shininess: 30 })), T(-6.25, 0, -0.95)); b.add(rod(V(-6.25, 1.2, -0.95), V(-5.85, 1.0, -0.95), 0.025, 6), iron);
  ao.blob(-5.95, -2.1, 0.6, 1.0);
  barrel(b, 5.9, 2.4, 0.85); barrel(b, 5.85, 3.2, 0.8, "#7a4a2a"); barrel(b, -5.8, 7.6, 0.85); crate(b, 5.7, 4.1, 0.6, 0.55, 0.55, 0.3); crate(b, 5.75, 4.05, 0.45, 0.42, 0.45, -0.2, 0.55); crate(b, -5.9, 8.6, 0.7, 0.6, 0.6, 0.1);
  for (const [x, z] of [[5.9, 2.4], [5.85, 3.2], [-5.8, 7.6], [5.7, 4.1], [-5.9, 8.6]] as const) ao.blob(x, z, 0.5);
  for (const [x, z, k] of [[-6.1, 0.6, "flower"], [-6.1, 5.4, "bush"], [6.1, 6.3, "flower"], [6.1, 0.4, "flower"], [-2.9, -3.75, "flower"], [3.1, -3.8, "bush"], [-5.6, -3.7, "flower"]] as const) { pot(b, T(x, 0, z), 1.3, r, k); ao.blob(x, z, 0.35); }
  const bench = (x: number, z: number, yaw: number) => { const M = T(x, 0, z, yaw), w = woodM("#8a5a34", "bench"); b.at(M, tb(-0.8, 0.42, -0.2, 0.8, 0.47, 0.2, 1), w); for (const s of [-1, 1]) b.at(M, tb(s * 0.7 - 0.05, 0, -0.18, s * 0.7 + 0.05, 0.42, 0.18, 1), iron); b.at(M, tb(-0.8, 0.6, -0.22, 0.8, 0.85, -0.18, 1), w); ao.blob(x, z, 0.9, 0.35); };
  bench(-6.0, 6.4, Math.PI / 2);
  // drainpipes on the back corners
  for (const x of [-6.2, 6.2]) b.add(cyl(0.06, 0.06, 15, 8), pp("pipe", () => ({ color: "#7a7a80", specular: "#ffffff", shininess: 40 })), T(x, 0, -4.0));

  // ---- laundry lines (high, across the yard) + bunting
  const items: { g: THREE.Group; ph: number }[] = [];
  const lines: [V3, V3, number][] = [[[-6.5, 8.2, 4.6], [6.5, 8.6, 4.2], 0.6], [[-6.5, 6.6, 7.6], [6.5, 6.9, 8.0], 0.5], [[-6.5, 11.0, 1.8], [6.5, 11.2, 2.4], 0.6]];
  const cols: [string, string, number][] = [["#f4f0e6", "#7ab0e0", 0], ["#e85a4a", "#ffffff", 3], ["#3f6fa8", "#2a4a7a", 3], ["#ffd27a", "#e89a3a", 1], ["#f6e8f0", "#e07aa0", 2], ["#6ab07a", "#ffffff", 0], ["#ffffff", "#c8c0b0", 3], ["#9a6a4a", "#6a4a2a", 1]];
  lines.forEach(([a, c, sag], li) => {
    const pt = cat(a, c, sag);
    for (let i = 0; i < 20; i++) b.add(rod(pt(i / 20), pt((i + 1) / 20), 0.008, 4), pc("#e8e0d0"));
    for (let k = 0; k < 9; k++) {
      const u = 0.08 + k * 0.105 + U(r, -0.02, 0.02), [ca, cb, kind] = cols[(k + li * 3) % cols.length], w = U(r, 0.45, 0.95), h = U(r, 0.55, 1.1);
      const geo = new THREE.PlaneGeometry(w, h, 4, 3).translate(0, -h / 2, 0), gp = geo.getAttribute("position");
      for (let q = 0; q < gp.count; q++) gp.setZ(q, Math.sin(gp.getX(q) * 8 + k) * 0.04 * (-gp.getY(q) / h));
      geo.computeVertexNormals();
      const g = new THREE.Group(), p = pt(u); g.position.copy(p); root.add(g);
      g.add(mesh(geo, pm("hansCloth" + li + k, () => ({ map: clothTex(`${li}_${k}`, ca, cb, kind), side: THREE.DoubleSide }))));
      items.push({ g, ph: r() * 6 });
    }
  });
  bunting(b, [-6.5, 5.0, 0.6], [6.5, 5.0, 0.2], 0.9, 1); bunting(b, [-6.5, 5.6, -3.0], [6.5, 6.4, 6.0], 1.0, 3); bunting(b, [6.5, 5.6, -3.2], [-6.5, 6.2, 6.4], 1.0, 5);

  // ---- window practicals at night (warm spill on walls and faces)
  pr.add(root, [-3.8, 4.4, -3.6], "#ffb870", { night: 1.6 }, { dist: 5, kind: "window" });
  pr.add(root, [-6.0, 1.6, 2.5], "#ffb870", { night: 1.4 }, { dist: 5, kind: "window" });
  pr.add(root, [6.0, 1.6, 0.8], "#ffb870", { night: 1.4 }, { dist: 5, kind: "window" });

  b.build(root);
  ao.build(root);

  // ---- night sky: moon + stars
  const moonDir = dirAE(200, 32), moon = new THREE.Group(); moon.name = "moon";
  const md = new THREE.Sprite(new THREE.SpriteMaterial({ map: moonTex(), color: new THREE.Color("#f4f0d8").multiplyScalar(2.2), fog: false, depthWrite: false, transparent: true }));
  md.position.set(moonDir[0] * 600, moonDir[1] * 600, moonDir[2] * 600); md.scale.setScalar(2 * 600 * Math.tan(THREE.MathUtils.degToRad(3.6)));
  const mh = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color("#9ab4ff").multiplyScalar(0.7), fog: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending }));
  mh.position.copy(md.position); mh.scale.setScalar(md.scale.x * 4.5); moon.add(mh, md);
  const sp: number[] = [];
  for (let i = 0; i < 400; i++) { const az = hash(i, 1) * TAU, el = Math.asin(0.15 + 0.85 * hash(i, 2)); sp.push(Math.cos(az) * Math.cos(el) * 700, Math.sin(el) * 700, Math.sin(az) * Math.cos(el) * 700); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3));
  moon.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: new THREE.Color("#fff6e0").multiplyScalar(1.6), size: 2.2, sizeAttenuation: false, fog: false, depthWrite: false })));
  root.add(noInk(moon));

  pr.attach(root);
  const fxFrom = W(P("Scientists still call it")) - 8;
  const update = (f: number, _t: number, shot: number) => {
    const light = lightOf(shot);
    setWindows(light); pr.update(light, f);
    moon.visible = light === "night";
    const on = lampOn(f), fl = 1 + 0.05 * Math.sin(f * 0.9) + 0.03 * Math.sin(f * 2.3);
    lampP.power = on ? 6.5 : 0; lampP.halo = on ? 1.1 : 0;
    setGlow(gl.glassM, on ? 2.8 * fl : 0.3); setGlow(gl.bulbM, on ? 9 * fl : 0.35);
    boardMesh.material = boardMat(boardAt(f));
    plFx.visible = f >= fxFrom; plStable.visible = !plFx.visible;
    for (const it of items) it.g.rotation.x = 0.06 * Math.sin(f * 0.07 + it.ph) + 0.03 * Math.sin(f * 0.19 + it.ph * 2);
  };
  update(0, 0, 1);
  return { root, marks: { ...G }, update };
};
