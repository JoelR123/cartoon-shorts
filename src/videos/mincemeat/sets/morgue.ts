// MORGUE (shots 1, 2, 10, 11, 18): a tiled 1940s London mortuary, cold teal. Room 7 x 6.4 x 3.4 m (x -3.5..3.5,
// z -3.2..3.2), cameras live in the +z half looking towards -z.
//  - steel post-mortem table (long axis x) under a hanging enamel cone lamp, instrument trolley, sink, scale
//  - wall of 3 x 3 fridge drawers on the back wall (right half); the middle one is animatable: its door swings open,
//    then the tray rolls out feet-first (sheet-covered body, pale feet, toe tag "UNCLAIMED", tray lip label
//    "DO NOT EAT") with frost mist spilling out
//  - coat stand + hat, wall clock (3:10), "NO SMOKING" / "SILENCE" enamel signs, door, high barred window, pipes
//
// MARKS (metres, floor y = 0)
//  table        top centre of the steel table                    martin       where MARTIN lies (centre of the body)
//  hero1/asst1  HERO / ASSISTANT behind the table (shot 1)        lapel        MARTIN's left lapel (shot 2 insert)
//  belt         MARTIN's belt / hip (shot 18 handcuff)            briefcase    where the briefcase sits in shot 18
//  drawer       front of the closed hero drawer                   drawerOpen   tray front end when fully open
//  toeTag       toe tag when the drawer is open                   hero11       HERO beside the open drawer (shot 11)
//  lamp         hanging lamp bulb (practical)                     keyLight / keyTarget  suggested key direction
//  cam<N>Pos / cam<N>Look  camera hints for shots 1, 2, 10, 11, 18 (vertical 9:16, fov ~40 unless noted)
//  cam1EndPos   end of the shot 1 push-in
// ANIMATION (update): shot 10 drawer opens over t 0.15..1.7 s (door swings, tray rolls out, mist), shot 11 open,
//  other shots closed. Override with root.userData.drawerOpen = 0..1 (number) to force it. The briefcase (with chain
//  and open handcuff) is visible only in shot 18; root.userData.props.briefcase.userData.setCuff(k) closes the cuff
//  (shot 18: closes at t = 0.6 s unless root.userData.cuffClosed is set).
// root.userData.props: drawer, drawerDoor, drawerTray, drawerBody, toeTag, mist, briefcase
import * as THREE from "three";
import type { SetBuilder, V3 } from "../contract";
import { wordFrame } from "../timing";
import {
  Batch, T, V, box, boxAt, rbox, plane, flat, cyl, sph, lathe, torus, rod, lam, col, phong, metal, chrome, printed, glowMat,
  tilesTex, checkerTex, plasterTex, steelTex, labelTex, clockTex, viewTex, puffTex, ptex, paperBase, text, FONT, stampText,
  room, pendantLamp, lightPool, halo, coatStand, door, windowUnit, wallClock, pipeRun, bottle, WOOD, makeBriefcase,
  setPracticals, noInk, mesh, grp, batchInto, U, rng, docTex, blotch,
} from "./_interior_kit";

const W = 7, D = 6.4, H = 3.4;
const TABLE: V3 = [-0.6, 0.92, -0.4];
const BANK = { x0: 0.45, x1: 3.35, y0: 0.22, y1: 2.32, z0: -3.2, z1: -2.42 };
const CELL_W = (BANK.x1 - BANK.x0) / 3, CELL_H = (BANK.y1 - BANK.y0) / 3;
const HERO_C = { x: BANK.x0 + CELL_W * 1.5, y: BANK.y0 + CELL_H * 1.5 };
const SLIDE = 1.65;

