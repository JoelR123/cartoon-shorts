// TOWN (THE COBRA EFFECT, the one main location). A sun-baked fictional old town square and the hustler's backyard.
//
// Layout (m, Y up, origin = centre of the square; GRAY_MARKS positions kept):
//   - square: cobbles, x -7.4..8.5, z -5..5.2. Fountain at (-2.4, 0.6). Barrel at (-1.2, 1.1) (townsfolk jump on it).
//   - north: the GOVERNOR'S HOUSE, facade at z = -5 (x -7..7): arched door + steps behind the payout DESK (0,.92,-3),
//     balcony (feet y 3.4) over the door, the flip COUNTER (2.6, 3.1, -4.7) and the notice BOARD (-2.6, 1.9, -4.6).
//   - west row (facades x = -7.4, facing +x): three plaster houses; the SOUP STALL (front centre -5.2, 1.0) faces +z.
//   - south row (facades z = 5.2, facing -z) both sides of the MAIN STREET (x -2.6..2.6) that runs to +z; doorstep with
//     boots at (-3.4, 0.1, 3.9); the town GATE (posts x +-1.2) at z 9.6 with the sign "THE COBRA EFFECT" (0, 2.6, 9.5).
//     A side lane runs south at x 6.6..8.5 (the yard crane shots are framed from it).
//   - east: tall plank fence x = 8.5 (z -5..5.2, top 1.6) with a crate to climb at (8.05, 0.5); behind it the HUSTLER'S
//     YARD x 8.5..18, z -3.8..5.5: baskets in rows, shed (NW corner, sign NOT A COBRA FARM), lantern post (12.35, 1.45),
//     his house at x 18..23. Neighbours' yards: south z 5.5..15 (wattle fences), north z -11..-3.8 (side plank fence
//     1.0 m at z -3.8, the neighbours peek over it), east x 23.5..31.
// Light per shot (story LightId): windows glow / practical point lights at night, petals in "golden", moon at night.
// Exported for other agents: basketSlots() (cobra_props) = every basket base position in fill order.
import * as THREE from "three";
import { Batch, T, V, cyl, sph, lathe, torus, rod, TAU, U, pick, ptex, text, FONT, blotch, rbox, mesh, flat } from "./_interior_kit";
import { pm, pc, pp, pg, setGlow, AO, ironM, brassM, printedM, noInk, Practicals, lightOf, hash, clamp01 } from "./cobra_kit";
import { house, farHouse, wallGeo, decorate, faceM, holeOf, roof, plankFence, wattle, tb, wallM, trimM, shutterM, woodM, wickerM, setWindows, flowerMound, pot, Opening, FaceStyle, TILE } from "./cobra_build";
import { makeBaskets, makeNoticeBoard, makeCounter, makeDesk, lantern, lampPractical, lampPost, stringLights, palm, lobeTree, cypress, makePetals, barrel, crate, sack, boot, limpCobra } from "./cobra_props";
import { Puffs, puffTex, haloTex, moonTex, dirAE } from "./_exterior_kit";
import { rng, ctex, cobbleCob, dirtCob, plasterCob, tileCob, awningCob, wickerCob, grassHD } from "../paint";
import { camAt, FPS } from "../story";
import { GRAY_MARKS } from "./_graybox";
import type { SetBuilder, V3 } from "../contract";

const G = GRAY_MARKS.town;

// ------------------------------------------------------------------------------------------------ ground
const groundPlane = (b: Batch, x0: number, x1: number, z0: number, z1: number, m: THREE.Material, tile: number, y = 0) => {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, y, (z0 + z1) / 2);
  const p = g.getAttribute("position"), uv = g.getAttribute("uv") as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / tile, -p.getZ(i) / tile);
  b.add(g, m);
};

