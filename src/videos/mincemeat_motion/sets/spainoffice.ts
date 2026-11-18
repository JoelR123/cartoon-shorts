// SPAINOFFICE (shot 25): sunny Spanish government office, no flags (red / yellow accents only: tile frieze,
// curtains, cushions). Room 6 x 5.6 x 3.6 m (x -3..3, z -2.8..2.8); camera in +z looking towards -z.
//  - big arched window (back wall, left) with a sunny town + palms view, sun shaft and floor pool
//  - ceiling fan (blades spin in update), terracotta floor, whitewashed walls with a red/yellow tile frieze
//  - long dark desk (along x) where the briefcase slides from the OFFICIAL (left, behind) to the HERO (right, front)
//  - bookcase, filing cabinet, potted palms, landscape painting, wall clock, water carafe, stamp rack, papers
//
// MARKS
//  official (behind the desk, left), hero (in front, right), desk (top centre), slideStart / slideEnd (briefcase
//  path on the desk top), fan, window, keyLight/keyTarget (sun through the window), cam25Pos / cam25Look,
//  camWPos / camWLook (wide)
// ANIMATION (update): fan spins; shot 25: briefcase slides slideStart -> slideEnd over t 0.3..1.3 s unless
//  root.userData.manual. root.userData.props: briefcase, fan
import * as THREE from "three";
import type { SetBuilder, V3 } from "../contract";
import {
  Batch, T, V, box, boxAt, plane, flat, cyl, sph, rod, lam, col, phong, brass, printed, glass, tilesTex, plasterTex, woodTex,
  clockTex, viewTex, ptex, text, FONT, room, lightPool, lightCone, windowUnit, bookshelf, filingCabinet, chair, picture,
  papers, pottedPlant, docTex, wallClock, WOOD, setPracticals, mesh, grp, makeBriefcase, U, blotch, rbox, telephone, bottle,
} from "./_interior_kit";

