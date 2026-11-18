// BUNKS (THE MEDIC WHO REFUSED A GUN): a 1942 wooden barracks hut at night. Hut x -3..3, z -4.4..3.7 (door at +z,
// open to the camera beyond it), ceiling 3.0 with tie beams. Two rows of iron double bunks (head at the wall) with olive
// blankets, footlockers, boots, rifle racks between the bunks, three hanging bulbs (practicals, the middle one = mark
// lamp), a pot-belly stove at the back, moonlight through the side windows. Boots fly at Doss on BOOT_FRAMES.
import * as THREE from "three";
import { Batch, T, V, boxAt, cyl, sph, rbox, rod, lathe, plane, mesh, lam, col, phong, glowMat, halo, lightPool, lightCone, room, woodTex, printed, noInk, ctex, U, rng } from "./_interior_kit";
import { AO, Practicals } from "./cobra_kit";
import { plankCob } from "../paint";
import { BOOT_FRAMES } from "../props";
import { GRAY_MARKS } from "./_graybox";
import { blanketTex, boardTex, rifle, softDot } from "./doss_kit";
import type { SetBuilder, V3 } from "../contract";

const G = GRAY_MARKS.bunks;
const HW = 3.0, Z0 = -4.4, Z1 = 3.7, CH = 3.0;
const BUNK_Z = [-3.6, -2.0, -0.4, 1.2, 2.8], GAP_Z = [-2.8, -1.2, 0.4, 2.0];

