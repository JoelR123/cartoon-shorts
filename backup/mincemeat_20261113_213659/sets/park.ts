// PARK (shots 30, 31): sunny London park. Green-painted bench with cast-iron ends on a gravel path, round cartoon
// trees, a pond with ducks and lily pads, a Victorian lamp post, a litter bin, a flower bed, park railings and the
// London skyline (terraces + a clock tower) beyond the trees.
//
// Layout: bench centred at the origin, facing +z (camera side). Path runs along x behind/under the bench (z -1.2..1.0).
//
// MARKS (names ending in "Mark" = actor feet; the rest props / camera hints):
//   strangerMark [-0.45, 0, 0.15]  STRANGER seated on the left half (feet); seatL [-0.45, 0.46, -0.05] = seat point
//   heroMark     [0.45, 0, 0.15]   HERO seated on the right half;        seatR [0.45, 0.46, -0.05]
//   bench [0, 0, 0]; lamp [2.3, 0, -0.75]; pond [-7.5, 0, -9]
//   cam30 / cam30Look  [0.15, 1.2, 4.6] -> [0, 0.98, 0]        shot 30 two-shot (slow creep in to cam30End)
//   cam30End / cam30EndLook [0.12, 1.18, 4.1] -> [0, 0.98, 0]
//   cam31 / cam31Look  [-0.3, 1.08, 2.4] -> [-0.38, 0.92, 0]   shot 31 punch-in on STRANGER + tray (HERO at frame right)
// ENV: parkDay. Sky #3f7fd4 -> horizon #b9d3ef, fog #b9d3ef 25..300 m.
// ANIMATION: pond ripples drift and the ducks paddle slowly (film time f / 30).
import { THREE, Batch, V, mat, col, metal, glowMat, noInk, bx, M4, ctex, rng, grassHD, skyDome, skyGroup, skyBody, cloudRing, tree, flowers,
  dirAE, FPS, TAU, CLOUD } from "./_exterior_kit";
import type { SetBuilder } from "../contract";

const gravelTex = () => ctex("ext_gravel", 1024, 1024, (g, r) => {
  g.fillStyle = "#d9c49a"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 2600; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,248,228,0.55)" : "rgba(150,120,85,0.4)"; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 2 + r() * 4, 1.5 + r() * 3, r() * 3, 0, TAU); g.fill(); }
});
const pondTex = () => ctex("ext_pond", 1024, 1024, (g, r) => {
  const gr = g.createRadialGradient(512, 512, 60, 512, 512, 512); gr.addColorStop(0, "#2d8fb0"); gr.addColorStop(1, "#4fb3c3");
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024);
  g.strokeStyle = "rgba(220,250,255,0.55)"; g.lineWidth = 5; g.lineCap = "round";
  for (let i = 0; i < 46; i++) { const x = r() * 1024, y = r() * 1024, w = 20 + r() * 60; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.stroke(); }
  for (let i = 0; i < 9; i++) { // lily pads
    const x = 120 + r() * 780, y = 120 + r() * 780, rad = 26 + r() * 22;
    g.fillStyle = "#4e9a3c"; g.beginPath(); g.moveTo(x, y); g.arc(x, y, rad, 0.3, TAU - 0.3); g.closePath(); g.fill();
    if (r() < 0.4) { g.fillStyle = "#f6b8cc"; g.beginPath(); g.arc(x + rad * 0.3, y - rad * 0.2, 9, 0, TAU); g.fill(); }
  }
});
const clockTex = () => ctex("ext_bigclock", 256, 256, (g) => {
  g.fillStyle = "#f4ead0"; g.strokeStyle = "#2a2a35"; g.lineWidth = 10; g.beginPath(); g.arc(128, 128, 110, 0, TAU); g.fill(); g.stroke();
  g.lineWidth = 7; for (let i = 0; i < 12; i++) { const a = (i * TAU) / 12; g.beginPath(); g.moveTo(128 + 82 * Math.cos(a), 128 + 82 * Math.sin(a)); g.lineTo(128 + 98 * Math.cos(a), 128 + 98 * Math.sin(a)); g.stroke(); }
  g.lineWidth = 10; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 60); g.moveTo(128, 128); g.lineTo(180, 140); g.stroke();
});

