// KIDROOM (THE COBRA EFFECT analogy cutaway): a cosy kid's bedroom. Room x -2.6..2.6, z -2.2..2.4, ceiling 2.7.
// Bed against the back wall (left), dresser with the BUG JAR (mark jar, top 0.78), bedside lamp (bulb = mark lamp),
// star wallpaper, plank floor + round rug, toys, a bug poster and a butterfly net. Little cartoon beetles crawl over the
// floor, the back wall and the side wall; how many are out = bugsAt(f).
import * as THREE from "three";
import { Batch, T, V, boxAt, cyl, sph, lathe, torus, rod, TAU, U, pick, ptex, text, FONT, rbox, mesh, plane, lam, phong, col, brass, printed, glowMat, glass, room, woodTex, picture, halo, noInk, paperBase } from "./_interior_kit";
import { AO, Practicals, hash } from "./cobra_kit";
import { rng, ctex } from "../paint";
import { bugsAt } from "../props";
import { FPS } from "../story";
import { GRAY_MARKS } from "./_graybox";
import type { SetBuilder } from "../contract";

const G = GRAY_MARKS.kidroom;

const starPaper = () => ctex("cobKidWall", 512, 512, (g, r) => {
  g.fillStyle = "#7fa8d8"; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 64) { g.fillStyle = "rgba(255,255,255,0.08)"; g.fillRect(x, 0, 28, 512); }
  const star = (x: number, y: number, s: number, c: string) => { g.fillStyle = c; g.beginPath(); for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU - Math.PI / 2, rr = k % 2 ? s * 0.45 : s; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); };
  for (let i = 0; i < 14; i++) star(U(r, 20, 492), U(r, 20, 492), U(r, 10, 22), pick(r, ["#ffe27a", "#fff4c8", "#ffd0a0"]));
  for (let i = 0; i < 20; i++) { g.fillStyle = "rgba(255,255,255,0.6)"; g.beginPath(); g.arc(U(r, 0, 512), U(r, 0, 512), 3, 0, TAU); g.fill(); }
});
const quiltTex = () => ctex("cobQuilt", 512, 512, (g, r) => {
  const cs = ["#e85a4a", "#ffd27a", "#6ab07a", "#7ab0e0", "#f4f0e6", "#e88ac0"];
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = pick(r, cs); g.fillRect(x * 64, y * 64, 64, 64); if (r() < 0.4) { g.fillStyle = "rgba(255,255,255,0.4)"; for (let k = 0; k < 4; k++) g.fillRect(x * 64 + 8 + k * 14, y * 64 + 8, 6, 48); } }
  g.strokeStyle = "rgba(255,255,255,0.7)"; g.setLineDash([6, 6]); g.lineWidth = 3; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 512); g.moveTo(0, i * 64); g.lineTo(512, i * 64); g.stroke(); }
});
const rugTex = () => ctex("cobKidRug", 512, 512, (g) => {
  g.clearRect(0, 0, 512, 512);
  ["#e85a4a", "#ffd27a", "#6ab07a", "#7ab0e0", "#f4f0e6"].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(256, 256, 250 - i * 48, 0, TAU); g.fill(); });
});
const posterTex = () => ptex("cobBugPoster", 512, 704, (g, r) => {
  paperBase(g, 512, 704, r, "#fff6dc");
  text(g, "BUGS", 256, 90, 110, FONT.bold, "#2a7a3a", "center", 460);
  text(g, "OF THE WORLD", 256, 170, 46, FONT.bold, "#3a2a1a", "center", 460);
  for (let i = 0; i < 6; i++) { const x = 110 + (i % 2) * 290, y = 270 + Math.floor(i / 2) * 150; g.fillStyle = pick(r, ["#c22a2a", "#2a6ac2", "#2a9a4a", "#d89a1a"]); g.beginPath(); g.ellipse(x, y, 50, 36, 0, 0, TAU); g.fill(); g.fillStyle = "#1a1a1a"; g.beginPath(); g.arc(x - 50, y, 18, 0, TAU); g.fill(); g.strokeStyle = "#1a1a1a"; g.lineWidth = 5; for (let k = -1; k <= 1; k++) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x + k * 24, y + s * 30); g.lineTo(x + k * 30, y + s * 56); g.stroke(); } g.beginPath(); g.moveTo(x, y - 36); g.lineTo(x, y + 36); g.stroke(); }
});

