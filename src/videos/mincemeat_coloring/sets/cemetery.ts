// CEMETERY (shots 34, 35): small Spanish cemetery at sunset. Whitewashed perimeter walls, a back wall of burial niches
// with plaques and flowers, cypress trees, rows of simple graves (white kerbs, crosses, small headstones), and ONE
// headstone reading "WILLIAM MARTIN / ROYAL MARINES" with flowers, readable in close-up. Sun low behind the back wall
// (backlight + flare), pink-orange sky.
//
// Layout: the hero headstone stands at the origin, face toward +z. Back niche wall at z -8, gate side +z.
//
// MARKS (names ending in "Mark" = actor feet; the rest props / camera hints):
//   guard1Mark [1.5, 0, 1.15], guard2Mark [2.3, 0, 1.25], guard3Mark [3.1, 0, 1.35]  HONORGUARD 0..2, saluting, facing -x (the grave)
//   headstone  [0, 0, 0] base centre; headstoneText [0, 0.6, 0.075] centre of the inscription face
//   grave      [0, 0, 1.0] centre of the grave plot (flowers at its head)
//   cam34 / cam34Look        [-1.9, 1.5, 6.0] -> [0.9, 0.95, 0.4]  shot 34 start (grave + 3 guards, sun behind)
//   cam34End / cam34EndLook  [-1.5, 1.4, 4.9] -> [0.85, 0.95, 0.4] shot 34 end (slow push)
//   cam35 / cam35Look        [0.14, 0.74, 1.6] -> [0, 0.56, 0]     shot 35 close on the headstone
//   cam35End / cam35EndLook  [0.1, 0.7, 1.18] -> [0, 0.56, 0]      shot 35 end (slow push)
// ENV: sunset. Sky #5a4a8e (top) -> #ffbf7a (horizon), fog #f0a184 25..260 m.
// ANIMATION: none needed (static); update(f) only twinkles the sun flare slightly. Pure function of f.
import { THREE, Batch, V, mat, col, noInk, bx, M4, ctex, rng, jit, skyDome, skyGroup, skyBody, cloudRing, cypress, flowers, glow,
  dirAE, FPS, TAU, signTex } from "./_exterior_kit";
import type { SetBuilder } from "../contract";