export const build: SetBuilder = () => {
  const root = new THREE.Group(); root.name = "set_park";
  const b = new Batch(), r = rng(30);
  // ---------------- ground: lawn, gravel path ----------------
  const lawn = mat("parkLawn", () => { const t = grassHD().clone(); t.repeat.set(1, 1); t.needsUpdate = true; return { map: t }; });
  const lg = new THREE.PlaneGeometry(400, 400, 1, 1).rotateX(-Math.PI / 2), luv = lg.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < luv.count; i++) luv.setXY(i, luv.getX(i) * 100, luv.getY(i) * 100);
  b.add(lg, lawn);
  const grav = mat("parkGravel", () => ({ map: gravelTex() }));
  const path = (pts: [number, number][], w: number) => { // ribbon along a polyline, 1 cm above the lawn
    const P: number[] = [], U: number[] = [], I: number[] = [];
    let len = 0;
    pts.forEach(([x, z], i) => {
      const [px, pz] = pts[Math.max(0, i - 1)], [nx, nz] = pts[Math.min(pts.length - 1, i + 1)], dx = nx - px, dz = nz - pz, n = Math.hypot(dx, dz) || 1;
      if (i) len += Math.hypot(x - pts[i - 1][0], z - pts[i - 1][1]);
      P.push(x - (dz / n) * w / 2 * -1, 0.012, z - (dx / n) * w / 2, x + (dz / n) * w / 2 * -1, 0.012, z + (dx / n) * w / 2); U.push(0, len / 4, w / 4, len / 4);
      if (i) { const a = (i - 1) * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    });
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
    g.setAttribute("normal", new THREE.Float32BufferAttribute(P.map((_, k) => (k % 3 === 1 ? 1 : 0)), 3));
    b.add(g, grav);
  };
  path(Array.from({ length: 30 }, (_, i) => { const x = -40 + i * 2.8; return [x, -0.1 + 0.9 * Math.sin(x * 0.05) - (x < -6 ? (x + 6) * 0.25 : 0)] as [number, number]; }), 2.6);
  path(Array.from({ length: 16 }, (_, i) => [2.5 + i * 0.4 + Math.sin(i * 0.3) * 1.5, -1.5 - i * 2.2] as [number, number]), 2.0);
  // ---------------- bench ----------------
  const wood = col("#3f7a4a"), iron = metal("#2a2e36", "#8892a8", 35);
  for (let k = 0; k < 4; k++) bx(b, wood, -0.95, 0.43, -0.22 + k * 0.12 - 0.05, 0.95, 0.47, -0.22 + k * 0.12 + 0.05);                  // seat slats
  for (let k = 0; k < 3; k++) bx(b, wood, -0.95, 0.6 + k * 0.14, -0.33 - k * 0.035, 0.95, 0.7 + k * 0.14, -0.29 - k * 0.035);          // back slats
  for (const x of [-0.88, 0.88]) {
    bx(b, iron, x - 0.03, 0, 0.1, x + 0.03, 0.43, 0.16); bx(b, iron, x - 0.03, 0, -0.3, x + 0.03, 1.0, -0.24);
    bx(b, iron, x - 0.03, 0.4, -0.3, x + 0.03, 0.45, 0.2); bx(b, iron, x - 0.03, 0.58, -0.05, x + 0.03, 0.63, 0.22); // armrest
    b.add(new THREE.SphereGeometry(0.045, 8, 6), iron, M4(x, 0.62, 0.22));
  }
  bx(b, col("#c9b28a"), -0.25, 0.71, -0.36, 0.25, 0.78, -0.355); // small plaque
  // ---------------- lamp post, bin, flower bed ----------------
  const lampI = metal("#23302a", "#7d948a", 35);
  b.add(new THREE.CylinderGeometry(0.16, 0.22, 0.45, 12).translate(0, 0.22, 0), lampI, M4(2.3, 0, -0.75));
  b.add(new THREE.CylinderGeometry(0.06, 0.09, 3.2, 10).translate(0, 1.6, 0), lampI, M4(2.3, 0.4, -0.75));
  b.add(new THREE.CylinderGeometry(0.28, 0.16, 0.5, 6), mat("parkLampGlass", () => ({ color: "#f3ead0" })), M4(2.3, 3.85, -0.75));
  b.add(new THREE.ConeGeometry(0.36, 0.32, 6), lampI, M4(2.3, 4.25, -0.75));
  b.add(new THREE.CylinderGeometry(0.22, 0.2, 0.75, 14, 1, true).translate(0, 0.37, 0), mat("parkBin", () => ({ color: "#2f5d3a", side: THREE.DoubleSide })), M4(-1.6, 0, -0.55));
  b.add(new THREE.TorusGeometry(0.22, 0.025, 6, 16).rotateX(Math.PI / 2), lampI, M4(-1.6, 0.75, -0.55));
  b.add(new THREE.SphereGeometry(1, 20, 10, 0, TAU, 0, Math.PI / 2), col("#7a5536"), M4(4.8, -0.05, -4.2, 0, [2.6, 0.32, 1.6])); // flower bed soil
  for (let k = 0; k < 14; k++) flowers(b, 3.0 + (k % 7) * 0.55, 0.22, -4.9 + Math.floor(k / 7) * 0.9 + (k % 2) * 0.2, 0.28, 0.22, 0.28, k % 3 ? ["#e8423c", "#f4d24a"] : ["#f3a9bb", "#ffffff"], 6, k + 3);
  // ---------------- pond with stone rim and ducks ----------------
  const pondM = mat("parkPond", () => ({ map: pondTex() }));
  const pond = new THREE.Mesh(new THREE.CircleGeometry(5.2, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: pondTex(), fog: true }));
  pond.scale.set(1.5, 1, 1); pond.position.set(-7.5, 0.03, -9); root.add(noInk(pond)); void pondM;
  b.add(new THREE.TorusGeometry(5.2, 0.22, 8, 48).rotateX(Math.PI / 2), col("#c9c0ae"), M4(-7.5, 0.05, -9, 0, [1.5, 1, 1]));
  const ducks: THREE.Group[] = [];
  for (let k = 0; k < 3; k++) {
    const d = new THREE.Group(), db = new Batch(), bodyC = k === 1 ? col("#f4f0e6") : col("#8a6a4a");
    db.add(new THREE.SphereGeometry(1, 14, 10), bodyC, M4(0, 0.12, 0, 0, [0.28, 0.14, 0.17]));
    db.add(new THREE.SphereGeometry(0.1, 12, 10), k === 1 ? col("#f4f0e6") : col("#2f7a4a"), M4(0.2, 0.3, 0));
    db.add(new THREE.ConeGeometry(0.04, 0.12, 8).rotateZ(-Math.PI / 2), col("#f0a83a"), M4(0.32, 0.29, 0));
    db.build(d); d.position.set(-7.5, 0.03, -9); ducks.push(d); root.add(d);
  }
  // ---------------- trees, hedges, railings ----------------
  for (const [k, x, z, h] of [["tree_oak", -5, -4.5, 8.5], ["tree_fat", 6.5, -6.5, 7.5], ["tree_default", -13, -6, 9], ["tree_oak", 12, -12, 10], ["tree_detailed", -2, -17, 9.5],
    ["tree-high-round", 4, -20, 10], ["tree_oak", -16, -18, 11], ["tree_fat", 17, -3, 8], ["tree_default", -19, 2, 9], ["tree_oak", 9, 6, 8.5], ["tree_fat", -10, 7, 8]] as const) tree(b, k, x, z, h);
  for (let x = -30; x < 30; x += 3.3) if (Math.abs(x) > 3) tree(b, "hedge", x, -26, 1.4);
  const rail = metal("#1f2530", "#7d86a0", 30);
  for (let x = -40; x < 40; x += 0.25) bx(b, rail, x - 0.015, 0, -27.2, x + 0.015, 1.2, -27.17);
  bx(b, rail, -40, 1.05, -27.22, 40, 1.1, -27.15);
  // ---------------- London beyond: terraces and a clock tower ----------------
  const brick = [col("#b9785a"), col("#c99a6a"), col("#a8705a")], roof = col("#6d7385");
  for (let i = 0; i < 26; i++) {
    const x = -70 + i * 5.6, z = -45 - (i % 3) * 2, h = 10 + (i % 4) * 2.5;
    bx(b, brick[i % 3], x, 0, z - 8, x + 5.4, h, z);
    b.add(new THREE.ConeGeometry(4.2, 2.6, 4).rotateY(Math.PI / 4), roof, M4(x + 2.7, h + 1.3, z - 4, 0, [0.9, 1, 1.4]));
    for (let w = 0; w < 2; w++) for (let fl = 0; fl < Math.floor(h / 3.2); fl++) bx(b, col("#5c6d98"), x + 1 + w * 2.4, 1.2 + fl * 3.2, z, x + 2 + w * 2.4, 2.6 + fl * 3.2, z + 0.05);
  }
  const stone = col("#d9c08c");
  bx(b, stone, 22, 0, -84, 30, 52, -76);                                    // clock tower shaft
  bx(b, stone, 21, 52, -85, 31, 62, -75);                                   // clock stage
  b.add(new THREE.ConeGeometry(6.4, 18, 4).rotateY(Math.PI / 4), col("#5a6070"), M4(26, 71, -80)); // spire
  for (let k = 0; k < 8; k++) bx(b, col("#c7ad78"), 22 + k, 0, -75.9, 22.3 + k, 52, -75.7);
  const clock = new THREE.Mesh(new THREE.CircleGeometry(3.6, 32), mat("parkClock", () => ({ map: clockTex() })));
  clock.position.set(26, 57, -74.9); root.add(clock);
  b.build(root);
  // ---------------- sky ----------------
  root.add(skyGroup(
    skyDome(["#b9d3ef", "#9cc1ec", "#6fa4e2", "#4f8cdb", "#3f7fd4", "#2f6cc4"], [0, 3, 8, 16, 30, 60]),
    skyBody(dirAE(60, 52), 1.6, "#fffbe8", 2.2, 14, "#fff2c8", 0.35),
    cloudRing(CLOUD, [[-30, 10, 260, 1], [15, 14, 300, 2], [50, 9, 240, 3], [-75, 16, 320, 4], [110, 12, 280, 5], [170, 10, 300, 6], [-140, 13, 260, 7]], 700),
  ));
  const update = (f: number) => {
    const time = f / FPS;
    (pond.material as THREE.MeshBasicMaterial).map!.offset.set(time * 0.004, time * 0.002);
    ducks.forEach((d, k) => {
      const a = time * 0.12 + k * 2.1, rr = 2.2 + k * 0.9;
      d.position.set(-7.5 + Math.cos(a) * rr * 1.4, 0.03 + 0.02 * Math.sin(time * 3 + k), -9 + Math.sin(a) * rr);
      d.rotation.y = -a - Math.PI / 2 + Math.PI;
    });
  };
  update(0);
  return {
    root,
    marks: {
      strangerMark: [-0.45, 0, 0.15], heroMark: [0.45, 0, 0.15], seatL: [-0.45, 0.46, -0.05], seatR: [0.45, 0.46, -0.05],
      bench: [0, 0, 0], lamp: [2.3, 0, -0.75], pond: [-7.5, 0, -9],
      cam30: [0.15, 1.2, 4.6], cam30Look: [0, 0.98, 0], cam30End: [0.12, 1.18, 4.1], cam30EndLook: [0, 0.98, 0],
      cam31: [-0.3, 1.08, 2.4], cam31Look: [-0.38, 0.92, 0],
    },
    update,
    env: { sky: ["#3f7fd4", "#b9d3ef"], fog: ["#b9d3ef", 25, 300] },
  };
};
void V; void glowMat;
