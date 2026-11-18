// CAMP (THE MEDIC WHO REFUSED A GUN): a 1942 army training camp, day and golden hour. Dusty parade ground at the origin,
// rows of cream clapboard barracks huts all round (so every camera direction has a background), a flagpole with a
// waving 48-star flag (mark flag), an open-front olive wall tent with the hearing table + three folding chairs (marks
// tent / desk / officer*), a bunting-dressed ceremony platform (mark stage, top y 0.5), an obstacle wall (mark wall),
// the camp gate with a readable sign, army trucks, a water tower, pines and distant hills.
import * as THREE from "three";
import { Batch, T, V, boxAt, cyl, sph, rbox, rod, flat, plane, mesh, lam, col, phong, printed, noInk, rng, U } from "./_interior_kit";
import { AO } from "./cobra_kit";
import { dirtCob, grassHD } from "../paint";
import { GRAY_MARKS } from "./_graybox";
import { FPS } from "../timing";
import { sidingTex, flagTex, buntingTex, boardTex, pine, oak, hills, truck, dabs } from "./doss_kit";
import { ctex } from "../paint";
import type { SetBuilder } from "../contract";

const G = GRAY_MARKS.camp;

/** a 1942 one-storey barracks hut, long axis along local x, centre (x,z), yaw ry. Floor on piers at 0.45. */
const hut = (b: Batch, ao: AO, x: number, z: number, len: number, ry: number, key: string, paint: string, door = true) => {
  const M = T(x, 0, z, ry), hw = 3.0, y0 = 0.45, wh = 2.6, rise = 1.5, ov = 0.35;
  const wall = lam("cpSiding" + key, { map: sidingTex(key, paint) }), gable = lam("cpGable" + key, { map: sidingTex(key + "g", paint, false) });
  for (const s of [-1, 1]) b.at(M, plane(len, wh, 2, wh), wall, T(0, y0 + wh / 2, s * hw, s > 0 ? 0 : Math.PI));
  for (const s of [-1, 1]) b.at(M, plane(hw * 2, wh, 2, wh), gable, T(s * len / 2, y0 + wh / 2, 0, s * Math.PI / 2));
  const tri = new THREE.Shape([new THREE.Vector2(-hw, 0), new THREE.Vector2(hw, 0), new THREE.Vector2(0, rise)]);
  for (const s of [-1, 1]) b.at(M, new THREE.ShapeGeometry(tri), lam("cpGableC" + key, { color: paint }), T(s * len / 2, y0 + wh, 0, s * Math.PI / 2));
  const th = Math.atan2(rise + 0.12, hw + ov), sw = Math.hypot(hw + ov, rise + 0.12);
  const roofM = lam("cpRoof", { map: ctex("cpTar", 512, 512, (g, r) => { g.fillStyle = "#58645c"; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 512; y += 64) { g.fillStyle = "rgba(30,36,34,0.5)"; g.fillRect(0, y, 512, 6); } dabs(g, r, 512, 512, "150,165,150", "30,36,32", 500, 30, 7); }) });
  for (const s of [-1, 1]) b.at(M, boxAt(-len / 2 - ov, -0.05, -sw / 2, len / 2 + ov, 0.05, sw / 2, 2), roofM, T(0, y0 + wh + rise / 2 - 0.06, s * (hw + ov) / 2, 0, s * th));
  b.at(M, boxAt(-len / 2 - ov, y0 + wh + rise - 0.04, -0.12, len / 2 + ov, y0 + wh + rise + 0.08, 0.12), col("#3e4844"));
  const trim = col("#f6f1e4"), pier = lam("cpPier", { color: "#a8a090" });
  for (const s of [-1, 1]) b.at(M, boxAt(-len / 2, y0 - 0.12, s * hw - 0.06, len / 2, y0, s * hw + 0.06), col("#6a5a48"));
  for (const s of [-1, 1]) for (const sx of [-1, 1]) b.at(M, boxAt(sx * len / 2 - 0.08, y0, s * hw - 0.08, sx * len / 2 + 0.08, y0 + wh, s * hw + 0.08), trim);
  for (let px = -len / 2 + 0.4; px <= len / 2 - 0.3; px += 2) for (const s of [-1, 0, 1]) b.at(M, boxAt(px - 0.15, 0, s * (hw - 0.2) - 0.15, px + 0.15, y0 - 0.1, s * (hw - 0.2) + 0.15), pier);
  b.at(M, boxAt(-len / 2 + 0.1, 0, -hw + 0.1, len / 2 - 0.1, y0 - 0.12, hw - 0.1), col("#2e2620"));
  if (door) { // door + steps + little porch roof on the +z long side
    b.at(M, boxAt(-0.5, y0, hw + 0.01, 0.5, y0 + 2.1, hw + 0.05), lam("cpDoor", { color: "#3f5a3e" }));
    b.at(M, boxAt(-0.6, y0 + 2.1, hw, 0.6, y0 + 2.2, hw + 0.08), trim);
    for (let k = 0; k < 3; k++) b.at(M, boxAt(-0.7, 0, hw + 0.05 + k * 0.28, 0.7, y0 - k * 0.15, hw + 0.33 + k * 0.28), lam("cpStep", { color: "#8a7458" }));
    b.at(M, boxAt(-0.9, y0 + 2.35, hw, 0.9, y0 + 2.43, hw + 0.9), roofM, T(0, 0, 0, 0, 0.25));
  }
  b.at(M, cyl(0.09, 0.09, 1.0, 8), col("#2a2a2a"), T(len * 0.3, y0 + wh + rise * 0.5, -0.8)); // stovepipe
  const c = Math.cos(ry), s2 = Math.sin(ry);
  ao.blob(x, z, Math.abs(c) * (len / 2 + 0.6) + Math.abs(s2) * 3.6, Math.abs(s2) * (len / 2 + 0.6) + Math.abs(c) * 3.6);
};