const W = 6, D = 5.6, H = 3.6;
const DESK: V3 = [0, 0.78, -0.4];
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export const build: SetBuilder = () => {
  const root = new THREE.Group(); root.name = "set_spainoffice";
  const dark = WOOD.walnut();
  room(root, {
    w: W, d: D, h: H,
    floor: lam("spFloor", { map: tilesTex("terracotta", { cols: ["#c9673f", "#bf5d38", "#d27448", "#b85a36"], grout: "#8a4a30", tw: 128, th: 128, gloss: 0.08 }) }), floorTile: 1.4,
    wall: lam("spWall", { map: plasterTex("spain", "#f1e6cf") }), wallTile: [2.5, 2.5],
    dado: { mat: lam("spDado", { map: tilesTex("spDado", { cols: ["#e9c54a", "#c8342c", "#e9c54a", "#f2e8d0"], grout: "#7a3a22", tw: 128, th: 128, gloss: 0.3 }) }), h: 1.0, tile: [0.6, 0.6] },
    ceiling: lam("spCeil", { map: plasterTex("spC", "#f4eedf", 0.6) }), skirting: col("#7a3a22"), rail: col("#b8342c"), cornice: col("#efe3c8"),
  });
  const b = new Batch();
  // arched window (back wall, left) + curtains
  windowUnit(b, root, T(-1.3, 0.9, -2.79), 1.3, 2.3, viewTex("spain"), col("#f6f0e2"), { arch: true, panesX: 2, panesY: 3, glowK: 1.45 });
  const curtain = lam("spCurtain", { color: "#c8342c", side: THREE.DoubleSide });
  for (const s of [-1, 1]) {
    const g = new THREE.PlaneGeometry(0.45, 2.7, 12, 1); const p = g.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setZ(i, 0.04 * Math.sin(p.getX(i) * 30));
    g.computeVertexNormals();
    b.add(g, curtain, T(-1.3 + s * 0.95, 2.0, -2.72));
  }
  b.add(rod(V(-2.4, 3.36, -2.7), V(-0.2, 3.36, -2.7), 0.02), brass());
  // desk
  const [dx, dy, dz] = DESK;
  b.add(boxAt(dx - 1.1, dy - 0.05, dz - 0.5, dx + 1.1, dy, dz + 0.5, 0.8), dark);
  b.add(flat(1.9, 0.8, 0.25), lam("spBlotter", { color: "#2f5a3a" }), T(dx, dy + 0.001, dz));
  for (const sx of [-1, 1]) b.add(boxAt(dx + sx * 0.8 - 0.28, 0, dz - 0.45, dx + sx * 0.8 + 0.28, dy - 0.05, dz + 0.45, 0.8), dark);
  b.add(boxAt(dx - 0.52, 0.12, dz + 0.42, dx + 0.52, dy - 0.05, dz + 0.46, 0.8), dark);
  const top = (x: number, z: number, ry = 0) => T(dx + x, dy + 0.002, dz + z, ry);
  papers(b, top(-0.75, -0.15, 0.2), 0.21, 0.297, 6, [printed("spDoc", docTex("spDoc", { head: "MINISTERIO", sub: "Huelva - 1943", lines: 14, stamp: "OFICIAL", stampCol: "#b8231f" }), 0.25)], 2);
  telephone(b, top(0.8, -0.25, -0.5));
  // carafe + glass, stamp rack, nameplate block
  b.add(new THREE.LatheGeometry([[0.001, 0], [0.07, 0], [0.075, 0.12], [0.03, 0.2], [0.032, 0.25], [0.001, 0.25]].map(([a, c]) => new THREE.Vector2(a, c)), 20), glass("#cfe8ef", 0.5), top(-0.35, -0.3));
  bottle(b, top(-0.2, -0.3), 0.11, 0.03, "#dff0f2", undefined, "#dff0f2");
  b.add(boxAt(-0.12, 0, -0.03, 0.12, 0.03, 0.03), dark, top(0.35, -0.3));
  for (let k = 0; k < 4; k++) { b.add(cyl(0.008, 0.008, 0.08, 8), dark, top(0.27 + k * 0.05, -0.3)); b.add(sph(0.016, 10, 8), col("#b8342c"), top(0.27 + k * 0.05, -0.3).multiply(T(0, 0.09, 0))); }
  // chairs (official: behind, red cushion)
  chair(b, T(dx - 0.6, 0, dz - 0.85), dark, lam("spSeat", { color: "#c8342c" }));
  chair(b, T(dx + 0.7, 0, dz + 0.95, Math.PI), dark, lam("spSeat", { color: "#c8342c" }));
  // furniture along the walls
  bookshelf(b, T(1.6, 0, -2.6), 1.4, 2.2, 0.4, dark, 11, 5);
  filingCabinet(b, T(2.7, 0, -0.9, -Math.PI / 2), 0.5, 1.2, 0.6, phong("spCab", { color: "#8a7a5a", specular: "#fff", shininess: 30 }), 4);
  pottedPlant(b, T(-2.55, 0, -2.35), 1.4, "#b8603e", "#3f8a3a", 4);
  pottedPlant(b, T(2.5, 0, 1.4), 1.1, "#c8a040", "#4a9442", 6);
  const land = ptex("spPainting", 1024, 640, (g, r) => {
    const sky = g.createLinearGradient(0, 0, 0, 380); sky.addColorStop(0, "#5aa0e0"); sky.addColorStop(1, "#f5e2b0");
    g.fillStyle = sky; g.fillRect(0, 0, 1024, 640);
    g.fillStyle = "#c99a52"; g.beginPath(); g.moveTo(0, 420); g.quadraticCurveTo(300, 300, 600, 400); g.quadraticCurveTo(800, 340, 1024, 380); g.lineTo(1024, 640); g.lineTo(0, 640); g.fill();
    g.fillStyle = "#f4ecd8"; for (let i = 0; i < 9; i++) { const x = 380 + i * 50, y = 360 + (i % 3) * 18; g.fillRect(x, y, 40, 40); g.fillStyle = "#c8643f"; g.fillRect(x - 4, y - 8, 48, 10); g.fillStyle = "#f4ecd8"; }
    for (let i = 0; i < 30; i++) { g.fillStyle = "#4f7a3a"; g.beginPath(); g.arc(U(r, 0, 1024), U(r, 450, 620), U(r, 10, 22), 0, 7); g.fill(); }
    for (let i = 0; i < 10; i++) blotch(g, U(r, 0, 1024), U(r, 0, 640), U(r, 60, 160), 1.3, "120,90,40", 0.07);
  });
  picture(b, T(0.6, 2.15, -2.79), 1.0, 0.65, printed("spPainting", land, 0.25), lam("spFrame", { color: "#b8893c" }), 0.06);
  b.build(root);
  wallClock(root, T(-2.99, 2.5, -0.6, Math.PI / 2), 0.22, clockTex("spain", 4, 20, { roman: true }), dark);
  // sun: shaft from the window + pool on the floor/desk
  const sun = lightCone(root, [-1.3, 2.6, -2.6], 0.6, 0.9, 2.6, "#fff0c8", 0.16, "sunShaft");
  sun.rotation.x = 0.55;
  lightPool(root, [-0.9, 0.012, -1.0], 1.3, "#ffe8b0", 0.3);
  // ceiling fan
  const fan = grp("fan", 0, H - 0.55, -0.2);
  fan.add(mesh(cyl(0.012, 0.012, 0.5), brass(), T(0, 0.05, 0)));
  fan.add(mesh(cyl(0.09, 0.07, 0.12, 20), brass(), T(0, -0.04, 0)));
  const blades = new THREE.Group(); fan.add(blades);
  for (let k = 0; k < 4; k++) blades.add(mesh(rbox(0.55, 0.012, 0.12, 0.01, 2), WOOD.walnut(), T(Math.cos((k * Math.PI) / 2) * 0.35, 0, -Math.sin((k * Math.PI) / 2) * 0.35, (k * Math.PI) / 2, 0.12)));
  root.add(fan);
  // briefcase on the desk
  const bc = makeBriefcase({ chain: false });
  const slideStart: V3 = [dx - 0.45, dy, dz - 0.15], slideEnd: V3 = [dx + 0.55, dy, dz + 0.22];
  bc.rotation.x = -Math.PI / 2; bc.position.y = 0.05;
  const bcG = grp("briefcase"); bcG.add(bc); bcG.position.set(...slideStart); bcG.rotation.y = 0.25; root.add(bcG);
  root.userData.props = { briefcase: bcG, fan };
  setPracticals(root, [{ name: "window", pos: [-1.3, 2.0, -2.75], color: "#fff0c8", power: 1.5, kind: "window" }]);
  const marks: Record<string, V3> = {
    official: [dx - 0.5, 0, dz - 0.7], hero: [dx + 0.85, 0, dz + 0.85], desk: [dx, dy, dz], slideStart, slideEnd,
    fan: [0, H - 0.55, -0.2], window: [-1.3, 2.0, -2.79], keyLight: [-3.5, 6, -5.5], keyTarget: [0, 0.8, 0],
    cam25Pos: [dx + 0.1, 1.95, 1.75], cam25Look: [dx, 0.95, dz],
    camWPos: [1.9, 1.9, 2.5], camWLook: [-0.4, 1.2, -1.2],
  };
  const update = (f: number, t: number, shot: number) => {
    blades.rotation.y = (f / 30) * 5;
    if (root.userData.manual) return;
    const k = shot === 25 ? smooth(0.3, 1.3, t) : 0;
    bcG.position.set(slideStart[0] + (slideEnd[0] - slideStart[0]) * k, dy, slideStart[2] + (slideEnd[2] - slideStart[2]) * k);
  };
  update(0, 0, 0);
  return { root, marks, update, env: { indoor: true, fog: ["#f0e2c4", 8, 26], sky: ["#3d8de0", "#a6d6f5"] } };
};
void box; void woodTex; void text; void FONT;