// ------------------------------------------------------------------------------------------------ governor's house
const govHouse = (b: Batch, ao: AO, root: THREE.Object3D, pr: Practicals) => {
  const X0 = -7, X1 = 7, Z0 = -13, Z1 = -5, H = 7.3, r = rng(101);
  const wall = wallM("#eab35a", "gov"), trim = trimM("#f6e8c8");
  const st: FaceStyle = { wall, trim, shutter: shutterM("#2f8a8e"), door: woodM("#2f5e4a", "govDoor"), curtain: 0, flowers: [] };
  const L = (x: number) => x - X0; // world x -> facade local x
  const ops: Opening[] = [
    { kind: "archDoor", x: L(0), y: 0.3, w: 1.7, h: 3.0, step: false },
    { kind: "arch", x: L(-5.3), y: 0.8, w: 1.1, h: 2.1, lit: true }, { kind: "arch", x: L(5.3), y: 0.8, w: 1.1, h: 2.1, lit: true },
    { kind: "archDoor", x: L(0), y: 3.42, w: 1.3, h: 2.55, step: false },
    { kind: "rect", x: L(-2.65), y: 4.35, w: 0.95, h: 1.7, box: true, lit: true }, { kind: "rect", x: L(2.65), y: 4.35, w: 0.95, h: 1.7, box: true, lit: false },
    { kind: "rect", x: L(-5.3), y: 4.35, w: 0.95, h: 1.7, box: true, lit: true }, { kind: "rect", x: L(5.3), y: 4.35, w: 0.95, h: 1.7, box: true, lit: true },
  ];
  const M = faceM(X0, Z1, [0, 1]);
  b.at(M, wallGeo(X1 - X0, H, ops.map(holeOf), 0.4), wall);
  decorate(b, M, ops, st, r, 0.4);
  // side / back walls (simple windows)
  for (const [ax, az, n, len] of [[X1, Z1, [1, 0], Z1 - Z0], [X0, Z0, [-1, 0], Z1 - Z0], [X1, Z0, [0, -1], X1 - X0]] as [number, number, [number, number], number][]) {
    const Mf = faceM(ax, az, n), o2: Opening[] = [];
    for (let i = 0; i < Math.floor(len / 2.2); i++) { o2.push({ kind: "rect", x: 1.1 + i * 2.2, y: 1.0, w: 0.9, h: 1.5 }); o2.push({ kind: "rect", x: 1.1 + i * 2.2, y: 4.35, w: 0.9, h: 1.6, box: r() < 0.4 }); }
    b.at(Mf, wallGeo(len, H, o2.map(holeOf), 0.4), wall); decorate(b, Mf, o2, st, r, 0.4);
    const d: [number, number] = [n[1], -n[0]];
    ao.wall(ax, az, ax + d[0] * len, az + d[1] * len, n, 1.1, 0.8);
    b.at(Mf, tb(-0.02, 0, -0.02, len + 0.02, 0.55, 0.06, 1), trim);
    b.at(Mf, tb(-0.04, H - 0.3, -0.04, len + 0.04, H, 0.14, 1), trim);
  }
  // facade dressing: plinth, pilasters, floor band, cornice, attic with the GOVERNOR plaque, pediment + clock
  b.add(tb(X0 - 0.05, 0, Z1 - 0.02, X1 + 0.05, 0.55, Z1 + 0.08, 1), trim);
  for (const px of [-6.85, -3.9, -1.45, 1.45, 3.9, 6.85]) {
    b.add(tb(px - 0.17, 0.55, Z1 - 0.02, px + 0.17, H - 0.3, Z1 + 0.09, 1), trim);
    b.add(tb(px - 0.22, H - 0.75, Z1 - 0.02, px + 0.22, H - 0.55, Z1 + 0.13, 1), trim); // capital
    b.add(tb(px - 0.22, 0.55, Z1 - 0.02, px + 0.22, 0.85, Z1 + 0.12, 1), trim);      // base
  }
  b.add(tb(X0 - 0.05, 3.15, Z1 - 0.02, X1 + 0.05, 3.32, Z1 + 0.12, 1), trim);
  b.add(tb(X0 - 0.1, H - 0.3, Z1 - 0.02, X1 + 0.1, H, Z1 + 0.22, 1), trim);
  b.add(tb(X0 - 0.15, H, Z1 - 0.1, X1 + 0.15, H + 0.12, Z1 + 0.3, 1), trim);
  for (let i = 0; i < 46; i++) b.add(tb(X0 + 0.1 + i * 0.3, H - 0.42, Z1 + 0.02, X0 + 0.22 + i * 0.3, H - 0.3, Z1 + 0.16, 1), trim); // dentils
  b.add(tb(X0, H + 0.12, Z1 - 0.3, X1, H + 0.85, Z1 + 0.05, TILE), wall); // attic
  b.add(tb(X0 - 0.06, H + 0.85, Z1 - 0.32, X1 + 0.06, H + 0.97, Z1 + 0.1, 1), trim);
  const plaque = ptex("cobGovPlaque", 1536, 256, (g, rr) => {
    g.fillStyle = "#f2e2bc"; g.fillRect(0, 0, 1536, 256);
    for (let i = 0; i < 10; i++) blotch(g, U(rr, 0, 1536), U(rr, 0, 256), U(rr, 40, 160), 1.4, "150,110,60", 0.1);
    g.strokeStyle = "#a07a3a"; g.lineWidth = 10; g.strokeRect(14, 14, 1508, 228);
    g.save(); g.translate(4, 6); text(g, "THE GOVERNOR", 768, 132, 170, FONT.serif, "rgba(80,50,20,0.5)", "center", 1400, "bold"); g.restore();
    text(g, "THE GOVERNOR", 768, 132, 170, FONT.serif, "#8a5a1a", "center", 1400, "bold");
  });
  b.add(new THREE.PlaneGeometry(5.2, 0.62), printedM("cobGovPlaque", plaque, 0.15), T(0, H + 0.48, Z1 + 0.06));
  // pediment (triangular, over the centre bay) with a round clock
  const ped = new THREE.Shape([new THREE.Vector2(-2.8, 0), new THREE.Vector2(2.8, 0), new THREE.Vector2(0, 1.55)]);
  const pg2 = new THREE.ExtrudeGeometry(ped, { depth: 0.5, bevelEnabled: false }); { const uv = pg2.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / TILE, uv.getY(i) / TILE); }
  b.add(pg2, wall, T(0, H + 0.97, Z1 - 0.45));
  for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(3.22, 0.14, 0.62), trim, T(s * 1.4, H + 0.97 + 0.775, Z1 - 0.18, 0, 0, s * -Math.atan2(1.55, 2.8)));
  const clock = ptex("cobClock", 512, 512, (g) => {
    g.clearRect(0, 0, 512, 512); g.fillStyle = "#f8f0dc"; g.beginPath(); g.arc(256, 256, 240, 0, TAU); g.fill();
    g.strokeStyle = "#3a2a1a"; g.lineWidth = 14; g.stroke();
    const R2 = ["XII", "III", "VI", "IX"]; R2.forEach((s, i) => { const a = (i / 4) * TAU; text(g, s, 256 + Math.sin(a) * 175, 256 - Math.cos(a) * 175, 62, FONT.serif, "#3a2a1a", "center", 140, "bold"); });
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; g.fillStyle = "#3a2a1a"; g.beginPath(); g.arc(256 + Math.sin(a) * 215, 256 - Math.cos(a) * 215, 9, 0, TAU); g.fill(); }
    g.lineCap = "round"; g.lineWidth = 16; g.beginPath(); g.moveTo(256, 256); g.lineTo(256 + 70, 256 - 90); g.stroke(); g.lineWidth = 10; g.beginPath(); g.moveTo(256, 256); g.lineTo(256 - 20, 256 - 170); g.stroke();
  });
  b.add(cyl(0.52, 0.52, 0.08, 28).rotateX(Math.PI / 2), brassM(), T(0, H + 1.55, Z1 + 0.08));
  b.add(new THREE.CircleGeometry(0.45, 28), printedM("cobClock", clock, 0.25), T(0, H + 1.55, Z1 + 0.125));
  // urns on the attic corners
  for (const ux of [-6.7, -2.9, 2.9, 6.7]) b.add(lathe([[0.001, 0], [0.18, 0], [0.12, 0.12], [0.24, 0.35], [0.2, 0.5], [0.14, 0.55], [0.16, 0.6], [0.001, 0.62]], 16), trim, T(ux, H + 0.97, Z1 - 0.1));
  roof(b, X0 + 0.2, X1 - 0.2, Z0 + 0.2, Z1 - 0.35, H + 0.6, "#c25c38", 0.15, 0.5);
  // steps
  for (let k = 0; k < 3; k++) b.add(tb(-1.65 + k * 0.08, 0, Z1 - 0.1, 1.65 - k * 0.08, 0.1 * (k + 1), Z1 + 0.6 - k * 0.2, 1), trim);
  // balcony (feet at y 3.4): slab, corbels, balusters, rail
  b.add(tb(-1.5, 3.25, Z1, 1.5, 3.4, Z1 + 0.88, 1), trim);
  for (const cx of [-1.2, 0, 1.2]) b.add(tb(cx - 0.1, 2.75, Z1, cx + 0.1, 3.25, Z1 + 0.7, 1), trim);
  const bal = lathe([[0.001, 0], [0.06, 0], [0.06, 0.05], [0.04, 0.1], [0.07, 0.35], [0.035, 0.6], [0.05, 0.66], [0.05, 0.7], [0.001, 0.7]], 10);
  for (let i = 0; i <= 18; i++) b.add(bal, trim, T(-1.4 + i * (2.8 / 18), 3.4, Z1 + 0.78));
  for (const s of [-1, 1]) for (let i = 1; i < 6; i++) b.add(bal, trim, T(s * 1.4, 3.4, Z1 + 0.78 - i * 0.14));
  b.add(tb(-1.5, 4.1, Z1 + 0.68, 1.5, 4.2, Z1 + 0.88, 1), trim);
  for (const s of [-1, 1]) b.add(tb(s * 1.5 - (s > 0 ? 0.2 : 0), 4.1, Z1, s * 1.5 + (s < 0 ? 0.2 : 0), 4.2, Z1 + 0.88, 1), trim);
  for (const s of [-1, 1]) pot(b, T(s * 1.15, 3.4, Z1 + 0.45), 1.0, r, "flower");
  // door lanterns (practicals) + potted bay trees
  for (const s of [-1, 1]) {
    b.add(rod(V(s * 1.12, 2.75, Z1 + 0.02), V(s * 1.12, 2.75, Z1 + 0.32), 0.02), ironM());
    const l = lantern(b, root, [s * 1.12, 2.72, Z1 + 0.34], "gov" + s, 0.9);
    lampPractical(pr, root, l, [s * 1.12, 2.62, Z1 + 0.34], { night: 4.5 }, 8);
    pot(b, T(s * 2.05, 0, Z1 + 0.45), 1.6, r, "bush");
    ao.blob(s * 2.05, Z1 + 0.45, 0.4);
  }
  ao.wall(X0, Z1, X1, Z1, [0, 1], 1.2, 0.9);
  ao.eave(X0, Z1, X1, Z1, [0, 1], 3.15, 0.35);
  ao.eave(-1.5, Z1, 1.5, Z1, [0, 1], 3.25, 0.7);
};