export const build: SetBuilder = () => {
  const root = new THREE.Group(); root.name = "set_bunks";
  const b = new Batch(), ao = new AO(), pr = new Practicals(), r = rng(1942);
  const g0 = new THREE.Group(); g0.position.z = (Z0 + Z1) / 2; root.add(g0);
  const wallM = lam("bkWall", { map: plankCob("bkWall", 8), color: "#a27a52" });
  room(g0, { w: HW * 2, d: Z1 - Z0, h: CH, floor: lam("bkFloor", { map: woodTex("bkFloor", "#8a6440", { planks: 96 }) }), floorTile: 2,
    wall: wallM, wallTile: [1.6, 1.6], ceiling: lam("bkCeil", { map: woodTex("bkCeil", "#5e4630", { planks: 128 }) }), ceilTile: 2.4,
    skirting: col("#4a3424"), skipFront: true });
  // front wall with the doorway (|x| < 0.65, lintel 2.2): boxes so they read from outside too
  const frontM = lam("bkFront", { map: plankCob("bkFront", 8), color: "#9a7450" });
  b.add(boxAt(-HW, 0, Z1, -0.65, CH, Z1 + 0.12, 1.6), frontM); b.add(boxAt(0.65, 0, Z1, HW, CH, Z1 + 0.12, 1.6), frontM);
  b.add(boxAt(-0.65, 2.2, Z1, 0.65, CH, Z1 + 0.12, 1.6), frontM);
  const trim = lam("bkTrim", { color: "#5a3e28" });
  for (const s of [-1, 1]) b.add(boxAt(s * 0.65 - 0.06, 0, Z1 - 0.03, s * 0.65 + 0.06, 2.26, Z1 + 0.15), trim);
  b.add(boxAt(-0.71, 2.2, Z1 - 0.03, 0.71, 2.3, Z1 + 0.15), trim);
  // open door leaf swung inward against the front wall
  b.add(boxAt(0.7, 0.02, Z1 - 0.06, 1.55, 2.15, Z1 - 0.02), lam("bkDoor", { map: woodTex("bkDoor", "#7a5634", { planks: 0 }) }));
  // framing: studs + tie beams + a centre beam
  const stud = lam("bkStud", { map: woodTex("bkStud", "#6a4a30") });
  for (const z of [Z0 + 0.1, ...GAP_Z.map((g) => g), 3.55]) for (const s of [-1, 1]) b.add(boxAt(s * HW - 0.07, 0, z - 0.06, s * HW + 0.07, CH, z + 0.06), stud);
  for (const z of [-2.8, -1.2, 0.4, 2.0]) b.add(boxAt(-HW, 2.78, z - 0.08, HW, 2.94, z + 0.08), stud);
  b.add(boxAt(-0.1, 2.86, Z0, 0.1, CH, Z1), stud);
  // ---- bunks
  const iron = phong("bkIron", { color: "#3c3e3c", specular: "#9aa0a0", shininess: 30 });
  const mattress = lam("bkMatt", { color: "#d8cfb4" }), blanket = lam("bkBlanket", { map: blanketTex() }), pillow = col("#f2eee2");
  const locker = lam("bkLocker", { map: woodTex("bkLocker", "#5f6038", { planks: 0 }) }), brass = phong("bkBrass", { color: "#b08a3a", specular: "#ffe8a8", shininess: 60 });
  const boot = lam("bkBoot", { color: "#3e2a1c" });
  for (const s of [-1, 1]) for (const [i, z] of BUNK_Z.entries()) {
    const xh = s * 2.85, xf = s * 0.95, x0 = Math.min(xh, xf), x1 = Math.max(xh, xf), cx = (x0 + x1) / 2;
    for (const x of [xh, xf]) for (const dz of [-0.4, 0.4]) b.add(cyl(0.025, 0.025, 1.78, 8), iron, T(x, 0, z + dz));
    for (const x of [xh, xf]) for (const y of [0.3, 0.72, 1.3, 1.72]) b.add(rod(V(x, y, z - 0.4), V(x, y, z + 0.4), 0.016, 6), iron);
    for (const dz of [-0.4, 0.4]) for (const y of [0.36, 1.36]) b.add(rod(V(x0, y, z + dz), V(x1, y, z + dz), 0.018, 6), iron);
    for (const y of [0.36, 1.36]) {
      b.add(rbox(1.84, 0.12, 0.78, 0.05), mattress, T(cx, y + 0.06, z));
      const fold = (i + (y > 1 ? 1 : 0) + (s > 0 ? 1 : 0)) % 3 === 0;
      if (fold) b.add(rbox(0.42, 0.12, 0.6, 0.04), blanket, T(cx - s * 0.6, y + 0.18, z)); // folded square at the foot
      else b.add(rbox(1.42, 0.04, 0.82, 0.02), blanket, T(cx - s * 0.2, y + 0.135, z, 0, 0, (hashS(i, y) - 0.5) * 0.04));
      b.add(rbox(0.3, 0.1, 0.56, 0.05), pillow, T(xh - s * 0.25, y + 0.17, z, 0, 0.1));
    }
    // footlocker at the foot, boots under the bunk
    b.add(boxAt(Math.min(s * 0.92, s * 0.58), 0, z - 0.36, Math.max(s * 0.92, s * 0.58), 0.34, z + 0.36), locker);
    for (const dz of [-0.3, 0.3]) b.add(boxAt(Math.min(s * 0.92, s * 0.58) - 0.005, 0.27, z + dz - 0.02, Math.max(s * 0.92, s * 0.58) + 0.005, 0.34, z + dz + 0.02), brass);
    b.add(boxAt(s * 0.575 - 0.01, 0.12, z - 0.1, s * 0.575 + 0.01, 0.24, z + 0.1), lam("bkStencil", { color: "#e8e0c4" }));
    for (const k of [0, 1]) { const bx = s * (1.35 + 0.08 * k), bz = z - 0.12 + 0.16 * k; b.add(rbox(0.26, 0.1, 0.1, 0.04), boot, T(bx, 0.05, bz)); b.add(rbox(0.1, 0.22, 0.1, 0.04), boot, T(bx + s * 0.08, 0.15, bz)); }
    ao.blob(cx, z, 1.05, 0.5);
  }
  // rifle racks on the side walls between bunks (3 rifles each) + a shelf with helmets and kit bags
  const rack = lam("bkRack", { map: woodTex("bkRack", "#6a4a2c") }), helmet = phong("bkHelmet", { color: "#4f5636", specular: "#a0a080", shininess: 18 });
  for (const s of [-1, 1]) for (const zg of GAP_Z) {
    b.add(boxAt(Math.min(s * 2.93, s * 2.72), 0.02, zg - 0.32, Math.max(s * 2.93, s * 2.72), 0.1, zg + 0.32), rack);
    b.add(boxAt(Math.min(s * 2.93, s * 2.84), 1.0, zg - 0.32, Math.max(s * 2.93, s * 2.84), 1.08, zg + 0.32), rack);
    for (let k = -1; k <= 1; k++) rifle(b, T(s * 2.8, 0.08, zg + k * 0.2, 0, 0, -s * 0.12));
    b.add(boxAt(Math.min(s * 2.93, s * 2.65), 2.3, zg - 0.4, Math.max(s * 2.93, s * 2.65), 2.34, zg + 0.4), rack);
    b.add(sph(0.16, 14, 8, ), helmet, T(s * 2.8, 2.34, zg - 0.18, 0, 0, 0, [1, 0.7, 1.1]));
    b.add(rbox(0.26, 0.24, 0.34, 0.1), lam("bkKit", { color: "#7a7448" }), T(s * 2.78, 2.46, zg + 0.18));
  }
  // windows (moonlit panes) high on both side walls in the gaps; moon pools on the floor from the right side
  const pane = new THREE.MeshBasicMaterial({ color: new THREE.Color("#6f8ccc").multiplyScalar(0.85), map: ctex("bkMoonPane", 128, 128, (g) => { const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, "#9ab8f0"); gr.addColorStop(1, "#40588a"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); g.fillStyle = "rgba(255,255,255,0.5)"; for (let i = 0; i < 10; i++) g.fillRect((i * 37) % 128, (i * 23) % 60, 2, 2); }) });
  const sash = lam("bkSash", { color: "#e6dcc4" });
  const beamTex = ctex("bkBeam", 64, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(255,255,255,0.55)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 256); const gx = g.createLinearGradient(0, 0, 64, 0); g.globalCompositeOperation = "destination-in"; gx.addColorStop(0, "rgba(0,0,0,0)"); gx.addColorStop(0.2, "rgba(0,0,0,1)"); gx.addColorStop(0.8, "rgba(0,0,0,1)"); gx.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gx; g.fillRect(0, 0, 64, 256); });
  const beamM = new THREE.MeshBasicMaterial({ map: beamTex, color: new THREE.Color("#8fb0ff").multiplyScalar(0.32), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
  for (const s of [-1, 1]) for (const zg of GAP_Z) {
    const w = new THREE.Mesh(plane(0.7, 0.85), pane); w.position.set(s * (HW - 0.02), 1.85, zg); w.rotation.y = -s * Math.PI / 2; root.add(noInk(w));
    b.add(boxAt(Math.min(s * 2.99, s * 2.9), 1.39, zg - 0.42, Math.max(s * 2.99, s * 2.9), 1.43, zg + 0.42), sash);
    b.add(boxAt(Math.min(s * 2.99, s * 2.93), 2.27, zg - 0.42, Math.max(s * 2.99, s * 2.93), 2.31, zg + 0.42), sash);
    b.add(boxAt(Math.min(s * 2.99, s * 2.94), 1.43, zg - 0.02, Math.max(s * 2.99, s * 2.94), 2.27, zg + 0.02), sash);
    b.add(boxAt(Math.min(s * 2.99, s * 2.94), 1.83, zg - 0.38, Math.max(s * 2.99, s * 2.94), 1.87, zg + 0.38), sash);
    for (const dz of [-0.38, 0.38]) b.add(boxAt(Math.min(s * 2.99, s * 2.93), 1.43, zg + dz - 0.03, Math.max(s * 2.99, s * 2.93), 2.27, zg + dz + 0.03), sash);
    if (s > 0) {
      lightPool(root, [1.2, 0.012, zg + 0.15], 0.55, "#7a9cff", 0.3, false, 1.6);
      const beam = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 2.6).translate(0, -1.3, 0), beamM); beam.position.set(2.95, 2.25, zg); beam.rotation.set(0, Math.PI / 2, 0); beam.rotateX(-0.62); beam.renderOrder = 10; root.add(noInk(beam));
    }
  }
  // ---- hanging bulbs (the middle one = mark lamp) with tin shades: practicals
  const shade = phong("bkShade", { color: "#3d4a3c", specular: "#c0c8b0", shininess: 30, side: THREE.DoubleSide });
  for (const z of [-3.0, G.lamp[2], 2.5]) {
    const [lx, ly] = [G.lamp[0], G.lamp[1]];
    b.add(cyl(0.006, 0.006, CH - ly - 0.1, 5), col("#1a1a1a"), T(lx, ly + 0.1, z));
    b.add(cyl(0.025, 0.025, 0.06, 8), col("#2a2a2a"), T(lx, ly + 0.06, z));
    b.add(lathe([[0.03, 0.06], [0.08, 0.04], [0.2, -0.06], [0.21, -0.07]], 18), shade, T(lx, ly, z));
    const bulb = new THREE.Mesh(sph(0.05, 12, 10), glowMat("#fff2cc", 7)); bulb.position.set(lx, ly - 0.03, z); root.add(noInk(bulb));
    halo(root, [lx, ly - 0.05, z], 1.1, "#ffcf8a", 0.55);
    lightCone(root, [lx, ly - 0.05, z], 0.18, 1.5, 2.5, "#ffd9a0", 0.06);
    lightPool(root, [lx, 0.01, z], 1.6, "#ffcf8a", 0.22);
    pr.add(root, [lx, ly - 0.1, z], "#ffc070", { night: 5, interior: 5 }, { kind: "bulb", dist: 7.5, flick: 0.04, name: "bulb" + z });
  }
  // pot-belly stove at the back with a glowing grate + flue
  const stoveM = phong("bkStove", { color: "#2a2a2c", specular: "#8a8a90", shininess: 25 });
  b.add(lathe([[0.001, 0.12], [0.28, 0.12], [0.34, 0.35], [0.36, 0.6], [0.3, 0.85], [0.2, 0.95], [0.001, 0.95]], 20), stoveM, T(0, 0, -3.85));
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.78; b.add(cyl(0.025, 0.04, 0.14, 6), stoveM, T(Math.cos(a) * 0.22, 0, -3.85 + Math.sin(a) * 0.22)); }
  b.add(cyl(0.07, 0.07, CH - 0.95, 10), stoveM, T(0, 0.95, -3.85));
  const grate = new THREE.Mesh(new THREE.CircleGeometry(0.12, 16), glowMat("#ff7a2a", 3)); grate.position.set(0, 0.45, -3.85 + 0.35); root.add(noInk(grate));
  halo(root, [0, 0.45, -3.4], 0.9, "#ff8a3a", 0.5);
  pr.add(root, [0, 0.5, -3.3], "#ff9040", { night: 1.6, interior: 1.6 }, { kind: "fire", dist: 4, name: "stove" });
  b.add(boxAt(-0.6, 0, -4.38, 0.6, 0.02, -3.2), col("#5a5048")); // hearth plate
  // back wall: LIGHTS OUT sign, a notice board with papers, a coat hook row with field jackets
  const signM = printed("bkSign", boardTex("lightsout", [["LIGHTS OUT", 120], ["2200 HRS", 84, "#7a2a24"]]), 0.3);
  b.add(plane(1.3, 0.49), signM, T(-1.6, 2.15, Z0 + 0.02));
  const notice = printed("bkNotice", boardTex("notice", [["CO. B  307th INF.", 64], ["DUTY ROSTER", 80, "#24346a"], ["KP  -  GUARD  -  DRILL 0600", 44]], "#efe4c8", "#2a2a30", 1024, 640, "#5a3e28"), 0.3);
  b.add(boxAt(1.0, 1.4, Z0, 2.3, 2.3, Z0 + 0.03), lam("bkCork", { color: "#9a7448" }));
  b.add(plane(1.2, 0.75), notice, T(1.65, 1.85, Z0 + 0.04));
  for (const x of [-2.6, -2.3, 2.3, 2.6]) { b.add(cyl(0.015, 0.015, 0.1, 5), stud, T(x, 1.75, Z0 + 0.02, 0, Math.PI / 2)); b.add(rbox(0.32, 0.6, 0.12, 0.05), lam("bkJacket", { color: "#6a6440" }), T(x, 1.42, Z0 + 0.1)); }
  ao.wall(-HW, Z0, HW, Z0, [0, 1], 0.8, 0.6); ao.wall(-HW, Z0, -HW, Z1, [1, 0], 0.8, 0.5); ao.wall(HW, Z0, HW, Z1, [-1, 0], 0.8, 0.5);
  for (let i = 0; i < 20; i++) ao.blob(U(r, -2, 2), U(r, -4, 3.5), U(r, 0.3, 0.7), U(r, 0.2, 0.5));
  b.build(root);
  ao.build(root);
  pr.attach(root);

  // ---- flying boots (BOOT_FRAMES): from sol0 / sol2 hands to the floor around Doss, in a 9-frame arc
  const bootG = new THREE.Group(); root.add(bootG);
  // released from the thrower's cocked hand (high, toward Doss), they fly a ballistic arc and land in the aisle round him
  const from: V3[] = [[G.sol0[0] - 0.25, 1.75, G.sol0[2] + 0.05], [G.sol2[0] + 0.25, 1.75, G.sol2[2] - 0.05], [G.sol0[0] - 0.25, 1.75, G.sol0[2] + 0.05]];
  const D0 = G.doss, land: V3[] = [[D0[0] + 0.5, 0.05, D0[2] + 0.3], [D0[0] + 0.15, 0.05, D0[2] + 0.6], [D0[0] + 0.45, 0.05, D0[2] - 0.45]];
  const FLY = 11, APEX = [0.55, 0.45, 0.6];
  const boots = from.map(() => { const o = new THREE.Group(); o.add(mesh(rbox(0.26, 0.1, 0.1, 0.04), boot), mesh(rbox(0.1, 0.22, 0.1, 0.04), boot, T(0.08, 0.1, 0))); o.visible = false; bootG.add(o); return o; });
  const update = (f: number) => {
    boots.forEach((o, i) => {
      const n = f - BOOT_FRAMES[i];
      o.visible = n >= 0;
      if (n < 0) return;
      // ballistic: straight-line ground track, parabolic height (apex above the chord), one tumble; then a short skid-bounce
      const k = Math.min(1, n / FLY), a = from[i], c = land[i];
      const b = n > FLY ? Math.min(1, (n - FLY) / 6) : 0, hop = n > FLY ? 0.09 * Math.sin(Math.PI * b) : 0;
      const sx = (c[0] - a[0]) * 0.12 * b, sz = (c[2] - a[2]) * 0.12 * b;
      o.position.set(a[0] + (c[0] - a[0]) * k + sx, a[1] + (c[1] - a[1]) * k + 4 * APEX[i] * k * (1 - k) + hop, a[2] + (c[2] - a[2]) * k + sz);
      const spin = 2 * Math.PI * (k + 0.15 * b);
      o.rotation.set(spin * 1.1, i * 1.3 + 0.6 * k, (i % 2 ? Math.PI / 2 : 0) * Math.min(1, k + b) + 0.4 * spin * (1 - b));
    });
  };
  update(0);
  void softDot;
  return { root, marks: { ...G }, update, env: { indoor: true } };
};
const hashS = (a: number, b: number) => { const s = Math.sin(a * 91.7 + b * 47.3) * 43758.5; return s - Math.floor(s); };