export const sunDir = dirAE(-8, 5);
const dirtTex = () => ctex("ext_cemdirt", 1024, 1024, (g, r) => {
  g.fillStyle = "#d8b98e"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 18; i++) { const x = r() * 1024, y = r() * 1024, rad = 100 + r() * 200, gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, r() < 0.5 ? "rgba(140,150,80,0.25)" : "rgba(255,235,200,0.25)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); }
  g.strokeStyle = "rgba(110,140,60,0.5)"; g.lineWidth = 2;
  for (let i = 0; i < 500; i++) { const x = r() * 1024, y = r() * 1024; g.beginPath(); g.moveTo(x - 3, y - 8); g.lineTo(x, y); g.lineTo(x + 3, y - 7); g.stroke(); }
  for (let i = 0; i < 300; i++) { g.fillStyle = r() < 0.6 ? "rgba(255,248,230,0.7)" : "rgba(130,100,70,0.45)"; g.beginPath(); g.arc(r() * 1024, r() * 1024, 1.5 + r() * 3, 0, TAU); g.fill(); }
});
const whiteTex = () => ctex("ext_cemwhite", 512, 512, (g, r) => {
  g.fillStyle = "#f4efe4"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 26; i++) { const x = r() * 512, y = r() * 512, rad = 30 + r() * 80, gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, "rgba(215,200,180,0.35)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); }
  const gr = g.createLinearGradient(0, 400, 0, 512); gr.addColorStop(0, "rgba(160,130,100,0)"); gr.addColorStop(1, "rgba(160,130,100,0.35)"); g.fillStyle = gr; g.fillRect(0, 400, 512, 112);
});
/** niche wall: 4 rows of niches with marble plaques, some with tiny flower vases (painted), 1 px = 1 cm */
const nicheTex = () => ctex("ext_niches", 1024, 512, (g, r) => {
  g.fillStyle = "#f2ece0"; g.fillRect(0, 0, 1024, 512);
  for (let row = 0; row < 4; row++) for (let col2 = 0; col2 < 9; col2++) {
    const x = 22 + col2 * 111, y = 30 + row * 118, w = 92, h = 92;
    g.fillStyle = "#d9d2c4"; g.fillRect(x - 5, y - 5, w + 10, h + 10);
    g.fillStyle = jit(r, ["#ece6da", "#e2dccf", "#d8d0c2", "#efe9de"][Math.floor(r() * 4)], 0.05); g.fillRect(x, y, w, h);
    g.fillStyle = "rgba(70,60,60,0.55)"; for (let k = 0; k < 3; k++) g.fillRect(x + 18, y + 22 + k * 14, 56 - k * 12, 4);
    g.fillStyle = "rgba(70,60,60,0.5)"; g.fillRect(x + 44, y + 64, 4, 14); g.fillRect(x + 39, y + 68, 14, 3); // tiny cross
    if (r() < 0.45) { const c = ["#e8423c", "#f4d24a", "#f3a9bb", "#ffffff"][Math.floor(r() * 4)];
      for (let k = 0; k < 5; k++) { g.fillStyle = c; g.beginPath(); g.arc(x + 70 + (k % 3) * 6, y + 70 - k * 5, 6, 0, TAU); g.fill(); } g.fillStyle = "#3f7a35"; g.fillRect(x + 72, y + 76, 4, 12); }
  }
});
/** inscription face of the hero headstone (warm stone, carved dark letters) */
const stoneFace = () => signTex("martin_stone", 600, 900, "#e9e2d4", [["WILLIAM", 96, "#3b3236", "bold"], ["MARTIN", 96, "#3b3236", "bold"], [" ", 30, "#3b3236"], ["ROYAL MARINES", 52, "#4a3f42", "bold"], ["1907 - 1943", 44, "#5a4f52", "normal"]], undefined, (g) => {
  g.strokeStyle = "rgba(90,80,80,0.55)"; g.lineWidth = 6; g.strokeRect(36, 36, 528, 828);
  g.fillStyle = "rgba(90,80,80,0.6)"; g.fillRect(292, 80, 16, 110); g.fillRect(255, 115, 90, 16); // cross at the top
  g.fillStyle = "rgba(255,255,255,0.12)"; for (let i = 0; i < 60; i++) g.fillRect((i * 97) % 600, (i * 151) % 900, 6, 3);
});

