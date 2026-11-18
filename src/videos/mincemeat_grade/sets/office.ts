// OFFICE (shots 6, 7, 8, 20): British WWII naval-intelligence office, warm tungsten. Room 6 x 5.6 x 3.2 m
// (x -3..3, z -2.8..2.8); cameras in the +z half looking towards -z (the back wall with the Union Jack).
//  - oak raised-panel wainscot to 2.1 m, cream plaster above, parquet floor, rug
//  - BOSS's big pedestal desk (green leather top) with nameplate "DIRECTOR / NAVAL INTELLIGENCE", banker's lamp,
//    phone, in/out trays, TOP SECRET folder, papers, cup + saucer, pipe; wing chair behind it
//  - Union Jack on the back wall, pinned Mediterranean map with pins, "CARELESS TALK COSTS LIVES" poster,
//    battleship painting, wall clock, window with venetian blinds (London + barrage balloons), radiator,
//    olive filing cabinets (labelled drawers), coffee trolley with pot + cups, bookshelf, globe, coat stand, chair
//
// MARKS
//  boss        BOSS behind the desk                 hero6       HERO, front left (shot 6 idea pose)
//  hero8       HERO in the background (shot 8)      desk        desk top centre        nameplate   nameplate centre
//  coffeePot   pot on the trolley                   lamp        banker's lamp bulb (practical)   pendant  ceiling lamp
//  keyLight / keyTarget  suggested key direction
//  cam<N>Pos / cam<N>Look  camera hints for shots 6 (low angle), 7 (push on eyes), 8 (creeping hold), 20 (punch-in)
import * as THREE from "three";
import type { SetBuilder, V3 } from "../contract";
import {
  Batch, T, V, box, boxAt, rbox, plane, flat, cyl, sph, lathe, torus, rod, lam, col, phong, brass, printed,
  woodTex, panelTex, plasterTex, leatherTex, labelTex, clockTex, viewTex, rugTex, ptex, paperBase, text, FONT, stampText,
  room, pendantLamp, deskLamp, lightPool, coatStand, door, windowUnit, wallClock, bookshelf, filingCabinet, chair, picture,
  telephone, cupSaucer, coffeePot, papers, folder, radiator, globe, pottedPlant, pedestalDesk, pushPin, medMapTex, mapWallPos,
  unionJackTex, docTex, setPracticals, WOOD, bookStack, mesh, blotch, U,
} from "./_interior_kit";

const W = 6, D = 5.6, H = 3.2;
const DESK: V3 = [0.3, 0.76, -1.2];

