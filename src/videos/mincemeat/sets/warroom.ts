// WARROOM (shots 4, 19): Allied map room. Room 7 x 7 x 3.4 m (x -3.5..3.5, z -3.5..3.5).
//  - big map table (3.2 x 1.6 m painted Mediterranean, north = -z) with pins, flags, ship blocks, dividers, ruler
//    and a long pointer stick ("pointer", origin = its tip)
//  - big wall map on the back wall (3.6 x 1.8 m) with a bold red arrow to GREECE ("greeceArrow", grows in shot 19)
//  - lectern in front of the wall map holding the TOP SECRET envelope ("envelope", opens in shot 19)
//  - two green industrial pendants, clocks LONDON / ALGIERS / CAIRO, blackboard, radio set, phones, chairs, ladder
//
// MARKS
//  table (map centre), sicily / greece / spain / italy / sardinia (on the table map), wallSicily / wallGreece
//  (on the wall map), envelope (lectern top), pointerTip (resting), lampA / lampB (pendants), keyLight/keyTarget
//  cam4Pos / cam4Look / cam4Up  (overhead, screen up = north = -z)   cam19Pos / cam19Look   camWPos / camWLook (wide)
// ANIMATION (update): shot 4: pointer taps SICILY (3 taps from t 0.4 s); shot 19: envelope opens t 0..1 s, arrow
//  grows t 0.6..1.6 s; arrow hidden in other shots. Overrides: root.userData.arrow = 0..1, root.userData.envOpen = 0..1,
//  root.userData.manual = true leaves the pointer alone. root.userData.props: pointer, greeceArrow, envelope
import * as THREE from "three";
import type { SetBuilder, V3 } from "../contract";
import {
  Batch, T, V, box, boxAt, rbox, plane, flat, cyl, sph, lathe, torus, rod, lam, col, phong, brass, chrome, printed, glowMat,
  woodTex, panelTex, plasterTex, labelTex, clockTex, ptex, paperBase, text, FONT, room, pendantLamp, lightPool, chair,
  telephone, cupSaucer, papers, filingCabinet, medMapTex, mapFlatPos, mapWallPos, pushPin, makeEnvelope, docTex, WOOD,
  setPracticals, mesh, grp, wallClock, blotch, U, rng, windowUnit, viewTex,
} from "./_interior_kit";