export const build: SetBuilder = () => {
  const root = new THREE.Group(); root.name = "set_cemetery";
  const b = new Batch(), r = rng(34);
  const white = mat("cemWhite", () => ({ map: whiteTex() })), cap = col("#e6ddcd"), terr = col("#c46a48"), stone = col("#d8d0c0"), iron = col("#3a3438");
  // ---------------- ground + paths ----------------
  const dirt = mat("cemDirt", () => ({ map: dirtTex() }));
  const gg = new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), guv = gg.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < guv.count; i++) guv.setXY(i, guv.getX(i) * 50, guv.getY(i) * 50);
  b.add(gg, dirt);
  bx(b, col("#e2cfae"), -1.2, 0, 2.3, 1.2, 0.02, 12); // gravel path to the gate
  // ---------------- perimeter walls (whitewashed, terracotta coping) + gate ----------------
  const wall = (x0: number, z0: number, x1: number, z1: number, h: number) => { bx(b, white, x0, 0, z0, x1, h, z1, 3); bx(b, terr, Math.min(x0, x1) - 0.1, h, Math.min(z0, z1) - 0.1, Math.max(x0, x1) + 0.1, h + 0.15, Math.max(z0, z1) + 0.1); };
  wall(-11, 11.6, -1.5, 12, 2.4); wall(1.5, 11.6, 11, 12, 2.4);
  wall(-11.4, -8, -11, 12, 2.4); wall(11, -8, 11.4, 12, 2.4);
  for (const s of [-1, 1]) bx(b, white, s * 1.5 - 0.3, 0, 11.5, s * 1.5 + 0.3, 3.2, 12.1);
  for (let k = 0; k < 10; k++) bx(b, iron, -1.3 + k * 0.29, 0, 11.78, -1.25 + k * 0.29, 2.2, 11.82); // iron gate bars
  // back niche wall (taller), its niche face toward +z
  bx(b, white, -11, 0, -8.8, 11, 4.6, -8);
  const niche = mat("cemNiche", () => ({ map: nicheTex() }));
  for (const [x0, x1] of [[-10.5, -0.3], [0.3, 10.5]]) {
    const q = new THREE.PlaneGeometry(x1 - x0, 4.0); q.translate((x0 + x1) / 2, 2.25, -7.99);
    b.add(q, niche);
  }
  bx(b, terr, -11.2, 4.6, -9.2, 11.2, 4.8, -7.7);
  for (let k = 0; k < 12; k++) bx(b, terr, -11.2, 4.8 + 0.0, -9.2 + k * 0.0, 11.2, 4.85, -7.7); // ridge
  // small chapel gable on the back wall (centre) with a bell
  bx(b, white, -1.6, 0, -9.2, 1.6, 6.2, -7.9);
  b.add(new THREE.CylinderGeometry(0, 2.2, 1.6, 4, 1).rotateY(Math.PI / 4), terr, M4(0, 7.0, -8.55, 0, [1, 1, 0.45]));
  bx(b, col("#7a5a4a"), -0.45, 4.5, -7.92, 0.45, 5.6, -7.86); b.add(new THREE.CylinderGeometry(0.15, 0.3, 0.5, 12), col("#b48a3a"), M4(0, 5.0, -7.85));
  bx(b, col("#5a4a44"), -0.6, 0, -7.95, 0.6, 2.4, -7.88);
  // ---------------- cypress trees ----------------
  for (const [x, z, h] of [[-9.5, -6.5, 9], [-7.8, -6.8, 7.5], [9.6, -6.2, 9.5], [7.7, -6.9, 8], [-9.8, 3, 8.5], [9.8, 4, 9], [-9.6, 9.5, 7], [9.4, 10, 7.5], [-4.8, -7, 6.5], [4.8, -7, 7]] as const)
    cypress(b, x, z, h, Math.floor(x * 7 + z));
  // distant hills + cypresses outside the walls
  b.add(new THREE.SphereGeometry(1, 28, 12, 0, TAU, 0, Math.PI / 2), col("#c08a6a"), M4(-60, -2, -120, 0, [90, 18, 40]));
  b.add(new THREE.SphereGeometry(1, 28, 12, 0, TAU, 0, Math.PI / 2), col("#b07a64"), M4(80, -2, -140, 0, [100, 24, 40]));
  // ---------------- graves (rows) ----------------
  const grave = (x: number, z: number, kind: number, seed: number) => {
    const rr = rng(seed);
    bx(b, cap, x - 0.5, 0, z - 0.05, x + 0.5, 0.15, z + 1.9);                         // kerb
    bx(b, col("#b89a76"), x - 0.42, 0.0, z + 0.03, x + 0.42, 0.17, z + 1.82);            // soil / gravel bed
    if (kind === 0) { bx(b, stone, x - 0.3, 0, z - 0.12, x + 0.3, 0.75, z + 0.02); b.add(new THREE.CylinderGeometry(0.3, 0.3, 0.14, 16, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2), stone, M4(x, 0.75, z - 0.05)); }
    else if (kind === 1) { bx(b, iron, x - 0.04, 0, z - 0.02, x + 0.04, 1.05, z + 0.04); bx(b, iron, x - 0.28, 0.72, z - 0.02, x + 0.28, 0.8, z + 0.04); }
    else { bx(b, white, x - 0.06, 0, z - 0.06, x + 0.06, 1.2, z + 0.06); bx(b, white, x - 0.32, 0.8, z - 0.06, x + 0.32, 0.92, z + 0.06); }
    if (rr() < 0.5) flowers(b, x + (rr() - 0.5) * 0.4, 0.28, z + 0.5, 0.18, 0.13, 0.18, [["#e8423c", "#ffffff"], ["#f4d24a", "#f39a3a"], ["#f3a9bb", "#ffffff"]][Math.floor(rr() * 3)], 5, seed);
  };
  let gi = 0;
  for (const z of [-6.2, -3.4, 3.4, 6.2]) for (const x of [-7.5, -5.5, -3.5, 3.5, 5.5, 7.5]) grave(x + (r() - 0.5) * 0.2, z, gi % 3, 100 + gi++);
  for (const x of [-7.5, -5.5, -3.5, 5.5, 7.5]) grave(x, -0.6, gi % 3, 100 + gi++);
  // ---------------- the hero grave: WILLIAM MARTIN ----------------
  bx(b, cap, -0.6, 0, 0.05, 0.6, 0.18, 2.1);
  bx(b, col("#a88a66"), -0.5, 0.0, 0.15, 0.5, 0.2, 2.0);
  bx(b, stone, -0.42, 0, -0.1, 0.42, 0.12, 0.12); // plinth
  const body = new THREE.Shape(); body.moveTo(-0.32, 0); body.lineTo(0.32, 0); body.lineTo(0.32, 0.86); body.absarc(0, 0.86, 0.32, 0, Math.PI, false); body.lineTo(-0.32, 0);
  const hs = new THREE.ExtrudeGeometry(body, { depth: 0.13, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2, curveSegments: 18 });
  b.add(hs, mat("cemMarble", () => ({ color: "#ebe5d8" })), M4(0, 0.12, -0.07));
  for (let k = 0; k < 22; k++) flowers(b, (k % 6 - 2.5) * 0.13, 0.24 + Math.floor(k / 6) * 0.03, 0.28 + Math.floor(k / 6) * 0.1, 0.07, 0.06, 0.06, k % 3 === 0 ? ["#ffffff", "#f6e7a8"] : k % 3 === 1 ? ["#e8423c", "#c92f3a"] : ["#f39a3a", "#f4d24a"], 5, 300 + k);
  bx(b, col("#c9a24e"), -0.2, 0.2, 0.22, 0.2, 0.28, 0.32); // flower box rim (brass)
  b.build(root);
  // inscription face: unlit, warm-tinted, so it stays readable against the backlight
  const faceShape = new THREE.Shape(); faceShape.moveTo(-0.29, 0.03); faceShape.lineTo(0.29, 0.03); faceShape.lineTo(0.29, 0.86); faceShape.absarc(0, 0.86, 0.29, 0, Math.PI, false); faceShape.lineTo(-0.29, 0.03);
  const fg = new THREE.ShapeGeometry(faceShape, 24), fp = fg.attributes.position as THREE.BufferAttribute, fuv = fg.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < fp.count; i++) fuv.setXY(i, (fp.getX(i) + 0.3) / 0.6, (fp.getY(i) - 0.0) / 1.17);
  const faceM = new THREE.MeshBasicMaterial({ map: stoneFace(), fog: true }); faceM.color.set("#f0c7a8"); faceM.name = "headstoneFace";
  const face = new THREE.Mesh(fg, faceM); face.position.set(0, 0.12, 0.076); root.add(face);
  // ---------------- sky + sun flare ----------------
  const flare = glow([0, 0, 0], 1, "#ffb070", 0.5, false);
  const sunP = V(...sunDir).multiplyScalar(820); flare.position.copy(sunP); flare.scale.setScalar(2 * 820 * Math.tan(THREE.MathUtils.degToRad(34)));
  root.add(skyGroup(
    skyDome(["#ffbf7a", "#ffa070", "#f08a6e", "#c87e7a", "#5f7ea4", "#2f5a86"], [0, 3, 7, 13, 25, 55]),
    skyBody(sunDir, 2.8, "#fff0cc", 3.4, 18, "#ff9a50", 1.0),
    cloudRing({ lit: "#ffc9a0", mid: "#f08f8a", shade: "#7a8cb8" }, [[-35, 8, 300, 1], [20, 12, 340, 2], [60, 9, 260, 3], [-80, 15, 300, 4], [140, 10, 300, 5], [-150, 12, 320, 6]], 720),
    flare,
  ));
  const update = (f: number) => { (flare.material as THREE.SpriteMaterial).opacity = 0.9 + 0.1 * Math.sin((f / FPS) * 1.7); };
  return {
    root,
    marks: {
      guard1Mark: [1.5, 0, 1.15], guard2Mark: [2.3, 0, 1.25], guard3Mark: [3.1, 0, 1.35],
      headstone: [0, 0, 0], headstoneText: [0, 0.6, 0.075], grave: [0, 0, 1.0],
      cam34: [-1.9, 1.5, 6.0], cam34Look: [0.9, 0.95, 0.4], cam34End: [-1.5, 1.4, 4.9], cam34EndLook: [0.85, 0.95, 0.4],
      cam35: [0.14, 0.74, 1.6], cam35Look: [0, 0.56, 0], cam35End: [0.1, 0.7, 1.18], cam35EndLook: [0, 0.56, 0],
    },
    update,
    env: { sky: ["#2f5a86", "#ffbf7a"], fog: ["#f0a184", 25, 260] },
  };
};
void noInk;