export const build: SetBuilder = () => {
  const root = new THREE.Group(); root.name = "set_kidroom";
  const b = new Batch(), ao = new AO(), pr = new Practicals(), r = rng(66);
  const HW = 2.6, Z0 = -2.2, Z1 = 2.4, CH = 2.7;
  const g0 = new THREE.Group(); g0.position.z = (Z0 + Z1) / 2; root.add(g0);
  room(g0, { w: HW * 2, d: Z1 - Z0, h: CH, floor: lam("kdFloor", { map: woodTex("kdFloor", "#c08a56", { planks: 128 }) }), floorTile: 2,
    wall: lam("kdWall", { map: starPaper() }), wallTile: [1.2, 1.2], dado: { mat: lam("kdDado", { map: woodTex("kdDado", "#f2e6cc", { planks: 64 }) }), h: 0.8, tile: [1, 1] },
    ceiling: lam("kdCeil", { color: "#f4ecdc" }), skirting: col("#f4ecdc"), rail: col("#e8d8b8"), skipFront: true });
  const pine = lam("kdPine", { map: woodTex("kdPine", "#d8a468") }), paint = lam("kdPaint", { color: "#e86a4a" });
  // bed (headboard at the back wall), quilt, pillow, a teddy
  const [bx, , bz] = G.bed;
  b.add(boxAt(bx - 0.55, 0, Z0 + 0.02, bx + 0.55, 1.0, Z0 + 0.1), pine); b.add(boxAt(bx - 0.55, 0, bz + 0.9, bx + 0.55, 0.6, bz + 0.98), pine);
  for (const s of [-1, 1]) b.add(boxAt(bx + s * 0.55 - 0.04, 0.12, Z0 + 0.1, bx + s * 0.55 + 0.04, 0.32, bz + 0.9), pine);
  b.add(rbox(1.06, 0.2, 2.0, 0.08), col("#f4f0e6"), T(bx, 0.38, (Z0 + bz + 0.98) / 2));
  b.add(rbox(1.12, 0.06, 1.55, 0.03), lam("kdQuilt", { map: quiltTex() }), T(bx, 0.5, (Z0 + bz + 0.98) / 2 + 0.22));
  b.add(rbox(0.6, 0.14, 0.32, 0.07), col("#ffffff"), T(bx, 0.55, Z0 + 0.32, 0, 0.3));
  const bear = lam("kdBear", { color: "#b07a4a" });
  b.add(sph(0.12, 12, 10), bear, T(bx + 0.25, 0.62, Z0 + 0.6)); b.add(sph(0.09, 12, 10), bear, T(bx + 0.25, 0.8, Z0 + 0.6)); for (const s of [-1, 1]) b.add(sph(0.035, 8, 6), bear, T(bx + 0.25 + s * 0.07, 0.88, Z0 + 0.6));
  ao.blob(bx, (Z0 + bz) / 2 + 0.3, 0.75, 1.2);
  // dresser with the bug jar (mark jar = top surface 0.78)
  const [jx, jy, jz] = G.jar;
  b.add(boxAt(jx - 0.5, 0.06, jz - 0.24, jx + 0.5, jy - 0.03, jz + 0.24), paint);
  b.add(boxAt(jx - 0.53, jy - 0.03, jz - 0.27, jx + 0.53, jy, jz + 0.27), pine);
  for (let i = 0; i < 3; i++) { b.add(boxAt(jx - 0.46, 0.1 + i * 0.22, jz + 0.24, jx + 0.46, 0.28 + i * 0.22, jz + 0.255), lam("kdDrawer", { color: "#f28a5a" })); for (const s of [-1, 1]) b.add(sph(0.025, 8, 6), brass(), T(jx + s * 0.22, 0.19 + i * 0.22, jz + 0.27)); }
  for (const s of [-1, 1]) for (const t of [-1, 1]) b.add(boxAt(jx + s * 0.45 - 0.03, 0, jz + t * 0.2 - 0.03, jx + s * 0.45 + 0.03, 0.06, jz + t * 0.2 + 0.03), pine);
  ao.blob(jx, jz, 0.7, 0.4);
  const jarG = new THREE.Group(); jarG.position.set(jx, jy, jz); root.add(jarG);
  jarG.add(mesh(lathe([[0.001, 0], [0.085, 0], [0.095, 0.03], [0.095, 0.2], [0.08, 0.24], [0.07, 0.26], [0.001, 0.26]], 24), glass("#cfe8e0", 0.35)));
  jarG.add(mesh(cyl(0.075, 0.075, 0.03, 20), lam("kdLid", { color: "#d84a3a" }), T(0, 0.25, 0)));
  jarG.add(mesh(cyl(0.004, 0.004, 0.08, 6), col("#5a8a3a"), T(0, 0.02, 0, 0, 0, 0.3)));
  // a label on the jar
  const lab = ptex("cobJarLabel", 256, 128, (g, rr) => { paperBase(g, 256, 128, rr, "#fff6dc"); text(g, "MY BUGS", 128, 64, 50, FONT.hand, "#2a2a6a", "center", 236, "bold"); });
  jarG.add(mesh(new THREE.CylinderGeometry(0.097, 0.097, 0.07, 20, 1, true, -0.8, 1.6), printed("cobJarLabel", lab, 0.2), T(0, 0.12, 0)));
  // lamp (bedside / dresser corner: bulb at mark lamp), warm practical
  const [lx, ly, lz] = G.lamp;
  b.add(boxAt(lx - 0.25, 0, lz - 0.25, lx + 0.25, 0.9, lz + 0.25), pine);
  b.add(lathe([[0.001, 0.9], [0.1, 0.9], [0.12, 1.0], [0.06, 1.1], [0.03, 1.32], [0.001, 1.32]], 16), lam("kdLampBase", { color: "#4a8ad0" }), T(lx, 0, lz));
  b.add(lathe([[0.1, 0], [0.12, 0.01], [0.2, 0.22], [0.21, 0.23]], 20), phong("kdShade", { color: "#ffe8b0", specular: "#ffffff", shininess: 8, side: THREE.DoubleSide, emissive: "#ffb060", emissiveIntensity: 0.55 }), T(lx, ly + 0.1, lz, 0, Math.PI));
  const bulb = new THREE.Mesh(sph(0.045, 10, 8), glowMat("#fff0c8", 6)); bulb.position.set(lx, ly, lz); root.add(noInk(bulb));
  halo(root, [lx, ly - 0.02, lz], 0.8, "#ffcf8a", 0.5);
  pr.add(root, [lx, ly - 0.05, lz], "#ffc070", { kidroom: 6, interior: 6 }, { kind: "lamp" }).always = true;
  // window on the right wall with a night view + curtains, a poster, butterfly net, toys, rug
  const win = new THREE.Mesh(plane(0.9, 1.1), new THREE.MeshBasicMaterial({ color: new THREE.Color("#2a4a8a").multiplyScalar(0.9), map: ctex("cobKidNight", 256, 256, (g, rr) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#1a2a6a"); gr.addColorStop(1, "#5a6ab0"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 30; i++) { g.fillStyle = "#fff8d0"; g.fillRect(U(rr, 0, 256), U(rr, 0, 180), 2, 2); } g.fillStyle = "#fff4c8"; g.beginPath(); g.arc(180, 60, 22, 0, TAU); g.fill(); }) }));
  win.position.set(HW - 0.01, 1.5, 0.6); win.rotation.y = -Math.PI / 2; root.add(win);
  for (const [a, c] of [[-0.5, 0.5], [0.5, 0.5]] as const) b.add(rbox(0.06, 1.4, 0.3, 0.03), lam("kdCurtain", { color: "#f2c84a" }), T(HW - 0.08, 1.4, 0.6 + a * 1.0 * c * 2));
  b.add(boxAt(HW - 0.12, 0.92, 0.1, HW, 0.97, 1.1), col("#f4ecdc"));
  picture(b, T(-0.15, 1.55, Z0 + 0.01), 0.55, 0.75, printed("cobBugPoster", posterTex(), 0.15), lam("kdFrame", { color: "#3a7a4a" }), 0.03);
  b.add(rod(V(1.95, 0, Z0 + 0.15), V(2.1, 1.5, Z0 + 0.1), 0.012), pine); b.add(torus(0.15, 0.01, 6, 20), col("#2a2a2a"), T(2.12, 1.62, Z0 + 0.1, 0.3, 0.2));
  const rug = new THREE.Mesh(new THREE.CircleGeometry(0.9, 40).rotateX(-Math.PI / 2), lam("kdRug", { map: rugTex() })); rug.position.set(0.0, 0.006, 0.0); rug.receiveShadow = true; root.add(rug);
  b.add(sph(0.12, 16, 12), lam("kdBall", { color: "#e84a4a" }), T(1.4, 0.12, 0.8));
  for (let i = 0; i < 6; i++) b.add(rbox(0.12, 0.12, 0.12, 0.015), lam("kdBlock" + (i % 3), { color: ["#ffd23a", "#3a8ae8", "#4ac86a"][i % 3] }), T(-1.6 + (i % 3) * 0.14, 0.06 + Math.floor(i / 3) * 0.12, 0.6, U(r, -0.3, 0.3)));
  b.add(boxAt(-HW, 0, -0.3, -HW + 0.35, 1.2, 0.7), pine); for (const y of [0.4, 0.8]) b.add(boxAt(-HW + 0.02, y - 0.02, -0.28, -HW + 0.35, y, 0.68), pine);
  for (let i = 0; i < 6; i++) b.add(boxAt(-HW + 0.05, 0.42, -0.25 + i * 0.12, -HW + 0.25, 0.65, -0.16 + i * 0.12), lam("kdBook" + (i % 4), { color: ["#c22a2a", "#2a6ac2", "#e8b42a", "#2a9a4a"][i % 4] }));
  b.build(root);
  ao.build(root);
  pr.attach(root);

  // ---- bugs: instanced cartoon beetles on the floor, back wall and right wall
  const NB = 70;
  const shell = new THREE.InstancedMesh(sph(1, 12, 8).scale(0.035, 0.022, 0.045).translate(0, 0.02, 0), phong("kdBug", { color: "#ffffff", specular: "#ffffff", shininess: 90 }), NB);
  const head = new THREE.InstancedMesh(sph(0.018, 8, 6).translate(0, 0.015, 0.045), col("#1a1a1a"), NB);
  const legs = new THREE.InstancedMesh(new THREE.BoxGeometry(0.09, 0.006, 0.006).translate(0, 0.008, 0), col("#1a1a1a"), NB * 3);
  const BC = ["#d8242a", "#2a7ae8", "#2ab858", "#f2b01a", "#8a3ad8"];
  for (let i = 0; i < NB; i++) shell.setColorAt(i, new THREE.Color(BC[i % 5]));
  for (const m of [shell, head, legs]) { m.frustumCulled = false; root.add(m); }
  const surf = (i: number, t: number): THREE.Matrix4 => {
    const kind = i % 3, sp = 0.12 + 0.1 * hash(i, 1), a0 = hash(i, 2) * TAU, R0 = 0.3 + hash(i, 3) * 0.9, w = sp / R0 * (hash(i, 4) < 0.5 ? 1 : -1);
    const a = a0 + w * t, u = Math.cos(a) * R0, v = Math.sin(a) * R0 * 0.7;
    const heading = a + (w > 0 ? Math.PI / 2 : -Math.PI / 2);
    const M = new THREE.Matrix4();
    if (kind === 0) M.compose(V(0.3 + u * 1.2, 0.007, 0.2 + v), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -heading + Math.PI / 2, 0)), V(1, 1, 1));
    else if (kind === 1) M.compose(V(0.4 + u * 1.3, 1.3 + v, Z0 + 0.008), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, heading - Math.PI / 2, "XZY")), V(1, 1, 1));
    else M.compose(V(HW - 0.008, 1.2 + v, 0.0 + u * 1.2), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -Math.PI / 2, 0)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, heading))), V(1, 1, 1));
    return M;
  };
  const update = (f: number) => {
    const n = Math.round(NB * bugsAt(f)), t = f / FPS;
    shell.count = n; head.count = n; legs.count = n * 3;
    const L = new THREE.Matrix4();
    for (let i = 0; i < n; i++) {
      const M = surf(i, t); shell.setMatrixAt(i, M); head.setMatrixAt(i, M);
      for (let k = 0; k < 3; k++) { L.makeRotationY(Math.sin(t * 18 + i + k * 2) * 0.35).setPosition(0, 0, (k - 1) * 0.025); legs.setMatrixAt(i * 3 + k, M.clone().multiply(L)); }
    }
    shell.instanceMatrix.needsUpdate = true; head.instanceMatrix.needsUpdate = true; legs.instanceMatrix.needsUpdate = true;
  };
  update(0);
  return { root, marks: { ...G }, update, env: { indoor: true } };
};
void Practicals; void boxAt;
