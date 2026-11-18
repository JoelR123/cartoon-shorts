// BASE (THE KANDAHAR GIANT): a 2002 US forward operating base in Kandahar province, day / golden.
// HESCO gabion perimeter (2 high at the back, concertina wire on top, a plywood guard tower), tan GP-medium tents
// (mark tent = hero tent door), plywood B-huts, sandbag positions, pallets of shrink-wrapped water, camo netting over
// the second Humvee, a waving 50-star flag (mark flag), a guyed comms mast. Left back: a gravel helipad with a painted
// H and a CH-47 Chinook (tandem rotors spinning with f, rear ramp down toward +z, ramp foot at mark ramp). On the ramp:
// a long litter carrying a 4 m olive-tarp-covered giant: head + shoulder bumps, feet poking up, red hair tuft, one big
// hand slipping out from under the tarp edge. liftFor(f) (props.liftAt): 0 on the pad -> 1 lifted 25 m, drifting -x;
// downwash dust before / during the lift. Hazy ranges all round.
import * as THREE from "three";
import { Batch, T, V, boxAt, cyl, sph, rbox, rod, flat, plane, lam, col, phong, printed, noInk, rng, U, ctex, text, FONT, TAU } from "./_interior_kit";
import { AO, hash, clamp01, smooth } from "./cobra_kit";
import { sandbags, dabs, burlapTex } from "./doss_kit";
import { Puffs, puffTex } from "./_exterior_kit";
import { GRAY_MARKS } from "./_graybox";
import { lightFor, liftFor } from "./_look";
import { FPS } from "../timing";
import { fbm, inBox, Box2, dustTex, strataTex, mountainRing, instanced, rockGeo, tuftGeo, instMat, Inst, cloudBank, CLOUDS, humvee, jerryCan, ammoCan, crate, flag50Tex, mixHex } from "./kandahar_kit";
import type { SetBuild, SetBuilder } from "../contract";

const G = GRAY_MARKS.base;
const HX = G.heli[0], HZ = G.heli[2];        // Chinook local origin (aft rotor hub over it)
const FLOOR = 0.78, HINGE_Z = 1.6, RAMP_L = 3.1; // cabin floor y, ramp hinge (local z), ramp length

