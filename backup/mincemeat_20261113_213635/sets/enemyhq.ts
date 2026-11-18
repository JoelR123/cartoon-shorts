// ENEMYHQ (shots 5, 28, 29): dark enemy headquarters, red-orange lamps. NO insignia, eagles or swastikas anywhere:
// plain dark-red drapes, grey concrete-block walls, grey-green metal furniture. Room 6.4 x 6 x 3.4 m
// (x -3.2..3.2, z -3..3); cameras in +z looking towards -z.
//  - big wall map (back wall) in the enemy palette with a red circle around SICILY that draws itself
//    ("sicilyCircle", progress 0..1)
//  - cork board on the right wall ("pinnedLetter" = the overdraft letter pinned there, hidden until shot 29 end)
//  - heavy desk with a big brass magnifier ("magnifier"), red-shade desk lamp, phone, document stacks, ink stamp,
//    radio transmitter with glowing dials, caged red wall lamps, filing cabinets, pipes, wall clock
//
// MARKS
//  general (by the wall map, shot 5), mapSicily (centre of the circle), spy (behind the desk, shot 28),
//  spy29 (at the cork board, shot 29), cork (pin point), desk (top centre), magnifier, lampDesk / lampWallL /
//  lampWallR (practicals), keyLight/keyTarget, cam5/28/29 Pos/Look
// ANIMATION (update): shot 5 circle draws over t 0.3..1.5 s and stays drawn in later shots (28, 29);
//  shot 29: letter appears pinned from t 1.2 s. Overrides: root.userData.circle = 0..1, root.userData.pinned = bool.
import * as THREE from "three";
import type { SetBuilder, V3 } from "../contract";
import {
  Batch, T, V, box, boxAt, rbox, plane, flat, cyl, sph, rod, torus, lam, col, phong, brass, chrome, printed, glowMat,
  concreteTex, woodTex, plasterTex, corkTex, clockTex, ptex, paperBase, text, textLines, FONT, stampText, room, deskLamp,
  lightPool, halo, filingCabinet, telephone, papers, pipeRun, medMapTex, mapWallPos, pushPin, docTex, wallClock, WOOD,
  setPracticals, mesh, grp, chair, bookStack, U,
} from "./_interior_kit";

