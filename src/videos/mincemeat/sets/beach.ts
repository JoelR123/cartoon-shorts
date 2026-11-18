// BEACH (shots 23, 24): Huelva beach at dawn. Low orange sun over the sea with a big glow and a glitter path,
// gentle waves washing up the sand (animated swash sheet + shore foam), wet-sand sheen, a beached fishing boat,
// a palm tree for the spy, dunes, and a distant whitewashed town on the headland (left).
//
// Layout: sea toward -z. Sand surface y = sandY(z) = 0.045 z (z -14..12), rising into dunes behind z = 12.
// Still water y = -0.15, so the shoreline sits at z = -3.33; swash runs up to z ~ -1.6.
//
// MARKS (names ending in "Mark" = actor feet; the rest props / camera hints):
//   martinMark     [0, -0.11, -2.6]  MARTIN washed ashore, lying (end of shot 23); use beachMartin(t, f) for the
//                                    wave carrying him in during shot 23 (floats from z -6.5, grounds by t = WASH_DUR)
//   fishermanMark  [1.0, -0.06, -1.4] FISHERMAN (beside MARTIN), pointing at MARTIN (faces -x / -z)
//   spyMark        [-4.85, 0.18, 4.2] SPY behind the palm (shot 24), peeks out on the camera-left side of the trunk
//   palm [-4.5, 0, 3.5] trunk base; boat [5.6, 0, 0.6]; sun direction sunDir
//   cam23 / cam23Look       [1.4, 2.8, 4.6] -> [0.3, 0.6, -3.2]    shot 23 start (raised ~16 deg so the flat MARTIN card reads; sea + sun at top)
//   cam23End / cam23EndLook [1.2, 2.5, 3.4] -> [0.25, 0.4, -2.9]   shot 23 end (push-in)
//   cam24 / cam24Look       [-1.0, 1.45, -2.4] -> [-4.6, 1.6, 3.7] shot 24 (palm + spy, dunes and dawn sky behind)
//   cam24End / cam24EndLook [-3.2, 1.5, 0.7] -> [-4.7, 1.62, 3.8]  shot 24 end (push-in)
// ENV: dawn. Sky #4b3f8c (top) -> #ffc27a (horizon), fog #f2a982 25..300 m.
// ANIMATION: waves + swash (period SWASH_PERIOD s) use film time f / 30; MARTIN's wash-in uses shot time t.
import { THREE, Batch, V, mat, col, glowMat, noInk, bx, M4, quad, ctex, rng, jit, untone, skyDome, skyGroup, skyBody, cloudRing, palm, tree,
  dirAE, Ocean, smooth, easeOut, clamp01, lerp, FPS, TAU, V3, decal, streakTex } from "./_exterior_kit";
import type { SetBuilder } from "../contract";

export const sunDir = dirAE(18, 4);
export const WASH_DUR = 1.3, SWASH_PERIOD = 4.2;
const WATER = -0.15, SLOPE = 0.045;
export const sandY = (z: number) => (z < 12 ? SLOPE * z : SLOPE * 12 + 0.12 * (z - 12) + 0.6 * smooth((z - 12) / 8));
/** swash front z at film time (rises fast, drains slowly) */
const swashZ = (time: number) => { const u = (time / SWASH_PERIOD) % 1, k = u < 0.35 ? easeOut(u / 0.35) : 1 - smooth((u - 0.35) / 0.65); return -3.6 + 2.0 * k; };
let ocean: Ocean | null = null;
/** MARTIN during shot 23: carried in by a wave, then grounded at martinMark; returns pos and a slight roll */
export const beachMartin = (t: number, f: number) => {
  const u = clamp01(t / WASH_DUR), z = lerp(-4.6, -2.6, easeOut(u)), x = lerp(0.4, 0, u);
  const yw = ocean ? ocean.height(x, z, f / FPS) + 0.04 : WATER; // rides ON the wave so he reads from the first frame
  const y = Math.max(sandY(z) + 0.06, lerp(yw, sandY(z) + 0.06, smooth((u - 0.7) / 0.3)));
  return { pos: [x, y, z] as V3, roll: 0.15 * Math.sin(f * 0.2) * (1 - u) };
};