// ------------------------------------------------------------------ textures
const hescoTex = () => ctex("bsHesco", 256, 288, (g, r) => {
  const W = 256, H = 288; g.fillStyle = "#c4b08a"; g.fillRect(0, 0, W, H);
  dabs(g, r, W, H, "222,206,172", "120,104,76", 260, 14, 4);
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "90,76,54" : "236,224,196"},0.18)`; g.fillRect(U(r, 0, W), U(r, 0, H), 2, 2); } // weave
  const gr = g.createLinearGradient(0, H, 0, H * 0.55); gr.addColorStop(0, "rgba(120,96,64,0.6)"); gr.addColorStop(1, "rgba(120,96,64,0)"); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const n = 11; g.lineWidth = 3;
  for (let i = 0; i <= n; i++) { const x = (i / n) * W; g.strokeStyle = "rgba(70,70,66,0.85)"; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); g.strokeStyle = "rgba(220,220,214,0.5)"; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 1.5, 0); g.lineTo(x + 1.5, H); g.stroke(); g.lineWidth = 3; }
  for (let j = 0; j <= 12; j++) { const y = (j / 12) * H; g.strokeStyle = "rgba(70,70,66,0.85)"; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.fillStyle = "rgba(60,58,54,0.9)"; g.fillRect(0, 0, 6, H); g.fillRect(W - 6, 0, 6, H); // coil hinges at the corners
});
const canvasTex = (key: string, base: string) => ctex("bsCanvas" + key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512); dabs(g, r, 512, 512, "236,222,190", "96,80,56", 500, 30, 6);
  for (let x = 0; x < 512; x += 128) { g.fillStyle = "rgba(80,66,44,0.4)"; g.fillRect(x, 0, 4, 512); g.fillStyle = "rgba(255,246,220,0.25)"; g.fillRect(x + 4, 0, 3, 512); }
  for (let i = 0; i < 10; i++) { g.fillStyle = "rgba(110,88,60,0.15)"; g.beginPath(); g.ellipse(U(r, 0, 512), U(r, 0, 512), U(r, 30, 90), U(r, 20, 50), 0, 0, TAU); g.fill(); }
});
const plyTex = () => ctex("bsPly", 512, 512, (g, r) => {
  g.fillStyle = "#c9a878"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(${r() < 0.5 ? "150,112,70" : "226,196,150"},${U(r, 0.2, 0.5)})`; g.lineWidth = U(r, 1, 4); const y = U(r, 0, 512); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y + U(r, -20, 20), 340, y + U(r, -20, 20), 512, y + U(r, -10, 10)); g.stroke(); }
  g.fillStyle = "rgba(80,60,40,0.55)"; g.fillRect(0, 254, 512, 4); g.fillRect(254, 0, 4, 512);
  for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(60,50,40,0.7)"; g.beginPath(); g.arc(U(r, 0, 512), [6, 250, 262, 506][i % 4], 2.5, 0, TAU); g.fill(); }
  const gr = g.createLinearGradient(0, 512, 0, 380); gr.addColorStop(0, "rgba(130,100,70,0.5)"); gr.addColorStop(1, "rgba(130,100,70,0)"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
});
const odTex = () => ctex("bsOD", 1024, 512, (g, r) => {
  const W = 1024, H = 512; g.fillStyle = "#505346"; g.fillRect(0, 0, W, H);
  dabs(g, r, W, H, "112,116,100", "34,36,30", 600, 40, 8);
  g.strokeStyle = "rgba(30,32,24,0.55)"; g.lineWidth = 2;
  for (let x = 0; x < W; x += 96) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  for (let y = 40; y < H; y += 120) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.fillStyle = "rgba(30,32,24,0.5)"; for (let x = 0; x < W; x += 12) for (let y = 40; y < H; y += 120) g.fillRect(x, y + 5, 2, 2);
  const gr = g.createLinearGradient(0, H, 0, H * 0.6); gr.addColorStop(0, "rgba(150,130,100,0.45)"); gr.addColorStop(1, "rgba(150,130,100,0)"); g.fillStyle = gr; g.fillRect(0, 0, W, H); // dust
});
const tarpTex = () => ctex("bsTarp", 512, 512, (g, r) => {
  g.fillStyle = "#5a5a4c"; g.fillRect(0, 0, 512, 512); dabs(g, r, 512, 512, "128,128,110", "36,36,30", 700, 40, 7);
  for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(${r() < 0.5 ? "40,44,26" : "160,164,120"},0.35)`; g.lineWidth = U(r, 2, 6); const x = U(r, 0, 512), y = U(r, 0, 512), a = U(r, 0, TAU), L = U(r, 60, 200); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * L / 2 + U(r, -20, 20), y + Math.sin(a) * L / 2 + U(r, -20, 20), x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
  g.strokeStyle = "rgba(40,42,26,0.6)"; g.lineWidth = 6; g.strokeRect(10, 10, 492, 492);
  for (let k = 0; k < 8; k++) for (const [x, y] of [[20 + k * 67, 20], [20 + k * 67, 492]]) { g.fillStyle = "#c8c0a0"; g.beginPath(); g.arc(x, y, 8, 0, TAU); g.fill(); g.fillStyle = "#2a2a20"; g.beginPath(); g.arc(x, y, 4, 0, TAU); g.fill(); }
});

// ------------------------------------------------------------------ props
/** GP-medium tent: walls along local x (length L) and z (width W), hip roof, door + rolled flap at the -x end */
const gpTent = (b: Batch, ao: AO, x0: number, z0: number, L: number, W: number, ry: number, key: string) => {
  const M = T(x0, 0, z0, ry), eave = 1.75, ridge = 3.05, hw = W / 2, hip = Math.min(hw, L / 2 - 0.2);
  const m = lam("bsTent" + key, { map: canvasTex(key, key === "b" ? "#a89470" : "#b7a27c"), side: THREE.DoubleSide });
  const quad = (a: number[], bq: number[], c: number[], d: number[], ut = 2) => {
    const g = new THREE.BufferGeometry(), P = [a, bq, c, a, c, d].flat();
    const len = Math.hypot(bq[0] - a[0], bq[1] - a[1], bq[2] - a[2]), ht = Math.hypot(d[0] - a[0], d[1] - a[1], d[2] - a[2]);
    g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, len / ut, 0, len / ut, ht / ut, 0, 0, len / ut, ht / ut, 0, ht / ut], 2)); g.computeVertexNormals(); return g;
  };
  // walls (slight outward batter)
  const bt = 0.12;
  b.at(M, quad([0, 0, -hw - bt], [L, 0, -hw - bt], [L, eave, -hw], [0, eave, -hw]), m);
  b.at(M, quad([L, 0, hw + bt], [0, 0, hw + bt], [0, eave, hw], [L, eave, hw]), m);
  b.at(M, quad([L + bt, 0, -hw], [L + bt, 0, hw], [L, eave, hw], [L, eave, -hw]), m);
  // -x end wall with the door opening (dark interior + rolled flap)
  const dw = 0.75;
  b.at(M, quad([-bt, 0, hw], [-bt, 0, dw], [0, eave, dw], [0, eave, hw]), m);
  b.at(M, quad([-bt, 0, -dw], [-bt, 0, -hw], [0, eave, -hw], [0, eave, -dw]), m);
  b.at(M, boxAt(0.25, 0, -dw, 0.3, eave, dw), col("#2a241c"));
  b.at(M, cyl(0.13, 0.13, 2 * dw + 0.1, 10), lam("bsFlap" + key, { map: canvasTex(key, "#a8946e") }), T(-0.1, eave - 0.12, -dw - 0.05, 0, Math.PI / 2));
  for (const s of [-1, 1]) b.at(M, rod(V(-0.09, eave - 0.05, s * (dw - 0.05)), V(-0.09, eave - 0.3, s * (dw - 0.05)), 0.012, 4), col("#d8c8a0"));
  // hip roof: two trapezoids + two triangles
  const rA = [hip, ridge, 0], rB = [L - hip, ridge, 0];
  b.at(M, quad([0, eave, -hw], [L, eave, -hw], rB, rA), m);
  b.at(M, quad([L, eave, hw], [0, eave, hw], rA, rB), m);
  b.at(M, quad([0, eave, hw], [0, eave, -hw], rA, rA), m);
  b.at(M, quad([L, eave, -hw], [L, eave, hw], rB, rB), m);
  // ridge pole tips, eave ropes + stakes, sod cloth
  for (const x of [hip, L - hip]) b.at(M, cyl(0.03, 0.03, 0.25, 6), col("#5a4a36"), T(x, ridge - 0.02, 0));
  const rope = col("#d8c8a0"), stake = col("#6a5a44");
  for (let x = 0.6; x < L; x += 1.5) for (const s of [-1, 1]) { b.at(M, rod(V(x, eave, s * hw), V(x, 0.02, s * (hw + 1.3)), 0.008, 3), rope); b.at(M, boxAt(-0.02, 0, -0.02, 0.02, 0.18, 0.02), stake, T(x, 0, s * (hw + 1.3))); }
  for (const s of [-1, 1]) b.at(M, boxAt(0, 0, -0.01, L, 0.25, 0.01), col("#8a7a5a"), T(0, 0, s * (hw + bt + 0.01)));
  ao.blob(x0 + Math.cos(ry) * L / 2, z0 - Math.sin(ry) * L / 2, Math.abs(Math.cos(ry)) * (L / 2 + 0.8) + Math.abs(Math.sin(ry)) * (hw + 0.8), Math.abs(Math.sin(ry)) * (L / 2 + 0.8) + Math.abs(Math.cos(ry)) * (hw + 0.8));
};
/** plywood B-hut (SWA hut): raised floor, plywood walls, shuttered windows, tin gable roof, steps + door on +z */
const bHut = (b: Batch, ao: AO, x: number, z: number, L: number, ry: number, sign?: string) => {
  const M = T(x, 0, z, ry), hw = 2.45, y0 = 0.35, wh = 2.45, rise = 1.2, ply = lam("bsPly", { map: plyTex() }), tin = lam("bsTin", { map: ctex("bsTinT", 256, 256, (g, r) => { g.fillStyle = "#9a9890"; g.fillRect(0, 0, 256, 256); for (let x = 0; x < 256; x += 16) { g.fillStyle = "rgba(255,255,250,0.35)"; g.fillRect(x, 0, 5, 256); g.fillStyle = "rgba(40,40,40,0.35)"; g.fillRect(x + 9, 0, 4, 256); } dabs(g, r, 256, 256, "200,190,170", "110,90,70", 120, 20, 5); }) });
  b.at(M, boxAt(-L / 2, y0, -hw, L / 2, y0 + wh, hw, 1.2), ply);
  const tri = new THREE.Shape([new THREE.Vector2(-hw - 0.05, 0), new THREE.Vector2(hw + 0.05, 0), new THREE.Vector2(0, rise)]);
  for (const s of [-1, 1]) b.at(M, new THREE.ShapeGeometry(tri), ply, T(s * (L / 2 + 0.001), y0 + wh, 0, s * Math.PI / 2));
  const th = Math.atan2(rise, hw), sw = Math.hypot(hw + 0.4, rise + 0.3);
  for (const s of [-1, 1]) b.at(M, boxAt(-L / 2 - 0.3, -0.03, -sw / 2, L / 2 + 0.3, 0.03, sw / 2, 1), tin, T(0, y0 + wh + rise / 2 + 0.02, s * (hw + 0.2) / 2, 0, s * th));
  for (let px = -L / 2 + 0.3; px <= L / 2; px += 1.6) for (const s of [-1, 1]) b.at(M, boxAt(-0.08, 0, -0.08, 0.08, y0, 0.08), col("#6a5a44"), T(px, 0, s * (hw - 0.15)));
  for (let k = -1; k <= 1; k += 2) for (const s of [-1, 1]) {
    const wx = k * L * 0.27;
    b.at(M, boxAt(wx - 0.45, 1.15, -0.02, wx + 0.45, 1.85, 0.02), col("#2c2820"), T(0, 0, s * (hw + 0.01)));
    b.at(M, boxAt(wx - 0.5, 1.85, 0, wx + 0.5, 2.0, 0.6), ply, T(0, 0, s * hw, 0, s * 0.5));
  }
  b.at(M, boxAt(-0.5, y0, hw, 0.5, y0 + 2.05, hw + 0.04), lam("bsDoor", { color: "#8a6a44" }));
  for (let k = 0; k < 2; k++) b.at(M, boxAt(-0.7, 0, hw + 0.04 + k * 0.3, 0.7, y0 - k * 0.17, hw + 0.36 + k * 0.3), ply);
  if (sign) b.at(M, plane(1.6, 0.42), printed("bsSign" + sign, ctex("bsSignT" + sign, 512, 128, (g) => { g.fillStyle = "#f2ecd8"; g.fillRect(0, 0, 512, 128); g.strokeStyle = "#2a2a24"; g.lineWidth = 8; g.strokeRect(6, 6, 500, 116); text(g, sign, 256, 66, 64, FONT.stencil, "#2a2a24", "center", 470); }), 0.25), T(0, y0 + 2.35, hw + 0.03));
  ao.blob(x, z, Math.abs(Math.cos(ry)) * (L / 2 + 0.7) + Math.abs(Math.sin(ry)) * (hw + 0.7), Math.abs(Math.sin(ry)) * (L / 2 + 0.7) + Math.abs(Math.cos(ry)) * (hw + 0.7));
};
/** pallet with shrink-wrapped water-bottle packs (2 x 3 x layers) */
const waterPallet = (b: Batch, M: THREE.Matrix4, layers = 3) => {
  const wood = lam("bsPallet", { color: "#a88a5e" }), wrap = phong("bsWrap", { map: ctex("bsWater", 256, 256, (g) => { g.fillStyle = "#b8d4e0"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = 32 + i * 64, y = 40 + j * 60; g.fillStyle = "#e8f4fa"; g.fillRect(x - 18, y - 30, 36, 56); g.fillStyle = "#3a78c8"; g.fillRect(x - 18, y - 6, 36, 14); g.fillStyle = "#f2f6f8"; g.fillRect(x - 6, y - 36, 12, 8); } g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(0, 0, 256, 18); }), color: "#ffffff", specular: "#ffffff", shininess: 90 });
  for (const zz of [-0.45, 0, 0.45]) b.at(M, boxAt(-0.6, 0, zz - 0.05, 0.6, 0.1, zz + 0.05), wood);
  b.at(M, boxAt(-0.6, 0.1, -0.5, 0.6, 0.13, 0.5), wood);
  for (let l = 0; l < layers; l++) for (const x of [-0.3, 0.3]) for (const zz of [-0.32, 0, 0.32]) b.at(M, rbox(0.56, 0.26, 0.3, 0.04), wrap, T(x, 0.13 + 0.13 + l * 0.27, zz));
};

export const build: SetBuilder = () => {
  const root = new THREE.Group(); root.name = "set_base";
  const b = new Batch(), ao = new AO(), r = rng(2002 + 7);
  const CLEAR: Box2[] = [
    [-1.2, -1.0, 1.2, 1.2],     // yard
    [-1.1, 2.3, 4.1, 3.8],      // ranks
    [0.8, -0.1, 2.2, 1.3],      // officer
    [2.2, 3.4, 7.8, 6.6],       // hummer
    [-9.6, -3.0, -4.4, 0.6],    // ramp foot apron
    [6.3, -6.7, 7.7, -5.3],     // flagpole
  ];
  const clearAt = (x: number, z: number, m = 0.3) => inBox(x, z, CLEAR, m);
  const PAD = 11;
  const onPad = (x: number, z: number, m = 0) => Math.hypot(x - HX, z - HZ) < PAD + m;

  // ---------------------------------------------------------------- ground: compacted gravel yard inside, desert outside
  {
    const g = new THREE.PlaneGeometry(520, 520, 208, 208).rotateX(-Math.PI / 2);
    const p = g.getAttribute("position") as THREE.BufferAttribute, uv = g.getAttribute("uv") as THREE.BufferAttribute, cols: number[] = [], c = new THREE.Color();
    const a = new THREE.Color("#f2ece2"), bb = new THREE.Color("#d4c8b6"), cc = new THREE.Color("#e6dccc");
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), d = Math.max(Math.abs(x) - 30, Math.abs(z + 3) - 22, 0);
      p.setY(i, smooth(d / 40) * (3 * (fbm(x * 0.02, z * 0.02) - 0.35) + 0.05 * d)); uv.setXY(i, x / 4, -z / 4);
      c.copy(a).lerp(bb, clamp01((fbm(x * 0.06, z * 0.06) - 0.35) * 1.8)).lerp(cc, clamp01((fbm(x * 0.2 + 4, z * 0.2) - 0.5) * 2) * 0.6); cols.push(c.r, c.g, c.b);
    }
    g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, lam("bsGround", { map: dustTex("bs", "#c2baae", "240,236,228", "112,104,94", { gravel: true, pebbles: 2600, cracks: 18 }), vertexColors: true }));
    m.receiveShadow = true; m.name = "ground"; root.add(m);
    // tyre tracks across the yard (darker compacted ribbons)
    const trackT = ctex("bsTrack", 256, 512, (g2, rr) => { g2.clearRect(0, 0, 256, 512); for (const x0 of [40, 216]) { for (let y = 0; y < 512; y += 10) { g2.fillStyle = `rgba(110,98,84,${U(rr, 0.25, 0.45)})`; g2.fillRect(x0 - 22, y, 44, 6); } } });
    const trackM = lam("bsTrackM", { map: trackT, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    for (const pts of [[V(14, 0, 18), V(9, 0, 9), V(6.5, 0, 5.5), V(4, 0, 4.8)], [V(24, 0, -14), V(16, 0, -7), V(10, 0, 4), V(9, 0, 16)], [V(-24, 0, 12), V(-14, 0, 4), V(-3, 0, 6.5), V(3, 0, 5.2)]]) {
      const cur = new THREE.CatmullRomCurve3(pts), N = 60, pos: number[] = [], uvs: number[] = [], idx: number[] = [];
      for (let i = 0; i <= N; i++) { const u = i / N, pp = cur.getPointAt(u), t = cur.getTangentAt(u), s = V(-t.z, 0, t.x).normalize(); for (const k of [-1, 1]) { pos.push(pp.x + s.x * 1.1 * k, 0.01, pp.z + s.z * 1.1 * k); uvs.push(k < 0 ? 0 : 1, u * cur.getLength() / 2); } if (i < N) { const q = i * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
      const tg = new THREE.BufferGeometry(); tg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); tg.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2)); tg.setIndex(idx); tg.computeVertexNormals();
      const tm = new THREE.Mesh(tg, trackM); tm.renderOrder = 1; tm.receiveShadow = true; root.add(tm);
    }
  }
  // ---------------------------------------------------------------- helipad: coarse gravel disc, painted H, marker stones, pad lights, windsock
  {
    const padT = dustTex("bsPad", "#aaa49a", "226,222,214", "84,80,74", { gravel: true, pebbles: 5200, cracks: 0 });
    const disc = new THREE.Mesh(new THREE.CircleGeometry(PAD, 64).rotateX(-Math.PI / 2), lam("bsPadM", { map: padT, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
    { const uv = disc.geometry.getAttribute("uv") as THREE.BufferAttribute, p = disc.geometry.getAttribute("position") as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 3, p.getZ(i) / 3); }
    disc.position.set(HX, 0.012, HZ); disc.receiveShadow = true; root.add(disc);
    const hT = ctex("bsH", 512, 512, (g, rr) => {
      g.clearRect(0, 0, 512, 512); g.fillStyle = "rgba(246,242,232,0.95)";
      g.fillRect(96, 40, 90, 432); g.fillRect(326, 40, 90, 432); g.fillRect(186, 216, 140, 80);
      g.lineWidth = 22; g.strokeStyle = "rgba(246,242,232,0.9)"; g.beginPath(); g.arc(256, 256, 236, 0, TAU); g.stroke();
      g.globalCompositeOperation = "destination-out"; for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,0,0,${U(rr, 0.3, 0.9)})`; g.beginPath(); g.arc(U(rr, 0, 512), U(rr, 0, 512), U(rr, 1, 7), 0, TAU); g.fill(); }
    });
    const hm = new THREE.Mesh(new THREE.PlaneGeometry(14, 14).rotateX(-Math.PI / 2), lam("bsHM", { map: hT, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    hm.position.set(HX, 0.02, HZ); hm.rotation.y = 0; hm.renderOrder = 1; hm.receiveShadow = true; root.add(hm);
    for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU, x = HX + Math.cos(a) * (PAD + 0.3), z = HZ + Math.sin(a) * (PAD + 0.3); if (clearAt(x, z, 0.4)) continue; b.add(rockGeo(i + 3, 1, 0.25), col(i % 2 ? "#f2eee6" : "#e8e2d6"), T(x, 0.06, z, a, 0, 0, [0.22, 0.14, 0.18])); }
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.2, x = HX + Math.cos(a) * (PAD - 0.4), z = HZ + Math.sin(a) * (PAD - 0.4); if (clearAt(x, z, 0.4)) continue; b.add(cyl(0.07, 0.09, 0.14, 10), col("#3a3a36"), T(x, 0, z)); b.add(sph(0.06, 8, 6), lam("bsPadLamp", { color: "#ffb030", emissive: "#ffa020", emissiveIntensity: 0.6 }), T(x, 0.15, z)); }
  }
  // ---------------------------------------------------------------- HESCO perimeter (instanced cells + earth tops) with concertina wire
  const hescoCells: Inst[] = [], hescoTops: Inst[] = [];
  const wall = (x0: number, z0: number, x1: number, z1: number, rows: number, skip?: (u: number) => boolean) => {
    const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 1.04), ry = -Math.atan2(z1 - z0, x1 - x0);
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n; if (skip?.(u)) continue;
      const x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u;
      for (let k = 0; k < rows; k++) {
        const j = hash(i * 1.3 + x, k + z), y = k * 1.1, rx = (j - 0.5) * 0.03;
        hescoCells.push({ m: T(x, y + 0.55, z, ry + (j - 0.5) * 0.04, rx, 0, [1, 1, 1 + 0.04 * j]), c: mixHex("#ffffff", "#d8ccb8", j) });
        if (k === rows - 1) hescoTops.push({ m: T(x, y + 1.1, z, ry + j, 0, 0, [0.46, 0.12 + 0.06 * j, 0.46]), c: mixHex("#c8b496", "#a89070", j) });
      }
      if (rows >= 2) ao.blob(x, z, 0.9, 0.9);
    }
    const nx = Math.sin(-ry + Math.PI / 2), nz = Math.cos(-ry + Math.PI / 2); void nx; void nz;
    return { n, ry, L };
  };
  wall(-30, -21, 30, -21, 2);
  wall(-30, -21, -30, 16, 2);
  wall(30, -21, 30, 16, 2);
  wall(-30, 16, 30, 16, 1, (u) => u > 0.62 && u < 0.72);         // front with the gate gap
  instanced(root, rbox(1.0, 1.1, 1.0, 0.07, 2), instMat("hesco", { map: hescoTex() }), hescoCells, true, "hesco");
  instanced(root, sph(1, 10, 6), instMat("hescoTop"), hescoTops, false, "hescoTops");
  // concertina wire coils along the back wall top
  const wireRings: Inst[] = [];
  for (let x = -29.5; x < 29.5; x += 0.22) wireRings.push({ m: T(x, 2.2 + 0.42, -21, Math.PI / 2 + 0.35 * Math.sin(x * 9), 0, 0, 1), c: "#8a8a86" });
  instanced(root, new THREE.TorusGeometry(0.42, 0.008, 3, 20), instMat("wire", { color: "#ffffff" }), wireRings, false, "concertina");
  // guard tower on the back-right corner
  {
    const tx = 26.5, tz = -18.5, ply = lam("bsPly", { map: plyTex() }), post = col("#7a6448");
    for (const [dx, dz] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]]) b.add(boxAt(-0.1, 0, -0.1, 0.1, 5.2, 0.1), post, T(tx + dx, 0, tz + dz));
    b.add(boxAt(-1.5, 3.4, -1.5, 1.5, 3.55, 1.5), ply, T(tx, 0, tz));
    for (const [dx, dz, ry] of [[0, -1.5, 0], [0, 1.5, 0], [-1.5, 0, Math.PI / 2], [1.5, 0, Math.PI / 2]]) b.add(boxAt(-1.5, 3.55, -0.03, 1.5, 4.55, 0.03), ply, T(tx + dx, 0, tz + dz, ry));
    sandbags(b, tx - 1.4, tz + 1.62, tx + 1.4, tz + 1.62, 2, 3.55, 31);
    b.add(boxAt(-1.8, -0.04, -1.8, 1.8, 0.04, 1.8), lam("bsTin", {}), T(tx, 5.7, tz, 0, 0.12));
    for (let k = 0; k < 6; k++) b.add(rod(V(tx - 1.3, 0.2 + k * 0.62, tz + 1.4), V(tx + 1.3, 0.5 + k * 0.62, tz + 1.4), 0.03, 4), post);
  }
  // ---------------------------------------------------------------- tents, B-huts, camo net, flag, mast, clutter
  gpTent(b, ao, G.tent[0], G.tent[2], 9.2, 5.2, 0, "a");               // hero tent: door at the mark, facing -x
  gpTent(b, ao, 6.2, -10.2, 9.2, 5.2, 0, "b");
  gpTent(b, ao, 17.5, -2.0, 9.2, 5.2, 0, "a");
  gpTent(b, ao, 17.5, -10.2, 9.2, 5.2, 0, "b");
  bHut(b, ao, 18.5, 9.5, 9.8, 0, "TOC");
  bHut(b, ao, -19, 9.5, 9.8, 0, "CHOW HALL");
  bHut(b, ao, -21.5, -6, 9.8, Math.PI / 2);
  // sign post at the yard: the base's readable joke-able sign
  {
    const sT = ctex("bsSignpost", 1024, 640, (g, rr) => {
      g.fillStyle = "#e9e1cc"; g.fillRect(0, 0, 1024, 640); dabs(g, rr, 1024, 640, "255,250,236", "120,100,70", 120, 40, 6);
      g.strokeStyle = "#2c2a24"; g.lineWidth = 16; g.strokeRect(14, 14, 996, 612);
      text(g, "FOB RHINO", 512, 150, 150, FONT.stencil, "#2c2a24", "center", 940);
      text(g, "KANDAHAR PROVINCE", 512, 300, 80, FONT.stencil, "#7a2a22", "center", 940);
      text(g, "SPEED LIMIT 10", 512, 430, 74, FONT.stencil, "#2c2a24", "center", 940);
      text(g, "NO PHOTOS PAST THIS POINT", 512, 540, 52, FONT.stencil, "#2c2a24", "center", 940);
    });
    const SM = T(-1.6, 0, -4.8, 0.45);
    for (const dx of [-0.9, 0.9]) b.at(SM, boxAt(-0.05, 0, -0.05, 0.05, 2.5, 0.05), col("#6a5640"), T(dx, 0, -0.06));
    b.at(SM, boxAt(-1.0, 1.2, -0.04, 1.0, 2.45, 0.0), col("#c8b898"));
    b.at(SM, plane(1.96, 1.22), printed("bsSignpostM", sT, 0.25), T(0, 1.825, 0.004));
    ao.blob(-1.6, -4.8, 1.2, 0.6);
  }
  // camo netting over the vehicle park (second Humvee under it)
  {
    const nx0 = 18, nx1 = 27, nz0 = -18.5, nz1 = -12.5, net = new THREE.PlaneGeometry(nx1 - nx0 + 1, nz1 - nz0 + 1, 36, 24).rotateX(-Math.PI / 2);
    const p = net.getAttribute("position") as THREE.BufferAttribute;
    const poles = [[nx0, nz0], [nx1, nz0], [nx0, nz1], [nx1, nz1], [(nx0 + nx1) / 2, (nz0 + nz1) / 2]];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) + (nx0 + nx1) / 2, z = p.getZ(i) + (nz0 + nz1) / 2;
      let y = 1.2; for (const [px, pz] of poles) y = Math.max(y, 3.2 - 0.55 * Math.hypot(x - px, z - pz) + (px === (nx0 + nx1) / 2 ? 0.5 : 0));
      const edge = Math.min(x - nx0 + 0.5, nx1 + 0.5 - x, z - nz0 + 0.5, nz1 + 0.5 - z); y = Math.min(y, 0.4 + edge * 2.2) + 0.15 * (fbm(x * 0.8, z * 0.8) - 0.5);
      p.setXYZ(i, x, y, z);
    }
    net.computeVertexNormals();
    const netT = ctex("bsNet", 512, 512, (g, rr) => {
      g.clearRect(0, 0, 512, 512);
      for (let i = 0; i < 900; i++) { const x = U(rr, 0, 512), y = U(rr, 0, 512), s = U(rr, 8, 22); g.fillStyle = ["#b8a678", "#9c8a5e", "#d2c296", "#7e7050"][i % 4]; g.beginPath(); g.moveTo(x, y - s); g.lineTo(x + s * 0.7, y); g.lineTo(x, y + s); g.lineTo(x - s * 0.7, y); g.fill(); }
      g.globalCompositeOperation = "destination-out"; for (let i = 0; i < 260; i++) { g.beginPath(); g.arc(U(rr, 0, 512), U(rr, 0, 512), U(rr, 4, 12), 0, TAU); g.fill(); }
    });
    const nm = new THREE.Mesh(net, lam("bsNetM", { map: netT, alphaTest: 0.4, side: THREE.DoubleSide })); nm.castShadow = true; nm.receiveShadow = true; root.add(nm);
    for (const [px, pz] of poles) b.add(cyl(0.04, 0.05, px === (nx0 + nx1) / 2 ? 3.7 : 3.2, 6), col("#6a5a40"), T(px, 0, pz));
    humvee(b, T(22.3, 0, -15.6, Math.PI), 2, false);
    ao.blob(22.3, -15.6, 2.9, 1.5);
  }
  // flag: pole, 50 stars (cloth waves in update)
  const [fx, , fz] = G.flag, FW = 1.9, FH = 1.0, FTOP = 7.2;
  b.add(cyl(0.045, 0.07, FTOP + 0.2, 12), phong("bsPole", { color: "#e8e6e0", specular: "#ffffff", shininess: 50 }), T(fx, 0, fz));
  b.add(sph(0.1, 12, 10), phong("bsBall", { color: "#d8a83a", specular: "#fff0b0", shininess: 80 }), T(fx, FTOP + 0.25, fz));
  b.add(cyl(0.5, 0.55, 0.18, 18), col("#bab2a2"), T(fx, 0, fz)); ao.blob(fx, fz, 0.8, 0.8);
  const flagGeo = new THREE.PlaneGeometry(FW, FH, 24, 10).translate(FW / 2, 0, 0), flagBase = (flagGeo.getAttribute("position").array as Float32Array).slice();
  const flag = new THREE.Mesh(flagGeo, lam("bsFlag", { map: flag50Tex(), emissive: "#ffffff", emissiveMap: flag50Tex(), emissiveIntensity: 0.15, side: THREE.DoubleSide }));
  flag.position.set(fx + 0.06, FTOP - FH / 2, fz); flag.castShadow = true; root.add(flag);
  // comms mast: triangular lattice, whips + a dish, three guy wires
  {
    const mx = 12.5, mz = -17.5, H = 17, s = 0.32, steel = col("#b8b8b0");
    const legs = [0, 1, 2].map((k) => V(Math.cos((k / 3) * TAU) * s, 0, Math.sin((k / 3) * TAU) * s));
    for (const l of legs) b.add(rod(V(mx + l.x, 0, mz + l.z), V(mx + l.x * 0.6, H, mz + l.z * 0.6), 0.025, 5), steel);
    for (let y = 0.6; y < H; y += 0.7) for (let k = 0; k < 3; k++) { const a = legs[k], c2 = legs[(k + 1) % 3], f1 = 1 - 0.4 * y / H, f2 = 1 - 0.4 * (y + 0.7) / H; b.add(rod(V(mx + a.x * f1, y, mz + a.z * f1), V(mx + c2.x * f2, y + 0.7, mz + c2.z * f2), 0.01, 3), steel); }
    b.add(cyl(0.02, 0.02, 3.5, 5), col("#2a2a2a"), T(mx, H, mz));
    b.add(new THREE.SphereGeometry(0.55, 14, 8, 0, TAU, 0, Math.PI / 2.6).rotateX(-Math.PI / 2), col("#e8e6de"), T(mx + 0.25, H - 2.4, mz + 0.2, -0.7, 0.2));
    b.add(cyl(0.12, 0.14, 0.9, 8), col("#5a5e4a"), T(mx, H - 1.4, mz - 0.25));
    for (let k = 0; k < 3; k++) { const a = Math.PI / 2 + (k / 3) * TAU, gx = mx + Math.cos(a) * 5, gz = mz + Math.sin(a) * 5; b.add(rod(V(mx, H * 0.85, mz), V(gx, 0.1, gz), 0.006, 3), col("#3a3a3a")); b.add(boxAt(-0.15, 0, -0.15, 0.15, 0.2, 0.15), col("#8a8a84"), T(gx, 0, gz)); }
    b.add(boxAt(-0.9, 0, -0.6, 0.9, 1.2, 0.6), lam("bsShelter", { color: "#b8aa86" }), T(mx + 2.2, 0, mz + 0.8)); ao.blob(mx + 2.2, mz + 0.8, 1.2, 0.9);
  }
  // sandbag positions: a horseshoe fighting position by the gate + blast walls
  sandbags(b, 15.5, 13.5, 18.5, 13.5, 3, 0, 3); sandbags(b, 15.5, 13.5, 15.5, 11.5, 3, 0, 5); sandbags(b, 18.5, 13.5, 18.5, 11.5, 3, 0, 7);
  sandbags(b, -12, -2.5, -12, 1.5, 3, 0, 9); sandbags(b, 9, 13.8, 13, 13.8, 2, 0, 11);
  sandbags(b, 3.0, -15.5, 8.0, -15.5, 4, 0, 13);
  // connex shipping containers (corrugated steel) by the front wall
  for (const [x, z, ry, hexC] of [[12.5, 13.6, 0, "#8a7a5a"], [25.5, 5.5, Math.PI / 2, "#5e6a52"], [-8.5, 13.6, 0.05, "#8a5a44"]] as [number, number, number, string][]) {
    const cm = lam("bsConnex" + hexC, { map: ctex("bsConnexT" + hexC, 512, 256, (g, rr) => { g.fillStyle = hexC; g.fillRect(0, 0, 512, 256); for (let x2 = 0; x2 < 512; x2 += 14) { g.fillStyle = "rgba(255,255,240,0.18)"; g.fillRect(x2, 0, 5, 256); g.fillStyle = "rgba(0,0,0,0.22)"; g.fillRect(x2 + 8, 0, 4, 256); } dabs(g, rr, 512, 256, "200,170,130", "70,50,30", 160, 30, 6); }) });
    const CM = T(x, 0, z, ry); b.at(CM, boxAt(-3.0, 0, -1.2, 3.0, 2.6, 1.2, 2.6), cm);
    for (const s2 of [-1, 1]) b.at(CM, boxAt(-0.02, 0.2, -1.1, 0.02, 2.4, 1.1), col("#3a3a32"), T(s2 * 3.01, 0, 0));
    ao.blob(x, z, ry ? 1.6 : 3.4, ry ? 3.4 : 1.6);
  }
  // the hero Humvee at mark hummer, nose toward -x (facing the yard)
  humvee(b, T(G.hummer[0], 0, G.hummer[2], Math.PI), 1);
  ao.blob(G.hummer[0], G.hummer[2], 2.9, 1.5);
  // pallets of water, crates, jerry cans, MRE boxes, a generator, port-a-johns
  waterPallet(b, T(3.8, 0, -6.4, 0.1), 3); ao.blob(3.8, -6.4, 0.9, 0.7);
  waterPallet(b, T(3.6, 0, -8.0, -0.15), 2); ao.blob(3.6, -8.0, 0.9, 0.7);
  waterPallet(b, T(-13.5, 0, 6.2, 0.4), 3); ao.blob(-13.5, 6.2, 0.9, 0.7);
  crate(b, T(10.5, 0, 4.0, 0.2), 0.9, 0.4, 0.45, "MRE"); crate(b, T(10.6, 0.4, 4.0, -0.1), 0.9, 0.4, 0.45, "MRE"); crate(b, T(11.4, 0, 4.5, 1.2), 0.9, 0.4, 0.45, "5.56 MM"); ao.blob(10.8, 4.2, 1.1, 0.8);
  for (const [x, z, ry] of [[9.6, 5.6, 0.2], [9.95, 5.75, -0.1], [10.3, 5.6, 0.3]] as [number, number, number][]) jerryCan(b, T(x, 0, z, ry), "#5b6340");
  ammoCan(b, T(-10.2, 0, -2.4, 0.3)); ammoCan(b, T(-10.5, 0, -2.0, 1.4));
  {
    const gx = -1.5, gz = -14.5; b.add(rbox(1.8, 1.1, 1.0, 0.08), lam("bsGen", { color: "#5a6044" }), T(gx, 0.62, gz)); b.add(cyl(0.05, 0.05, 0.6, 6), col("#2a2a2a"), T(gx + 0.6, 1.15, gz)); b.add(boxAt(-1.0, 0, -0.6, 1.0, 0.1, 0.6), col("#3a3a32"), T(gx, 0, gz)); ao.blob(gx, gz, 1.4, 0.9);
    for (const [x, ry] of [[-24.5, 0], [-23.2, 0]] as [number, number][]) { const pj = lam("bsJohn", { color: "#3a6ab0" }); b.add(rbox(1.1, 2.3, 1.1, 0.06), pj, T(x, 1.15, 12.6, ry)); b.add(boxAt(-0.56, 2.3, -0.56, 0.56, 2.42, 0.56), col("#e8e6e0"), T(x, 0, 12.6)); ao.blob(x, 12.6, 0.8, 0.8); }
  }
  // rocks + dry tufts outside and round the edges of the yard
  const rocks: Inst[] = [], tufts: Inst[] = [];
  for (let i = 0; i < 700; i++) {
    const x = U(r, -140, 140), z = U(r, -140, 140), inside = Math.abs(x) < 31 && z > -22 && z < 17;
    if (inside && (r() < 0.85 || clearAt(x, z, 0.5) || onPad(x, z, 1))) continue;
    const s = U(r, 0.08, 0.35) * (inside ? 0.6 : 1.5); rocks.push({ m: T(x, s * 0.15, z, U(r, 0, TAU), 0, 0, [s * 1.3, s * 0.7, s]), c: ["#d4c8b8", "#bcb0a2", "#e2d8ca"][i % 3] });
  }
  for (let i = 0; i < 1400; i++) {
    const x = U(r, -160, 160), z = U(r, -160, 160), inside = Math.abs(x) < 31 && z > -22 && z < 17;
    if (inside && (r() < 0.9 || clearAt(x, z, 0.6) || onPad(x, z, 1))) continue;
    if (fbm(x * 0.1, z * 0.1) < 0.4 && r() < 0.7) continue;
    const s = U(r, 0.35, 0.8); tufts.push({ m: T(x, -0.02, z, U(r, 0, TAU), 0, 0, [s, s * U(r, 0.8, 1.2), s]), c: ["#8e9064", "#a4a070", "#bcb07e", "#82886a"][i % 4] });
  }
  instanced(root, rockGeo(17, 1, 0.3), instMat("bsRock"), rocks, true, "rocks");
  instanced(root, tuftGeo(5), instMat("bsTuft"), tufts, true, "tufts");
  b.build(root);
  ao.build(root);

  // ---------------------------------------------------------------- the CH-47 Chinook (own group: lifts with liftFor)
  const heli = new THREE.Group(); heli.name = "chinook"; root.add(heli);
  const hb = new Batch(), od = lam("bsOD", { map: odTex() }), dark = col("#26281e"), glass = phong("bsHeliGlass", { color: "#34424a", specular: "#d8ecff", shininess: 90 });
  {
    const ZN = -6.6, ZA = HINGE_Z, Wd = 1.4, Y0 = 0.55, Y1 = 3.35, R0 = 0.55;
    // hollow fuselage: rounded-rect ring extruded along z (open at the rear)
    const rr2 = (s: THREE.Shape | THREE.Path, w: number, y0: number, y1: number, rad: number) => { s.moveTo(-w + rad, y0); s.lineTo(w - rad, y0); s.quadraticCurveTo(w, y0, w, y0 + rad); s.lineTo(w, y1 - rad); s.quadraticCurveTo(w, y1, w - rad, y1); s.lineTo(-w + rad, y1); s.quadraticCurveTo(-w, y1, -w, y1 - rad); s.lineTo(-w, y0 + rad); s.quadraticCurveTo(-w, y0, -w + rad, y0); };
    const sh = new THREE.Shape(); rr2(sh, Wd, Y0, Y1, R0); const hole = new THREE.Path(); rr2(hole, Wd - 0.16, FLOOR, Y1 - 0.2, R0 - 0.1); sh.holes.push(hole);
    const fus = new THREE.ExtrudeGeometry(sh, { depth: ZA - ZN, bevelEnabled: false, curveSegments: 8 }).translate(0, 0, ZN);
    { const p = fus.getAttribute("position") as THREE.BufferAttribute, uv = fus.getAttribute("uv") as THREE.BufferAttribute, n = fus.getAttribute("normal") as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)); uv.setXY(i, ax > ay ? (p.getZ(i) - ZN) / 10 : p.getX(i) / 3, ax > ay ? p.getY(i) / 3.5 : (p.getZ(i) - ZN) / 10); } }
    hb.add(fus, od);
    // cabin interior: dark floor with roller tracks, red troop-seat webbing, bulkhead
    hb.add(boxAt(-Wd + 0.17, FLOOR - 0.02, ZN, Wd - 0.17, FLOOR + 0.01, ZA), col("#30322a"));
    for (const x of [-0.5, 0.5]) hb.add(boxAt(x - 0.06, FLOOR, ZN, x + 0.06, FLOOR + 0.04, ZA), col("#55574c"));
    const red = lam("bsSeat", { map: ctex("bsSeatT", 256, 64, (g) => { g.fillStyle = "#a8322a"; g.fillRect(0, 0, 256, 64); g.strokeStyle = "#6a1c18"; g.lineWidth = 3; for (let x = 0; x < 256; x += 12) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 64); g.stroke(); } for (let y = 0; y < 64; y += 12) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); } }) });
    for (const s of [-1, 1]) { hb.add(boxAt(-0.02, 0, ZN + 0.3, 0.02, 0.6, ZA - 0.2), red, T(s * (Wd - 0.19), 1.25, 0)); hb.add(boxAt(-0.25, 0, ZN + 0.3, 0.25, 0.04, ZA - 0.2), red, T(s * (Wd - 0.42), 1.2, 0)); }
    hb.add(boxAt(-Wd + 0.16, FLOOR, ZN + 0.25, Wd - 0.16, Y1 - 0.2, ZN + 0.3), col("#3a3c32"));
    // nose: rounded cockpit with big windscreens + chin windows
    hb.add(new THREE.SphereGeometry(1, 24, 16, 0, TAU, 0, Math.PI / 2).rotateX(-Math.PI / 2).scale(Wd, 1.4, 1.5), od, T(0, (Y0 + Y1) / 2 + 0.05, ZN));
    for (const s of [-1, 1]) { hb.add(boxAt(-0.02, -0.38, -0.5, 0.02, 0.38, 0.5), glass, T(s * 0.62, 2.55, ZN - 0.95, s * 0.6, 0, s * 0.5)); hb.add(boxAt(-0.02, -0.25, -0.35, 0.02, 0.25, 0.35), glass, T(s * 0.95, 2.6, ZN - 0.2, s * 0.15, 0, 0)); hb.add(boxAt(-0.02, -0.2, -0.25, 0.02, 0.2, 0.25), glass, T(s * 0.55, 1.35, ZN - 1.25, s * 0.5, 0.5, 0)); }
    hb.add(boxAt(-0.5, -0.3, -0.02, 0.5, 0.3, 0.02), glass, T(0, 2.65, ZN - 1.25, 0, -0.75));
    hb.add(cyl(0.035, 0.035, 2.2, 6), col("#2a2a2a"), T(0.5, 1.9, ZN - 1.3, 0, Math.PI / 2 - 0.15)); // refuelling probe
    // side windows (portholes) + "U.S. ARMY"
    for (const s of [-1, 1]) for (let z = ZN + 0.9; z < ZA - 0.6; z += 1.0) hb.add(rbox(0.04, 0.42, 0.42, 0.08), glass, T(s * (Wd + 0.005), 2.15, z));
    const army = printed("bsArmy", ctex("bsArmyT", 1024, 128, (g) => { g.fillStyle = "#565b46"; g.fillRect(0, 0, 1024, 128); text(g, "U.S. ARMY", 512, 70, 104, FONT.stencil, "#18180f", "center", 980); }), 0.12);
    for (const s of [-1, 1]) hb.add(plane(2.6, 0.32), army, T(s * (Wd + 0.01), 1.45, -2.4, s * Math.PI / 2));
    // sponsons (fuel pods) + landing gear
    for (const s of [-1, 1]) {
      hb.add(rbox(0.55, 0.9, 6.6, 0.25, 3), od, T(s * (Wd + 0.2), 0.95, -2.4));
      for (const z of [-5.0, 0.6]) { hb.add(cyl(0.06, 0.06, 0.55, 8), dark, T(s * (Wd + 0.2), 0.36, z)); hb.add(cyl(0.36, 0.36, 0.26, 16).translate(0, -0.13, 0), col("#222220"), T(s * (Wd + 0.2), 0.36, z, 0, 0, Math.PI / 2)); hb.add(cyl(0.18, 0.18, 0.28, 12).translate(0, -0.14, 0), col("#8a8a80"), T(s * (Wd + 0.2), 0.36, z, 0, 0, Math.PI / 2)); }
    }
    // forward pylon + aft pylon (tall) + engines
    hb.add(rbox(1.3, 1.1, 2.4, 0.4), od, T(0, Y1 + 0.35, ZN + 0.6));
    hb.add(cyl(0.25, 0.32, 0.6, 12), dark, T(0, Y1 + 0.85, ZN + 0.6));
    const aft = new THREE.Shape([new THREE.Vector2(-1.4, 0), new THREE.Vector2(1.6, 0), new THREE.Vector2(1.45, 1.6), new THREE.Vector2(0.3, 1.75), new THREE.Vector2(-1.0, 1.1)]);
    hb.add(new THREE.ExtrudeGeometry(aft, { depth: 1.5, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 2 }).translate(0, 0, -0.75).rotateY(-Math.PI / 2), od, T(0, Y1 - 0.05, 0.1));
    hb.add(cyl(0.28, 0.34, 0.6, 12), dark, T(0, Y1 + 1.65, 0.3));
    for (const s of [-1, 1]) {
      hb.add(new THREE.CylinderGeometry(0.42, 0.42, 2.6, 16).rotateX(Math.PI / 2), od, T(s * 1.55, Y1 + 0.3, -0.3));
      hb.add(new THREE.CylinderGeometry(0.43, 0.43, 0.12, 16).rotateX(Math.PI / 2), col("#8a8c80"), T(s * 1.55, Y1 + 0.3, -1.6));
      hb.add(new THREE.CylinderGeometry(0.28, 0.34, 0.5, 14).rotateX(Math.PI / 2), col("#2a2a26"), T(s * 1.55, Y1 + 0.3, 1.2));
      hb.add(boxAt(-0.08, -0.3, -0.6, 0.08, 0.05, 0.6), od, T(s * 1.25, Y1 + 0.2, -0.3));
    }
    // rear ramp (hinged at the floor, sloping to the ground toward +z) with anti-slip ribs
    const ang = Math.asin((FLOOR - 0.05) / RAMP_L);
    const rampM = T(0, FLOOR, ZA, 0, ang, 0);
    hb.at(rampM, boxAt(-1.15, -0.12, 0, 1.15, 0, RAMP_L), od);
    for (let k = 0; k < 12; k++) hb.at(rampM, boxAt(-1.0, 0, 0.15 + k * 0.24, 1.0, 0.02, 0.21 + k * 0.24), col("#3a3c30"));
    for (const s of [-1, 1]) hb.at(rampM, boxAt(-0.06, 0, 0, 0.06, 0.18, RAMP_L - 0.1), od, T(s * 1.1, 0, 0));
    hb.add(boxAt(-Wd, Y0, ZA - 0.05, Wd, Y0 + 0.12, ZA + 0.05), dark);
  }
  hb.build(heli);
  // rotors: hub + 3 blades + a faint blur disc; spun in update
  const blade = lam("bsBlade", { color: "#2c2e26" }), rotors: { g: THREE.Group; dir: number; disc: THREE.Mesh }[] = [];
  for (const [z, y, dir] of [[-6.0, 4.5, 1], [0.3, 5.3, -1]] as [number, number, number][]) {
    const g = new THREE.Group(); g.position.set(0, y, z); heli.add(g);
    const rb = new Batch();
    rb.add(cyl(0.3, 0.3, 0.22, 14), col("#3a3c34"), T(0, -0.11, 0));
    for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU; rb.add(boxAt(0.25, -0.03, -0.32, 6.0, 0.03, 0.32), blade, T(0, 0, 0, a, 0, -0.03)); rb.add(boxAt(5.6, -0.032, -0.33, 6.0, 0.032, 0.33), col("#d8c040"), T(0, 0, 0, a, 0, -0.03)); }
    rb.build(g);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(6.0, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#3a3c34", transparent: true, opacity: 0.055, depthWrite: false, side: THREE.DoubleSide }));
    disc.position.set(0, y - 0.02, z); disc.renderOrder = 3; heli.add(noInk(disc));
    rotors.push({ g, dir, disc });
  }
  // ---------------------------------------------------------------- the litter + the tarp-covered giant on the ramp
  {
    const ang = Math.asin((FLOOR - 0.05) / RAMP_L), Lr = 4.3;
    // litter frame: lower end near the ramp foot, along the slope into the cabin
    const foot = V(0, 0.05 + Math.sin(ang) * 0.25, HINGE_Z + RAMP_L * Math.cos(ang) - 0.25);
    const dirU = V(0, Math.sin(ang), -Math.cos(ang)); // up the ramp
    const M = new THREE.Matrix4().makeBasis(dirU, V(0, Math.cos(ang), Math.sin(ang)), V(1, 0, 0)).setPosition(foot.clone().add(V(0, 0.16, 0)));
    // local: x along the litter (0 = lower end), y up off the ramp, z across
    const lb = new Batch(), pole = lam("bsLitterPole", { color: "#6e6a48" }), canvasL = lam("bsLitterCanvas", { color: "#6a6c44" });
    for (const s of [-0.36, 0.36]) lb.at(M, boxAt(-0.25, 0, s - 0.03, Lr + 0.25, 0.06, s + 0.03), pole);
    lb.at(M, boxAt(0.1, 0.02, -0.36, Lr - 0.1, 0.05, 0.36), canvasL);
    for (const x of [0.25, Lr - 0.25]) for (const s of [-0.36, 0.36]) lb.at(M, boxAt(-0.03, -0.16, -0.03, 0.03, 0, 0.03), pole, T(x, 0, s));
    for (const x of [0.3, 1.4, 2.6, Lr - 0.3]) lb.at(M, boxAt(-0.02, 0, -0.38, 0.02, 0.04, 0.38), col("#3a3a2a"), T(x, 0, 0));
    // the shape under the tarp: a SMOOTH union (log-sum-exp) of a few big cartoon forms, so it reads at a glance as
    // "a giant under a sheet": round head with the nose poking up, neck dip, broad torso + big belly, two legs, feet up
    const parts: [number, number, number, number, number][] = [
      [0.4, 0, 0.3, 0.29, 0.56],      // head
      [0.42, 0, 0.075, 0.065, 0.72],  // the nose poking the sheet up
      [1.25, 0, 0.42, 0.66, 0.5],     // shoulders / chest (broad)
      [2.05, 0, 0.62, 0.56, 0.66],    // big belly
      [2.8, 0, 0.36, 0.5, 0.44],      // hips
      [3.38, -0.24, 0.52, 0.17, 0.32], [3.38, 0.24, 0.52, 0.17, 0.32], // legs
      [3.96, -0.24, 0.13, 0.13, 0.74], [3.96, 0.24, 0.13, 0.13, 0.74], // feet sticking up
      [1.9, -0.7, 0.75, 0.12, 0.26], [1.8, 0.7, 0.62, 0.12, 0.26],     // arms along the sides
    ];
    const NU = 84, NV = 38, u0 = -0.15, u1 = Lr + 0.2, v0 = -0.98, v1 = 0.98, Hm: number[][] = [], KS = 22;
    for (let i = 0; i <= NU; i++) { Hm.push([]); for (let j = 0; j <= NV; j++) {
      const u = u0 + (u1 - u0) * (i / NU), v = v0 + (v1 - v0) * (j / NV);
      let acc = Math.exp(KS * 0.05);
      for (const [cu, cv, ru, rv, hz] of parts) { const q = 1 - ((u - cu) / ru) ** 2 - ((v - cv) / rv) ** 2; if (q > 0) acc += Math.exp(KS * hz * Math.sqrt(q)); }
      Hm[i].push(Math.log(acc) / KS);
    } }
    // one gentle tension pass: the sheet bridges small gaps (between the legs, the neck) without blurring the forms away
    for (let i = 1; i < NU; i++) for (let j = 1; j < NV; j++) Hm[i][j] = Math.max(Hm[i][j], (Hm[i - 1][j] + Hm[i + 1][j]) / 2 * 0.97, (Hm[i][j - 1] + Hm[i][j + 1]) / 2 * 0.95);
    const pos: number[] = [], uvs: number[] = [], idx: number[] = [], hp = V();
    const tarpH = (i: number, j: number) => { const v = v0 + (v1 - v0) * (j / NV), edge = Math.max(0, Math.abs(v) - 0.72); return Math.max(Hm[i][j] - edge * edge * 6, 0.05 - edge * 1.4) + 0.006 * Math.sin(i * 0.9 + j * 1.9) * (Hm[i][j] > 0.12 ? 1 : 0.2); };
    for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) {
      const u = u0 + (u1 - u0) * (i / NU), v = v0 + (v1 - v0) * (j / NV), h = tarpH(i, j);
      hp.set(u, h, v).applyMatrix4(M); pos.push(hp.x, hp.y, hp.z); uvs.push(i / NU, j / NV);
      if (i < NU && j < NV) { const q = i * (NV + 1) + j, n = NV + 1; idx.push(q, q + n, q + 1, q + 1, q + n, q + n + 1); }
    }
    const tg = new THREE.BufferGeometry(); tg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); tg.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2)); tg.setIndex(idx); tg.computeVertexNormals();
    const tarp = new THREE.Mesh(tg, lam("bsTarpM", { map: tarpTex(), side: THREE.DoubleSide, emissive: "#ffffff", emissiveMap: tarpTex(), emissiveIntensity: 0.22 })); tarp.castShadow = true; tarp.receiveShadow = true; heli.add(tarp);
    // ropes lashed across the tarp
    const ropeM = lam("bsRope", { color: "#c8b080" });
    for (const uu of [0.95, 1.85, 2.7, 3.45]) {
      const i = Math.round(((uu - u0) / (u1 - u0)) * NU), pts: THREE.Vector3[] = [];
      for (let j = 0; j <= NV; j++) { const v = v0 + (v1 - v0) * (j / NV); pts.push(V(u0 + (u1 - u0) * (i / NU), tarpH(i, j) + 0.012, v).applyMatrix4(M)); }
      lb.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.1), 60, 0.02, 5, false), ropeM);
      for (const s of [-1, 1]) { const kp = V(uu, 0.02, s * 0.38).applyMatrix4(M); lb.add(sph(0.045, 6, 5), ropeM, new THREE.Matrix4().makeTranslation(kp.x, kp.y, kp.z)); }
    }
    // the big hand slipping out from under the tarp edge (palm down, fingers curling over the litter side)
    const skin = lam("bsGiantSkin", { color: "#e2a984" }), nail = lam("bsNail", { color: "#f2d4c0" });
    const HM = M.clone().multiply(T(2.1, 0.2, 0.8, -0.2, 0, -0.12));
    lb.at(HM, new THREE.CylinderGeometry(0.13, 0.14, 0.42, 12).rotateX(Math.PI / 2), skin, T(0, 0, -0.12));          // wrist under the edge
    lb.at(HM, sph(1, 16, 12), skin, T(0, 0, 0.12, 0, 0, 0, [0.26, 0.095, 0.2]));                                        // palm
    for (let k = 0; k < 4; k++) {
      const x = -0.17 + k * 0.112, L = [0.2, 0.24, 0.23, 0.18][k];
      const fM = T(x, 0.02, 0.24, 0, 0.45 + k * 0.05, 0);
      lb.at(HM.clone().multiply(fM), new THREE.CapsuleGeometry(0.05, L, 4, 8).rotateX(Math.PI / 2).translate(0, 0, L / 2), skin);
      lb.at(HM.clone().multiply(fM).multiply(T(0, -0.02, L + 0.02, 0, 1.0, 0)), new THREE.CapsuleGeometry(0.046, 0.13, 4, 8).rotateX(Math.PI / 2).translate(0, 0, 0.065), skin);
      lb.at(HM.clone().multiply(fM).multiply(T(0, -0.02, L + 0.02, 0, 1.0, 0)), sph(0.034, 8, 6), nail, T(0, 0.03, 0.13, 0, 0, 0, [1, 0.4, 1]));
    }
    lb.at(HM, new THREE.CapsuleGeometry(0.058, 0.18, 4, 8).rotateX(Math.PI / 2).translate(0, 0, 0.09), skin, T(-0.24, 0.0, 0.08, -0.9, 0.3, 0)); // thumb
    // wild red hair tuft escaping at the head end
    const hair = lam("bsGiantHair", { color: "#b8481e" }), hair2 = lam("bsGiantHair2", { color: "#8e3416" });
    for (let k = 0; k < 40; k++) { const a = (k / 40) * Math.PI - Math.PI / 2, L = 0.1 + 0.1 * hash(k, 3); lb.at(M, new THREE.ConeGeometry(0.03, L, 4).translate(0, L / 2, 0), k % 2 ? hair : hair2, T(0.13 + 0.03 * hash(k, 9), 0.12 + 0.3 * Math.cos(a) * hash(k, 5), Math.sin(a) * 0.3, a * 0.8 + hash(k, 2) - 0.5, 0, 0.9 + 0.6 * hash(k, 1))); }
    lb.build(heli);
  }
  heli.position.set(HX, 0, HZ);
  const heliShadow = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 11).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#000000", transparent: true, opacity: 0.25, depthWrite: false }));
  heliShadow.position.set(HX, 0.03, HZ - 2.4); heliShadow.renderOrder = 1; root.add(noInk(heliShadow)); void heliShadow;
  heliShadow.visible = false; // the key light casts the real shadow

  // ---------------------------------------------------------------- mountains + sky dressing
  const gap = (a: number) => 1 - 0.0 * a;
  const rings = [
    mountainRing(root, { R: 110, depth: 90, h: [12, 36], seed: 31, col: "#c4b4a0", col2: "#6e5e54", haze: "#d4ccbe", hazeK: 0.12, freq: 1.8, skip: gap, name: "bRange0", map: strataTex() }),
    mountainRing(root, { R: 240, depth: 150, h: [36, 90], seed: 37, col: "#9a8676", col2: "#5a4c4c", haze: "#a8a09c", hazeK: 0.38, freq: 2.2, name: "bRange1" }),
    mountainRing(root, { R: 480, depth: 160, h: [70, 140], seed: 41, col: "#848098", col2: "#5a5672", haze: "#98a0bc", hazeK: 0.62, freq: 2.5, name: "bRange2" }),
  ];
  const ringMats = rings.map((m) => m.material as THREE.MeshLambertMaterial);
  const cloudsDay = cloudBank(CLOUDS.day, [[-40, 14, 230, 21], [-12, 24, 300, 22], [18, 12, 210, 23], [44, 20, 260, 24], [80, 10, 200, 25], [120, 16, 260, 26], [165, 9, 240, 27], [-160, 13, 280, 28], [-120, 22, 230, 29], [-80, 9, 190, 30], [0, 34, 340, 31], [-30, 42, 300, 32], [60, 36, 300, 33]], 760, 1.0, "cloudsDay");
  const cloudsGold = cloudBank(CLOUDS.gold, [[-40, 12, 230, 21], [-12, 20, 300, 22], [18, 10, 210, 23], [44, 16, 260, 24], [80, 9, 200, 25], [120, 14, 260, 26], [-160, 11, 280, 28], [-120, 17, 230, 29], [-30, 34, 300, 32]], 760, 1.0, "cloudsGold");
  root.add(cloudsDay, cloudsGold);

  // ---------------------------------------------------------------- downwash dust
  const dustT = puffTex("bsDust", "rgba(236,222,196,0.95)", "rgba(206,188,160,0.55)");
  const dust = new Puffs(dustT, 46, "#e8dcc8"); root.add(dust.group);
  const seeds = Array.from({ length: 46 }, (_, i) => ({ a: U(r, 0, TAU), sp: U(r, 0.25, 0.6), ph: U(r, 0, 1), s: U(r, 1.2, 3.2) }));

  const env: NonNullable<SetBuild["env"]> = {};
  const update = (f: number, _t: number, shot: number) => {
    const light = lightFor(shot), gold = light === "golden", night = light === "night", t = f / FPS;
    if (gold) { env.sky = ["#6c78c0", "#ffc78a"]; env.fog = ["#e8b48a", 30, 820]; }
    else if (night) { delete env.sky; delete env.fog; }
    else { env.sky = ["#3a7ad0", "#d2dbe0"]; env.fog = ["#d8d2c2", 30, 900]; }
    cloudsDay.visible = !gold && !night; cloudsGold.visible = gold;
    ringMats.forEach((m, i) => m.color.set(night ? mixHex("#ffffff", "#6a7ab8", 0.3 + 0.15 * i) : gold ? mixHex("#ffffff", "#ffc8a0", 0.12 * i) : "#ffffff"));
    // flag: travelling wave, stronger toward the fly end
    const p = flagGeo.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const x = flagBase[i * 3], y = flagBase[i * 3 + 1], k = x / FW; p.setXYZ(i, x - 0.04 * k * (1 + Math.sin(t * 5 - x * 3)), y - 0.08 * k * k + 0.03 * k * Math.sin(t * 6 - x * 4 + y * 2), 0.16 * k * Math.sin(t * 7 - x * 3.6) + 0.05 * k * Math.sin(t * 11 - x * 6 + y * 3)); }
    p.needsUpdate = true; flagGeo.computeVertexNormals();
    // Chinook: lift + drift, rotors
    const L = clamp01(liftFor(f)), e = smooth(L);
    heli.position.set(HX - 16 * Math.pow(e, 1.6), 25 * e, HZ - 3 * e); heli.rotation.set(-0.05 * Math.sin(Math.PI * e), 0, 0.04 * Math.sin(Math.PI * e));
    rotors.forEach((ro, i) => { ro.g.rotation.y = ro.dir * (f * 0.62 + i * 0.5); ro.disc.visible = true; });
    // downwash: dust rolling outward from under the rotors, strongest just before / at lift-off, gone once high
    const k = (0.65 + 0.35 * smooth(L * 6)) * (1 - smooth((L - 0.25) / 0.35));
    seeds.forEach((s, i) => {
      const u = (t * s.sp + s.ph) % 1, rad = 3 + u * 11, cx = heli.position.x, cz = heli.position.z - 2.8;
      dust.set(i, [cx + Math.cos(s.a + u * 0.6) * rad, 0.3 + u * 1.6 + s.s * 0.2, cz + Math.sin(s.a + u * 0.6) * rad * 0.8], s.s * (0.8 + 1.6 * u), k * 0.55 * Math.sin(Math.PI * u), s.a + u);
    });
    dust.group.children.forEach((c) => ((c as THREE.Sprite).material.color.set(gold ? "#f0c8a0" : night ? "#5c6290" : "#ece2d2")));
    void hash;
  };
  update(0, 0, 1);
  return { root, marks: { ...G }, update, env };
};