// ------------------------------------------------------------------------------------------------ soup stall
const stallSign = () => ptex("cobStallSign", 1024, 256, (g, r) => {
  g.fillStyle = "#f3e2b8"; g.fillRect(0, 0, 1024, 256);
  for (let i = 0; i < 8; i++) blotch(g, U(r, 0, 1024), U(r, 0, 256), U(r, 40, 140), 1.4, "150,100,50", 0.1);
  g.strokeStyle = "#7a3a1a"; g.lineWidth = 12; g.strokeRect(10, 10, 1004, 236);
  text(g, "HOT SOUP", 512, 132, 150, FONT.bold, "#b8361c", "center", 900);
});
const menuTex = () => ptex("cobMenu", 512, 640, (g, r) => {
  g.fillStyle = "#2c3a32"; g.fillRect(0, 0, 512, 640);
  for (let i = 0; i < 12; i++) blotch(g, U(r, 0, 512), U(r, 0, 640), U(r, 40, 160), 1.2, "200,220,210", 0.06);
  g.strokeStyle = "#8a5a34"; g.lineWidth = 26; g.strokeRect(0, 0, 512, 640);
  text(g, "TODAY", 256, 110, 80, FONT.hand, "#f2efe2", "center", 420, "bold");
  text(g, "SOUP", 256, 250, 110, FONT.hand, "#ffd27a", "center", 440, "bold");
  text(g, "1 COIN", 256, 400, 84, FONT.hand, "#f2efe2", "center", 440, "bold");
  text(g, "(no snakes)", 256, 520, 50, FONT.hand, "#f2a0a0", "center", 440);
});
const soupStall = (b: Batch, ao: AO, root: THREE.Object3D, pr: Practicals) => {
  const x0 = -6.6, x1 = -3.9, zb = -0.45, zf = 1.0, r = rng(202);
  const post = woodM("#7a4a2a", "stallPost"), plank = woodM("#b07a4a", "stall"), dark = woodM("#5e3a22", "stallDk");
  for (const [px, pz, h] of [[x0, zb, 2.75], [x1, zb, 2.75], [x0, zf + 0.05, 2.3], [x1, zf + 0.05, 2.3]] as const) b.add(tb(px - 0.06, 0, pz - 0.06, px + 0.06, h, pz + 0.06, 1), post);
  // counter: left part (x0..-5.6) and right part (-4.8..x1) with tiled fronts; the stove between
  const tileM = pm("stallTile", () => ({ map: tileCob("stall") }));
  for (const [a, c] of [[x0 + 0.1, -5.6], [-4.8, x1 - 0.1]] as const) {
    b.add(tb(a, 0, 0.5, c, 0.88, zf, 1), plank);
    b.add(tb(a - 0.03, 0.88, 0.47, c + 0.03, 0.94, zf + 0.04, 1), dark);
    const tg = new THREE.PlaneGeometry(c - a - 0.1, 0.6); { const uv = tg.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (c - a) / 1.0, uv.getY(i) * 0.6); }
    b.add(tg, tileM, T((a + c) / 2, 0.42, zf + 0.005));
  }
  // brick stove with glowing coals, the pot on top (soup surface at y 1.0 = mark pot)
  const brick = wallM("#c86a48", "brick");
  b.add(tb(-5.6, 0, 0.32, -4.8, 0.6, 1.02, 1), brick);
  b.add(tb(-5.62, 0.58, 0.3, -4.78, 0.64, 1.04, 1), dark);
  const coalM = pg("coals", "#ff6a1a", 2.2);
  const coal = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.22), coalM); coal.position.set(-5.2, 0.25, 1.025); root.add(noInk(coal));
  b.add(tb(-5.45, 0.12, 1.02, -4.95, 0.14, 1.04, 1), pc("#2a1a12"));
  const potM = pp("soupPot", () => ({ color: "#3a3634", specular: "#a0a0a8", shininess: 40 }));
  b.add(lathe([[0.001, 0.64], [0.22, 0.64], [0.27, 0.72], [0.28, 0.9], [0.27, 1.02], [0.29, 1.03], [0.29, 1.045], [0.255, 1.045], [0.25, 1.0], [0.24, 0.9], [0.001, 0.9]], 24), potM, T(-5.2, 0, 0.7));
  for (const s of [-1, 1]) b.add(torus(0.05, 0.012, 6, 12), potM, T(-5.2 + s * 0.3, 0.98, 0.7, Math.PI / 2));
  const soupTex = ctex("cobSoup", 256, 256, (g, rr) => { g.fillStyle = "#d8862e"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 40; i++) { g.fillStyle = pick(rr, ["#f2b04a", "#a85a20", "#e8d070", "#6a9a3a", "#c84a2a"]); g.beginPath(); g.ellipse(U(rr, 0, 256), U(rr, 0, 256), U(rr, 6, 16), U(rr, 4, 10), U(rr, 0, 3), 0, TAU); g.fill(); } for (let i = 0; i < 20; i++) { g.fillStyle = "rgba(255,240,200,0.5)"; g.beginPath(); g.arc(U(rr, 0, 256), U(rr, 0, 256), U(rr, 3, 8), 0, TAU); g.fill(); } });
  const soup = new THREE.Mesh(new THREE.CircleGeometry(0.25, 24).rotateX(-Math.PI / 2), pp("soup", () => ({ map: soupTex, specular: "#fff0d0", shininess: 60 })));
  soup.position.set(-5.2, 1.0, 0.7); soup.receiveShadow = true; root.add(soup);
  // ladle leaning in the pot
  b.add(rod(V(-5.05, 0.95, 0.62), V(-4.85, 1.45, 0.5), 0.012), ironM());
  // back shelves with bowls, jars, bread; awning; sign; menu board
  b.add(tb(x0 + 0.05, 0, zb - 0.1, x1 - 0.05, 2.0, zb, 1), plank);
  for (const y of [1.0, 1.45, 1.85]) b.add(tb(x0 + 0.1, y - 0.04, zb, x1 - 0.1, y, zb + 0.3, 1), dark);
  const bowlM = pp("bowl", () => ({ color: "#e8e0cc", specular: "#ffffff", shininess: 50 })), jarM = pp("jar", () => ({ color: "#c46a3a", specular: "#ffd0b0", shininess: 30 }));
  for (let i = 0; i < 6; i++) for (let k = 0; k < 3; k++) b.add(lathe([[0.001, 0], [0.05, 0], [0.09, 0.06], [0.085, 0.065], [0.001, 0.015]], 14), bowlM, T(x0 + 0.35 + i * 0.4, 1.0 + k * 0.03, zb + 0.15));
  for (let i = 0; i < 7; i++) b.add(lathe([[0.001, 0], [0.07, 0], [0.09, 0.1], [0.06, 0.2], [0.05, 0.25], [0.001, 0.25]], 12), i % 2 ? jarM : pp("jar2", () => ({ color: "#3f7a8a", specular: "#d0f0ff", shininess: 40 })), T(x0 + 0.3 + i * 0.34, 1.45, zb + 0.14));
  for (let i = 0; i < 5; i++) b.add(sph(1, 10, 8), pc("#d49a4a"), T(x0 + 0.4 + i * 0.45, 1.92, zb + 0.15, U(r, 0, 3), 0, 0, [0.14, 0.07, 0.08]));
  // garlic / onion strings and herbs hanging from the front beam
  b.add(tb(x0 - 0.05, 2.2, zf - 0.02, x1 + 0.05, 2.3, zf + 0.1, 1), post);
  for (let k = 0; k < 4; k++) { const hx = x0 + 0.35 + k * 0.7; for (let i = 0; i < 6; i++) b.add(sph(0.045, 8, 6), pc(k % 2 ? "#f2ead8" : "#c8642a"), T(hx + Math.sin(i) * 0.03, 2.15 - i * 0.08, zf + 0.04)); }
  // awning: striped canvas from the back (y 2.75) sloping to the front (2.3) and over (to z 1.5)
  const aw = pm("stallAwning", () => ({ map: awningCob("#c8302a", "#f6ecd8", "stall"), side: THREE.DoubleSide, alphaTest: 0.5 }));
  const ag = new THREE.PlaneGeometry(x1 - x0 + 0.3, Math.hypot(2.0, 0.55));
  b.add(ag, aw, T((x0 + x1) / 2, 2.52, (zb + 1.55) / 2, 0, -Math.PI / 2 + Math.atan2(0.55, 2.0)));
  b.add(new THREE.PlaneGeometry(2.0, 0.5), printedM("cobStallSign", stallSign(), 0.15), T((x0 + x1) / 2, 2.5, zf + 0.12));
  b.add(tb((x0 + x1) / 2 - 1.05, 2.22, zf + 0.08, (x0 + x1) / 2 + 1.05, 2.26, zf + 0.12, 1), dark);
  // menu board on an easel at the front right
  const mx = x1 + 0.35, mz = 1.25;
  b.add(new THREE.PlaneGeometry(0.5, 0.64), printedM("cobMenu", menuTex(), 0.12), T(mx, 0.85, mz, -0.4, -0.15));
  for (const s of [-1, 1]) b.add(rod(V(mx + s * 0.22 * Math.cos(0.4), 1.2, mz - s * 0.22 * Math.sin(0.4) - 0.02), V(mx + s * 0.28 * Math.cos(0.4), 0, mz - s * 0.28 * Math.sin(0.4) + 0.12), 0.015), dark);
  // produce crates + sacks + stool
  crate(b, x0 + 0.2, zf + 0.35, 0.5, 0.32, 0.4, 0.2);
  for (let i = 0; i < 14; i++) b.add(sph(0.05, 8, 6), pc(pick(r, ["#d8302a", "#e85a2a", "#c42a2a"])), T(x0 + 0.05 + U(r, 0, 0.32), 0.34, zf + 0.22 + U(r, 0, 0.26)));
  sack(b, x0 + 0.75, zf + 0.45, 0.9, "#c8ad7a", 0.4); sack(b, x0 + 0.1, zf - 1.2, 1.0, "#b8945e", 1.2);
  barrel(b, x1 + 0.35, zb + 0.1, 0.7, "#7a4a2a");
  ao.blob((x0 + x1) / 2, (zb + zf) / 2, 1.8, 1.1);
  // stall lantern (practical)
  const l = lantern(b, root, [x1 - 0.25, 2.12, zf + 0.25], "stall", 0.85);
  b.add(rod(V(x1 - 0.25, 2.3, zf + 0.25), V(x1 - 0.25, 2.42, zf + 0.25), 0.008), ironM());
  lampPractical(pr, root, l, [x1 - 0.25, 2.0, zf + 0.25], { night: 3.5 }, 7);
  // steam
  const steam = new Puffs(puffTex("cobSoupSteam", "rgba(255,255,255,0.85)", "rgba(240,240,240,0.4)"), 12, "#ffffff"); root.add(steam.group);
  return (f: number, light: string) => {
    const t = f / FPS;
    for (let i = 0; i < 12; i++) { const age = (t * 0.55 + i / 12) % 1; steam.set(i, [-5.2 + Math.sin(age * 4 + i * 1.3) * 0.08 * (1 + age), 1.05 + age * 1.25, 0.7 + Math.cos(age * 3 + i) * 0.05], 0.18 + age * 0.75, 0.42 * (1 - age) * Math.min(1, age * 5), i); }
    setGlow(coalM, (light === "night" ? 3.2 : 1.6) * (0.85 + 0.15 * Math.sin(t * 7.3) * Math.sin(t * 3.1)));
  };
};