export const build: SetBuilder = () => {
  const root = new THREE.Group(); root.name = "set_camp";
  const b = new Batch(), ao = new AO(), r = rng(1942);
  // ---- ground: dusty parade ground on a big grass field
  const dirt = lam("cpDirt", { map: dirtCob(), color: "#f2dcc0" });
  const pad = new THREE.CircleGeometry(34, 64).rotateX(-Math.PI / 2).scale(1, 1, 0.8);
  { const p = pad.getAttribute("position"), uv = pad.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 6, p.getZ(i) / 6); }
  b.add(pad, dirt);
  const grassM = lam("cpGrass", { map: grassHD(), color: "#c8d0a0" });
  b.add(flat(600, 600, 10), grassM, T(0, -0.03, 0));
  // worn darker drill path + whitewashed edge stones round the parade ground
  for (let i = 0; i < 44; i++) { const a = (i / 44) * Math.PI * 2; b.add(rbox(0.32, 0.16, 0.22, 0.06), col("#f2eee4"), T(Math.cos(a) * 15, 0.05, Math.sin(a) * 11, -a)); }
  // ---- barracks huts all around
  const P1 = "#ece3cc", P2 = "#e4dcc4";
  for (const [x, z, len, ry, k] of [[-14, -15, 16, 0, "a"], [4, -16, 16, 0, "b"], [21, -14, 14, 0.2, "a"], [-12, 15, 16, Math.PI, "b"], [7, 16, 16, Math.PI, "a"], [-24, 1, 16, Math.PI / 2, "b"], [24, 4, 14, -Math.PI / 2, "a"], [-26, -20, 14, 0.4, "a"], [-3, -28, 18, 0, "b"], [20, 24, 14, Math.PI + 0.3, "b"]] as [number, number, number, number, string][])
    hut(b, ao, x, z, len, ry, k, k === "a" ? P1 : P2);
  // ---- flagpole + 48-star flag (waves in update)
  const [fx, , fz] = G.flag;
  b.add(cyl(0.05, 0.1, 10, 12), phong("cpPole", { color: "#f4f2ea", specular: "#ffffff", shininess: 40 }), T(fx, 0, fz));
  b.add(sph(0.14, 12, 10), phong("cpBall", { color: "#d8a83a", specular: "#fff0b0", shininess: 80 }), T(fx, 10.1, fz));
  b.add(cyl(0.7, 0.8, 0.25, 20), col("#c8c2b4"), T(fx, 0, fz));
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; b.add(sph(0.14, 8, 6), col("#f4f0e6"), T(fx + Math.cos(a) * 1.4, 0.05, fz + Math.sin(a) * 1.4, 0, 0, 0, [1, 0.6, 1])); }
  const FW = 2.6, FH = 1.37, flagGeo = new THREE.PlaneGeometry(FW, FH, 24, 8).translate(FW / 2, 0, 0);
  const flagBase = (flagGeo.getAttribute("position").array as Float32Array).slice();
  const flag = new THREE.Mesh(flagGeo, printed("cpFlag", flagTex(), 0.18, THREE.DoubleSide)); flag.position.set(fx + 0.08, 9.9 - FH / 2, fz); flag.castShadow = true; root.add(flag);
  // ---- command tent (open front at z = -3.0), hearing table + three chairs
  const tx0 = 1.0, tx1 = 5.4, tz0 = -5.7, tz1 = -3.0, eave = 2.35, ridge = 3.45, tzm = (tz0 + tz1) / 2;
  const canvasM = lam("cpCanvas", { map: ctex("cpCanvasT", 512, 512, (g, rr) => { g.fillStyle = "#8f8a5c"; g.fillRect(0, 0, 512, 512); for (let x = 0; x < 512; x += 128) { g.fillStyle = "rgba(60,56,30,0.35)"; g.fillRect(x, 0, 5, 512); } dabs(g, rr, 512, 512, "200,195,140", "60,56,32", 400, 30, 7); }), side: THREE.DoubleSide });
  b.add(boxAt(tx0, 0, tz0, tx1, eave, tz0 + 0.03, 1.5), canvasM);
  for (const x of [tx0, tx1]) b.add(boxAt(x - 0.015, 0, tz0, x + 0.015, eave, tz1, 1.5), canvasM);
  const triT = new THREE.Shape([new THREE.Vector2(tz0, 0), new THREE.Vector2(tz1, 0), new THREE.Vector2(tzm, ridge - eave)]);
  for (const x of [tx0, tx1]) b.add(new THREE.ShapeGeometry(triT), canvasM, T(x, eave, 0, -Math.PI / 2));
  const th = Math.atan2(ridge - eave, (tz1 - tz0) / 2), sw = Math.hypot(ridge - eave, (tz1 - tz0) / 2) + 0.25;
  for (const s of [-1, 1]) b.add(boxAt(tx0 - 0.2, -0.02, -sw / 2, tx1 + 0.2, 0.02, sw / 2, 1.5), canvasM, T(0, (eave + ridge) / 2 - 0.05, tzm + s * (tz1 - tz0) / 4 + s * 0.08, 0, s * th));
  const poleM = lam("cpTentPole", { color: "#6a5034" });
  for (const x of [tx0, (tx0 + tx1) / 2, tx1]) b.add(cyl(0.04, 0.04, eave, 6), poleM, T(x, 0, tz1));
  for (const x of [tx0 + 0.1, tx1 - 0.1]) b.add(cyl(0.045, 0.045, ridge, 6), poleM, T(x, 0, tzm));
  b.add(cyl(0.14, 0.14, tx1 - tx0, 10), lam("cpRoll", { color: "#7f7a4e" }), T(tx0, eave - 0.1, tz1 + 0.05, 0, 0, -Math.PI / 2)); // rolled-up front flap
  b.add(boxAt(tx0, 0.005, tz0, tx1, 0.03, tz1), lam("cpTentFloor", { color: "#7a6a4c" }));
  // HEADQUARTERS sign over the open front
  b.add(plane(2.0, 0.5), printed("cpHQ", boardTex("hq", [["HEADQUARTERS", 150]], "#f1e9d6", "#2a2a30", 1024, 256), 0.3), T((tx0 + tx1) / 2, eave + 0.32, tz1 + 0.17, 0, -0.1));
  // hearing table with an OD cloth, papers, field phone, pitcher
  const [dx, dy, dz] = G.desk;
  b.add(boxAt(dx - 1.15, dy - 0.04, dz - 0.42, dx + 1.15, dy, dz + 0.42), lam("cpTable", { color: "#7a5636" }));
  b.add(boxAt(dx - 1.17, 0.3, dz + 0.42, dx + 1.17, dy, dz + 0.45), lam("cpCloth", { color: "#4d5a36" }));
  for (const sx of [-1.05, 1.05]) for (const sz of [-0.35, 0.35]) b.add(boxAt(dx + sx - 0.03, 0, dz + sz - 0.03, dx + sx + 0.03, dy - 0.04, dz + sz + 0.03), lam("cpTable", { color: "#7a5636" }));
  const paper = col("#f4efe0");
  for (let i = 0; i < 5; i++) b.add(boxAt(-0.15, 0, -0.11, 0.15, 0.006, 0.11), paper, T(dx - 0.8 + i * 0.4, dy + 0.002 + (i % 2) * 0.006, dz + U(r, -0.1, 0.15), U(r, -0.4, 0.4)));
  b.add(boxAt(-0.16, 0, -0.12, 0.16, 0.03, 0.12), lam("cpFolder", { color: "#c8a868" }), T(dx, dy, dz + 0.05, 0.1));
  b.add(boxAt(-0.12, 0, -0.09, 0.12, 0.14, 0.09), lam("cpPhone", { color: "#3a3a2a" }), T(dx + 0.85, dy, dz - 0.15));
  b.add(cyl(0.05, 0.06, 0.2, 12), phong("cpPitcher", { color: "#d8dcd8", specular: "#ffffff", shininess: 70 }), T(dx - 0.85, dy, dz - 0.2));
  // three folding chairs behind the officers
  const chairM = lam("cpChair", { color: "#6a4a2c" });
  for (const o of [G.officer0, G.officer1, G.officer2]) {
    const cx = o[0], cz = o[2] - 0.5;
    b.add(boxAt(cx - 0.22, 0.44, cz - 0.2, cx + 0.22, 0.48, cz + 0.2), chairM);
    for (const sx of [-0.2, 0.2]) { b.add(boxAt(cx + sx - 0.02, 0, cz - 0.2, cx + sx + 0.02, 0.92, cz - 0.16), chairM); b.add(boxAt(cx + sx - 0.02, 0, cz + 0.16, cx + sx + 0.02, 0.46, cz + 0.2), chairM); }
    b.add(boxAt(cx - 0.22, 0.65, cz - 0.21, cx + 0.22, 0.9, cz - 0.17), chairM);
  }
  // back wall: a flag and a map board
  b.add(plane(1.6, 0.84), printed("cpFlagS", flagTex(), 0.2), T(dx - 0.9, 1.65, tz0 + 0.05));
  b.add(plane(1.3, 0.9), printed("cpMap", boardTex("map", [["TRAINING AREA", 70], ["RANGE  -  DRILL  -  MEDICAL", 44, "#24346a"]], "#e8dcb8", "#3a3a30", 1024, 700, "#5a4a30"), 0.25), T(dx + 1.0, 1.6, tz0 + 0.05));
  ao.blob((tx0 + tx1) / 2, tzm, 2.6, 1.7);
  // ---- ceremony platform (top y 0.5) with bunting + flag posts
  const [sx0, sy, sz0] = G.stage, SX0 = sx0 - 1.5, SX1 = sx0 + 1.5, SZ0 = sz0 - 1.0, SZ1 = sz0 + 1.0;
  b.add(boxAt(SX0, 0, SZ0, SX1, sy, SZ1, 1.2), lam("cpStage", { map: ctex("cpStageT", 512, 512, (g, rr) => { g.fillStyle = "#9a7448"; g.fillRect(0, 0, 512, 512); for (let x = 0; x < 512; x += 64) { g.fillStyle = "rgba(50,32,18,0.6)"; g.fillRect(x, 0, 4, 512); } dabs(g, rr, 512, 512, "220,180,130", "70,45,25", 400, 40, 6); }) }));
  const bunt = lam("cpBunting", { map: buntingTex(), alphaTest: 0.5, side: THREE.DoubleSide });
  b.add(plane(3.0, 0.75), bunt, T(sx0, sy - 0.37, SZ1 + 0.01));
  for (const s of [-1, 1]) b.add(plane(2.0, 0.5), bunt, T(sx0 + s * 1.51, sy - 0.25, sz0, s * Math.PI / 2));
  for (let k = 0; k < 2; k++) b.add(boxAt(SX1, 0, sz0 - 0.5, SX1 + 0.35, sy - 0.17 - k * 0.17, sz0 + 0.5), lam("cpStep", { color: "#8a7458" }), T(k * 0.35, 0, 0));
  for (const x of [SX0 + 0.1, SX1 - 0.1]) { b.add(cyl(0.04, 0.04, 2.6, 8), col("#f4f2ea"), T(x, sy, SZ0 + 0.1)); b.add(sph(0.07, 8, 6), phong("cpBall", { color: "#d8a83a", specular: "#fff0b0", shininess: 80 }), T(x, sy + 2.65, SZ0 + 0.1)); b.add(plane(0.9, 0.48), printed("cpFlagS", flagTex(), 0.2, THREE.DoubleSide), T(x + (x < sx0 ? 0.47 : -0.47), sy + 2.3, SZ0 + 0.1)); }
  b.add(plane(2.6, 0.5), bunt, T(sx0, sy + 2.1, SZ0 + 0.1));
  ao.blob(sx0, sz0, 1.9, 1.3);
  // ---- obstacle wall (mark wall) + log hurdles + a rope frame
  const [wx, , wz] = G.wall;
  const plankM = lam("cpPlank", { map: ctex("cpPlankT", 512, 512, (g, rr) => { g.fillStyle = "#8a6440"; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 512; y += 64) { g.fillStyle = "rgba(40,24,12,0.7)"; g.fillRect(0, y, 512, 5); } dabs(g, rr, 512, 512, "210,170,120", "60,38,20", 500, 40, 6); }) });
  b.add(boxAt(wx - 0.1, 0, wz - 1.6, wx + 0.1, 2.5, wz + 1.6, 1.2), plankM);
  for (const s of [-1.5, 0, 1.5]) b.add(rod(V(wx + 0.1, 2.3, wz + s), V(wx + 1.6, 0, wz + s), 0.07), lam("cpLog", { color: "#6a4a30" }));
  b.add(cyl(0.025, 0.025, 2.3, 6), lam("cpRope", { color: "#c8a870" }), T(wx - 0.13, 0.2, wz));
  for (const [hx, hz] of [[9.5, 0.5], [12.0, 2.0], [14.5, 0.8]]) { for (const s of [-1, 1]) b.add(cyl(0.08, 0.08, 1.0, 8), lam("cpLog", { color: "#6a4a30" }), T(hx, 0, hz + s * 1.2)); b.add(rod(V(hx, 0.9, hz - 1.4), V(hx, 0.9, hz + 1.4), 0.12, 10), lam("cpLogL", { color: "#8a6440" })); }
  ao.blob(wx + 0.5, wz, 1.2, 1.8);
  // ---- camp gate with a big readable sign + sentry box
  const gx = -11, gz = -7, gry = Math.atan2(-gx, -gz), GM = T(gx, 0, gz, gry), logM = lam("cpLog", { color: "#6a4a30" });
  for (const s of [-1, 1]) b.at(GM, cyl(0.16, 0.18, 4.6, 10), logM, T(s * 2.6, 0, 0));
  b.at(GM, boxAt(-3.0, 3.8, -0.1, 3.0, 4.1, 0.1), logM);
  b.at(GM, plane(4.6, 1.15), printed("cpGate", boardTex("gate", [["FORT JACKSON", 140], ["U.S. ARMY  TRAINING CENTER", 62, "#24346a"]], "#f1e9d6", "#2a2a30", 1024, 256), 0.32), T(0, 3.15, 0.12));
  b.at(GM, boxAt(3.2, 0, -0.7, 4.4, 2.4, 0.5), lam("cpSentry", { color: "#e4dcc4" })); b.at(GM, boxAt(3.1, 2.4, -0.8, 4.5, 2.55, 0.6), col("#4a564e"));
  // ---- trucks, water tower, telephone poles, crates
  truck(b, -9, 6, 0.5); truck(b, -12, 9.5, 0.3); truck(b, 13, -7, -2.6);
  const tw = [17, -25] as const;
  for (const sx of [-1.4, 1.4]) for (const sz of [-1.4, 1.4]) b.add(rod(V(tw[0] + sx * 1.3, 0, tw[1] + sz * 1.3), V(tw[0] + sx, 10, tw[1] + sz), 0.12), logM);
  b.add(cyl(2.1, 2.1, 3.0, 20), lam("cpTank", { color: "#9a7a58" }), T(tw[0], 10, tw[1])); b.add(new THREE.ConeGeometry(2.3, 1.0, 20).translate(0, 0.5, 0), col("#4a564e"), T(tw[0], 13, tw[1]));
  for (let i = 0; i < 6; i++) { const px = -30 + i * 12, pz = -9 - i * 0.3; b.add(cyl(0.1, 0.12, 7, 6), logM, T(px, 0, pz)); b.add(boxAt(px - 0.8, 6.5, pz - 0.05, px + 0.8, 6.6, pz + 0.05), logM); }
  for (const [cx, cz] of [[5.8, -2.4], [6.3, -2.9], [-6.5, 3.5]]) b.add(rbox(0.7, 0.55, 0.5, 0.03), lam("cpCrate", { color: "#7a6a40" }), T(cx, 0.275, cz, U(r, -0.4, 0.4)));
  // ---- trees + hills
  for (let i = 0; i < 70; i++) { const a = (i / 70) * Math.PI * 2 + U(r, 0, 0.08), d = U(r, 36, 70); pine(b, Math.cos(a) * d, Math.sin(a) * d, U(r, 9, 16), i); }
  for (let i = 0; i < 12; i++) { const a = U(r, 0, Math.PI * 2), d = U(r, 26, 40); oak(b, Math.cos(a) * d, Math.sin(a) * d, U(r, 5, 8), i); }
  hills(b, 26, 150, 260, 7, ["#7d9a6a", "#8aa478", "#6f8a66", "#94a882"], 14, 40);
  b.build(root);
  ao.build(root);
  noInk(flag);

  const update = (f: number) => {
    const t = f / FPS, p = flagGeo.getAttribute("position") as THREE.BufferAttribute, a = p.array as Float32Array;
    for (let i = 0; i < p.count; i++) {
      const x = flagBase[i * 3], y = flagBase[i * 3 + 1], u = x / FW;
      a[i * 3 + 2] = u * (0.16 * Math.sin(x * 2.4 - t * 6.0 + y * 0.6) + 0.06 * Math.sin(x * 5.1 - t * 9.3));
      a[i * 3 + 1] = y - u * u * 0.08;
    }
    p.needsUpdate = true; flagGeo.computeVertexNormals();
  };
  update(0);
  void mesh; void sph;
  return { root, marks: { ...G }, update };
};