const W = 7, D = 7, H = 3.4;
const MAP_C: V3 = [0, 0.905, 0.3], MW = 3.2, MH = 1.6;
const WALL_C: V3 = [0, 1.9, -3.47], WW = 3.6, WH = 1.8;
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export const build: SetBuilder = () => {
  const root = new THREE.Group(); root.name = "set_warroom";
  const dark = WOOD.dark(), oak = WOOD.oak();
  room(root, {
    w: W, d: D, h: H,
    floor: lam("warFloor", { map: woodTex("warFloor", "#9a6a3e", { planks: 128 }) }), floorTile: 1.6,
    wall: lam("warWall", { map: plasterTex("war", "#5f7f66") }), wallTile: [2.5, 2.5],
    dado: { mat: lam("warPanel", { map: panelTex("war", "#7a4c2c", 1.1, [[0.1, 0.85]]) }), h: 1.1, tile: [1, 1.1] },
    ceiling: lam("warCeil", { map: plasterTex("warC", "#e2dccb", 0.6) }), skirting: dark, rail: dark, cornice: col("#e8e0cc"),
  });
  const b = new Batch();
  // ---------------- map table
  const [cx, cy, cz] = MAP_C;
  b.add(boxAt(cx - MW / 2 - 0.16, cy - 0.09, cz - MH / 2 - 0.16, cx + MW / 2 + 0.16, cy - 0.004, cz + MH / 2 + 0.16, 0.8), dark);
  b.add(boxAt(cx - MW / 2 - 0.16, cy - 0.004, cz - MH / 2 - 0.16, cx + MW / 2 + 0.16, cy + 0.02, cz - MH / 2, 0.8), oak);
  b.add(boxAt(cx - MW / 2 - 0.16, cy - 0.004, cz + MH / 2, cx + MW / 2 + 0.16, cy + 0.02, cz + MH / 2 + 0.16, 0.8), oak);
  b.add(boxAt(cx - MW / 2 - 0.16, cy - 0.004, cz - MH / 2, cx - MW / 2, cy + 0.02, cz + MH / 2, 0.8), oak);
  b.add(boxAt(cx + MW / 2, cy - 0.004, cz - MH / 2, cx + MW / 2 + 0.16, cy + 0.02, cz + MH / 2, 0.8), oak);
  b.add(flat(MW, MH), printed("tableMap", medMapTex("table"), 0.32), T(cx, cy - 0.003, cz));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(boxAt(cx + sx * (MW / 2 - 0.05) - 0.06, 0, cz + sz * (MH / 2 - 0.05) - 0.06, cx + sx * (MW / 2 - 0.05) + 0.06, cy - 0.09, cz + sz * (MH / 2 - 0.05) + 0.06, 0.8), dark);
  b.add(boxAt(cx - MW / 2 + 0.1, 0.12, cz - 0.04, cx + MW / 2 - 0.1, 0.2, cz + 0.04, 0.8), dark); // stretcher
  const P = (lo: number, la: number) => mapFlatPos(lo, la, [cx, cy - 0.003, cz], MW, MH);
  // flags on pins, ship / army blocks
  const flagT = (c: string) => lam("pinFlag" + c, { color: c, side: THREE.DoubleSide });
  const pinFlag = (lo: number, la: number, c: string) => {
    const [x, y, z] = P(lo, la);
    b.add(cyl(0.003, 0.003, 0.09, 6), chrome(), T(x, y, z));
    b.add(plane(0.05, 0.032), flagT(c), T(x + 0.025, y + 0.075, z, 0.3));
    b.add(sph(0.006, 8, 6), brass(), T(x, y + 0.092, z));
  };
  for (const [lo, la, c] of [[-5.35, 36.1, "#1f3d8a"], [3, 36.7, "#1f3d8a"], [10.2, 36.8, "#1f3d8a"], [14.4, 35.9, "#1f3d8a"], [29.9, 31.2, "#1f3d8a"], [12.5, 41.9, "#6b6b6b"], [23.7, 38, "#6b6b6b"], [15.1, 37.5, "#6b6b6b"]] as const) pinFlag(lo, la, c);
  const block = (lo: number, la: number, c: string, ship: boolean, ry: number) => {
    const [x, y, z] = P(lo, la);
    if (ship) { b.add(rbox(0.09, 0.022, 0.03, 0.008, 2), phong("blk" + c, { color: c, specular: "#fff", shininess: 40 }), T(x, y + 0.011, z, ry)); b.add(box(0.025, 0.018, 0.016), phong("blk" + c, { color: c, specular: "#fff", shininess: 40 }), T(x, y + 0.03, z, ry)); }
    else b.add(rbox(0.05, 0.035, 0.05, 0.006, 2), phong("blk" + c, { color: c, specular: "#fff", shininess: 40 }), T(x, y + 0.0175, z, ry));
  };
  for (const [lo, la, c, s, ry] of [[6, 37.8, "#2c4f8a", 1, 0.3], [8, 36.4, "#2c4f8a", 1, -0.1], [11.6, 35.6, "#2c4f8a", 1, 0.5], [18.8, 33.6, "#2c4f8a", 1, 0], [21, 35.4, "#2c4f8a", 1, 0.8], [9.6, 34.2, "#b84a2a", 0, 0], [7.5, 33.5, "#b84a2a", 0, 0], [13.6, 37.4, "#5c5c5c", 0, 0], [22.4, 39.2, "#5c5c5c", 0, 0], [-3.7, 40.4, "#c9b26a", 0, 0]] as const) block(lo, la, c, !!s, ry);
  // dividers, ruler, magnifier, papers, cups on the table rim area
  const [rx, , rz] = P(31, 32.4);
  b.add(box(0.5, 0.004, 0.04), WOOD.pine(), T(rx, cy + 0.002, rz, 0.4));
  for (let k = 0; k < 10; k++) b.add(box(0.002, 0.0045, 0.012), col("#2a2a2a"), T(rx + Math.cos(0.4) * (k * 0.05 - 0.225), cy + 0.0025, rz - Math.sin(0.4) * (k * 0.05 - 0.225) - 0.01, 0.4));
  const [dvx, , dvz] = P(1, 33.5);
  b.add(rod(V(dvx, cy + 0.07, dvz), V(dvx - 0.07, cy, dvz + 0.04), 0.004), brass());
  b.add(rod(V(dvx, cy + 0.07, dvz), V(dvx + 0.06, cy, dvz + 0.05), 0.004), brass());
  b.add(sph(0.01), brass(), T(dvx, cy + 0.072, dvz));
  papers(b, T(cx + MW / 2 + 0.05, cy + 0.02, cz + 0.55, 0.3), 0.21, 0.297, 3, [printed("warDoc", docTex("warDoc", { head: "SIGNAL", sub: "MOST SECRET", lines: 14 }), 0.25)], 5);
  cupSaucer(b, T(cx - MW / 2 - 0.08, cy + 0.02, cz + 0.62));
  // ---------------- wall map + arrow
  b.add(boxAt(WALL_C[0] - WW / 2 - 0.08, WALL_C[1] - WH / 2 - 0.08, -3.5, WALL_C[0] + WW / 2 + 0.08, WALL_C[1] + WH / 2 + 0.08, -3.475), dark);
  b.add(plane(WW, WH), printed("wallMap", medMapTex("allied"), 0.3), T(WALL_C[0], WALL_C[1], WALL_C[2] + 0.004));
  const WP = (lo: number, la: number) => mapWallPos(lo, la, [WALL_C[0], WALL_C[1], WALL_C[2] + 0.005], WW, WH);
  for (const [lo, la, c] of [[14, 37.5, "#2a5"], [-5.35, 36.1, "#24a"], [10.2, 36.8, "#24a"], [29.9, 31.2, "#24a"], [12.5, 41.9, "#d22"]] as const) pushPin(b, T(...WP(lo, la)), c);
  for (const [x, y] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) pushPin(b, T(WALL_C[0] + x * (WW / 2 - 0.04), WALL_C[1] + y * (WH / 2 - 0.04), WALL_C[2] + 0.005), "#c8a040");
  // lectern for the envelope
  const LZ = -2.55;
  b.add(boxAt(-0.3, 0, LZ - 0.25, 0.3, 0.06, LZ + 0.25, 0.8), dark);
  b.add(boxAt(-0.06, 0.06, LZ - 0.06, 0.06, 1.0, LZ + 0.06, 0.8), dark);
  b.add(box(0.5, 0.03, 0.38), oak, T(0, 1.03, LZ, 0, 0.18));
  b.add(box(0.5, 0.025, 0.02), oak, T(0, 1.0, LZ + 0.18, 0, 0.18));
  // ---------------- room dressing
  const blackboard = ptex("blackboard", 1536, 1024, (g, r) => {
    g.fillStyle = "#26382f"; g.fillRect(0, 0, 1536, 1024);
    for (let i = 0; i < 20; i++) blotch(g, U(r, 0, 1536), U(r, 0, 1024), U(r, 100, 300), 1.6, "220,230,220", 0.06);
    const chalk = "rgba(240,240,230,0.9)";
    text(g, "OPERATION HUSKY", 768, 140, 120, FONT.hand, chalk, "center", 1400);
    g.strokeStyle = chalk; g.lineWidth = 6; g.beginPath(); g.moveTo(240, 220); g.lineTo(1300, 220); g.stroke();
    text(g, "Target:  SICILY", 140, 360, 100, FONT.hand, chalk, "left", 1300);
    text(g, "Date:  JULY  ?", 140, 500, 100, FONT.hand, chalk, "left", 1300);
    text(g, "Problem: Hitler KNOWS", 140, 640, 90, FONT.hand, "rgba(255,200,200,0.9)", "left", 1300);
    text(g, "-> need a TRICK", 140, 790, 90, FONT.hand, chalk, "left", 1300);
    g.strokeStyle = chalk; g.lineWidth = 8; g.beginPath(); g.ellipse(1250, 760, 160, 90, 0, 0, Math.PI * 2); g.stroke();
    text(g, "?", 1250, 760, 120, FONT.hand, chalk, "center", 200);
  });
  b.add(boxAt(-3.5, 1.0, -1.5, -3.46, 2.3, 0.5), dark);
  b.add(plane(1.9, 1.2), printed("blackboard", blackboard, 0.3), T(-3.455, 1.65, -0.5, Math.PI / 2));
  b.add(boxAt(-3.46, 0.98, -1.45, -3.36, 1.02, 0.45), dark);
  // radio set + phones on a side desk (right wall)
  const SD = T(3.1, 0, -1.6, -Math.PI / 2);
  b.at(SD, boxAt(-0.9, 0.72, -0.35, 0.9, 0.76, 0.35, 0.8), oak);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.at(SD, boxAt(sx * 0.85 - 0.03, 0, sz * 0.3 - 0.03, sx * 0.85 + 0.03, 0.72, sz * 0.3 + 0.03, 0.8), oak);
  b.at(SD, rbox(0.6, 0.4, 0.35, 0.02, 2), phong("radio", { color: "#4a5544", specular: "#d0e0c0", shininess: 30 }), T(-0.4, 0.96, -0.05));
  for (let k = 0; k < 4; k++) b.at(SD, cyl(0.035, 0.035, 0.03, 16).rotateX(Math.PI / 2), col("#1d1d1d"), T(-0.6 + k * 0.13, 0.86, 0.13));
  for (let k = 0; k < 2; k++) b.at(SD, new THREE.CircleGeometry(0.05, 24), glowMat("#ffcf6a", 2.2), T(-0.52 + k * 0.24, 1.06, 0.126));
  telephone(b, SD.clone().multiply(T(0.2, 0.76, 0.05)));
  telephone(b, SD.clone().multiply(T(0.55, 0.76, -0.05, 0.4)), "#2b2b2b");
  // filing cabinets (left back)
  const grey = phong("warCab", { color: "#6c7468", specular: "#e0e8d8", shininess: 30 });
  for (let k = 0; k < 2; k++) filingCabinet(b, T(-2.9 + k * 0.52, 0, -3.15), 0.48, 1.3, 0.6, grey, 4);
  // ladder leaning by the wall map
  for (const s of [-1, 1]) b.add(rod(V(2.35 + s * 0.2, 0, -2.95), V(2.35 + s * 0.2, 2.6, -3.38), 0.025), WOOD.pine());
  for (let k = 0; k < 8; k++) { const t = (k + 0.5) / 8; b.add(rod(V(2.15, t * 2.6, -2.95 - t * 0.43), V(2.55, t * 2.6, -2.95 - t * 0.43), 0.018), WOOD.pine()); }
  // chairs around the table
  for (const [x, z, ry] of [[-1.2, 1.55, Math.PI], [0.4, 1.6, Math.PI + 0.2], [1.9, -0.9, 0.3], [-2.0, 0.4, Math.PI / 2]] as const) chair(b, T(x, 0, z, ry), oak);
  // window (left wall back) - daylight
  windowUnit(b, root, T(-3.49, 1.2, 1.9, Math.PI / 2), 1.0, 1.5, viewTex("london"), col("#e8e0cc"), { blinds: 0.4, glowK: 1.2 });
  b.build(root);
  // clocks
  ([["LONDON", 11, 0, -1.2], ["ALGIERS", 12, 0, -0.5], ["CAIRO", 13, 0, 0.2]] as const).forEach(([lbl, h, m, z]) => {
    wallClock(root, T(3.49, 2.55, z, -Math.PI / 2), 0.2, clockTex("war" + lbl, h, m, { label: lbl }), dark);
  });
  // pendants
  for (const x of [-1.35, 1.35]) {
    pendantLamp(root, x, 2.15, cz, H, { shade: "#2f6b4a", inner: "#fff4d8", glow: "#ffe2a8", kind: "green", size: 1.3, cone: 1.0, coneLen: 1.2 });
    lightPool(root, [x, cy + 0.025, cz], 0.9, "#ffe0a0", 0.18);
  }
  // ---------------- animatable props
  // pointer: origin at the tip, stick rising up and back to the +x/+z side
  const pointer = grp("pointer"); root.add(pointer);
  const tip = P(14.0, 37.6);
  pointer.position.set(tip[0], tip[1] + 0.01, tip[2]);
  const pdir = V(0.75, 0.55, 0.5).normalize();
  pointer.add(mesh(rod(V(0, 0, 0), pdir.clone().multiplyScalar(1.2), 0.008, 10), WOOD.pine()));
  pointer.add(mesh(rod(V(0, 0, 0), pdir.clone().multiplyScalar(0.06), 0.0085, 10), col("#1d1d1d")));
  pointer.add(mesh(sph(0.009, 10, 8), col("#1d1d1d")));
  // arrow to GREECE on the wall map (ribbon + head, drawRange grows it)
  const arrow = greeceArrow(WP);
  root.add(arrow.mesh);
  // envelope on the lectern
  const env = makeEnvelope();
  env.position.set(0, 1.05, LZ + 0.01); env.rotation.set(0.18, 0.05, 0, "YXZ");
  root.add(env);
  root.userData.props = { pointer, greeceArrow: arrow.mesh, envelope: env };
  setPracticals(root, [
    { name: "pendantA", pos: [-1.35, 2.15, cz], color: "#ffe2a8", power: 1, kind: "pendant" },
    { name: "pendantB", pos: [1.35, 2.15, cz], color: "#ffe2a8", power: 1, kind: "pendant" },
  ]);
  const sic = P(14.0, 37.6), gre = P(22.2, 39.3);
  const midX = (sic[0] + gre[0]) / 2 - 0.05;
  const marks: Record<string, V3> = {
    table: MAP_C, sicily: sic, greece: gre, spain: P(-4, 40.2), italy: P(13.2, 42.9), sardinia: P(9.1, 40),
    wallSicily: WP(14, 37.5), wallGreece: WP(22.2, 39.3), envelope: [0, 1.06, LZ], pointerTip: [tip[0], tip[1] + 0.01, tip[2]],
    lampA: [-1.35, 2.15, cz], lampB: [1.35, 2.15, cz], keyLight: [1.5, 6, 2.5], keyTarget: [0, 0.9, 0],
    cam4Pos: [midX, 3.45, sic[2] - 0.15], cam4Look: [midX, cy, sic[2] - 0.15], cam4Up: [0, 0, -1],
    cam19Pos: [0.35, 1.5, -0.95], cam19Look: [0.05, 1.45, -3.4],
    camWPos: [2.4, 2.5, 3.2], camWLook: [0, 1.0, -0.6],
  };
  const update = (_f: number, t: number, shot: number) => {
    const ua = root.userData;
    const ak = typeof ua.arrow === "number" ? ua.arrow : shot === 19 ? smooth(0.6, 1.6, t) : 0;
    arrow.set(ak);
    env.userData.setOpen(typeof ua.envOpen === "number" ? ua.envOpen : shot === 19 ? smooth(0.0, 1.0, t) : 0);
    if (!ua.manual) {
      const tap = shot === 4 && t > 0.4 && t < 1.9 ? Math.abs(Math.sin((t - 0.4) * Math.PI * 2)) * 0.05 : 0;
      pointer.position.y = tip[1] + 0.01 + tap;
      pointer.position.x = tip[0] + tap * 0.4;
    }
  };
  update(0, 0, 0);
  return { root, marks, update, env: { indoor: true, fog: ["#4a5a4a", 8, 24] } };
};