const W = 6.4, D = 6, H = 3.4;
const MAP_C: V3 = [-0.6, 1.9, -2.97], MW = 2.8, MH = 1.4;
const DESK: V3 = [0.6, 0.78, -0.6];
const CORK: V3 = [3.18, 1.6, -0.9];
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export const build: SetBuilder = () => {
  const root = new THREE.Group(); root.name = "set_enemyhq";
  const dark = WOOD.dark();
  room(root, {
    w: W, d: D, h: H,
    floor: lam("hqFloor", { map: woodTex("hqFloor", "#6a4430", { planks: 128 }) }), floorTile: 1.6,
    wall: lam("hqWall", { map: concreteTex("hq", "#8a7f74", 6) }), wallTile: [2, 2],
    dado: { mat: lam("hqDado", { map: concreteTex("hqD", "#5a4e48") }), h: 1.0, tile: [2, 2] },
    ceiling: lam("hqCeil", { map: plasterTex("hqC", "#6e6660", 1.2) }), skirting: col("#2a2422"), rail: col("#3a2e2a"), cornice: col("#5a524c"),
  });
  const b = new Batch();
  const drape = phong("drape", { color: "#7a1c18", specular: "#ff9a80", shininess: 12, side: THREE.DoubleSide });
  // drapes either side of the wall map (folded cloth)
  for (const sx of [-1, 1]) {
    const g = new THREE.PlaneGeometry(0.7, 3.2, 16, 1); const p = g.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setZ(i, 0.05 * Math.sin(p.getX(i) * 26));
    g.computeVertexNormals();
    b.add(g, drape, T(MAP_C[0] + sx * (MW / 2 + 0.45), 1.65, -2.9));
  }
  b.add(rod(V(MAP_C[0] - MW / 2 - 0.9, 3.25, -2.88), V(MAP_C[0] + MW / 2 + 0.9, 3.25, -2.88), 0.025), brass());
  // wall map
  b.add(boxAt(MAP_C[0] - MW / 2 - 0.07, MAP_C[1] - MH / 2 - 0.07, -3.0, MAP_C[0] + MW / 2 + 0.07, MAP_C[1] + MH / 2 + 0.07, -2.975), col("#2a2420"));
  b.add(plane(MW, MH), printed("hqMap", medMapTex("enemy"), 0.3), T(MAP_C[0], MAP_C[1], MAP_C[2] + 0.004));
  const WP = (lo: number, la: number) => mapWallPos(lo, la, [MAP_C[0], MAP_C[1], MAP_C[2] + 0.005], MW, MH);
  for (const [lo, la, c] of [[12.5, 41.9, "#333"], [-5.35, 36.1, "#a22"], [23.7, 38, "#333"], [10.2, 36.8, "#a22"]] as const) pushPin(b, T(...WP(lo, la)), c);
  // desk (heavy, front faces +z)
  const [dx, dy, dz] = DESK;
  b.add(boxAt(dx - 1.0, dy - 0.06, dz - 0.5, dx + 1.0, dy, dz + 0.5, 0.8), dark);
  b.add(flat(1.8, 0.85, 0.25), lam("hqDeskTop", { color: "#3a3f38" }), T(dx, dy + 0.001, dz));
  for (const sx of [-1, 1]) b.add(boxAt(dx + sx * 0.75 - 0.25, 0, dz - 0.45, dx + sx * 0.75 + 0.25, dy - 0.06, dz + 0.45, 0.8), dark);
  b.add(boxAt(dx - 0.5, 0.1, dz + 0.4, dx + 0.5, dy - 0.06, dz + 0.45, 0.8), dark);
  const top = (x: number, z: number, ry = 0) => T(dx + x, dy + 0.002, dz + z, ry);
  telephone(b, top(0.72, -0.2, -0.4), "#2a2a2a");
  papers(b, top(-0.55, 0.05, 0.2), 0.21, 0.297, 9, [printed("hqDocA", docTex("hqA", { head: "REPORT", sub: "GEHEIM", lines: 14, stamp: "GEHEIM", stampCol: "#222" }), 0.25), col("#e8e0c8")], 3);
  papers(b, top(0.15, 0.1, -0.15), 0.21, 0.297, 2, [printed("hqDocB", docTex("hqB", { head: "TELEGRAM", lines: 12 }), 0.25)], 5);
  bookStack(b, top(-0.75, -0.3), 4, 9);
  b.add(cyl(0.05, 0.06, 0.03, 16), brass(), top(0.45, -0.3));
  // radio transmitter (left wall)
  const RT = T(-3.0, 0, 0.6, Math.PI / 2);
  b.at(RT, boxAt(-0.6, 0, -0.3, 0.6, 1.3, 0.3), phong("hqRadio", { color: "#4c524a", specular: "#c0c8b8", shininess: 30 }));
  for (let r = 0; r < 2; r++) for (let k = 0; k < 3; k++) b.at(RT, new THREE.CircleGeometry(0.07, 24), glowMat(r ? "#ff8a3a" : "#ffd27a", 2.4), T(-0.35 + k * 0.35, 0.95 - r * 0.3, 0.301));
  for (let k = 0; k < 6; k++) b.at(RT, cyl(0.03, 0.03, 0.04, 14).rotateX(Math.PI / 2), col("#151515"), T(-0.45 + k * 0.18, 0.35, 0.32));
  // filing cabinets (back right) + chair
  const grey = phong("hqCab", { color: "#5a6056", specular: "#d0d8c8", shininess: 30 });
  for (let k = 0; k < 3; k++) filingCabinet(b, T(1.6 + k * 0.52, 0, -2.65), 0.48, 1.35, 0.6, grey, 4);
  chair(b, T(dx, 0, dz - 0.75), dark, lam("hqSeat", { color: "#5a2a22" }));
  // cork board + pins + notes
  b.add(boxAt(3.17, CORK[1] - 0.6, CORK[2] - 0.9, 3.2, CORK[1] + 0.6, CORK[2] + 0.9), dark);
  b.add(plane(1.7, 1.1), lam("cork", { map: corkTex() }), T(3.165, CORK[1], CORK[2], -Math.PI / 2));
  const notes: [number, number, number, string][] = [[-0.6, 0.3, 0.1, "hqN1"], [0.55, 0.25, -0.08, "hqN2"], [-0.45, -0.3, -0.06, "hqN3"], [0.62, -0.32, 0.12, "hqN4"]];
  for (const [z, y, rz, key] of notes) {
    b.add(plane(0.21, 0.28), printed(key, docTex(key, { head: "AGENT REPORT", lines: 10 }), 0.25), T(3.16, CORK[1] + y, CORK[2] + z, -Math.PI / 2, 0, rz));
    pushPin(b, T(3.155, CORK[1] + y + 0.11, CORK[2] + z, -Math.PI / 2), "#c22");
  }
  b.add(rod(V(3.15, CORK[1] + 0.3, CORK[2] - 0.6), V(3.15, CORK[1] - 0.3, CORK[2] - 0.45), 0.003), col("#b81818"));
  b.add(rod(V(3.15, CORK[1] + 0.25, CORK[2] + 0.55), V(3.15, CORK[1] - 0.3, CORK[2] - 0.45), 0.003), col("#b81818"));
  // pipes along the ceiling
  pipeRun(b, [V(-3.1, H - 0.2, -2.9), V(3.1, H - 0.2, -2.9)], 0.05, col("#4a4440"));
  pipeRun(b, [V(-3.1, H - 0.35, -2.85), V(-3.1, H - 0.35, 2.8)], 0.04, col("#4a4440"));
  b.build(root);
  wallClock(root, T(1.9, 2.75, -3.0), 0.2, clockTex("hq", 11, 50, { face: "#e8dfc8" }), col("#2a2420"));
  // caged red wall lamps
  for (const [x, z, ry] of [[-2.4, -2.97, 0], [1.2, -2.97, 0]] as const) {
    const g = grp("wallLamp", x, 2.35, z + 0.12, ry);
    g.add(mesh(cyl(0.07, 0.07, 0.03).rotateX(Math.PI / 2), col("#222"), T(0, 0, -0.1)));
    g.add(mesh(sph(0.07, 16, 12), glowMat("#ff6a30", 5)));
    for (let k = 0; k < 4; k++) g.add(mesh(torus(0.085, 0.006, 6, 20), col("#222"), T(0, 0, 0, (k * Math.PI) / 4)));
    halo(g, [0, 0, 0.05], 0.9, "#ff5a20", 0.7);
    root.add(g);
    lightPool(root, [x, 2.1, z + 0.03], 0.9, "#ff5a28", 0.25, true);
  }
  const lampG = new THREE.Group(); deskLamp(lampG, T(dx - 0.62, dy, dz - 0.25, 0.6), "red"); root.add(lampG);
  lightPool(root, [dx - 0.35, dy + 0.004, dz], 0.55, "#ff7a3a", 0.35);
  // magnifier (big, brass rim, glass lens, wooden handle) lying on the desk
  const mag = grp("magnifier", dx + 0.1, dy + 0.012, dz + 0.22, 0.5);
  mag.add(mesh(torus(0.09, 0.012, 10, 40).rotateX(Math.PI / 2), brass()));
  mag.add(mesh(cyl(0.088, 0.088, 0.008, 40), phong("lensGlass", { color: "#d8eef0", specular: "#ffffff", shininess: 120, transparent: true, opacity: 0.35 }), T(0, -0.004, 0)));
  mag.add(mesh(rod(V(0.1, 0, 0), V(0.3, 0, 0), 0.016), WOOD.mahog()));
  mag.add(mesh(cyl(0.02, 0.02, 0.03).rotateZ(Math.PI / 2), brass(), T(0.1, 0, 0)));
  root.add(mag);
  // Sicily circle: thick red marker ring that draws itself
  const sc = V(...WP(14.0, 37.4)).add(V(0, 0, 0.006));
  const N = 64, ringPos: number[] = [];
  for (let i = 0; i < N; i++) {
    const a0 = Math.PI * 0.6 + (i / N) * Math.PI * 2.15, a1 = Math.PI * 0.6 + ((i + 1) / N) * Math.PI * 2.15;
    const r0 = 0.14 * (1 + 0.04 * Math.sin(i)), rx = 1.35, w = 0.012;
    const pa = (a: number, r: number) => V(sc.x + Math.cos(a) * r * rx, sc.y + Math.sin(a) * r, sc.z);
    const A = pa(a0, r0 - w), B = pa(a0, r0 + w), C = pa(a1, r0 + w), Dd = pa(a1, r0 - w);
    ringPos.push(...A.toArray(), ...B.toArray(), ...C.toArray(), ...A.toArray(), ...C.toArray(), ...Dd.toArray());
  }
  const rg = new THREE.BufferGeometry(); rg.setAttribute("position", new THREE.Float32BufferAttribute(ringPos, 3));
  const circle = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ color: new THREE.Color("#e3201a"), side: THREE.DoubleSide })); circle.name = "sicilyCircle";
  root.add(circle);
  const setCircle = (k: number) => { circle.visible = k > 0.001; rg.setDrawRange(0, Math.floor(N * k) * 6); };
  // pinned overdraft letter on the cork board
  const pinned = grp("pinnedLetter", 3.15, CORK[1] + 0.05, CORK[2] + 0.02, -Math.PI / 2);
  const ltex = ptex("hqOverdrawn", 768, 1024, (g, r) => {
    paperBase(g, 768, 1024, r, "#f4efe2");
    text(g, "LLOYDS BANK LIMITED", 384, 80, 52, FONT.serif, "#14223f", "center", 700, "bold");
    textLines(g, r, 60, 200, 640, 5, 50, 30, FONT.type, "#333");
    stampText(g, "OVERDRAWN!", 384, 560, 130, "#d0101a", -0.16, true, r);
    textLines(g, r, 60, 760, 640, 4, 50, 30, FONT.type, "#333");
  });
  pinned.add(mesh(plane(0.26, 0.35), printed("hqOverdrawn", ltex, 0.35), T(0, 0, 0.004)));
  pinned.add(mesh(sph(0.014, 10, 8), phong("pinRed", { color: "#d22", specular: "#fff", shininess: 80 }), T(0, 0.15, 0.02)));
  root.add(pinned);
  root.userData.props = { sicilyCircle: circle, pinnedLetter: pinned, magnifier: mag };
  root.userData.setCircle = setCircle;
  setPracticals(root, [
    { name: "deskLamp", pos: [dx - 0.59, dy + 0.37, dz - 0.04], color: "#ff7a3a", power: 1, kind: "desk" },
    { name: "wallL", pos: [-2.4, 2.35, -2.85], color: "#ff6a30", power: 0.8, kind: "wall" },
    { name: "wallR", pos: [1.2, 2.35, -2.85], color: "#ff6a30", power: 0.8, kind: "wall" },
  ]);
  const marks: Record<string, V3> = {
    general: [MAP_C[0] + 0.75, 0, -2.3], mapSicily: [sc.x, sc.y, sc.z], spy: [dx, 0, dz - 0.75], spy29: [2.55, 0, CORK[2] + 0.1],
    cork: [3.15, CORK[1] + 0.05, CORK[2] + 0.02], desk: [dx, dy, dz], magnifier: [dx + 0.1, dy + 0.012, dz + 0.22],
    lampDesk: [dx - 0.59, dy + 0.37, dz - 0.04], lampWallL: [-2.4, 2.35, -2.85], lampWallR: [1.2, 2.35, -2.85],
    keyLight: [-1.5, 5.5, 2.5], keyTarget: [0, 1.0, -1.2],
    cam5Pos: [sc.x - 0.2, 1.75, -0.3], cam5Look: [sc.x + 0.15, 1.75, -2.8],
    cam28Pos: [dx - 0.15, 1.45, 1.7], cam28Look: [dx, 1.15, dz - 0.5],
    cam29Pos: [1.0, 1.55, 0.9], cam29Look: [2.9, 1.4, CORK[2]],
  };
  const update = (_f: number, t: number, shot: number) => {
    const ua = root.userData;
    setCircle(typeof ua.circle === "number" ? ua.circle : shot === 5 ? smooth(0.3, 1.5, t) : shot > 5 ? 1 : 0);
    pinned.visible = typeof ua.pinned === "boolean" ? ua.pinned : shot === 29 && t > 1.2;
  };
  update(0, 0, 0);
  return { root, marks, update, env: { indoor: true, fog: ["#2a1614", 5, 16] } };
};
void box; void rbox; void chrome; void U;