const sandTex = () => ctex("ext_sand", 1024, 1024, (g, r) => {
  g.fillStyle = "#e7c48c"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 18; i++) { const x = r() * 1024, y = r() * 1024, rad = 120 + r() * 220, gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, r() < 0.5 ? "rgba(255,236,200,0.28)" : "rgba(190,140,90,0.2)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
  g.strokeStyle = "rgba(180,130,80,0.22)"; g.lineWidth = 3; // wind ripples
  for (let y = 0; y < 1024; y += 22) { g.beginPath(); for (let x = 0; x <= 1024; x += 16) g.lineTo(x, y + 5 * Math.sin(x * 0.02 + y)); g.stroke(); }
  for (let i = 0; i < 260; i++) { g.fillStyle = r() < 0.6 ? "rgba(255,245,225,0.75)" : "rgba(150,110,80,0.5)"; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 2 + r() * 4, 1.5 + r() * 3, r() * 3, 0, TAU); g.fill(); }
  for (let i = 0; i < 14; i++) { const x = r() * 1024, y = r() * 1024; g.fillStyle = jit(r, "#f4e6cf", 0.1); g.beginPath(); g.arc(x, y, 6, Math.PI, 0); g.fill(); } // shells
});
/** wet band: darker sand, sky-tinted gloss gradient toward the water (alpha) */
const wetTex = () => ctex("ext_wetsand", 512, 256, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, "rgba(120,80,70,0.0)"); gr.addColorStop(0.45, "rgba(120,80,70,0.55)"); gr.addColorStop(1, "rgba(110,75,75,0.75)");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
});
/** swash sheet: thin water, translucent, frothy leading edge at the top (v = 1) */
const swashTex = () => ctex("ext_swash", 1024, 256, (g, r) => {
  const gr = g.createLinearGradient(0, 256, 0, 0);
  gr.addColorStop(0, "rgba(120,170,200,0.75)"); gr.addColorStop(0.75, "rgba(170,205,220,0.45)"); gr.addColorStop(1, "rgba(200,225,235,0.2)");
  g.fillStyle = gr; g.fillRect(0, 30, 1024, 226);
  g.fillStyle = "rgba(255,248,240,0.95)"; g.beginPath(); g.moveTo(0, 256);
  for (let x = 0; x <= 1024; x += 8) g.lineTo(x, 26 + 10 * Math.sin(x * 0.02) + 6 * Math.sin(x * 0.071 + 1) + r() * 3);
  for (let x = 1024; x >= 0; x -= 8) g.lineTo(x, 52 + 12 * Math.sin(x * 0.015 + 2) + r() * 4);
  g.fill();
  for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(255,250,245,${0.3 + r() * 0.5})`; g.beginPath(); g.ellipse(r() * 1024, 60 + r() * 120 * r(), 3 + r() * 10, 2 + r() * 3, 0, 0, TAU); g.fill(); }
});
const boatTex = () => ctex("ext_boat", 1024, 256, (g) => {
  g.fillStyle = "#f2ece0"; g.fillRect(0, 0, 1024, 256);
  g.fillStyle = "#2f6fb0"; g.fillRect(0, 0, 1024, 46);
  g.fillStyle = "#c8452f"; g.fillRect(0, 196, 1024, 60);
  g.fillStyle = "#e6a83a"; g.fillRect(0, 46, 1024, 10);
  g.strokeStyle = "rgba(90,80,70,0.25)"; g.lineWidth = 3; for (let y = 70; y < 196; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
  g.font = "bold 64px Georgia, serif"; g.fillStyle = "#2f6fb0"; g.textAlign = "center"; g.fillText("ROSARIO", 820, 140); g.fillText("ROSARIO", 204, 140);
});

/** open wooden boat: pointed bow and stern, sheer curve; returns geometry pieces added to the batch at matrix m */
export const boatHull = (b: Batch, m: THREE.Matrix4, L: number, W: number, D: number, outer: THREE.Material, inner: THREE.Material, tex = true) => {
  const N = 16, outerP: number[] = [], uvs: number[] = [], innerP: number[] = [], idx: number[] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, x = (u - 0.5) * L, hw = (W / 2) * Math.sin(Math.PI * u) ** 0.55, sheer = D + 0.25 * D * (2 * u - 1) ** 2;
    for (const [k, s] of [[0, -1], [1, 1]] as const) {
      // 3 points per side section: keel, bilge, gunwale
      const pts = [[x, 0, 0], [x, D * 0.35, s * hw * 0.85], [x, sheer, s * hw]];
      pts.forEach((p, j) => { outerP.push(...p); innerP.push(p[0], p[1] + (j === 0 ? 0.06 : 0), p[2] * 0.93); uvs.push(tex ? (s > 0 ? u : 1 - u) : 0, j / 2); });
      void k;
    }
  }
  for (let i = 0; i < N; i++) for (let side = 0; side < 2; side++) for (let j = 0; j < 2; j++) {
    const a = i * 6 + side * 3 + j, c = (i + 1) * 6 + side * 3 + j;
    if (side === 1) idx.push(a, c, a + 1, a + 1, c, c + 1); else idx.push(a, a + 1, c, a + 1, c + 1, c);
  }
  for (const [P, M, flip] of [[outerP, outer, false], [innerP, inner, true]] as const) {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(flip ? idx.map((_, i) => idx[i - (i % 3) + (2 - (i % 3))]) : idx); g.computeVertexNormals();
    b.add(g, M, m);
  }
};

export const build: SetBuilder = () => {
  const root = new THREE.Group(); root.name = "set_beach";
  const b = new Batch(), r = rng(23);
  // ---------------- sand (grid following sandY, dunes behind) ----------------
  const sandM = mat("beachSand", () => { const t = sandTex(); return { map: t }; });
  const sg = new THREE.PlaneGeometry(160, 70, 80, 70).rotateX(-Math.PI / 2);
  const sp = sg.attributes.position as THREE.BufferAttribute, suv = sg.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < sp.count; i++) {
    const x = sp.getX(i), z = sp.getZ(i) + 18; // z -17..53
    const dune = z > 12 ? 0.9 * Math.sin(x * 0.11) * Math.sin(z * 0.17) * smooth((z - 12) / 6) + 0.7 * Math.sin(x * 0.05 + 1) * smooth((z - 14) / 10) : 0;
    const zz = Math.max(z, -17);
    sp.setXYZ(i, x, (zz < -9 ? sandY(-9) - (-9 - zz) * 0.12 : sandY(zz)) + dune, zz); suv.setXY(i, x / 4, zz / 4);
  }
  sg.computeVertexNormals();
  b.add(sg, sandM);
  // wet band + sun sheen on the wet sand
  const wet = new THREE.Mesh(new THREE.PlaneGeometry(160, 3.2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: wetTex(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -1 })); // no slope factor: at grazing angles it pushed the sheet over MARTIN
  wet.material.color.setScalar(1); wet.position.set(0, sandY(-2.1) + 0.01, -2.1); wet.rotation.x = -Math.atan(SLOPE); wet.renderOrder = 1; root.add(noInk(wet));
  root.add(decal(streakTex(), [1.5, sandY(-1.8) + 0.02, -0.8], 1.6, 4.5, "#ffb070", 0.55, -0.31));
  // ---------------- ocean ----------------
  ocean = new Ocean({
    size: 1600, seg: 260, y: WATER, center: [0, -30], fade: [40, 400],
    waves: [{ dir: 8, len: 11, amp: 0.1, peak: 2.2 }, { dir: -20, len: 6.5, amp: 0.06, peak: 1.8 }, { dir: 40, len: 3.8, amp: 0.035 }, { dir: -60, len: 18, amp: 0.08 }, { dir: 90, len: 2.6, amp: 0.02 }],
    near: "#3f74a8", mid: "#5f88b9", far: "#e8a58e", crest: "#86b4d6", trough: "#2d5c94", foam: "#fff2e2", glint: "#ffcc8a",
    sunDir, glintK: 3.2, shin: 30, foamThr: 0.82, foamK: 0.9, foamScale: 7, shore: { z: -3.33, width: 0.5 }, rippleK: 0.5,
  });
  root.add(ocean.mesh);
  // swash sheet riding up the slope
  const swM = new THREE.MeshBasicMaterial({ map: swashTex(), transparent: true, depthWrite: false, fog: true, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -2 });
  swM.color.set("#ffe2cc");
  const swash = new THREE.Mesh(new THREE.PlaneGeometry(90, 2.4).rotateX(-Math.PI / 2), swM); swash.rotation.x = -Math.atan(SLOPE); swash.renderOrder = 2; root.add(noInk(swash));
  // ---------------- palm, scrub, fishing boat, nets ----------------
  palm(b, -4.5, 3.5, 6.2, -2.4, 4);
  palm(b, -9.5, 7.5, 7.4, -2.0, 9);
  palm(b, 11.5, 9.5, 6.8, 3.6, 11);
  for (const [x, z, h] of [[-6.5, 5.2, 1.0], [-3.2, 6.8, 0.8], [-12, 10, 1.2], [8, 12.5, 1.1], [14, 14, 1.3], [-18, 13, 1.2], [3, 14, 0.9]] as const) tree(b, "plant_bushLarge", x, z, h, sandY(z) - 0.1);
  const bm = M4(5.6, sandY(0.6) + 0.02, 0.6, 0.55, 1, 0, 0.12);
  boatHull(b, bm, 5.4, 1.9, 0.85, mat("boatOut", () => ({ map: boatTex(), side: THREE.DoubleSide })), col("#9b6a43", { side: THREE.DoubleSide }));
  bx(b, col("#8a5a36"), -1.6, 0.35, -0.75, -1.35, 0.42, 0.75, 0, bm); bx(b, col("#8a5a36"), 0.6, 0.35, -0.8, 0.85, 0.42, 0.8, 0, bm); // thwarts
  b.add(new THREE.CylinderGeometry(0.05, 0.06, 3.0, 8).translate(0, 1.5, 0), col("#8a5a36"), new THREE.Matrix4().multiplyMatrices(bm, M4(0.9, 0.3, 0)));
  for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(0.03, 0.03, 3.2, 6).rotateZ(Math.PI / 2 - 0.1), col("#c9a070"), new THREE.Matrix4().multiplyMatrices(bm, M4(-0.2, 0.6, s * 0.45, 0.1 * s))); // oars
  b.add(new THREE.SphereGeometry(1, 14, 8), col("#7a6a55"), M4(3.6, sandY(1.8), 1.8, 0.3, [0.9, 0.28, 0.6])); // net pile
  for (let k = 0; k < 5; k++) b.add(new THREE.SphereGeometry(0.1, 10, 8), col("#e8803a"), M4(3.3 + k * 0.17, sandY(1.8) + 0.24, 1.6 + (k % 2) * 0.3)); // floats
  b.add(new THREE.CylinderGeometry(0.06, 0.06, 1.4, 8).translate(0, 0.7, 0), col("#8a5a36"), M4(7.6, sandY(1.5) - 0.2, 1.5)); // mooring stake
  // second boat moored offshore
  boatHull(b, M4(-7, WATER - 0.35, -14, 1.2), 4.6, 1.7, 0.75, mat("boatOut", () => ({ map: boatTex(), side: THREE.DoubleSide })), col("#9b6a43", { side: THREE.DoubleSide }));
  // ---------------- distant whitewashed town on the headland (left, -x, far -z) ----------------
  const hill = new THREE.SphereGeometry(1, 32, 16, 0, TAU, 0, Math.PI / 2);
  b.add(hill, col("#b98a5e"), M4(-95, WATER - 1, -95, 0, [70, 16, 55]));
  b.add(hill, col("#9c8a55"), M4(-150, WATER - 1, -60, 0, [80, 26, 70]));
  b.add(hill, col("#c09a6a"), M4(-40, WATER - 1, -70, 0, [30, 5, 18]));
  const white = col("#f4ece0"), roofT = col("#c86b4a");
  for (let i = 0; i < 46; i++) {
    const a = r() * TAU, d = Math.sqrt(r()), x = -95 + Math.cos(a) * d * 48, z = -95 + Math.sin(a) * d * 36;
    const e = Math.max(0, 1 - ((x + 95) / 70) ** 2 - ((z + 95) / 55) ** 2), y = WATER - 1 + 16 * Math.sqrt(e);
    const w = 3 + r() * 4, h = 3 + r() * 4, dd = 3 + r() * 3;
    bx(b, white, x - w / 2, y - 2, z - dd / 2, x + w / 2, y + h, z + dd / 2);
    if (r() < 0.6) b.add(new THREE.ConeGeometry(Math.max(w, dd) * 0.72, 1.4, 4).rotateY(Math.PI / 4), roofT, M4(x, y + h + 0.7, z, 0, [w / Math.max(w, dd), 1, dd / Math.max(w, dd)]));
  }
  bx(b, white, -98, 12, -100, -93, 32, -95); b.add(new THREE.ConeGeometry(3.6, 5, 4).rotateY(Math.PI / 4), roofT, M4(-95.5, 34.5, -97.5)); // church tower
  bx(b, col("#3a4a6a"), -96.6, 27, -95.1, -94.4, 30, -94.9); // belfry opening
  b.build(root);
  // ---------------- sky ----------------
  root.add(skyGroup(
    skyDome(["#ffc27a", "#ffa877", "#f3897c", "#c47e8a", "#6a7ea6", "#3a5f92"], [0, 2.5, 6, 12, 24, 50]),
    skyBody(sunDir, 3.0, "#fff1d0", 3.2, 22, "#ffa35a", 0.9),
    cloudRing({ lit: "#ffd0a0", mid: "#f29a8e", shade: "#8a8cbc" }, [[-25, 9, 300, 1], [45, 12, 360, 2], [-70, 16, 300, 3], [90, 8, 280, 4], [170, 14, 320, 5], [-150, 11, 320, 6], [5, 18, 260, 7]], 720),
  ));
  // ---------------- update ----------------
  const update = (f: number) => {
    const time = f / FPS;
    ocean!.setTime(time);
    const front = swashZ(time); // leading edge z
    swash.position.set(0, sandY(front - 1.2) + 0.015, front - 1.2);
    swM.opacity = 0.35 + 0.65 * smooth((front + 3.6) / 0.6);
  };
  update(0);
  return {
    root,
    marks: {
      martinMark: [0, sandY(-2.6) + 0.06, -2.6], fishermanMark: [1.0, sandY(-1.4), -1.4], spyMark: [-4.85, sandY(4.2), 4.2],
      palm: [-4.5, 0, 3.5], boat: [5.6, 0, 0.6], sunDir,
      cam23: [1.4, 2.8, 4.6], cam23Look: [0.3, 0.6, -3.2], cam23End: [1.2, 2.5, 3.4], cam23EndLook: [0.25, 0.4, -2.9],
      cam24: [-1.0, 1.45, -2.4], cam24Look: [-4.6, 1.6, 3.7], cam24End: [-3.2, 1.5, 0.7], cam24EndLook: [-4.7, 1.62, 3.8],
    },
    update,
    env: { sky: ["#3a5f92", "#ffc27a"], fog: ["#f2a982", 25, 300] },
  };
};
void glowMat; void quad; void V; void untone;