/** red arrow from North Africa curving to GREECE on the wall map; set(k) grows it from the tail */
function greeceArrow(WP: (lo: number, la: number) => V3) {
  const a = V(...WP(17.5, 32.4)), c = V(...WP(21.3, 37.9)), m = V(...WP(16.8, 36.2));
  const N = 40, w0 = 0.035, w1 = 0.07, pos: number[] = [];
  const pt = (t: number) => { const u = 1 - t; return V(u * u * a.x + 2 * u * t * m.x + t * t * c.x, u * u * a.y + 2 * u * t * m.y + t * t * c.y, a.z + 0.012); };
  for (let i = 0; i < N; i++) {
    const t0 = i / N, t1 = (i + 1) / N, p0 = pt(t0), p1 = pt(t1), d = p1.clone().sub(p0).normalize(), n = V(-d.y, d.x, 0);
    const wa = w0 + (w1 - w0) * t0, wb = w0 + (w1 - w0) * t1;
    const A = p0.clone().addScaledVector(n, wa), B = p0.clone().addScaledVector(n, -wa), C = p1.clone().addScaledVector(n, -wb), Dd = p1.clone().addScaledVector(n, wb);
    pos.push(...A.toArray(), ...B.toArray(), ...C.toArray(), ...A.toArray(), ...C.toArray(), ...Dd.toArray());
  }
  const pe = pt(1), dd = pe.clone().sub(pt(0.97)).normalize(), nn = V(-dd.y, dd.x, 0), hl = 0.26, hw = 0.17;
  const L = pe.clone().addScaledVector(nn, hw), R = pe.clone().addScaledVector(nn, -hw), Tp = pe.clone().addScaledVector(dd, hl);
  pos.push(...L.toArray(), ...R.toArray(), ...Tp.toArray());
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  const outline = new THREE.MeshBasicMaterial({ color: new THREE.Color("#5a0a0a") });
  const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#e01f1f").multiplyScalar(1.05), side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(g, mat); mesh.name = "greeceArrow";
  const back = new THREE.Mesh(g.clone().scale(1, 1, 1), outline); back.position.z = -0.003; back.scale.set(1, 1, 1);
  mesh.add(back);
  const total = N * 6 + 3;
  const set = (k: number) => {
    mesh.visible = k > 0.001;
    const n = k >= 0.999 ? total : Math.floor(N * Math.min(1, k * 1.08)) * 6;
    g.setDrawRange(0, n);
  };
  mesh.userData.set = set;
  return { mesh, set };
}
void box; void lathe; void torus; void rng; void cyl; void labelTex;