export const build: SetBuilder = () => {
  const root = new THREE.Group(); root.name = "set_office";
  const oak = WOOD.oak(), dark = WOOD.dark();
  room(root, {
    w: W, d: D, h: H,
    floor: lam("officeFloor", { map: woodTex("parquet", "#a8703f", { planks: 128 }) }), floorTile: 1.6,
    wall: lam("officePlaster", { map: plasterTex("office", "#e4d2a6") }), wallTile: [2.5, 2.5],
    dado: { mat: lam("officePanel", { map: panelTex("office", "#8a5a32", 2.1, [[0.05, 0.3], [0.38, 0.95]]) }), h: 2.1, tile: [1, 2.1] },
    ceiling: lam("officeCeil", { map: plasterTex("officeC", "#efe4cc", 0.6) }),
    skirting: dark, rail: dark, cornice: col("#f2e8d2"),
  });
  const b = new Batch();
  const [dx, dy, dz] = DESK;
  // ---------------- boss desk + chair
  pedestalDesk(b, T(dx, 0, dz), 1.9, 0.9, dy, oak, dark, { leather: lam("officeLeather", { map: leatherTex("green", "#2f6a43") }) });
  const chairM = T(dx, 0, dz - 1.0);
  const cl = phong("wingLeather", { color: "#ffffff", map: leatherTex("oxblood", "#7a2a22"), specular: "#ffcfb0", shininess: 25 });
  b.at(chairM, rbox(0.75, 0.45, 0.7, 0.08), cl, T(0, 0.3, 0));
  b.at(chairM, rbox(0.75, 0.9, 0.18, 0.08), cl, T(0, 0.85, -0.28));
  for (const s of [-1, 1]) b.at(chairM, rbox(0.14, 0.35, 0.65, 0.06), cl, T(s * 0.36, 0.6, -0.02));
  for (const s of [-1, 1]) b.at(chairM, rbox(0.2, 0.5, 0.2, 0.05), cl, T(s * 0.34, 1.05, -0.24, 0, 0, s * 0.15));
  // nameplate (front edge, facing the lens)
  const np = labelTex("nameplate", ["DIRECTOR", "NAVAL INTELLIGENCE"], { bg: "#dcb563", ink: "#2b1a08", font: FONT.serif, w: 1024, h: 300, border: "#7a5418" });
  const npM = T(dx + 0.05, dy, dz + 0.32);
  b.at(npM, boxAt(-0.24, 0, -0.035, 0.24, 0.035, 0.035), dark);
  b.at(npM, boxAt(-0.22, 0.03, -0.01, 0.22, 0.13, 0.01, 0), dark, T(0, 0, 0, 0, -0.25));
  b.at(npM, plane(0.41, 0.09), printed("nameplate", np, 0.35), T(0, 0.08, 0.016, 0, -0.25));
  // desk dressing
  const top = (x: number, z: number, ry = 0) => T(dx + x, dy + 0.002, dz + z, ry);
  telephone(b, top(0.72, -0.1, -0.5));
  for (let k = 0; k < 2; k++) { // in / out trays
    const M = top(-0.72, -0.18 + k * 0.0, 0.1).multiply(T(0, k * 0.09, 0));
    b.at(M, boxAt(-0.17, 0, -0.13, 0.17, 0.012, 0.13), oak);
    for (const s of [-1, 1]) { b.at(M, boxAt(-0.17, 0, s * 0.13 - 0.008, 0.17, 0.05, s * 0.13 + 0.008), oak); b.at(M, boxAt(s * 0.17 - 0.008, 0, -0.13, s * 0.17 + 0.008, 0.05, 0.13), oak); }
    papers(b, M.clone().multiply(T(0, 0.012, 0)), 0.3, 0.22, 4 + k * 3, [printed("offDocA", docTex("offA", { head: "ADMIRALTY", sub: "MOST SECRET", lines: 14 }), 0.25), col("#efe6cf")], 5 + k);
  }
  folder(b, top(0.25, 0.12, 0.2), printed("tsFolder", ptex("tsFolder", 768, 1024, (g, r) => {
    paperBase(g, 768, 1024, r, "#d6b06d");
    stampText(g, "TOP SECRET", 384, 420, 120, "#b5141b", -0.15, true, r);
    text(g, "OPERATION MINCEMEAT", 384, 700, 56, FONT.type, "#2a1d10", "center", 680, "bold");
  }), 0.3));
  papers(b, top(-0.15, 0.15, -0.3), 0.21, 0.297, 3, [printed("offDocB", docTex("offB", { head: "MEMORANDUM", lines: 16 }), 0.25)], 9);
  cupSaucer(b, top(0.55, 0.22));
  b.at(top(-0.05, -0.2), cyl(0.05, 0.06, 0.03, 16), brass()); // ink stand
  b.at(top(-0.05, -0.2), cyl(0.025, 0.025, 0.06, 12), col("#1b2a55"), T(0, 0.03, 0));
  b.at(top(0.02, -0.22, 0.4), rod(V(0, 0.02, 0), V(0.16, 0.025, 0.02), 0.006), col("#14141a"));
  // pipe in an ashtray
  b.at(top(0.42, -0.25), lathe([[0.001, 0], [0.07, 0], [0.075, 0.02], [0.06, 0.022], [0.001, 0.012]], 20), phong("ashtray", { color: "#5b6d7a", specular: "#fff", shininess: 60 }));
  b.at(top(0.42, -0.25), cyl(0.018, 0.015, 0.04, 12), dark, T(0.03, 0.02, 0));
  b.at(top(0.42, -0.25), rod(V(0.02, 0.03, 0), V(-0.1, 0.04, 0.03), 0.006), col("#1c1612"));
  // ---------------- back wall: Union Jack, map, poster, painting, clock
  const flagG = new THREE.PlaneGeometry(1.7, 0.85, 32, 8);
  const fp = flagG.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < fp.count; i++) { const x = fp.getX(i), y = fp.getY(i); fp.setZ(i, 0.03 * Math.sin(x * 9) + 0.02 * (0.42 - y)); }
  flagG.computeVertexNormals();
  b.add(flagG, printed("unionJack", unionJackTex(), 0.2, THREE.DoubleSide), T(dx, 2.15, -2.74));
  b.add(rod(V(dx - 0.95, 2.6, -2.72), V(dx + 0.95, 2.6, -2.72), 0.018), brass());
  for (const s of [-1, 1]) b.add(sph(0.035), brass(), T(dx + s * 0.97, 2.6, -2.72));
  for (const s of [-1, 1]) b.add(rod(V(dx + s * 0.85, 2.6, -2.72), V(dx + s * 0.85, 2.58, -2.72), 0.01), brass());
  // pinned map (left of the flag)
  const MC: V3 = [-1.75, 1.75, -2.77];
  b.add(boxAt(MC[0] - 0.72, MC[1] - 0.38, -2.8, MC[0] + 0.72, MC[1] + 0.38, -2.785), oak);
  b.add(plane(1.4, 0.7), printed("officeMap", medMapTex("allied"), 0.3), T(MC[0], MC[1], MC[2] + 0.005));
  for (const [lo, la, c] of [[14, 37.5, "#d22"], [-6.9, 37.2, "#d22"], [22.5, 39.5, "#246"], [12.5, 41.9, "#246"], [-5.4, 36.1, "#dd2"]] as const) {
    const p = mapWallPos(lo, la, [MC[0], MC[1], MC[2] + 0.006], 1.4, 0.7);
    pushPin(b, T(...p), c);
  }
  for (const [x, y] of [[-0.68, 0.33], [0.68, 0.33], [-0.68, -0.33], [0.68, -0.33]]) pushPin(b, T(MC[0] + x, MC[1] + y, MC[2] + 0.006), "#c8a040");
  // poster
  const poster = ptex("carelessTalk", 768, 1024, (g, r) => {
    paperBase(g, 768, 1024, r, "#efe2c0");
    g.fillStyle = "#b8231f"; g.fillRect(40, 40, 688, 300);
    text(g, "CARELESS", 384, 130, 130, FONT.bold, "#f6ecd4", "center", 640);
    text(g, "TALK", 384, 260, 130, FONT.bold, "#f6ecd4", "center", 640);
    g.fillStyle = "#26364f"; g.beginPath(); g.ellipse(384, 560, 170, 150, 0, 0, Math.PI * 2); g.fill(); // ear-at-the-wall motif
    g.fillStyle = "#efe2c0"; g.beginPath(); g.ellipse(384, 560, 90, 120, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#26364f"; g.beginPath(); g.ellipse(400, 570, 40, 70, 0, 0, Math.PI * 2); g.fill();
    text(g, "COSTS", 384, 800, 120, FONT.bold, "#1d1d1d", "center", 640);
    text(g, "LIVES", 384, 930, 120, FONT.bold, "#b8231f", "center", 640);
  });
  b.add(plane(0.6, 0.8), printed("carelessTalk", poster, 0.3), T(2.15, 1.75, -2.79));
  for (const [x, y] of [[-0.28, 0.38], [0.28, 0.38], [-0.28, -0.38], [0.28, -0.38]]) pushPin(b, T(2.15 + x, 1.75 + y, -2.785), "#c8a040");
  // battleship painting (right wall)
  const ship = ptex("shipPainting", 1024, 640, (g, r) => {
    const sky = g.createLinearGradient(0, 0, 0, 400); sky.addColorStop(0, "#7fa9d0"); sky.addColorStop(1, "#e8dcc0");
    g.fillStyle = sky; g.fillRect(0, 0, 1024, 640);
    g.fillStyle = "#2f5a7a"; g.fillRect(0, 400, 1024, 240);
    for (let i = 0; i < 60; i++) { g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(U(r, 0, 1024), U(r, 410, 640), U(r, 20, 60), 4); }
    g.fillStyle = "#5c6470"; g.beginPath(); g.moveTo(140, 400); g.lineTo(880, 400); g.lineTo(840, 450); g.lineTo(200, 450); g.closePath(); g.fill();
    g.fillRect(380, 320, 200, 80); g.fillRect(450, 250, 60, 70); g.fillRect(470, 180, 14, 70);
    g.fillRect(260, 360, 90, 40); g.fillRect(620, 360, 110, 40);
    for (const x of [230, 300, 680, 760]) g.fillRect(x, 375, 70, 6);
    g.fillStyle = "rgba(90,90,90,0.5)"; g.beginPath(); g.ellipse(520, 160, 70, 30, 0, 0, Math.PI * 2); g.fill();
    for (let i = 0; i < 20; i++) blotch(g, U(r, 0, 1024), U(r, 0, 640), U(r, 60, 160), 1.3, "120,90,40", 0.08);
  });
  picture(b, T(2.98, 1.85, -1.35, -Math.PI / 2), 1.1, 0.72, printed("shipPainting", ship, 0.25), lam("giltFrame", { color: "#b8893c" }), 0.07);
  // ---------------- left wall: window with blinds + radiator, bookshelf
  windowUnit(b, root, T(-2.99, 0.95, -0.9, Math.PI / 2), 1.3, 1.55, viewTex("london"), col("#efe7d4"), { blinds: 0.55, panesX: 2, panesY: 3, glowK: 1.3 });
  radiator(b, T(-2.88, 0, -0.9, Math.PI / 2), 1.1, 0.55, phong("radiator", { color: "#c9c0a8", specular: "#fff", shininess: 30 }));
  bookshelf(b, T(-2.78, 0, -2.0, Math.PI / 2), 1.2, 2.1, 0.38, dark, 4, 5);
  // ---------------- right wall: filing cabinets, coffee trolley
  const olive = phong("olive", { color: "#6b744c", specular: "#e8f0c8", shininess: 35 });
  const fl = ["A - D", "E - H", "I - M", "N - R", "S - Z", "SECRET"].map((s) => printed("fcl" + s, labelTex("fcl" + s, [s], { w: 512, h: 200, font: FONT.type }), 0.3));
  for (let k = 0; k < 3; k++) filingCabinet(b, T(2.72, 0, 0.0 + k * 0.52, -Math.PI / 2), 0.48, 1.35, 0.6, olive, 4, fl.slice(k, k + 4));
  bookStack(b, T(2.72, 1.35, 0.5), 4, 3);
  pottedPlant(b, T(2.72, 1.35, 1.05), 0.6);
  const trol = T(1.75, 0, -2.25);
  for (const y of [0.3, 0.8]) b.at(trol, boxAt(-0.35, y - 0.03, -0.22, 0.35, y, 0.22, 0.8), dark);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.at(trol, cyl(0.02, 0.02, 0.8, 8), brass(), T(sx * 0.32, 0, sz * 0.19));
  coffeePot(b, trol.clone().multiply(T(-0.12, 0.8, 0)), "#d7dbe0");
  cupSaucer(b, trol.clone().multiply(T(0.15, 0.8, 0.08)));
  cupSaucer(b, trol.clone().multiply(T(0.18, 0.8, -0.1)));
  b.at(trol, lathe([[0.001, 0], [0.05, 0], [0.06, 0.08], [0.045, 0.1], [0.001, 0.1]], 16), phong("sugar", { color: "#f2ede0", specular: "#fff", shininess: 70 }), T(0.0, 0.3, 0));
  // ---------------- room furniture
  b.add(flat(2.6, 1.9), lam("officeRug", { map: rugTex("office", "#8c2f2a", "#2c3a5a", "#d9b25a") }), T(dx, 0.006, dz + 0.5, Math.PI / 2));
  chair(b, T(1.2, 0, -0.2, Math.PI + 0.5), oak, cl);
  globe(b, T(2.2, 0, 1.2), dark);
  coatStand(b, T(-2.45, 0, 1.4), dark, "#4b5a3a");
  door(b, T(0.3, 0, 2.79, Math.PI), 0.95, 2.15, dark, oak, printed("officeDoorGlass", labelTex("officeDoorGlass", ["ROOM 39"], { bg: "#d8d2b8", ink: "#2a2a2a", w: 512, h: 400, font: FONT.serif }), 0.3));
  b.build(root);
  wallClock(root, T(-0.85, 2.62, -2.8), 0.2, clockTex("office", 10, 10, { roman: true }), dark);
  deskLamp(root, T(dx - 0.55, dy, dz - 0.2, 0.15), "banker");
  lightPool(root, [dx - 0.45, dy + 0.004, dz - 0.05], 0.45, "#ffd890", 0.3);
  pendantLamp(root, dx, 2.55, dz + 0.4, H, { shade: "#c99a4e", kind: "dome", glow: "#ffe2a8", size: 1.2, cone: 0, coneLen: 0 });
  setPracticals(root, [
    { name: "bankerLamp", pos: [dx - 0.55, dy + 0.34, dz - 0.12], color: "#ffd890", power: 1, kind: "desk" },
    { name: "pendant", pos: [dx, 2.55, dz + 0.4], color: "#ffe2a8", power: 0.7, kind: "pendant" },
    { name: "window", pos: [-2.95, 1.7, -0.9], color: "#dfe8ff", power: 0.6, kind: "window" },
  ]);
  const marks: Record<string, V3> = {
    boss: [dx, 0, dz - 0.72], hero6: [-1.0, 0, 0.35], hero8: [-1.25, 0, -2.25], desk: [dx, dy, dz], nameplate: [dx + 0.05, dy + 0.08, dz + 0.32],
    coffeePot: [1.63, 0.8, -2.25], lamp: [dx - 0.55, dy + 0.34, dz - 0.12], pendant: [dx, 2.55, dz + 0.4],
    keyLight: [-2.2, 5.5, 3.0], keyTarget: [dx, 0.9, dz],
    cam6Pos: [-0.55, 0.7, 2.35], cam6Look: [-0.9, 1.5, 0.1],
    cam7Pos: [dx, 1.62, 0.65], cam7Look: [dx, 1.5, dz - 0.72],
    cam8Pos: [0.05, 1.5, 1.35], cam8Look: [-0.1, 1.3, -1.9],
    cam20Pos: [dx, 1.55, 0.15], cam20Look: [dx, 1.5, dz - 0.72],
  };
  return { root, marks, env: { indoor: true, fog: ["#6a5440", 8, 25], sky: ["#9fc2e6", "#e6e2d0"] } };
};
void box; void torus; void mesh; void flat;