const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export const build: SetBuilder = () => {
  const root = new THREE.Group(); root.name = "set_morgue";
  const steel = phong("morgueSteel", { color: "#ffffff", map: steelTex("morgue", "#b4c2c6"), specular: "#e8f6ff", shininess: 55 });
  const steelDark = phong("morgueSteelD", { color: "#8d9ca2", specular: "#d0e8f0", shininess: 40 });
  const enamel = phong("enamelCream", { color: "#e9eadf", specular: "#ffffff", shininess: 70 });

  // ---------------- shell
  room(root, {
    w: W, d: D, h: H,
    floor: lam("morgueFloor", { map: checkerTex("morgue", "#cfd9cf", "#4f8f8a", 8) }), floorTile: 2.4,
    wall: lam("morguePlaster", { map: plasterTex("morgue", "#8fbab0") }), wallTile: [2.5, 2.5],
    dado: { mat: lam("morgueTiles", { map: tilesTex("morgue", { cols: ["#c4e3d8", "#b7dacf", "#cfe9df", "#bcdcd3"], grout: "#86ada3", tw: 128, th: 64, stagger: true }) }), h: 1.9, tile: [1.2, 1.2] },
    ceiling: lam("morgueCeil", { map: plasterTex("morgueC", "#d3dfd8", 0.7) }),
    skirting: col("#2f6660"), rail: col("#2c5f57"), cornice: col("#c7d8d0"),
  });

  const b = new Batch();
  // ---------------- fridge drawer bank (back wall, right)
  const { x0, x1, y0, y1, z0, z1 } = BANK;
  b.add(boxAt(x0 - 0.06, 0, z0, x1 + 0.06, y1 + 0.12, z1 - 0.02, 1), steelDark);           // carcass
  b.add(boxAt(x0 - 0.1, y1 + 0.12, z0, x1 + 0.1, y1 + 0.22, z1 + 0.04, 1), steel);          // cornice
  b.add(boxAt(x0 - 0.08, 0, z1 - 0.02, x1 + 0.08, 0.12, z1 + 0.03, 1), col("#3a4a50"));     // kick plate
  const labels = ["No. 1", "No. 2", "No. 3", "No. 4", "", "No. 6", "No. 7", "No. 8", "No. 9"];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const cx = x0 + CELL_W * (c + 0.5), cy = y0 + CELL_H * (r + 0.5), i = (2 - r) * 3 + c;
    b.add(boxAt(cx - CELL_W / 2 + 0.015, cy - CELL_H / 2 + 0.015, z1 - 0.02, cx + CELL_W / 2 - 0.015, cy + CELL_H / 2 - 0.015, z1, 1), col("#56666c")); // gasket recess
    if (r === 1 && c === 1) continue; // the hero drawer is its own group
    fridgeDoor(b, T(cx, cy, z1), steel, labels[i]);
  }
  // refrigeration plant on top: pipes, dial, compressor box
  b.add(boxAt(x1 - 0.9, y1 + 0.22, z0, x1 - 0.1, y1 + 0.62, z0 + 0.5, 1), col("#55707a"));
  for (let k = 0; k < 6; k++) b.add(box(0.02, 0.3, 0.46), col("#3f5860"), T(x1 - 0.82 + k * 0.13, y1 + 0.42, z0 + 0.25));
  pipeRun(b, [V(x0 + 0.2, y1 + 0.22, z0 + 0.15), V(x0 + 0.2, H - 0.25, z0 + 0.15), V(-3.3, H - 0.25, z0 + 0.15)], 0.045, chrome());
  pipeRun(b, [V(x0 + 0.45, y1 + 0.22, z0 + 0.22), V(x0 + 0.45, H - 0.42, z0 + 0.22), V(3.35, H - 0.42, z0 + 0.22)], 0.035, phong("pipeCu", { color: "#b87a4a", specular: "#ffd2a8", shininess: 50 }));
  const dial = labelTex("morgueDial", ["-4 Â°C", "COLD ROOM"], { bg: "#f2eee0", ink: "#173a40", w: 512, h: 512, border: "#1c3940" });
  b.add(cyl(0.16, 0.16, 0.05, 32).rotateX(Math.PI / 2), chrome(), T(x0 + 1.1, y1 + 0.5, z0 + 0.03));
  b.add(new THREE.CircleGeometry(0.13, 32), printed("morgueDial", dial, 0.35), T(x0 + 1.1, y1 + 0.5, z0 + 0.081));
  // frost on the bank top edge
  for (let k = 0; k < 14; k++) b.add(sph(0.05, 8, 6).scale(1.8, 0.5, 1), col("#eef8fb"), T(x0 + 0.1 + k * 0.21, y1 + 0.13, z1 + 0.01));

  // ---------------- hero drawer (animatable)
  const drawer = grp("drawer", HERO_C.x, HERO_C.y, z1);
  const doorG = grp("drawerDoor", -CELL_W / 2 + 0.03, 0, 0); // hinge on the left edge
  drawer.add(doorG);
  batchInto(doorG, (bb) => fridgeDoor(bb, T(CELL_W / 2 - 0.03, 0, 0), steel, "No. 5"));
  // dark slot behind the door
  batchInto(drawer, (bb) => {
    const m = col("#1d2b30");
    bb.add(boxAt(-CELL_W / 2 + 0.03, -CELL_H / 2 + 0.03, -0.77, CELL_W / 2 - 0.03, -CELL_H / 2 + 0.05, -0.01), m);
    bb.add(boxAt(-CELL_W / 2 + 0.03, CELL_H / 2 - 0.05, -0.77, CELL_W / 2 - 0.03, CELL_H / 2 - 0.03, -0.01), m);
    bb.add(boxAt(-CELL_W / 2 + 0.03, -CELL_H / 2 + 0.03, -0.77, -CELL_W / 2 + 0.05, CELL_H / 2 - 0.03, -0.01), m);
    bb.add(boxAt(CELL_W / 2 - 0.05, -CELL_H / 2 + 0.03, -0.77, CELL_W / 2 - 0.03, CELL_H / 2 - 0.03, -0.01), m);
    bb.add(plane(CELL_W - 0.06, CELL_H - 0.06), col("#13202a"), T(0, 0, -0.76));
    for (let k = 0; k < 5; k++) bb.add(sph(0.04, 8, 6).scale(2, 0.4, 1), col("#dbeef4"), T(-0.3 + k * 0.15, CELL_H / 2 - 0.06, -0.2 - k * 0.08));
  }, false);
  const tray = grp("drawerTray", 0, -CELL_H / 2 + 0.06, 0);
  drawer.add(tray);
  const TRAY_L = 1.9, TW = CELL_W - 0.16;
  batchInto(tray, (bb) => {
    bb.add(boxAt(-TW / 2, 0, -TRAY_L, TW / 2, 0.02, 0), steel);
    for (const s of [-1, 1]) bb.add(boxAt(s * TW / 2 - 0.015, 0, -TRAY_L, s * TW / 2 + 0.015, 0.07, 0), steel);
    bb.add(boxAt(-TW / 2 - 0.02, -0.14, -0.03, TW / 2 + 0.02, 0.13, 0.0), steel); // front lip
    bb.add(rod(V(-0.22, -0.1, 0.05), V(0.22, -0.1, 0.05), 0.014), chrome());
    for (const s of [-1, 1]) bb.add(rod(V(s * 0.22, -0.1, 0.05), V(s * 0.22, -0.1, 0.0), 0.012), chrome());
    for (const s of [-1, 1]) bb.add(cyl(0.03, 0.03, 0.02, 12).rotateZ(Math.PI / 2), col("#2a2a2a"), T(s * TW / 2, -0.01, -0.15)); // rollers
  });
  // "DO NOT EAT" label on the tray lip, handwritten card taped on
  const dne = ptex("doNotEat", 1024, 360, (g, r) => {
    paperBase(g, 1024, 360, r, "#f6efd8");
    g.fillStyle = "rgba(230,220,170,0.75)"; g.fillRect(-20, 10, 160, 60); g.fillRect(884, 10, 160, 60);
    text(g, "DO NOT EAT", 512, 175, 190, FONT.bold, "#b3121b", "center", 960);
    g.strokeStyle = "#b3121b"; g.lineWidth = 10; g.beginPath(); g.moveTo(90, 300); g.quadraticCurveTo(512, 330, 930, 290); g.stroke();
  });
  // the card is clipped to a steel post at the tray's front-left corner, raised and turned to the shot-11 camera so it
  // reads in the upper half of frame (clear of the caption band)
  const dneG = grp("doNotEatSign", -TW / 2 + 0.0, 0.47, -0.06, -0.49); tray.add(dneG);
  dneG.add(mesh(box(0.6, 0.215, 0.006), col("#2b2b2b"), T(0, 0, -0.004, 0, -0.08)));
  dneG.add(mesh(plane(0.58, 0.2), printed("doNotEat", dne, 0.35), T(0, 0, 0.0, 0, -0.08), "doNotEatLabel"));
  tray.add(mesh(rod(V(-TW / 2 + 0.0, 0.02, -0.07), V(-TW / 2 + 0.0, 0.37, -0.07), 0.01), chrome()));
  // sheet-covered body, feet first towards the door
  const body = grp("drawerBody", 0, 0.02, 0);
  tray.add(body);
  const sheet = phong("sheet", { color: "#e9f1f4", specular: "#ffffff", shininess: 12 });
  batchInto(body, (bb) => {
    bb.add(rbox(TW - 0.02, 0.1, 1.6, 0.05, 3), sheet, T(0, 0.05, -1.05));
    bb.add(sph(0.13, 20, 14).scale(1.1, 0.75, 1.1), sheet, T(0, 0.13, -1.7));        // head
    bb.add(sph(0.2, 20, 14).scale(1.15, 0.5, 1.6), sheet, T(0, 0.14, -1.18));        // chest
    bb.add(sph(0.17, 20, 14).scale(1.1, 0.45, 1.8), sheet, T(0, 0.12, -0.7));        // hips / legs
    for (const s of [-1, 1]) bb.add(sph(0.075, 16, 10).scale(1, 0.75, 2.6), sheet, T(s * 0.09, 0.12, -0.38));
    // sheet hem folds
    for (let k = 0; k < 5; k++) bb.add(box(TW + 0.01, 0.012, 0.02), sheet, T(0, 0.02, -0.27 - k * 0.3, 0, 0, (k % 2 ? 1 : -1) * 0.04));
  });
  const skin = phong("footSkin", { color: "#cfd9e2", specular: "#ffffff", shininess: 20 });
  const foot = (s: number) => batchInto(body, (bb) => {
    // upright foot, sole towards the door (+z), toes up: a big pale sole, heel bump, five toes on top
    bb.add(sph(0.06, 18, 12).scale(1.05, 1.9, 0.75), skin, T(s * 0.1, 0.17, -0.2, 0, -0.25, 0));
    bb.add(sph(0.045, 14, 10), skin, T(s * 0.1, 0.07, -0.22));
    for (let k = 0; k < 5; k++) {
      const big = s > 0 ? k === 0 : k === 4, r = big ? 0.024 : 0.016 - Math.abs(k - (s > 0 ? 0 : 4)) * 0.0012;
      bb.add(sph(r, 12, 8), skin, T(s * 0.1 + (k - 2) * 0.023 - s * 0.004, 0.28 - Math.abs(k - 2) * 0.012, -0.175));
    }
  });
  foot(-1); foot(1);
  // toe tag on the right big toe
  const tag = grp("toeTag", 0.075, 0.29, -0.17);
  body.add(tag);
  const tagTex = ptex("toeTag", 768, 400, (g, r) => {
    g.clearRect(0, 0, 768, 400);
    g.fillStyle = "#e8cf98"; g.beginPath(); g.moveTo(90, 0); g.lineTo(768, 0); g.lineTo(768, 400); g.lineTo(90, 400); g.lineTo(0, 300); g.lineTo(0, 100); g.closePath(); g.fill();
    for (let i = 0; i < 8; i++) blotch(g, U(r, 100, 700), U(r, 20, 380), U(r, 40, 140), 1.3, "150,110,50", 0.12);
    g.fillStyle = "#f4ead0"; g.beginPath(); g.arc(70, 200, 34, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#8a6b38"; g.lineWidth = 10; g.stroke();
    text(g, "UNCLAIMED", 430, 170, 132, FONT.bold, "#1c1a1a", "center", 640);
    text(g, "No. 5  -  JAN. 1943", 430, 305, 54, FONT.type, "#3a2a1a", "center", 600, "bold");
    g.strokeStyle = "rgba(90,60,30,0.7)"; g.lineWidth = 5; g.strokeRect(120, 40, 620, 330);
  });
  tag.add(mesh(plane(0.26, 0.135), printed("toeTag", tagTex, 0.4, THREE.DoubleSide), T(0.14, -0.1, 0.05, -0.05, -0.1, -0.18)));
  tag.add(mesh(rod(V(0, 0.01, 0), V(0.02, -0.07, 0.045), 0.002, 4), col("#eae2cc")));
  // frost mist (soft sprites on NOINK), animated in update
  const mist = grp("mist", 0, 0, 0); drawer.add(mist);
  const puffs: { s: THREE.Sprite; k: number; m: THREE.SpriteMaterial }[] = [];
  for (let i = 0; i < 22; i++) {
    const m = new THREE.SpriteMaterial({ map: puffTex(), color: new THREE.Color("#e6f6ff"), transparent: true, depthWrite: false, opacity: 0, fog: false });
    const s = new THREE.Sprite(m); s.renderOrder = 12; mist.add(s); puffs.push({ s, k: i / 22, m });
  }
  noInk(mist);
  root.add(drawer);

  // ---------------- steel post-mortem table
  const [tx, ty, tz] = TABLE;
  b.add(boxAt(tx - 1.08, ty - 0.04, tz - 0.42, tx + 1.08, ty, tz + 0.42, 1), steel);
  for (const [a, c] of [[[-1.08, -0.42], [1.08, -0.38]], [[-1.08, 0.38], [1.08, 0.42]], [[-1.08, -0.42], [-1.04, 0.42]], [[1.04, -0.42], [1.08, 0.42]]] as const)
    b.add(boxAt(tx + a[0], ty, tz + a[1], tx + c[0], ty + 0.045, tz + c[1], 1), steel); // raised lip
  b.add(cyl(0.035, 0.035, 0.004, 16), col("#2a3438"), T(tx + 0.95, ty + 0.001, tz)); // drain
  for (const s of [-1, 1]) {
    b.add(lathe([[0.001, 0], [0.24, 0], [0.24, 0.05], [0.1, 0.1], [0.08, ty - 0.2], [0.14, ty - 0.12], [0.14, ty - 0.04], [0.001, ty - 0.04]], 24).scale(1, 1, 0.75), enamel, T(tx + s * 0.62, 0, tz));
  }
  b.add(rbox(0.18, 0.08, 0.3, 0.03), col("#9fb0b4"), T(tx - 0.92, ty + 0.04, tz)); // head block
  // instrument trolley
  const trol = T(0.95, 0, -0.35);
  for (const y of [0.35, 0.85]) b.at(trol, boxAt(-0.32, y - 0.025, -0.22, 0.32, y, 0.22, 1), steel);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { b.at(trol, cyl(0.012, 0.012, 0.88, 8), chrome(), T(sx * 0.3, 0.0, sz * 0.2)); b.at(trol, sph(0.03, 10, 8), col("#222"), T(sx * 0.3, 0.03, sz * 0.2)); }
  b.at(trol, lathe([[0.001, 0], [0.12, 0], [0.15, 0.03], [0.155, 0.04]], 24).scale(1.4, 1, 0.7), enamel, T(-0.1, 0.85, 0)); // kidney dish
  for (let k = 0; k < 5; k++) b.at(trol, box(0.012, 0.004, 0.16), chrome(), T(0.12 + k * 0.03, 0.855, 0.02, 0.1 * k));
  b.at(trol, torus(0.02, 0.004, 6, 16), chrome(), T(0.1, 0.855, -0.12, 0, Math.PI / 2)); // scissors rings
  b.at(trol, torus(0.02, 0.004, 6, 16), chrome(), T(0.14, 0.855, -0.12, 0, Math.PI / 2));
  bottle(b, trol.clone().multiply(T(-0.18, 0.35, 0.05)), 0.24, 0.06, "#5a3a1e", lam("lblFormalin", { map: labelTex("formalin", ["FORMALIN"], { w: 512, h: 160 }) }));
  bottle(b, trol.clone().multiply(T(0.05, 0.35, -0.05)), 0.2, 0.05, "#9fd4cf");
  bottle(b, trol.clone().multiply(T(0.2, 0.35, 0.08)), 0.18, 0.045, "#cbe6e2", undefined, "#2a2a2a", "square");
  // sink + taps + mirror cabinet (left wall)
  const sinkM = T(-3.5, 0, -1.6, Math.PI / 2);
  b.at(sinkM, rbox(0.7, 0.25, 0.5, 0.05), enamel, T(0, 0.8, 0.27));
  b.at(sinkM, boxAt(-0.3, 0.86, 0.06, 0.3, 0.93, 0.48), col("#cfd8d4"));
  for (const s of [-1, 1]) b.at(sinkM, cyl(0.04, 0.04, 0.68, 12), enamel, T(s * 0.25, 0, 0.3));
  for (const s of [-1, 1]) { b.at(sinkM, rod(V(s * 0.12, 1.05, 0.02), V(s * 0.12, 1.05, 0.14), 0.014), chrome()); b.at(sinkM, rod(V(s * 0.12, 1.05, 0.14), V(s * 0.12, 0.98, 0.16), 0.012), chrome()); b.at(sinkM, cyl(0.03, 0.03, 0.02, 4), chrome(), T(s * 0.12, 1.07, 0.06)); }
  b.at(sinkM, boxAt(-0.35, 1.35, 0, 0.35, 1.95, 0.16), enamel);
  b.at(sinkM, plane(0.56, 0.48), phong("mirror", { color: "#9fc6cc", specular: "#ffffff", shininess: 100 }), T(0, 1.65, 0.161));
  // spring scale
  b.at(sinkM, cyl(0.16, 0.16, 0.06, 32).rotateX(Math.PI / 2), enamel, T(0.8, 1.55, 0.03));
  b.at(sinkM, new THREE.CircleGeometry(0.13, 32), printed("scaleDial", clockTex("scale", 4, 10, { face: "#f4f1e4", label: "KILOS" }), 0.3), T(0.8, 1.55, 0.062));
  b.at(sinkM, rod(V(0.8, 1.39, 0.06), V(0.8, 1.1, 0.12), 0.006), chrome());
  b.at(sinkM, lathe([[0.001, 0], [0.18, 0.0], [0.2, 0.05]], 20), chrome(), T(0.8, 1.05, 0.12));
  // bucket + mop by the sink
  b.at(T(-3.15, 0, -0.75), lathe([[0.001, 0], [0.13, 0], [0.16, 0.3], [0.165, 0.31]], 20), phong("bucket", { color: "#9fb2b5", specular: "#fff", shininess: 50 }));
  b.add(rod(V(-3.3, 0.02, -0.5), V(-3.42, 1.4, -0.48), 0.015), WOOD.pine());
  b.add(cyl(0.09, 0.07, 0.16, 10), col("#d8d0b8"), T(-3.3, 0.0, -0.5));
  // coat stand (back-left corner) + the hero's spare hat on it
  coatStand(b, T(-2.7, 0, -2.6), WOOD.dark(), "#5b5246");
  // door (left wall, front) with frosted glass
  const doorGlass = printed("morgueDoorGlass", labelTex("morgueDoorGlass", ["PRIVATE", "STAFF ONLY"], { bg: "#b9d7d6", ink: "#33585a", w: 512, h: 512 }), 0.3);
  door(b, T(-3.49, 0, 1.4, Math.PI / 2), 0.95, 2.15, phong("morgueDoor", { color: "#5d8d86", specular: "#cfe", shininess: 30 }), col("#3e6b65"), doorGlass);
  // high barred window (left wall) - cold night
  windowUnit(b, root, T(-3.48, 2.35, -0.2, Math.PI / 2), 1.0, 0.6, viewTex("night"), col("#3e6b65"), { panesX: 4, panesY: 1, glowK: 1.4 });
  for (let k = 0; k < 5; k++) b.add(rod(V(-3.38, 2.33, -0.65 + k * 0.22), V(-3.38, 2.97, -0.65 + k * 0.22), 0.012), col("#2a3a3e"));
  // enamel signs + clipboard + chart on the back wall (left)
  const signM = (key: string, lines: string[], bg: string, ink: string) => printed(key, labelTex(key, lines, { bg, ink, w: 1024, h: 384, border: ink }), 0.3);
  b.add(rbox(0.7, 0.26, 0.02, 0.02), col("#20304a"), T(-1.9, 2.15, -3.19));
  b.add(plane(0.66, 0.24), signM("signSilence", ["SILENCE"], "#203a6a", "#f3efe0"), T(-1.9, 2.15, -3.175));
  b.add(rbox(0.62, 0.24, 0.02, 0.02), col("#7a1a14"), T(-3.49, 2.0, 0.0, Math.PI / 2));
  b.add(plane(0.58, 0.22), signM("signNoSmoking", ["NO SMOKING"], "#f1ecdb", "#a8191b"), T(-3.475, 2.0, 0.0, Math.PI / 2));
  b.add(box(0.26, 0.36, 0.012), WOOD.pine(), T(0.0, 1.45, -3.19));
  b.add(plane(0.23, 0.3), printed("morgueChart", docTex("morgueChart", { head: "ADMISSIONS", sub: "WESTMINSTER - JAN 1943", lines: 12 }), 0.3), T(0.0, 1.43, -3.18));
  b.add(box(0.12, 0.03, 0.02), chrome(), T(0.0, 1.62, -3.18));
  // floor drain grate
  b.add(cyl(0.16, 0.16, 0.008, 24), col("#3c4a4e"), T(-0.6, 0.0, 0.5));
  for (let k = -3; k <= 3; k++) b.add(box(0.26, 0.012, 0.012), col("#6f8288"), T(-0.6, 0.006, 0.5 + k * 0.035));
  // bench along the right wall + folded sheets
  b.add(boxAt(3.0, 0.42, 0.3, 3.45, 0.47, 2.2, 0.8), WOOD.pine());
  for (const z of [0.4, 2.1]) b.add(boxAt(3.05, 0, z - 0.04, 3.4, 0.42, z + 0.04, 0.8), WOOD.pine());
  for (let k = 0; k < 4; k++) b.add(rbox(0.4, 0.05, 0.32, 0.02), sheet, T(3.22, 0.5 + k * 0.05, 1.6, 0.05 * k));
  // ceiling pipes along the right wall
  pipeRun(b, [V(3.3, H - 0.2, -3.0), V(3.3, H - 0.2, 3.0)], 0.05, col("#6d8a8c"));
  b.build(root);

  // ---------------- clock + lamp
  wallClock(root, T(-1.0, 2.6, -3.2), 0.2, clockTex("morgue", 3, 10, {}), WOOD.dark());
  pendantLamp(root, tx, 2.25, tz, H, { shade: "#2e7a74", inner: "#f4fff6", glow: "#e8fff7", kind: "cone", size: 1.4, cone: 1.25, coneLen: 1.3 });
  lightPool(root, [tx, ty + 0.05, tz], 1.0, "#cff7f0", 0.2);

  // ---------------- shot 18 briefcase on the table (hidden unless shot 18)
  const bc = makeBriefcase({ cuffOpen: 1 });
  bc.position.set(tx - 0.05, ty, tz + 0.3); bc.rotation.y = 0;
  bc.visible = false; root.add(bc);

  const props = { drawer, drawerDoor: doorG, drawerTray: tray, drawerBody: body, toeTag: tag, mist, briefcase: bc };
  root.userData.props = props;
  setPracticals(root, [
    { name: "tableLamp", pos: [tx, 2.25, tz], color: "#e8fff7", power: 1, kind: "pendant" },
    { name: "window", pos: [-3.45, 2.65, -0.2], color: "#7fa6ff", power: 0.3, kind: "window" },
  ]);

  const openPos = (k: number) => {
    doorG.rotation.y = -smooth(0, 0.35, k) * 1.95;
    tray.position.z = smooth(0.28, 1, k) * SLIDE;
  };
  openPos(0);

  const marks: Record<string, V3> = {
    table: [tx, ty, tz], martin: [tx, ty + 0.02, tz], hero1: [tx - 0.55, 0, tz - 0.85], asst1: [tx + 0.5, 0, tz - 0.85],
    lapel: [tx - 0.3, ty + 0.12, tz + 0.08], belt: [tx + 0.1, ty + 0.1, tz + 0.12], briefcase: [tx - 0.05, ty, tz + 0.3], cuff: [tx + 0.25, ty + 0.17, tz + 0.41],
    drawer: [HERO_C.x, HERO_C.y, z1], drawerOpen: [HERO_C.x, HERO_C.y - CELL_H / 2 + 0.06, z1 + SLIDE],
    toeTag: [HERO_C.x + 0.2, HERO_C.y - CELL_H / 2 + 0.25, z1 + SLIDE - 0.12], hero11: [HERO_C.x - 0.75, 0, z1 + 0.9],
    lamp: [tx, 2.25, tz], keyLight: [tx + 0.6, 6, tz + 2.0], keyTarget: [tx, 0.9, tz],
    cam1Pos: [tx + 0.15, 2.45, tz + 3.1], cam1Look: [tx, 0.95, tz - 0.35], cam1EndPos: [tx + 0.1, 2.2, tz + 2.3],
    cam2Pos: [tx - 0.25, 1.22, tz + 0.55], cam2Look: [tx - 0.3, 1.0, tz + 0.05],
    cam10Pos: [HERO_C.x - 0.35, 1.95, 0.75], cam10Look: [HERO_C.x, 0.95, z1 + 0.8],
    cam11Pos: [HERO_C.x - 1.75, 1.6, 1.75], cam11Look: [HERO_C.x - 0.25, 1.0, z1 + 0.95],
    cam18Pos: [tx + 0.4, 1.3, tz + 1.05], cam18Look: [tx + 0.22, 1.05, tz + 0.38],
  };

  const F_CUFF = wordFrame(127); // handcuff CLICK cue on "belt."
  const update = (f: number, t: number, shot: number) => {
    const forced = root.userData.drawerOpen;
    const k = typeof forced === "number" ? forced : shot === 10 ? smooth(0.15, 1.7, t) : shot === 11 ? 1 : 0;
    openPos(k);
    bc.visible = shot === 18 || root.userData.showBriefcase === true;
    const cuffK = typeof root.userData.cuffClosed === "number" ? root.userData.cuffClosed : shot === 18 ? smooth(F_CUFF - 4, F_CUFF, f) : 0;
    bc.userData.setCuff?.(cuffK);
    // mist: spills out of the slot and off the tray, sinking and spreading, loops every 2.4 s
    const dens = Math.min(1, k * 2.2) * (shot === 11 ? 0.55 : 1);
    for (const p of puffs) {
      const u = (t / 2.4 + p.k) % 1, side = (p.k * 7.3) % 1 - 0.5;
      const z = 0.05 + u * (0.3 + k * SLIDE * 0.8), y = 0.1 - u * u * 0.9 + 0.05 * Math.sin(p.k * 20 + t);
      p.s.position.set(side * 0.7 * (0.5 + u), y, z);
      const sz = 0.25 + u * 0.7;
      p.s.scale.set(sz * 1.4, sz, 1);
      p.m.opacity = dens * 0.55 * Math.sin(Math.PI * u) * (0.6 + 0.4 * ((p.k * 13) % 1));
    }
    mist.visible = dens > 0.01;
  };
  update(0, 0, 0);
  return { root, marks, update, env: { indoor: true, fog: ["#4f7f86", 6, 22], sky: ["#0d1a3a", "#2d3f72"] } };
};