// ------------------------------------------------------------------------------------------------ fountain
const fountain = (b: Batch, ao: AO, root: THREE.Object3D, cx: number, cz: number) => {
  const stone = trimM("#e8d2a8"), tileM = pm("fountTile", () => ({ map: tileCob("fount", "#2a6fb8", "#f0b030", "#d0503a") })), R = 1.0, r = rng(303);
  const sides = 8, oct = (rad: number, h: number, y = 0) => new THREE.CylinderGeometry(rad, rad, h, sides, 1).rotateY(Math.PI / 8).translate(0, y + h / 2, 0);
  b.add(oct(R, 0.12), stone, T(cx, 0, cz));
  // tiled wall: 8 panels
  for (let k = 0; k < sides; k++) {
    const a = (k + 0.5) * (TAU / sides), w = 2 * R * Math.sin(Math.PI / sides) * 0.98, ap = R * Math.cos(Math.PI / sides) * 0.98 + 0.005;
    const g = new THREE.PlaneGeometry(w, 0.34); { const uv = g.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 0.5, uv.getY(i) * 0.34 / 0.5); }
    b.add(g, tileM, T(cx + Math.sin(a) * ap, 0.29, cz + Math.cos(a) * ap, a));
    b.add(tb(-w / 2, 0, -0.08, w / 2, 0.46, 0, 1), stone, T(cx + Math.sin(a) * (ap - 0.01), 0, cz + Math.cos(a) * (ap - 0.01), a));
  }
  // rim (octagon ring)
  const ringS = new THREE.Shape(); for (let k = 0; k <= sides; k++) { const a = (k / sides) * TAU + Math.PI / 8; ringS.lineTo(Math.cos(a) * (R + 0.06), Math.sin(a) * (R + 0.06)); }
  const hole = new THREE.Path(); for (let k = 0; k <= sides; k++) { const a = (k / sides) * TAU + Math.PI / 8; hole.lineTo(Math.cos(a) * (R - 0.2), Math.sin(a) * (R - 0.2)); }
  ringS.holes.push(hole);
  b.add(new THREE.ExtrudeGeometry(ringS, { depth: 0.1, bevelEnabled: false }).rotateX(-Math.PI / 2), stone, T(cx, 0.46, cz));
  // centre column, bowl, finial
  b.add(lathe([[0.001, 0.38], [0.3, 0.38], [0.22, 0.5], [0.14, 0.6], [0.11, 1.0], [0.16, 1.08], [0.001, 1.1]], 16), stone, T(cx, 0, cz));
  b.add(lathe([[0.001, 1.04], [0.12, 1.05], [0.36, 1.18], [0.52, 1.3], [0.55, 1.36], [0.5, 1.36], [0.36, 1.27], [0.001, 1.22]], 24), stone, T(cx, 0, cz));
  b.add(lathe([[0.001, 1.25], [0.07, 1.25], [0.05, 1.45], [0.1, 1.55], [0.08, 1.68], [0.001, 1.74]], 12), stone, T(cx, 0, cz));
  for (let i = 0; i < 10; i++) { const a = U(r, 0, TAU); b.add(sph(0.06, 8, 6), pc("#5a8a3a"), T(cx + Math.cos(a) * 0.32, 0.5, cz + Math.sin(a) * 0.32, 0, 0, 0, [1.3, 0.5, 1.3])); } // lily pads
  // water: basin surface + bowl surface (scrolling ripple map), falling curtain from the bowl, a top spout
  const rip = ctex("cobRipple", 512, 512, (g) => { g.fillStyle = "#4aa6b8"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 18; i++) { g.strokeStyle = `rgba(220,250,255,${0.18 + (i % 3) * 0.1})`; g.lineWidth = 6; g.beginPath(); g.arc(256, 256, 20 + i * 14, 0, TAU); g.stroke(); } for (let i = 0; i < 60; i++) { g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(Math.random() * 0 + (i * 97) % 512, (i * 211) % 512, 18, 3); } });
  const waterM = pp("fountWater", () => ({ map: rip, color: "#ffffff", specular: "#ffffff", shininess: 90, transparent: true, opacity: 0.9 }), 0.5);
  const basin = new THREE.Mesh(new THREE.CircleGeometry(R - 0.12, 8).rotateY(Math.PI / 8).rotateX(-Math.PI / 2), waterM); basin.position.set(cx, 0.4, cz); root.add(noInk(basin));
  const bowlW = new THREE.Mesh(new THREE.CircleGeometry(0.48, 20).rotateX(-Math.PI / 2), waterM); bowlW.position.set(cx, 1.32, cz); root.add(noInk(bowlW));
  const fallTex = ctex("cobFall", 256, 256, (g) => { g.clearRect(0, 0, 256, 256); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(230,250,255,${0.25 + (i % 4) * 0.12})`; g.fillRect((i * 37) % 256, 0, 3 + (i % 3) * 2, 256); } });
  fallTex.wrapS = fallTex.wrapT = THREE.RepeatWrapping;
  const fallM = new THREE.MeshBasicMaterial({ map: fallTex, transparent: true, depthWrite: false, side: THREE.DoubleSide, color: new THREE.Color("#d8f2ff").multiplyScalar(1.1) });
  const fall = new THREE.Mesh(new THREE.CylinderGeometry(0.53, 0.66, 0.92, 28, 1, true).translate(0, 0.86, 0), fallM); fall.position.set(cx, 0, cz); root.add(noInk(fall));
  const spoutM = fallM.clone(); spoutM.map = fallTex.clone(); spoutM.map.wrapS = spoutM.map.wrapT = THREE.RepeatWrapping;
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * TAU + 0.4, pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push(V(Math.cos(a) * 0.4 * u, 1.72 + 0.18 * Math.sin(Math.PI * u * 0.9) - 0.42 * u * u, Math.sin(a) * 0.4 * u)); }
    const sp = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.018, 6), spoutM); sp.position.set(cx, 0, cz); root.add(noInk(sp));
  }
  ao.blob(cx, cz, R + 0.5);
  void ao;
  return (f: number) => {
    const t = f / FPS;
    (waterM.map as THREE.Texture).offset.set(Math.sin(t * 0.4) * 0.02, t * 0.03);
    fallTex.offset.y = -t * 1.6; (spoutM.map as THREE.Texture).offset.y = -t * 2.2;
  };
};

// ------------------------------------------------------------------------------------------------ laundry
const clothTex = (key: string, a: string, b2: string, kind: "stripe" | "check" | "plain" | "dots") => ctex("cobCloth" + key, 256, 256, (g) => {
  g.fillStyle = a; g.fillRect(0, 0, 256, 256);
  g.fillStyle = b2;
  if (kind === "stripe") for (let x = 0; x < 256; x += 48) g.fillRect(x, 0, 20, 256);
  if (kind === "check") { g.globalAlpha = 0.5; for (let x = 0; x < 256; x += 64) { g.fillRect(x, 0, 28, 256); g.fillRect(0, x, 256, 28); } g.globalAlpha = 1; }
  if (kind === "dots") for (let y = 16; y < 256; y += 40) for (let x = 16 + (y % 80 ? 20 : 0); x < 256; x += 40) { g.beginPath(); g.arc(x, y, 7, 0, TAU); g.fill(); }
  g.fillStyle = "rgba(0,0,0,0.08)"; for (let y = 0; y < 256; y += 24) g.fillRect(0, y, 256, 3);
});
const laundry = (b: Batch, ao: AO, root: THREE.Object3D) => {
  const r = rng(404), post = woodM("#7a5236", "lpost");
  const A = V(4.4, 2.12, -0.6), B = V(7.9, 2.12, -0.6);
  for (const p of [A, B]) { b.add(tb(p.x - 0.06, 0, p.z - 0.06, p.x + 0.06, p.y + 0.12, p.z + 0.06, 1), post); b.add(tb(p.x - 0.06, p.y - 0.02, p.z - 0.4, p.x + 0.06, p.y + 0.06, p.z + 0.4, 1), post); ao.blob(p.x, p.z, 0.25); }
  const line = (u: number, z: number) => V(A.x + (B.x - A.x) * u, A.y - 0.18 * 4 * u * (1 - u), z);
  for (const z of [A.z - 0.3, A.z + 0.3]) for (let i = 0; i < 16; i++) b.add(rod(line(i / 16, z), line((i + 1) / 16, z), 0.005, 4), pc("#e8e0d0"));
  // clothes: pivots on the line, sway in update
  const items: { g: THREE.Group; ph: number }[] = [];
  const specs: [number, number, number, number, string, string, "stripe" | "check" | "plain" | "dots", number][] = [ // u, z off, w, h, a, b, kind, shape(0 sheet 1 shirt 2 trousers)
    [0.1, -0.3, 0.9, 1.05, "#f4f0e6", "#7ab0e0", "stripe", 0], [0.33, -0.3, 0.55, 0.62, "#e85a4a", "#ffffff", "plain", 1], [0.52, -0.3, 0.45, 0.8, "#3f6fa8", "#2a4a7a", "plain", 2],
    [0.72, -0.3, 0.8, 0.95, "#ffd27a", "#e89a3a", "check", 0], [0.9, -0.3, 0.32, 0.3, "#f4f0e6", "#e85a8a", "dots", 1],
    [0.18, 0.3, 0.6, 0.7, "#6ab07a", "#ffffff", "stripe", 1], [0.42, 0.3, 0.9, 1.0, "#f6e8f0", "#e07aa0", "dots", 0], [0.7, 0.3, 0.5, 0.82, "#9a6a4a", "#6a4a2a", "check", 2],
  ];
  specs.forEach(([u, zo, w, h, a, c, kind, shape], i) => {
    const tex = clothTex("l" + i, a, c, kind), m = pm("cloth" + i, () => ({ map: tex, side: THREE.DoubleSide }));
    const p = line(u, A.z + zo), g = new THREE.Group(); g.position.copy(p); root.add(g);
    let geo: THREE.BufferGeometry;
    if (shape === 1) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2 + 0.12, -0.18); s.lineTo(w / 2 - 0.04, -0.26); s.lineTo(w / 2 - 0.08, -h); s.lineTo(-w / 2 + 0.08, -h); s.lineTo(-w / 2 + 0.04, -0.26); s.lineTo(-w / 2 - 0.12, -0.18); s.lineTo(-w / 2, 0); geo = new THREE.ShapeGeometry(s); }
    else if (shape === 2) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, -h); s.lineTo(0.04, -h); s.lineTo(0, -h * 0.35); s.lineTo(-0.04, -h); s.lineTo(-w / 2, -h); s.lineTo(-w / 2, 0); geo = new THREE.ShapeGeometry(s); }
    else { geo = new THREE.PlaneGeometry(w, h, 6, 4).translate(0, -h / 2, 0); const pp2 = geo.getAttribute("position"); for (let k = 0; k < pp2.count; k++) pp2.setZ(k, Math.sin(pp2.getX(k) * 9 + i) * 0.03 * (-pp2.getY(k) / h)); geo.computeVertexNormals(); }
    { const uv = geo.getAttribute("uv") as THREE.BufferAttribute, ps = geo.getAttribute("position"); for (let k = 0; k < uv.count; k++) uv.setXY(k, ps.getX(k) / 0.6, ps.getY(k) / 0.6); }
    const cm = mesh(geo, m); g.add(cm);
    for (const s of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(0.02, 0.07, 0.025).translate(0, -0.01, 0), pc("#c8a070"), T(s * w * 0.4, 0, 0)));
    items.push({ g, ph: r() * 6 });
  });
  // basket (mark laundry: top 0.55) with folded clothes + a washtub
  const L = G.laundry;
  b.add(lathe([[0.001, 0], [0.28, 0], [0.33, 0.3], [0.35, 0.5], [0.36, 0.55], [0.33, 0.55], [0.3, 0.12], [0.001, 0.12]], 22).scale(1, 1, 0.8), wickerM("#e2b878"), T(L[0], 0, L[2]));
  for (const s of [-1, 1]) b.add(torus(0.06, 0.015, 6, 10, Math.PI), wickerM("#c89a5a"), T(L[0] + s * 0.36, 0.52, L[2], Math.PI / 2));
  const fold = [["#f4f0e6", 0.3], ["#7ab0e0", 0.36], ["#e85a4a", 0.41]] as const;
  fold.forEach(([c, y], i) => b.add(rbox(0.42 - i * 0.04, 0.06, 0.32 - i * 0.03, 0.025), pc(c), T(L[0] + U(r, -0.03, 0.03), y, L[2] + U(r, -0.03, 0.03), U(r, -0.2, 0.2))));
  b.add(new THREE.PlaneGeometry(0.4, 0.5, 4, 4).rotateX(-0.2), pm("cloth1d", () => ({ map: clothTex("l1", "#e85a4a", "#ffffff", "plain"), side: THREE.DoubleSide })), T(L[0] + 0.2, 0.33, L[2] + 0.25, 0.5, 0.2));
  ao.blob(L[0], L[2], 0.5, 0.42);
  const tx = 6.5, tz = 1.75;
  b.add(lathe([[0.001, 0], [0.38, 0], [0.42, 0.32], [0.38, 0.32], [0.34, 0.06], [0.001, 0.06]], 22), woodM("#9a6a40", "tub"), T(tx, 0, tz));
  for (const y of [0.06, 0.26]) b.add(torus(0.4, 0.01, 5, 24).rotateX(Math.PI / 2), ironM(), T(tx, y, tz));
  b.add(new THREE.CircleGeometry(0.36, 20).rotateX(-Math.PI / 2), pp("suds", () => ({ color: "#d8eef6", specular: "#ffffff", shininess: 80 })), T(tx, 0.26, tz));
  for (let i = 0; i < 12; i++) b.add(sph(U(r, 0.03, 0.07), 8, 6), pc("#ffffff"), T(tx + U(r, -0.25, 0.25), 0.27, tz + U(r, -0.25, 0.25)));
  b.add(tb(tx + 0.25, 0, tz - 0.05, tx + 0.55, 0.62, tz - 0.02, 0.6), woodM("#b08050", "washboard"), T(0, 0, 0, 0, 0, -0.25));
  ao.blob(tx, tz, 0.55);
  return (f: number) => {
    const t = f / FPS;
    for (const it of items) it.g.rotation.x = 0.1 * Math.sin(t * 1.7 + it.ph) + 0.05 * Math.sin(t * 3.1 + it.ph * 2) - 0.06;
  };
};

// ------------------------------------------------------------------------------------------------ gate sign
const gateTex = () => ptex("cobGate", 1024, 896, (g, r) => {
  const W = 1024, H = 896;
  // planks
  for (let i = 0; i < 6; i++) {
    const y = i * (H / 6);
    g.fillStyle = ["#9a6232", "#8f5a2e", "#a56a38"][i % 3]; g.fillRect(0, y, W, H / 6);
    for (let k = 0; k < 16; k++) { g.strokeStyle = r() < 0.4 ? "rgba(255,220,170,0.18)" : "rgba(60,30,10,0.25)"; g.lineWidth = U(r, 1.5, 4); g.beginPath(); const yy = y + U(r, 6, H / 6 - 6); g.moveTo(0, yy); g.bezierCurveTo(W * 0.3, yy + U(r, -8, 8), W * 0.6, yy + U(r, -8, 8), W, yy + U(r, -6, 6)); g.stroke(); }
    g.fillStyle = "rgba(30,15,5,0.6)"; g.fillRect(0, y - 3, W, 6);
  }
  g.strokeStyle = "#e8c070"; g.lineWidth = 16; g.strokeRect(26, 26, W - 52, H - 52);
  // painted cobra curling along the bottom-left border
  g.strokeStyle = "#4f8a2a"; g.lineWidth = 34; g.lineCap = "round"; g.beginPath(); g.moveTo(120, H - 70); g.bezierCurveTo(300, H - 20, 420, H - 120, 640, H - 70); g.bezierCurveTo(760, H - 40, 860, H - 60, 900, H - 120); g.stroke();
  g.fillStyle = "#4f8a2a"; g.beginPath(); g.ellipse(912, H - 150, 46, 38, 0.4, 0, TAU); g.fill();
  g.fillStyle = "#f2e8a0"; g.beginPath(); g.ellipse(912, H - 145, 22, 26, 0.4, 0, TAU); g.fill();
  g.fillStyle = "#fff"; for (const s of [-1, 1]) { g.beginPath(); g.arc(912 + s * 16, H - 166, 9, 0, TAU); g.fill(); } g.fillStyle = "#111"; for (const s of [-1, 1]) { g.beginPath(); g.arc(914 + s * 16, H - 166, 4.5, 0, TAU); g.fill(); }
  const line = (s: string, y: number, size: number) => { g.save(); g.translate(6, 8); text(g, s, W / 2, y, size, FONT.bold, "rgba(30,12,4,0.65)", "center", W - 120); g.restore(); text(g, s, W / 2, y, size, FONT.bold, "#fff1c8", "center", W - 120); };
  line("THE", 150, 150); line("COBRA", 380, 260); line("EFFECT", 610, 210);
});
const gate = (b: Batch, ao: AO, root: THREE.Object3D) => {
  const [sx, sy, sz] = G.townSign, post = woodM("#6e4628", "gatePost"), stone = trimM("#e2c48e");
  for (const s of [-1, 1]) {
    b.add(tb(sx + s * 1.2 - 0.11, 0, sz - 0.11, sx + s * 1.2 + 0.11, 3.7, sz + 0.11, 1), post);
    b.add(tb(sx + s * 1.2 - 0.2, 0, sz - 0.2, sx + s * 1.2 + 0.2, 0.45, sz + 0.2, 1), stone);
    b.add(new THREE.ConeGeometry(0.17, 0.25, 4).rotateY(Math.PI / 4).translate(0, 3.82, 0), post, T(sx + s * 1.2, 0, sz));
    ao.blob(sx + s * 1.2, sz, 0.45);
  }
  b.add(tb(sx - 1.45, 3.38, sz - 0.08, sx + 1.45, 3.54, sz + 0.08, 1), post);
  for (const s of [-1, 1]) b.add(rod(V(sx + s * 1.2, 3.0, sz + 0.1), V(sx + s * 0.85, 3.4, sz + 0.1), 0.04), post); // braces
  const BW = 1.55, BH = 1.36;
  b.add(tb(sx - BW / 2 - 0.05, sy - BH / 2 - 0.05, sz - 0.07, sx + BW / 2 + 0.05, sy + BH / 2 + 0.05, sz - 0.02, 1), woodM("#4e2e18", "gateFrame"));
  b.add(new THREE.PlaneGeometry(BW, BH), printedM("cobGate", gateTex(), 0.25), T(sx, sy, sz - 0.015));
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) b.add(torus(0.025, 0.006, 4, 8), ironM(), T(sx + s * 0.6, sy + BH / 2 + 0.05 + i * 0.07, sz - 0.04, i % 2 ? Math.PI / 2 : 0));
  // low town wall each side + planters
  for (const [a, c] of [[-14, -1.32], [1.32, 8.5]] as const) {
    b.add(tb(a, 0, sz - 0.18, c, 2.0, sz + 0.18), wallM("#d9a464", "townWall"));
    b.add(tb(a - 0.05, 2.0, sz - 0.24, c + 0.05, 2.12, sz + 0.24, 1), stone);
    ao.wall(a, sz + 0.18, c, sz + 0.18, [0, 1], 0.9, 0.7); ao.wall(c, sz - 0.18, a, sz - 0.18, [0, -1], 0.9, 0.7);
  }
  void root;
};

// ------------------------------------------------------------------------------------------------ the yard
const shedSign = () => ptex("cobShedSign", 1024, 384, (g, r) => {
  g.fillStyle = "#e8d6a8"; g.fillRect(0, 0, 1024, 384);
  for (let i = 0; i < 10; i++) blotch(g, U(r, 0, 1024), U(r, 0, 384), U(r, 40, 160), 1.3, "120,80,40", 0.12);
  text(g, "NOT A", 512, 100, 110, FONT.hand, "#2a2a2a", "center", 900, "bold");
  text(g, "COBRA FARM", 512, 250, 150, FONT.hand, "#b8261c", "center", 960, "bold");
  g.strokeStyle = "#b8261c"; g.lineWidth = 10; g.beginPath(); g.moveTo(120, 330); g.quadraticCurveTo(512, 360, 900, 320); g.stroke();
});
const yard = (b: Batch, ao: AO, root: THREE.Object3D, pr: Practicals) => {
  const r = rng(505);
  // fences
  plankFence(b, ao, 8.5, -5.0, 8.5, 5.2, 1.6, "#a8784a", 11, [-1, 0]);
  plankFence(b, ao, 8.55, -3.8, 18.0, -3.8, 1.0, "#9a7048", 12, [0, 1]);
  wattle(b, ao, 8.55, 5.5, 23.5, 5.5, 0.7); wattle(b, ao, 8.55, 5.5, 8.55, 15, 0.7); wattle(b, ao, 16, 5.5, 16, 15, 0.7);
  wattle(b, ao, 23.5, -11, 23.5, 15, 0.7); wattle(b, ao, 8.55, -3.8, 8.55, -11, 0.7); wattle(b, ao, 8.55, -11, 23.5, -11, 0.7); wattle(b, ao, 8.55, 15, 23.5, 15, 0.7);
  // a gate in the tall fence (square side) at z -3.2..-2.3
  b.add(tb(8.38, 0, -3.2, 8.44, 1.62, -2.3, 0.6), woodM("#7a5236", "gate"));
  b.add(rod(V(8.36, 1.0, -2.45), V(8.36, 1.0, -2.6), 0.015), ironM());
  // climbing crate + barrel on the square side (governor peeks over: stands on the crate, top 0.35)
  crate(b, 8.05, 0.45, 0.55, 0.35, 0.5, 0.1); barrel(b, 7.75, -0.35, 0.68, "#7a4a2a");
  ao.blob(8.05, 0.45, 0.45); ao.blob(7.75, -0.35, 0.4);
  // shed (NW corner of the yard): plank walls, slanted roof, open front with shelves, the gag sign
  const sx0 = 9.0, sx1 = 11.2, sz0 = -3.65, sz1 = -1.85, wood = woodM("#a07048", "shed"), dk = woodM("#6e4a2e", "shedDk");
  b.add(tb(sx0, 0, sz0, sx1, 2.3, sz0 + 0.06, 1), wood); b.add(tb(sx0, 0, sz0, sx0 + 0.06, 2.3, sz1, 1), wood); b.add(tb(sx1 - 0.06, 0, sz0, sx1, 2.0, sz1, 1), wood);
  for (const px of [sx0, sx1 - 0.08]) b.add(tb(px, 0, sz1 - 0.08, px + 0.08, 2.0, sz1, 1), dk);
  b.add(new THREE.BoxGeometry(sx1 - sx0 + 0.5, 0.06, 2.3), roofM2(), T((sx0 + sx1) / 2, 2.18, (sz0 + sz1) / 2 + 0.15, 0, 0.17));
  for (const y of [0.55, 1.15]) b.add(tb(sx0 + 0.1, y, sz0 + 0.06, sx1 - 0.1, y + 0.04, sz0 + 0.45, 1), dk);
  for (let i = 0; i < 4; i++) b.add(lathe([[0.001, 0], [0.13, 0], [0.15, 0.12], [0.14, 0.24], [0.001, 0.24]], 12), wickerM("#d8a868"), T(sx0 + 0.35 + i * 0.5, 0.59, sz0 + 0.25));
  for (let i = 0; i < 3; i++) b.add(sph(1, 10, 8), pm("sackS", () => ({ color: "#c8ad7a", map: wickerCob() })), T(sx0 + 0.4 + i * 0.55, 1.33, sz0 + 0.25, 0, 0, 0, [0.2, 0.15, 0.16]));
  b.add(new THREE.PlaneGeometry(1.5, 0.56), printedM("cobShedSign", shedSign(), 0.15), T((sx0 + sx1) / 2, 1.72, sz1 + 0.02, 0, 0, 0.03));
  // tools leaning on the shed, a ladder, a stack of empty baskets, hay
  b.add(rod(V(sx1 + 0.1, 0, sz1 - 0.3), V(sx1 + 0.02, 1.6, sz1 - 0.35), 0.02), dk); b.add(tb(sx1 - 0.1, 1.55, sz1 - 0.4, sx1 + 0.15, 1.6, sz1 - 0.3, 1), ironM());
  b.add(rod(V(sx1 + 0.12, 0, sz1 - 0.7), V(sx1 + 0.02, 1.5, sz1 - 0.75), 0.02), dk);
  for (let i = 0; i < 4; i++) b.add(lathe([[0.001, 0], [0.17, 0], [0.24, 0.26], [0.22, 0.4], [0.2, 0.42], [0.001, 0.42]], 14), wickerM("#e2b878"), T(sx0 + 0.4, i * 0.3, sz1 + 0.5));
  for (let i = 0; i < 8; i++) b.add(sph(1, 10, 8), pc(pick(r, ["#e8c868", "#d8b050", "#f0d880"])), T(sx0 + 1.4 + U(r, -0.3, 0.3), U(r, 0.05, 0.25), sz1 + 0.6 + U(r, -0.3, 0.3), 0, 0, 0, [0.35, 0.18, 0.3]));
  ao.wall(sx0, sz1 + 0.01, sx1, sz1 + 0.01, [0, 1], 0, 0.6); ao.blob((sx0 + sx1) / 2, sz1 + 0.5, 1.3, 0.6);
  // the lantern post (mark lantern = bulb) with an arm
  const [lx, ly, lz] = G.lantern, px = 12.35, pz = 1.45;
  b.add(tb(px - 0.07, 0, pz - 0.07, px + 0.07, ly + 0.45, pz + 0.07, 1), dk);
  b.add(rod(V(px, ly + 0.35, pz), V(lx, ly + 0.35, lz), 0.025), dk);
  b.add(rod(V(lx, ly + 0.35, lz), V(lx, ly + 0.2, lz), 0.006), ironM());
  const l = lantern(b, root, [lx, ly + 0.15, lz], "yard", 1.0);
  lampPractical(pr, root, l, [lx, ly, lz], { night: 6.5 }, 10);
  ao.blob(px, pz, 0.3);
  // trough, wheelbarrow, stool, feed sack
  b.add(tb(16.2, 0, -3.4, 17.6, 0.45, -2.9, 1), dk); b.add(new THREE.PlaneGeometry(1.3, 0.4).rotateX(-Math.PI / 2), pp("troughW", () => ({ color: "#4a8aa0", specular: "#ffffff", shininess: 90 })), T(16.9, 0.4, -3.15));
  sack(b, 10.5, 2.6, 1.0, "#c8ad7a", 0.3);
  b.add(cyl(0.18, 0.18, 0.04, 12), dk, T(10.6, 0.42, 1.7)); for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU; b.add(rod(V(10.6 + Math.cos(a) * 0.14, 0, 1.7 + Math.sin(a) * 0.14), V(10.6 + Math.cos(a) * 0.1, 0.42, 1.7 + Math.sin(a) * 0.1), 0.018), dk); }
  // the hustler's house (back facade facing west into the yard)
  house(b, ao, { x0: 18.0, x1: 23.2, z0: -3.6, z1: 5.2, h: 5.6, wall: "#e39a64", shutter: "#3d7fb0", seed: 31, floors: 2,
    faces: { "-x": [{ kind: "door", x: 4.4, y: 0.12 }, { kind: "rect", x: 2.2, y: 0.95, box: true }, { kind: "rect", x: 6.6, y: 0.95 }, { kind: "rect", x: 2.2, y: 3.85, box: true }, { kind: "rect", x: 4.4, y: 3.85 }, { kind: "rect", x: 6.6, y: 3.85, shut: "closed" }], "+z": "auto", "-z": "auto" } });
  // pergola with vine by his back door
  for (const z of [-0.2, 1.8]) b.add(tb(16.6, 0, z - 0.06, 16.72, 2.4, z + 0.06, 1), dk);
  for (let i = 0; i < 5; i++) b.add(tb(16.5, 2.4, -0.3 + i * 0.5, 18.0, 2.48, -0.22 + i * 0.5, 1), dk);
  flowerMound(b, T(17.2, 2.45, 0.8), 1.4, 2.2, 0.25, ["#6aa83a", "#4f8f3a", "#8a3a8a"], r, 30);
  // neighbours' houses (yard sides)
  house(b, ao, { x0: 9.0, x1: 15.8, z0: -16.5, z1: -11.4, h: 5.8, wall: "#efd09a", shutter: "#2f8a5e", seed: 41, faces: { "+z": "auto", "-x": "auto", "+x": "auto" } });
  house(b, ao, { x0: 16.6, x1: 23.0, z0: -16.0, z1: -11.4, h: 5.2, wall: "#d98c6a", shutter: "#3d6fb0", seed: 42, faces: { "+z": "auto", "+x": "auto" } });
  house(b, ao, { x0: 9.0, x1: 15.4, z0: 15.5, z1: 20.5, h: 5.6, wall: "#e8b878", shutter: "#a83a3a", seed: 43, faces: { "-z": "auto", "-x": "auto" } });
  house(b, ao, { x0: 16.4, x1: 23.0, z0: 15.5, z1: 20.0, h: 6.0, wall: "#f0d6a8", shutter: "#2f7f86", seed: 44, faces: { "-z": "auto", "+x": "auto" } });
  // neighbours' lantern + clutter
  b.add(tb(13.55, 0, 7.95, 13.65, 2.4, 8.05, 1), dk);
  const l2 = lantern(b, root, [13.6, 2.35, 8.25], "nbr", 0.9); b.add(rod(V(13.6, 2.42, 8.0), V(13.6, 2.42, 8.25), 0.02), dk);
  lampPractical(pr, root, l2, [13.6, 2.25, 8.25], { night: 4 }, 8);
  crate(b, 20.5, 6.4, 0.6, 0.4, 0.5, 0.4); sack(b, 21.2, 6.3, 1, "#b8945e");
  ao.blob(13.6, 8.0, 0.25);
};
const roofM2 = () => pm("shedRoof", () => ({ color: "#9a8a78", map: plasterCob("shed", 0) }));

// ------------------------------------------------------------------------------------------------ the set
export const build: SetBuilder = () => {
  const root = new THREE.Group(); root.name = "set_town";
  const b = new Batch(), ao = new AO(), pr = new Practicals(), r = rng(1);

  // ---- ground: cobbles (square + street), earth (yards), dry grass outside, dirt road out of the gate
  const [cob, cobN] = cobbleCob();
  const cobM = pm("cobbles", () => ({ map: cob, normalMap: cobN, normalScale: new THREE.Vector2(0.9, 0.9) }));
  groundPlane(b, -16, 8.5, -14, 9.78, cobM, 3);
  groundPlane(b, 8.5, 33, -18, 22, pm("yardDirt", () => ({ map: dirtCob() })), 4, 0.001);
  groundPlane(b, -2.3, 2.3, 9.78, 60, pm("road", () => ({ map: dirtCob(), color: "#e8d0b0" })), 4, 0.002);
  const grassM = pm("dryGrass", () => ({ map: grassHD(), color: "#e8cf8a" }));
  groundPlane(b, -400, 400, -400, 400, grassM, 4, -0.02);
  // kerb stones along the house rows / dust drift
  for (const [ax, az, bx, bz, n] of [[-7.4, -5, -7.4, 5.2, [1, 0]], [-7.4, 5.2, -2.6, 5.2, [0, -1]], [2.6, 5.2, 6.6, 5.2, [0, -1]]] as [number, number, number, number, [number, number]][]) ao.wall(ax, az, bx, bz, n, 0, 0.9);

  // ---- buildings
  govHouse(b, ao, root, pr);
  // west row (facades at x = -7.4 facing +x)
  house(b, ao, { x0: -13, x1: -7.4, z0: -5.0, z1: -1.2, h: 9.0, floors: 3, wall: "#d2734a", shutter: "#2f7f86", seed: 1,
    faces: { "+x": [{ kind: "shop", x: 1.0, y: 0.05, w: 1.5, h: 2.6 }, { kind: "archDoor", x: 2.75, y: 0.12 }, { kind: "rect", x: 1.0, y: 3.85, box: true }, { kind: "door", x: 2.75, y: 3.05, balcony: true, shut: "open", step: false }, { kind: "rect", x: 1.0, y: 6.85, box: true }, { kind: "rect", x: 2.75, y: 6.85 }] } });
  house(b, ao, { x0: -13, x1: -7.4, z0: -1.2, z1: 2.4, h: 6.2, wall: "#e9b062", shutter: "#3d6fb0", seed: 2,
    faces: { "+x": [{ kind: "door", x: 0.6, y: 0.12 }, { kind: "rect", x: 2.6, y: 0.95 }, { kind: "rect", x: 0.9, y: 3.85, box: true }, { kind: "rect", x: 2.6, y: 3.85, box: true }] } });
  house(b, ao, { x0: -13, x1: -7.4, z0: 2.4, z1: 5.2, h: 7.6, floors: 2, wall: "#eea47a", shutter: "#2f8a5e", seed: 3,
    faces: { "+x": [{ kind: "arch", x: 1.4, y: 0.95, box: true }, { kind: "door", x: 1.4, y: 3.05, balcony: true, step: false }], "+z": "auto" } });
  // south row (facades z = 5.2 facing -z) + street sides
  house(b, ao, { x0: -7.4, x1: -2.6, z0: 5.2, z1: 9.2, h: 6.4, wall: "#f0d29e", shutter: "#3d6fb0", seed: 4,
    faces: { "-z": [{ kind: "rect", x: 0.9, y: 0.95, box: true }, { kind: "archDoor", x: 4.0 - 0.0, y: 0.22, step: false }, { kind: "rect", x: 2.3, y: 0.95 }, { kind: "rect", x: 0.9, y: 3.85, box: true }, { kind: "door", x: 2.6, y: 3.05, balcony: true, step: false }, { kind: "rect", x: 4.0, y: 3.85, box: true }], "+x": "auto" } });
  house(b, ao, { x0: 2.6, x1: 6.6, z0: 5.2, z1: 9.2, h: 7.0, wall: "#e58f7c", shutter: "#2f7f86", seed: 5,
    faces: { "-z": [{ kind: "archDoor", x: 1.2, y: 0.12 }, { kind: "arch", x: 3.0, y: 0.95, box: true }, { kind: "rect", x: 1.2, y: 3.85, box: true }, { kind: "rect", x: 3.0, y: 3.85, box: true }], "-x": "auto", "+x": "auto" } });
  // doorstep with boots (mark shoe): door of the -7.4..-2.6 house at x = -3.4 (local 4.0)
  const stoneStep = trimM("#e6d2ae");
  b.add(tb(-4.05, 0, 3.62, -2.75, 0.1, 4.35, 1), stoneStep); b.add(tb(-4.15, 0, 4.35, -2.65, 0.22, 5.22, 1), stoneStep);
  ao.blob(-3.4, 4.0, 0.9, 0.55);
  boot(b, G.shoe[0], 0.1, G.shoe[2], 0.25); boot(b, G.shoe[0] + 0.24, 0.1, G.shoe[2] + 0.06, -0.1, 0.0);
  pot(b, T(-4.35, 0.0, 4.6), 1.3, r, "flower"); pot(b, T(-2.45, 0.0, 4.7), 1.1, r, "spiky");
  // blocks behind (fill the skyline for the crane shots)
  house(b, ao, { x0: -7.4, x1: -2.6, z0: 9.9, z1: 13.5, h: 5.0, wall: "#d98a5a", shutter: "#3d6fb0", seed: 6, faces: { "+z": "auto", "+x": "auto" } });

  for (const [x0, x1, z0, z1, h, s] of [[-13, -7.6, -12, -5.2, 7, 8], [-20, -13.4, -9, -2, 6, 9], [-20, -13.4, -1.5, 5, 7.5, 10], [-20, -13.4, 5.5, 12, 6, 11], [-13, -7.6, 5.6, 12, 5.5, 12],
    [-6, 0, -20, -13.6, 6.5, 13], [0.5, 7, -21, -13.6, 7, 14], [-14, -6.5, -20, -12.6, 5.5, 15], [24, 30, 16, 22, 5, 16], [24.5, 31, -17, -12, 5.5, 17], [32, 38, -6, 2, 6, 18], [32, 38, 3, 10, 5, 19],
    [-28, -21, -14, -6, 6, 20], [-28, -21, -4, 4, 5, 21], [-27, -21, 6, 13, 6.5, 22], [-12, -4, -30, -22, 7, 23], [-2, 6, -30, -23, 5.5, 24], [8, 15, -28, -20, 6, 25], [17, 24, -28, -20, 5, 26], [33, 40, -18, -10, 6, 27]] as const)
    farHouse(b, x0, x1, z0, z1, h, s);
  // the NE corner wall between the governor's house and the yard fence
  b.add(tb(7.0, 0, -5.3, 8.5, 3.0, -4.95), wallM("#e2a666", "a")); b.add(tb(6.95, 3.0, -5.35, 8.55, 3.12, -4.9, 1), trimM("#f2e2c2"));
  flowerMound(b, T(7.8, 2.9, -4.8), 1.4, 0.4, 0.55, ["#e23a8a", "#ff5fa8", "#c02a7a", "#ff8ac0"], r, 40);
  ao.wall(7.0, -4.95, 8.5, -4.95, [0, 1], 1.0, 0.7);

  // ---- square props
  const deskUp = makeDesk(root, b, ao, G.desk[0], G.desk[1], G.desk[2]);
  const boardUp = makeNoticeBoard(root, b, G.board);
  const counterUp = makeCounter(root, G.counter);
  const stallUp = soupStall(b, ao, root, pr);
  const fountUp = fountain(b, ao, root, -2.4, 0.6);
  const laundryUp = laundry(b, ao, root);
  barrel(b, -1.2, 1.1, 0.6, "#8a5a34"); ao.blob(-1.2, 1.1, 0.42);
  barrel(b, -0.75, 1.55, 0.6, "#7a4a2a"); crate(b, -1.55, 1.75, 0.5, 0.4, 0.5, 0.3);
  // pots & plants along the facades, benches
  for (const [x, z, k] of [[-7.0, -4.3, "bush"], [-7.0, -1.6, "flower"], [-7.0, 2.0, "spiky"], [-7.05, 3.0, "flower"], [-6.2, 4.75, "flower"], [3.2, 4.75, "flower"], [5.9, 4.8, "bush"], [6.3, -4.5, "flower"], [-4.6, -4.55, "flower"], [4.6, -4.55, "flower"]] as const) { pot(b, T(x, 0, z), 1.25, r, k); ao.blob(x, z, 0.35); }
  const bench = (x: number, z: number, yaw: number) => { const M = T(x, 0, z, yaw), w = woodM("#8a5a34", "bench"); b.at(M, tb(-0.8, 0.42, -0.2, 0.8, 0.47, 0.2, 1), w); for (const s of [-1, 1]) b.at(M, tb(s * 0.7 - 0.05, 0, -0.18, s * 0.7 + 0.05, 0.42, 0.18, 1), ironM()); b.at(M, tb(-0.8, 0.6, -0.22, 0.8, 0.85, -0.18, 1), w); ao.blob(x, z, 0.9, 0.35); };
  bench(-6.9, -2.9, Math.PI / 2); bench(4.5, 4.7, 0);
  // palms + flowering trees
  palm(b, -6.6, -4.3, 6.8, 0.6, 1); palm(b, 7.7, -4.3, 7.4, -0.5, 2); palm(b, 6.0, 4.6, 5.8, 2.6, 3); palm(b, 17.3, 4.6, 6.2, 2.2, 4); palm(b, -4.2, 11.5, 7.2, 3.4, 5);
  lobeTree(b, -6.3, 3.9, 3.4, "blossom", 1); lobeTree(b, 16.9, -3.0, 3.6, "blossom", 2); lobeTree(b, 21.0, 9.5, 4.0, "orange", 3); lobeTree(b, 12.0, -8.5, 4.2, "olive", 4); lobeTree(b, 4.5, 14.5, 4.0, "olive", 5); lobeTree(b, -6.0, 15.0, 3.8, "olive", 6);
  for (const [x, z, h, s] of [[-9, 16, 8, 1], [7, 17, 7, 2], [-14, 13, 9, 3], [26, 18, 8, 4], [36, -4, 9, 5], [-24, -18, 9, 6], [12, -22, 8, 7], [30, -22, 9, 8]] as const) cypress(b, x, z, h, s);
  for (let i = 0; i < 24; i++) { const a = U(r, -2.4, 2.4) + Math.PI / 2, d = U(r, 45, 90); lobeTree(b, Math.cos(a) * d * 0.6, 12 + Math.sin(a) * d * 0.5, U(r, 3, 5), "olive", 20 + i); }
  // lamp posts + street lamp + string lights
  const lp1 = lampPost(b, root, -6.6, 4.4, 3.0, "lp1"); lampPractical(pr, root, lp1, [-6.6, 3.15, 4.4], { night: 5 }, 9); ao.blob(-6.6, 4.4, 0.3);
  const lp2 = lampPost(b, root, 2.2, 7.4, 3.0, "lp2"); lampPractical(pr, root, lp2, [2.2, 3.15, 7.4], { night: 5 }, 10); ao.blob(2.2, 7.4, 0.3);
  b.add(tb(8.1, 0, 2.7, 8.24, 5.0, 2.84, 1), woodM("#6e4628", "pole"));
  const s1 = stringLights(b, root, [-6.6, 6.3, -5.0], [-3.2, 5.6, 5.2], 0.7, 0.55, "a");
  const s2 = stringLights(b, root, [6.6, 6.3, -5.0], [3.4, 5.9, 5.2], 0.7, 0.55, "b");
  const s3 = stringLights(b, root, [-7.4, 5.2, 1.0], [8.17, 4.95, 2.77], 0.9, 0.55, "c");
  const strMats = [...s1.mats, ...s2.mats, ...s3.mats];
  pr.add(root, [s3.mid.x - 3.5, s3.mid.y - 0.5, s3.mid.z], "#ffc070", { night: 4 }, { dist: 9, glows: strMats.map((m) => [m, 4.5] as [THREE.Material, number]) });
  pr.add(root, [s3.mid.x + 3.0, s3.mid.y - 0.4, s3.mid.z], "#ffc070", { night: 4 }, { dist: 9 });
  // gate + town wall
  gate(b, ao, root);

  // ---- the yard
  yard(b, ao, root, pr);
  const basketsUp = makeBaskets(root);

  // ---- distant hills (fogged)
  const hillM = pm("hills", () => ({ color: "#a8a060" })), hill2 = pm("hills2", () => ({ color: "#c49a5a" }));
  for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU + U(r, -0.1, 0.1), d = U(r, 150, 240); b.add(sph(1, 18, 10), i % 2 ? hillM : hill2, T(Math.cos(a) * d, -8, Math.sin(a) * d, 0, 0, 0, [U(r, 40, 80), U(r, 18, 34), U(r, 30, 60)])); }

  b.build(root);
  ao.build(root);

  // ---- night sky: big moon + stars (visible only at night)
  const moonDir = dirAE(32, 17), moon = new THREE.Group(); moon.name = "moon";
  const md = new THREE.Sprite(new THREE.SpriteMaterial({ map: moonTex(), color: new THREE.Color("#f4f0d8").multiplyScalar(2.2), fog: false, depthWrite: false, transparent: true }));
  md.position.set(moonDir[0] * 600, moonDir[1] * 600, moonDir[2] * 600); md.scale.setScalar(2 * 600 * Math.tan(THREE.MathUtils.degToRad(3.6)));
  const mh = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color("#9ab4ff").multiplyScalar(0.7), fog: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending }));
  mh.position.copy(md.position); mh.scale.setScalar(md.scale.x * 4.5);
  moon.add(mh, md);
  const starPos: number[] = [];
  for (let i = 0; i < 500; i++) { const az = hash(i, 1) * TAU, el = Math.asin(0.08 + 0.92 * hash(i, 2)); starPos.push(Math.cos(az) * Math.cos(el) * 700, Math.sin(el) * 700, Math.sin(az) * Math.cos(el) * 700); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.Float32BufferAttribute(starPos, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: new THREE.Color("#fff6e0").multiplyScalar(1.6), size: 2.2, sizeAttenuation: false, fog: false, depthWrite: false }));
  moon.add(stars);
  root.add(noInk(moon));

  pr.attach(root);
  const petals = makePetals(root);
  const marks: Record<string, V3> = { ...G, shoe: [G.shoe[0], 0.1, G.shoe[2]], nbrPeek: [12.5, 0, -4.4] };
  const Mk = (n: string): V3 => marks[n] ?? G[n] ?? [0, 0, 0];
  const ctr = new THREE.Vector3();

  const update = (f: number, _t: number, shot: number) => {
    const light = lightOf(shot);
    setWindows(light);
    pr.update(light, f);
    moon.visible = light === "night";
    deskUp(f); boardUp(f); counterUp(f); stallUp(f, light); fountUp(f); laundryUp(f); basketsUp(f);
    if (light === "golden") { const c = camAt(shot, f, Mk); ctr.set(c.look[0] * 0.5 + c.pos[0] * 0.5, 0, c.look[2] * 0.5 + c.pos[2] * 0.5); }
    petals(f, light === "golden", ctr);
  };
  update(0, 0, 1);
  return { root, marks, update };
};
void clamp01; void sph; void torus; void rbox; void flat; void pg; void limpCobra; void brassM; void tileCob; void awningCob; void TILE; void pp;