/** one fridge door: steel plate, latch lever, two hinges, card holder (label text optional) */
function fridgeDoor(b: Batch, M: THREE.Matrix4, steel: THREE.Material, label: string) {
  const w = CELL_W - 0.06, h = CELL_H - 0.06;
  b.at(M, rbox(w, h, 0.05, 0.015, 2), steel, T(0, 0, 0.025));
  b.at(M, rbox(w - 0.1, h - 0.1, 0.012, 0.01, 2), steel, T(0, 0, 0.052));
  // latch: chunky chrome lever on the right
  b.at(M, rbox(0.06, 0.16, 0.04, 0.012, 2), chrome(), T(w / 2 - 0.08, 0, 0.07));
  b.at(M, rod(V(w / 2 - 0.08, 0.0, 0.09), V(w / 2 - 0.2, -0.02, 0.11), 0.014), chrome());
  b.at(M, sph(0.022, 10, 8), chrome(), T(w / 2 - 0.2, -0.02, 0.11));
  for (const s of [-1, 1]) b.at(M, rbox(0.05, 0.09, 0.03, 0.01, 2), chrome(), T(-w / 2 + 0.03, s * (h / 2 - 0.1), 0.06));
  // card holder
  b.at(M, boxAt(-0.13, h / 2 - 0.15, 0.058, 0.13, h / 2 - 0.06, 0.064), chrome());
  if (label) b.at(M, plane(0.24, 0.075), printed("fdl" + label, labelTex("fdl" + label, [label], { w: 512, h: 160, font: FONT.type }), 0.3), T(0, h / 2 - 0.105, 0.065));
  else b.at(M, plane(0.24, 0.075), col("#efe7cf"), T(0, h / 2 - 0.105, 0.065));
}
void rng; void glowMat; void flat; void stampText; void metal;
