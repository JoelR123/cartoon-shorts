// ROAD (BLACK BART): a stagecoach road in the Sierra Nevada foothills, 1880s. Golden dry grass (instanced blades,
// poppies, granite stones), blue oaks and ponderosa pines, a winding dirt road with wheel ruts, rolling foothills
// receding in hazy layers to the blue Sierra crest, big sky with puffy clouds.
// Story props: a red Concord coach ("WELLS FARGO & CO.", yellow spoked wheels, thoroughbraces, roof luggage, driver's
// box) stopped facing +x with a four-horse toy team in harness; the green Wells Fargo treasure box in the road; a stump
// with the folded poem; a huge granite boulder; the white handkerchief; the double-barrel shotgun on a flat rock that
// breaks open (props.gunOpenAt) to show two EMPTY chambers; a fingerpost "COPPEROPOLIS 4 MI".
import * as THREE from "three";
import { Batch, T, V, boxAt, cyl, sph, rbox, rod, lam, col, phong, rng, U, ctex, TAU } from "./_interior_kit";
import { AO, Practicals, hash, clamp01, smooth } from "./cobra_kit";
import { dabs } from "./doss_kit";
import { puffTex, Puffs } from "./_exterior_kit";
import { GRAY_MARKS } from "./_graybox";
import { lightFor, gunFor } from "./_look";
import { BEATS, since, coachXAt, coachSpeedAt, bartRunAt, COACH_D } from "../props";
import { wobble } from "./cobra_kit";
import { FPS } from "../timing";
import { fbm, inBox, Box2, mountainRing, instanced, rockGeo, Inst, cloudBank, mixHex } from "./kandahar_kit";
import { gloss, satin, VFONT, sText, weather, grassGeo, flowerGeo, clumpGeo, blueOak, ponderosa, spokedWheel, toyHorse, horseIdle, Horse } from "./western_kit";
import type { SetBuild, SetBuilder, V3 } from "../contract";

const G = GRAY_MARKS.road;
const CLOUD_W = { lit: "#ffffff", mid: "#eef2f8", shade: "#c9d4e6" };
const CLOUD_G = { lit: "#fff1d8", mid: "#ffd9b4", shade: "#d9b7a6" };

// ---------------------------------------------------------------- textures
const grassGroundTex = () => ctex("rdGrassGround", 1024, 1024, (g, r) => {
  const S = 1024; g.fillStyle = "#cfa856"; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 40; i++) { const x = U(r, 0, S), y = U(r, 0, S), rad = U(r, 80, 220), gr = g.createRadialGradient(x, y, 0, x, y, rad); const c = r() < 0.5 ? "238,206,120" : r() < 0.5 ? "150,140,70" : "180,130,70"; gr.addColorStop(0, `rgba(${c},0.25)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(0, 0, S, S); }
  g.lineCap = "round";
  for (let i = 0; i < 9000; i++) {
    const x = U(r, 0, S), y = U(r, 0, S), a = -Math.PI / 2 + U(r, -0.7, 0.7), L = U(r, 6, 22);
    const c = ["236,204,118", "214,176,92", "190,150,74", "246,222,150", "160,128,62", "176,166,90"][Math.floor(r() * 6)];
    g.strokeStyle = `rgba(${c},${U(r, 0.5, 0.95)})`; g.lineWidth = U(r, 1.2, 2.6); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke();
  }
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(90,66,36,${U(r, 0.2, 0.45)})`; g.beginPath(); g.arc(U(r, 0, S), U(r, 0, S), U(r, 1.5, 4), 0, TAU); g.fill(); }
});
const roadTex = () => ctex("rdRoad", 512, 1024, (g, r) => {
  const W = 512, H = 1024;
  g.clearRect(0, 0, W, H);
  // base dirt with soft alpha edges
  for (let x = 0; x < W; x++) { const u = x / (W - 1), a = smooth(Math.min(u, 1 - u) / 0.12); g.fillStyle = `rgba(204,164,112,${a})`; g.fillRect(x, 0, 1, H); }
  g.save(); g.globalCompositeOperation = "source-atop";
  dabs(g, r, W, H, "236,206,160", "130,96,62", 1400, 22, 7);
  // ruts: two worn darker bands with groove lines (wheels at +-0.8 m of a 5 m road -> u .34 / .66)
  for (const c of [0.34, 0.66]) {
    const gr = g.createLinearGradient((c - 0.07) * W, 0, (c + 0.07) * W, 0); gr.addColorStop(0, "rgba(120,84,52,0)"); gr.addColorStop(0.5, "rgba(120,84,52,0.55)"); gr.addColorStop(1, "rgba(120,84,52,0)");
    g.fillStyle = gr; g.fillRect((c - 0.07) * W, 0, 0.14 * W, H);
    for (const d of [-0.012, 0, 0.012]) { g.strokeStyle = `rgba(80,54,32,${0.35 + 0.2 * (d === 0 ? 1 : 0)})`; g.lineWidth = 3; g.beginPath(); g.moveTo((c + d) * W, 0); for (let y = 0; y <= H; y += 32) g.lineTo((c + d + 0.004 * Math.sin(y * 0.03)) * W, y); g.stroke(); }
    g.strokeStyle = "rgba(250,226,186,0.4)"; g.lineWidth = 2; g.beginPath(); g.moveTo((c + 0.04) * W, 0); g.lineTo((c + 0.04) * W, H); g.stroke();
  }
  // hoof prints in the middle strip, pebbles everywhere, dry grass creeping in at the edges
  for (let i = 0; i < 160; i++) { const x = U(r, 0.42, 0.58) * W, y = U(r, 0, H); g.fillStyle = "rgba(96,66,40,0.45)"; g.beginPath(); g.arc(x, y, 7, 0.3, Math.PI * 2 - 0.3); g.fill(); }
  for (let i = 0; i < 900; i++) { const x = U(r, 0, W), y = U(r, 0, H), s = U(r, 1.5, 5); g.fillStyle = `rgba(80,58,40,0.5)`; g.beginPath(); g.ellipse(x + 1.5, y + 1.5, s, s * 0.7, 0, 0, TAU); g.fill(); g.fillStyle = ["#d8c4a0", "#b8a080", "#ece0c4", "#a89070"][i % 4]; g.beginPath(); g.ellipse(x, y, s, s * 0.7, 0, 0, TAU); g.fill(); }
  g.lineCap = "round";
  for (let i = 0; i < 700; i++) { const side = r() < 0.5, x = (side ? U(r, 0, 0.16) : U(r, 0.84, 1)) * W, y = U(r, 0, H), L = U(r, 8, 22); g.strokeStyle = `rgba(${["232,198,110", "200,160,80", "170,140,70"][i % 3]},0.9)`; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + U(r, -6, 6), y - L); g.stroke(); }
  g.restore();
});
const graniteTex = () => ctex("rdGranite", 1024, 1024, (g, r) => {
  const S = 1024; g.fillStyle = "#c4bfb4"; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 30; i++) { const x = U(r, 0, S), y = U(r, 0, S), rad = U(r, 80, 260), gr = g.createRadialGradient(x, y, 0, x, y, rad), c = r() < 0.5 ? "232,226,214" : "150,142,130"; gr.addColorStop(0, `rgba(${c},0.35)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(0, 0, S, S); }
  for (let i = 0; i < 26000; i++) { g.fillStyle = r() < 0.45 ? `rgba(40,38,36,${U(r, 0.3, 0.8)})` : r() < 0.5 ? `rgba(250,248,240,${U(r, 0.4, 0.9)})` : `rgba(196,170,140,${U(r, 0.3, 0.7)})`; g.fillRect(U(r, 0, S), U(r, 0, S), U(r, 1, 3.5), U(r, 1, 3.5)); }
  // joints / exfoliation cracks
  g.lineCap = "round";
  for (let i = 0; i < 16; i++) { let x = U(r, 0, S), y = U(r, 0, S), a = U(r, 0, TAU); g.strokeStyle = "rgba(60,52,44,0.6)"; g.lineWidth = U(r, 2, 5); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 8; k++) { a += U(r, -0.4, 0.4); x += Math.cos(a) * 30; y += Math.sin(a) * 30; g.lineTo(x, y); } g.stroke(); }
  // lichen: yellow-green + orange rosettes
  for (let i = 0; i < 140; i++) { const x = U(r, 0, S), y = U(r, 0, S), c = r() < 0.6 ? "196,200,96" : r() < 0.5 ? "226,150,60" : "150,170,120"; for (let k = 0; k < 8; k++) { g.fillStyle = `rgba(${c},${U(r, 0.35, 0.7)})`; g.beginPath(); g.arc(x + U(r, -14, 14), y + U(r, -14, 14), U(r, 3, 10), 0, TAU); g.fill(); } }
});

export const build: SetBuilder = () => {
  const root = new THREE.Group(); root.name = "set_road";
  const b = new Batch(), ao = new AO(), pr = new Practicals(), r = rng(1880);

  // ---------------------------------------------------------------- keep-clear zones (contract)
  const CLEAR: Box2[] = [
    [-4.3, -1.3, -0.2, 1.3],     // coach
    [0.1, -1.2, 5.2, 1.2],       // team
    [2.0, 2.0, 3.2, 3.2],        // bart
    [-0.2, 1.5, 1.0, 2.5],       // box
    [-4.1, 2.6, -2.9, 3.8],      // stump
    [4.5, 2.4, 7.5, 4.7],        // boulder
    [4.7, 4.1, 5.8, 5.2],        // hank
  ];
  const GUNC: Box2 = [-7.0, 5.0, -4.9, 7.0];
  const clearAt = (x: number, z: number, m = 0.2) => inBox(x, z, CLEAR, m);

  // ---------------------------------------------------------------- road centre line
  const curve = new THREE.CatmullRomCurve3([V(-90, 0, 46), V(-50, 0, 24), V(-26, 0, 9), V(-12, 0, 1.8), V(-4, 0, 0.1), V(0, 0, 0), V(5, 0, -0.3), V(12, 0, -2.6), V(20, 0, -8), V(27, 0, -18), V(34, 0, -32), V(46, 0, -55), V(70, 0, -80)]);
  const RP = curve.getSpacedPoints(600);
  const roadDist = (x: number, z: number) => { let best = 1e9; for (let i = 0; i < RP.length; i += 2) { const d = (RP[i].x - x) ** 2 + (RP[i].z - z) ** 2; if (d < best) best = d; } return Math.sqrt(best); };
  // ---------------------------------------------------------------- terrain: flat play area, rolling foothills beyond
  const hillY = (x: number, z: number) => {
    const d = Math.hypot(x * 0.85, z), k = smooth((d - 13) / 40);
    return k * (14 * (fbm(x * 0.012 + 3, z * 0.012) - 0.35) + 0.05 * Math.max(0, d - 30)) + 0.12 * (fbm(x * 0.3, z * 0.3) - 0.5) * (1 - k);
  };
  const ROADY = (x: number, z: number) => hillY(x, z) * 0.85;
  const gY = (x: number, z: number) => { const rd = roadDist(x, z), m = smooth((rd - 2.6) / 4); return ROADY(x, z) * (1 - m) + hillY(x, z) * m - 0.06 * (1 - smooth((rd - 2.0) / 0.8)); };
  {
    const N = 200, SZ = 360, g = new THREE.PlaneGeometry(SZ, SZ, N, N).rotateX(-Math.PI / 2);
    const p = g.getAttribute("position") as THREE.BufferAttribute, uv = g.getAttribute("uv") as THREE.BufferAttribute, cols: number[] = [], c = new THREE.Color();
    const gold = new THREE.Color("#ffffff"), olive = new THREE.Color("#c8c890"), straw = new THREE.Color("#fff0cc"), brown = new THREE.Color("#d8b898");
    for (let i = 0; i < p.count; i++) {
      // denser vertices near the origin: warp the grid
      let x = p.getX(i), z = p.getZ(i); const w = (v: number) => Math.sign(v) * (SZ / 2) * Math.pow(Math.abs(v) / (SZ / 2), 1.8);
      x = w(x); z = w(z);
      p.setXYZ(i, x, gY(x, z), z); uv.setXY(i, x / 4, -z / 4);
      const n1 = fbm(x * 0.04 + 3, z * 0.04), n2 = fbm(x * 0.15, z * 0.15 + 9);
      c.copy(gold).lerp(olive, clamp01((n1 - 0.5) * 2.2)).lerp(straw, clamp01((n2 - 0.55) * 2) * 0.6).lerp(brown, clamp01((0.4 - n2) * 2) * 0.5);
      cols.push(c.r, c.g, c.b);
    }
    g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, lam("rdGround", { map: grassGroundTex(), vertexColors: true }));
    m.receiveShadow = true; m.name = "ground"; root.add(m);
  }
  // road ribbon (5 m wide, soft edges)
  {
    const N = 600, pos: number[] = [], uv: number[] = [], idx: number[] = [], HW = 2.6;
    let acc = 0;
    for (let i = 0; i <= N; i++) {
      const u = i / N, p = curve.getPointAt(u), t = curve.getTangentAt(u), s = V(-t.z, 0, t.x).normalize();
      if (i > 0) acc += curve.getPointAt((i - 1) / N).distanceTo(p);
      const w = HW * (Math.hypot(p.x, p.z) > 60 ? 0.8 : 1);
      for (const k of [-1, 1]) { const x = p.x + s.x * w * k, z = p.z + s.z * w * k; pos.push(x, gY(x, z) + 0.035, z); uv.push(k < 0 ? 0 : 1, acc / 5); }
      if (i < N) { const q = i * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, lam("rdRoadM", { map: roadTex(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    m.renderOrder = 1; m.receiveShadow = true; m.name = "road"; root.add(m);
  }

  // ---------------------------------------------------------------- scatter: grass, poppies, stones
  const grassL: Inst[] = [], grassL2: Inst[] = [], flowers: Inst[] = [], flowers2: Inst[] = [], stones: Inst[] = [], pebbles: Inst[] = [];
  const gc = ["#e6c46a", "#d8b05a", "#f0d488", "#c99c4c", "#dcc074", "#b8a454", "#e8c060"];
  for (let i = 0; i < 26000; i++) {
    const far = i > 17000, rad = far ? U(r, 18, 70) : Math.sqrt(r()) * 22, a = U(r, 0, TAU), x = Math.cos(a) * rad * 1.3, z = Math.sin(a) * rad;
    const rd = roadDist(x, z); if (rd < 2.3 + r() * 0.6) continue;
    if (clearAt(x, z, -0.05)) continue;
    let s = U(r, 0.32, 0.62) * (far ? 1.5 : 1) * (0.7 + 0.6 * fbm(x * 0.2, z * 0.2));
    if (inBox(x, z, [GUNC], 0)) s *= 0.4;
    if (rd < 3.2) s *= 0.6;
    (i % 2 ? grassL : grassL2).push({ m: T(x, gY(x, z) - 0.02, z, U(r, 0, TAU), U(r, -0.1, 0.1), U(r, -0.1, 0.1), [s * U(r, 0.9, 1.4), s, s * U(r, 0.9, 1.4)]), c: gc[Math.floor(r() * gc.length)] });
  }
  for (let i = 0; i < 1400; i++) {
    const rad = Math.sqrt(r()) * 28, a = U(r, 0, TAU), x = Math.cos(a) * rad * 1.3, z = Math.sin(a) * rad;
    if (roadDist(x, z) < 3 || clearAt(x, z, 0.1) || fbm(x * 0.15 + 4, z * 0.15) < 0.5) continue;
    const s = U(r, 0.8, 1.3); (i % 3 ? flowers : flowers2).push({ m: T(x, gY(x, z), z, U(r, 0, TAU), 0, 0, s), c: i % 3 ? ["#ff8a1e", "#f6a020", "#ff7414"][i % 3] : ["#f8e050", "#fff4d0"][i % 2] });
  }
  for (let i = 0; i < 520; i++) {
    const rad = Math.sqrt(r()) * 45, a = U(r, 0, TAU), x = Math.cos(a) * rad * 1.3, z = Math.sin(a) * rad;
    if (roadDist(x, z) < 2.8 || clearAt(x, z, 0.4) || inBox(x, z, [GUNC], 0.2)) continue;
    const s = U(r, 0.12, 0.5) * (r() < 0.1 ? 2.5 : 1); stones.push({ m: T(x, gY(x, z) + s * 0.1, z, U(r, 0, TAU), U(r, -0.3, 0.3), 0, [s * 1.3, s * 0.7, s]), c: ["#d6d0c4", "#c2bcb0", "#e4ded2", "#b4aea2"][i % 4] });
  }
  for (let i = 0; i < 2600; i++) {
    const u = r(), p = curve.getPointAt(0.33 + u * 0.22), off = U(r, -2.4, 2.4), t = curve.getTangentAt(0.33 + u * 0.22), x = p.x - t.z * off, z = p.z + t.x * off;
    if (clearAt(x, z, -0.1)) continue;
    const s = U(r, 0.02, 0.06) * (r() < 0.08 ? 2.2 : 1); pebbles.push({ m: T(x, gY(x, z) + 0.03, z, U(r, 0, TAU), 0, 0, [s * 1.3, s * 0.6, s]), c: ["#e0d0b4", "#b89c78", "#cfc0a6", "#9c8466"][i % 4] });
  }
  const grassM = phong("rdGrassM", { color: "#ffffff", specular: "#403020", shininess: 6, side: THREE.DoubleSide });
  instanced(root, grassGeo(3, 14, 0.6), grassM, grassL, false, "grassA");
  instanced(root, grassGeo(8, 18, 0.45), grassM, grassL2, false, "grassB");
  instanced(root, flowerGeo(2, 6), lam("rdFlower", { color: "#ffffff", emissive: "#ffffff", emissiveIntensity: 0.12 }), flowers, false, "poppies");
  instanced(root, flowerGeo(7, 5), lam("rdFlower", { color: "#ffffff", emissive: "#ffffff", emissiveIntensity: 0.12 }), flowers2, false, "goldfields");
  const graniteM = lam("rdGraniteM", { map: graniteTex(), color: "#ffffff" });
  instanced(root, rockGeo(17, 1, 0.3), graniteM, stones, true, "stones");
  instanced(root, rockGeo(5, 0, 0.3), lam("rdPebble", { color: "#ffffff" }), pebbles, false, "pebbles");

  // ---------------------------------------------------------------- trees
  const tb = new Batch();
  const oaks: [number, number, number][] = [[-13, -9, 4.6], [-16, 4.5, 5], [10.5, -8.5, 4.8], [15, 7.5, 4.2], [-11, 12, 4.6], [3.5, -16, 5.2], [-22, -11, 5.5], [22, 1, 4.8], [-4, 19, 4.2], [19, -13, 5]];
  oaks.forEach(([x, z, h], i) => { blueOak(tb, x, gY(x, z), z, h, 11 + i * 7); ao.blob(x, z, h * 0.45, h * 0.45); });
  const pines: [number, number, number][] = [[-24, -20, 17], [-15, -26, 14], [18, -24, 18], [30, -14, 15], [-33, 4, 16], [31, 12, 14], [-5, -30, 19], [8, -28, 13], [-30, 18, 15]];
  pines.forEach(([x, z, h], i) => { ponderosa(tb, x, gY(x, z), z, h * 0.8, 31 + i * 5); ao.blob(x, z, h * 0.18, h * 0.18); });
  tb.build(root);
  // distant woodland on the foothills: instanced crowns (oak blobs) + pine spires
  {
    const crowns: Inst[] = [], spires: Inst[] = [];
    for (let i = 0; i < 2600; i++) {
      const a = U(r, 0, TAU), d = U(r, 32, 170), x = Math.sin(a) * d, z = -Math.cos(a) * d;
      if (roadDist(x, z) < 5) continue;
      const dens = fbm(x * 0.02 + 7, z * 0.02); if (dens < 0.47) continue;
      const y = gY(x, z), pine = dens > 0.58 && r() < 0.6;
      if (pine) { const h = U(r, 9, 18); spires.push({ m: T(x, y, z, U(r, 0, TAU), 0, 0, [h * 0.22, h, h * 0.22]), c: ["#3e6a3e", "#4a7444", "#365e3a"][i % 3] }); }
      else { const s = U(r, 2, 4.2); crowns.push({ m: T(x, y + s * 0.75, z, U(r, 0, TAU), 0, 0, [s * 1.2, s * 0.8, s * 1.2]), c: ["#7e9a6a", "#8aa070", "#6e8c5e", "#98a878"][i % 4] }); }
    }
    const spireGeo = (() => { const parts: THREE.BufferGeometry[] = []; for (let k = 0; k < 4; k++) parts.push(new THREE.ConeGeometry(1 - k * 0.2, 0.45, 8).translate(0, 0.3 + k * 0.2, 0).toNonIndexed()); parts.push(new THREE.CylinderGeometry(0.06, 0.08, 0.3, 5).translate(0, 0.15, 0).toNonIndexed()); let n = 0; for (const p of parts) n += p.getAttribute("position").count; const arr = new Float32Array(n * 3); let o = 0; for (const p of parts) { arr.set(p.getAttribute("position").array as Float32Array, o * 3); o += p.getAttribute("position").count; } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(arr, 3)); g.computeVertexNormals(); g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(n * 2), 2)); return g; })();
    instanced(root, clumpGeo(4, 1, 0.25), lam("rdCrown", { color: "#ffffff" }), crowns, false, "farOaks");
    instanced(root, spireGeo, lam("rdSpire", { color: "#ffffff" }), spires, false, "farPines");
  }

  // ---------------------------------------------------------------- foothill + Sierra ranges, haze, clouds
  const mountains = new THREE.Group(); mountains.name = "ranges"; root.add(mountains);
  const rings = [
    mountainRing(mountains, { R: 175, depth: 90, h: [14, 34], seed: 4, col: "#b8a462", col2: "#7e8a58", haze: "#c8c4a4", hazeK: 0.18, freq: 1.4, name: "range0" }),
    mountainRing(mountains, { R: 280, depth: 140, h: [30, 70], seed: 9, col: "#7a8c6a", col2: "#5a6e5a", haze: "#a8b8c4", hazeK: 0.4, freq: 1.8, name: "range1" }),
    mountainRing(mountains, { R: 460, depth: 160, h: [60, 120], seed: 15, col: "#7088a8", col2: "#5a7096", haze: "#a6bcd6", hazeK: 0.55, freq: 2.2, name: "range2" }),
    mountainRing(mountains, { R: 720, depth: 140, h: [120, 210], seed: 23, col: "#94aac8", col2: "#e8eef4", haze: "#c0d0e2", hazeK: 0.6, freq: 2.8, name: "sierra" }),
  ];
  const ringMats = rings.map((m) => m.material as THREE.MeshLambertMaterial);
  const hazeT = puffTex("rdHaze", "rgba(255,246,228,0.55)", "rgba(255,246,228,0.18)"), hazeS: THREE.Sprite[] = [];
  for (let i = 0; i < 24; i++) { const a = U(r, 0, TAU), d = U(r, 70, 200), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: hazeT, transparent: true, depthWrite: false, opacity: 0.3, fog: false })); s.position.set(Math.sin(a) * d, U(r, 6, 16), -Math.cos(a) * d); s.scale.set(U(r, 80, 150), U(r, 14, 26), 1); s.renderOrder = 2; root.add(s); hazeS.push(s); }
  const specs: [number, number, number, number][] = [[-50, 14, 240, 1], [-15, 24, 320, 2], [20, 13, 230, 3], [50, 20, 270, 4], [85, 11, 210, 5], [125, 17, 270, 6], [170, 10, 250, 7], [-165, 14, 290, 8], [-120, 21, 240, 9], [-85, 10, 200, 10], [0, 34, 360, 11], [100, 35, 310, 12], [-30, 40, 300, 13], [30, 48, 330, 14], [160, 32, 300, 16], [-150, 40, 290, 17]];
  const cloudsDay = cloudBank(CLOUD_W, specs, 760, 1.05, "cloudsDay"), cloudsGold = cloudBank(CLOUD_G, specs, 760, 1.0, "cloudsGold");
  root.add(cloudsDay, cloudsGold);

  // ---------------------------------------------------------------- the CONCORD COACH (centre G.coach, faces +x)
  // the whole rig (coach + team + harness) rolls along the road: pivot at the coach centre, props.coachXAt
  const pivot = new THREE.Group(); pivot.name = "coachRig"; pivot.position.set(G.coach[0], 0, G.coach[2]); root.add(pivot);
  const rigIn = new THREE.Group(); rigIn.position.set(-G.coach[0], 0, -G.coach[2]); pivot.add(rigIn);
  const coach = new THREE.Group(); coach.name = "coach"; coach.position.set(G.coach[0], 0, G.coach[2]); rigIn.add(coach);
  const wheels: { g: THREE.Group; r: number }[] = [];
  {
    const cb = new Batch();
    const red = gloss("#b8222a", 60), yel = gloss("#efb92c", 50), black = gloss("#221c18", 40), leather = gloss("#4a2c1a", 24, "#c89c70"), brass = phong("rdBrass", { color: "#d8a440", specular: "#fff0b0", shininess: 80 });
    // side texture: u = (x + 1.47) / 2.25, v = (y - 0.8) / 1.45
    const sideTex = ctex("rdCoachSide", 1024, 660, (g, rr) => {
      const W = 1024, H = 660, X = (x: number) => ((x + 1.47) / 2.25) * W, Y = (y: number) => H - ((y - 0.8) / 1.45) * H;
      g.fillStyle = "#b8222a"; g.fillRect(0, 0, W, H);
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "rgba(255,255,255,0.10)"); gr.addColorStop(1, "rgba(0,0,0,0.16)"); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      // top rail panel with the lettering
      g.fillStyle = "#8e1820"; g.fillRect(0, Y(2.15), W, Y(1.93) - Y(2.15));
      sText(g, "WELLS FARGO & CO.", W / 2, (Y(2.15) + Y(1.93)) / 2, 74, VFONT.slab, "#ffd65a", { maxW: W * 0.92, shadow: "rgba(40,0,0,0.7)", stroke: "#5a0c10", sw: 5 });
      // panel pinstripes (yellow)
      g.strokeStyle = "#f2c040"; g.lineWidth = 5;
      g.strokeRect(X(-1.35), Y(1.9), X(-0.65) - X(-1.35), Y(1.42) - Y(1.9)); g.strokeRect(X(-0.02), Y(1.9), X(0.65) - X(-0.02), Y(1.42) - Y(1.9));
      g.strokeRect(X(-0.62), Y(1.92), X(-0.08) - X(-0.62), Y(0.98) - Y(1.92));
      g.lineWidth = 3; g.beginPath(); g.moveTo(X(-1.3), Y(1.32)); g.quadraticCurveTo(X(-0.35), Y(0.95), X(0.6), Y(1.32)); g.stroke();
      g.beginPath(); g.moveTo(X(-1.36), Y(1.39)); g.lineTo(X(0.7), Y(1.39)); g.stroke();
      // door vignette: a painted landscape oval
      const cx = X(-0.35), cy = Y(1.22), rx = 80, ry = 52;
      g.save(); g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, TAU); g.clip();
      const sk = g.createLinearGradient(0, cy - ry, 0, cy + ry); sk.addColorStop(0, "#7ab0e0"); sk.addColorStop(0.6, "#ffe0a8"); sk.addColorStop(1, "#d8b060"); g.fillStyle = sk; g.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
      g.fillStyle = "#6a8a5a"; g.beginPath(); g.moveTo(cx - rx, cy + 10); g.quadraticCurveTo(cx - 20, cy - 30, cx + 30, cy + 5); g.quadraticCurveTo(cx + 60, cy - 15, cx + rx, cy + 8); g.lineTo(cx + rx, cy + ry); g.lineTo(cx - rx, cy + ry); g.fill();
      g.fillStyle = "#c8a050"; g.fillRect(cx - rx, cy + 22, rx * 2, ry);
      g.restore(); g.strokeStyle = "#f2c040"; g.lineWidth = 6; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, TAU); g.stroke();
      // scroll flourishes in the corners
      g.lineWidth = 3;
      for (const [x0, y0, s] of [[X(-1.3), Y(1.12), 1], [X(0.55), Y(1.12), -1]] as [number, number, number][]) { g.beginPath(); g.moveTo(x0, y0); g.bezierCurveTo(x0 + 40 * s, y0 - 30, x0 + 70 * s, y0 + 20, x0 + 100 * s, y0 - 6); g.stroke(); g.beginPath(); g.arc(x0 + 100 * s, y0 - 14, 8, 0, TAU); g.stroke(); }
      weather(g, rr, W, H, 0.4);
    });
    const sideM = phong("rdCoachSideM", { map: sideTex, specular: "#fff4e0", shininess: 60 });
    // body: side-profile shape extruded across z
    const sh = new THREE.Shape(); sh.moveTo(-0.35, 0.86); sh.quadraticCurveTo(0.5, 0.88, 0.7, 1.2); sh.lineTo(0.76, 2.15); sh.lineTo(-1.47, 2.15); sh.lineTo(-1.42, 1.2); sh.quadraticCurveTo(-1.2, 0.88, -0.35, 0.86);
    const bg = new THREE.ExtrudeGeometry(sh, { depth: 1.32, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 3, curveSegments: 14 }).translate(0, 0, -0.66);
    { const p = bg.getAttribute("position") as THREE.BufferAttribute, uv = bg.getAttribute("uv") as THREE.BufferAttribute, n = bg.getAttribute("normal") as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) { if (Math.abs(n.getZ(i)) > 0.6) uv.setXY(i, (p.getX(i) + 1.47) / 2.25, (p.getY(i) - 0.8) / 1.45); else uv.setXY(i, 0.04, 0.3); } }
    cb.add(bg, sideM);
    // windows (dark openings with frames + rolled leather curtains), both sides
    const winM = phong("rdWin", { color: "#1c1612", specular: "#806040", shininess: 30 });
    for (const s of [-1, 1]) {
      const z = s * 0.72;
      for (const [x0, x1] of [[-1.3, -0.7], [-0.55, -0.15], [0.03, 0.6]] as [number, number][]) {
        cb.add(boxAt(x0, 1.46, -0.01, x1, 1.86, 0.01), winM, T(0, 0, z));
        cb.add(boxAt(x0 - 0.03, 1.86, -0.02, x1 + 0.03, 1.9, 0.02), yel, T(0, 0, z + s * 0.01));
        cb.add(boxAt(x0 - 0.03, 1.42, -0.02, x1 + 0.03, 1.46, 0.02), yel, T(0, 0, z + s * 0.01));
        cb.add(cyl(0.035, 0.035, x1 - x0, 10), leather, T(x0, 1.83, z + s * 0.02, 0, 0, -Math.PI / 2));
      }
      cb.add(boxAt(-0.04, -0.015, -0.015, 0.04, 0.015, 0.015), brass, T(-0.18, 1.3, z + s * 0.03)); // door handle
    }
    // front + back panels windows
    for (const x of [0.78, -1.5]) cb.add(boxAt(-0.01, 1.5, -0.4, 0.01, 1.85, 0.4), winM, T(x, 0, 0));
    // roof, luggage rail, luggage
    cb.add(rbox(2.4, 0.07, 1.5, 0.03), black, T(-0.36, 2.19, 0));
    for (const s of [-1, 1]) { cb.add(cyl(0.012, 0.012, 2.1, 6), black, T(-1.4, 2.42, s * 0.72, 0, 0, -Math.PI / 2)); for (let k = 0; k <= 8; k++) cb.add(cyl(0.01, 0.01, 0.2, 5), black, T(-1.4 + k * 0.26, 2.22, s * 0.72)); }
    for (const x of [-1.4, 0.7]) cb.add(cyl(0.012, 0.012, 1.44, 6), black, T(x, 2.42, -0.72, 0, Math.PI / 2, 0));
    const trunk = (x: number, z: number, w: number, h: number, d: number, hex: string, ry = 0, y = 2.23) => { cb.add(rbox(w, h, d, 0.03), satin(hex), T(x, y + h / 2, z, ry)); for (const u of [-0.3, 0.3]) cb.add(boxAt(-0.025, -0.005, -d / 2 - 0.006, 0.025, h + 0.006, d / 2 + 0.006), leather, T(x + u * w * Math.cos(ry), y, z - u * w * Math.sin(ry), ry)); cb.add(boxAt(-w / 2 - 0.006, h * 0.45, -d / 2 - 0.006, w / 2 + 0.006, h * 0.55, d / 2 + 0.006), brass, T(x, y, z, ry)); };
    trunk(-0.95, -0.28, 0.75, 0.38, 0.55, "#7a4a28", 0.05); trunk(-0.92, 0.33, 0.6, 0.3, 0.45, "#3e5a6a", -0.08); trunk(-0.98, 0.0, 0.5, 0.22, 0.4, "#8a2e22", 0.2, 2.61);
    trunk(-0.3, 0.3, 0.45, 0.32, 0.38, "#c89a5a", 0.4);
    cb.add(new THREE.CapsuleGeometry(0.16, 0.42, 6, 12).rotateZ(Math.PI / 2), satin("#d8cca8"), T(-0.32, 2.4, -0.25, 0.5)); // mail sack
    cb.add(new THREE.CapsuleGeometry(0.13, 0.25, 6, 12).rotateZ(Math.PI / 2), satin("#6a3a5a".replace("6a3a5a", "8a5a3a")), T(-0.5, 2.36, 0.05, -0.3)); // carpet bag
    // driver's box: seat + back, footboard on stays, leather front boot
    cb.add(rbox(0.5, 0.12, 1.3, 0.04), leather, T(0.5, 2.28, 0));
    cb.add(rbox(0.08, 0.32, 1.3, 0.03), leather, T(0.26, 2.44, 0, 0, 0, 0.15));
    cb.add(rbox(0.06, 0.3, 1.36, 0.02), yel, T(0.22, 2.35, 0, 0, 0, 0.15));
    cb.add(boxAt(0.82, 1.6, -0.7, 1.45, 1.65, 0.7), gloss("#7a5030", 20), T(0, 0, 0, 0, 0, 0.04));
    for (const s of [-1, 1]) { cb.add(rod(V(0.78, 1.25, s * 0.6), V(1.4, 1.62, s * 0.66), 0.018, 6), black); cb.add(boxAt(0.8, 1.65, -0.02, 1.45, 1.8, 0.02), red, T(0, 0, s * 0.7)); }
    cb.add(boxAt(1.42, 1.62, -0.7, 1.47, 1.82, 0.7), red);
    { const s2 = new THREE.Shape(); s2.moveTo(0.74, 1.3); s2.lineTo(0.92, 1.6); s2.lineTo(0.78, 2.12); s2.lineTo(0.74, 2.12); s2.lineTo(0.74, 1.3); cb.add(new THREE.ExtrudeGeometry(s2, { depth: 1.2, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 }).translate(0, 0, -0.6), leather); }
    // brake lever (right side) + brake beam on the rear wheels
    cb.add(rod(V(0.95, 1.4, 0.82), V(0.75, 2.35, 0.86), 0.02, 6), black); cb.add(sph(0.035, 8, 6), black, T(0.75, 2.36, 0.86));
    cb.add(cyl(0.03, 0.03, 1.9, 8), yel, T(-1.1 + 0.62, 0.62, -0.95, 0, Math.PI / 2, 0));
    // coach lamps
    const lampG = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd27a").multiplyScalar(2.2) });
    for (const s of [-1, 1]) { cb.add(cyl(0.06, 0.05, 0.2, 10), brass, T(0.82, 1.82, s * 0.76)); cb.add(new THREE.ConeGeometry(0.07, 0.09, 10).translate(0, 0.045, 0), black, T(0.82, 2.02, s * 0.76)); cb.add(cyl(0.045, 0.045, 0.13, 10), lampG, T(0.84, 1.85, s * 0.76)); }
    // rear boot (leather-covered rack) + straps
    cb.add(rbox(0.55, 0.62, 1.3, 0.12), leather, T(-1.76, 1.42, 0));
    for (const z of [-0.4, 0.4]) cb.add(boxAt(-0.29, -0.32, -0.03, 0.29, 0.33, 0.03), black, T(-1.76, 1.42, z));
    cb.add(boxAt(-2.06, 1.1, -0.66, -1.44, 1.14, 0.66), yel);
    // running gear: axles, perch, jacks, thoroughbraces, pole
    cb.add(boxAt(-0.06, -0.06, -0.92, 0.06, 0.06, 0.92), yel, T(-1.1, 0.76, 0));
    cb.add(boxAt(-0.06, -0.06, -0.92, 0.06, 0.06, 0.92), yel, T(0.95, 0.6, 0));
    cb.add(rod(V(-1.6, 0.72, 0), V(1.0, 0.62, 0), 0.05, 8), yel);
    cb.add(new THREE.TorusGeometry(0.32, 0.025, 6, 24), black, T(0.95, 0.68, 0, 0, Math.PI / 2, 0));
    for (const s of [-1, 1]) {
      for (const [x, y0] of [[-1.62, 0.76], [0.86, 0.6]] as [number, number][]) { cb.add(boxAt(-0.05, 0, -0.04, 0.05, 1.08 - y0, 0.04), yel, T(x, y0, s * 0.55)); cb.add(sph(0.05, 8, 6), black, T(x, 1.08, s * 0.55)); }
      const brace = new THREE.CatmullRomCurve3([V(-1.62, 1.08, s * 0.55), V(-1.0, 0.86, s * 0.55), V(-0.35, 0.8, s * 0.55), V(0.3, 0.86, s * 0.55), V(0.86, 1.08, s * 0.55)]);
      cb.add(new THREE.TubeGeometry(brace, 24, 0.045, 6).scale(1, 1, 1), leather);
    }
    cb.add(rod(V(1.0, 0.62, 0), V(4.5, 1.02, 0), 0.045, 8), yel);  // pole to world x 2.5
    cb.add(boxAt(-0.04, -0.03, -0.75, 0.04, 0.03, 0.75), yel, T(1.5, 0.68, 0)); // doubletree
    cb.add(boxAt(-0.04, -0.03, -0.7, 0.04, 0.03, 0.7), yel, T(4.4, 1.0, 0)); // lead bar at the pole tip
    cb.add(rbox(0.28, 0.14, 0.06, 0.02), gloss("#2a6a3a", 50), T(-1.9, 2.0, 0.0)); // rear "U.S. MAIL" placard placeholder
    cb.build(coach);
    // undercarriage contact
    ao.blob(G.coach[0] - 0.3, 0, 1.6, 1.0);
    // wheels
    for (const [x, rad, n] of [[-1.1, 0.76, 14], [0.95, 0.6, 12]] as [number, number, number][]) for (const s of [-1, 1]) {
      const w = spokedWheel(rad, n); w.position.set(x, rad, s * 0.98); if (s < 0) w.rotation.y = Math.PI; coach.add(w); wheels.push({ g: w, r: rad });
      ao.blob(G.coach[0] + x, s * 0.98, 0.35, 0.18);
    }
  }
  // ---------------------------------------------------------------- the team (wheelers + leaders), traces, reins
  const horses: Horse[] = [];
  {
    const team: [number, number, string, string, boolean[], boolean][] = [
      [1.2, -0.6, "#7a3e1e", "#1e1410", [false, false, false, true], true],  // bay
      [1.2, 0.6, "#a8562a", "#6a2e14", [true, false, false, false], false], // chestnut
      [3.5, -0.6, "#d8d2c6", "#8a8278", [false, false, false, false], false], // grey
      [3.5, 0.6, "#3a2a22", "#141010", [false, true, false, false], true],  // black
    ];
    const hb = new Batch(), leather = gloss("#3a2216", 22, "#c8a070");
    team.forEach(([x, z, coat, mane, socks, blaze], i) => {
      const h = toyHorse(coat, mane, { socks, blaze, seed: i * 1.7 + 0.5, collar: i % 2 ? "#5a2a14" : "#2e1c12" });
      h.root.position.set(x, 0, z); h.root.scale.setScalar(0.92); rigIn.add(h.root); horses.push(h);
      ao.blob(x, z, 1.0, 0.45);
      const collar = V(x + 0.66 * 0.92, 1.38 * 0.92, z);
      const back = i < 2 ? V(-0.5, 0.68, z) : V(2.4, 1.0, z * 0.95);
      for (const s of [-1, 1]) hb.add(rod(V(collar.x - 0.05, collar.y - 0.05, z + s * 0.26), V(back.x, back.y, z + s * 0.3), 0.016, 5), leather);
      // reins: bit -> over the back -> driver's hands
      const bit = V(x + 1.3 * 0.92, 1.62 * 0.92, z), hands = V(G.driver[0] + 0.1, 2.25, z * 0.12), mid = V((bit.x + hands.x) / 2, Math.max(bit.y, hands.y) + 0.05, (bit.z + hands.z) / 2);
      const cur = new THREE.QuadraticBezierCurve3(bit, V(mid.x, mid.y - 0.25, mid.z), hands);
      hb.add(new THREE.TubeGeometry(cur, 16, 0.006, 4), leather);
    });
    hb.build(rigIn);
  }

  // ---------------------------------------------------------------- the Wells Fargo treasure box (own group, origin = box centre)
  const boxG = new THREE.Group(); boxG.name = "strongbox"; root.add(boxG);
  {
    const boxTex = ctex("rdBoxFront", 512, 300, (g, rr) => { g.fillStyle = "#2f6a3a"; g.fillRect(0, 0, 512, 300); weather(g, rr, 512, 300, 1.2); sText(g, "WELLS FARGO & CO.", 256, 150, 64, VFONT.slab, "#f4d26a", { maxW: 430, shadow: "rgba(0,0,0,0.6)" }); });
    const green = gloss("#2f6a3a", 40), iron = phong("rdIron", { color: "#2c2a28", specular: "#9a9aa0", shininess: 40 }), frontM = phong("rdBoxFrontM", { map: boxTex, specular: "#e0e8d0", shininess: 40 });
    const M = T(0, -0.17, 0);
    const W = 0.62, H = 0.34, D = 0.36;
    const b = new Batch();
    b.at(M, rbox(W, H, D, 0.02), green, T(0, H / 2, 0));
    b.at(M, new THREE.PlaneGeometry(W - 0.06, H - 0.08), frontM, T(0, H / 2 - 0.01, D / 2 + 0.003));
    b.at(M, new THREE.PlaneGeometry(W - 0.06, H - 0.08), frontM, T(0, H / 2 - 0.01, -D / 2 - 0.003, Math.PI));
    for (const x of [-W / 2 + 0.06, W / 2 - 0.06]) b.at(M, boxAt(-0.025, -0.006, -D / 2 - 0.006, 0.025, H + 0.008, D / 2 + 0.006), iron, T(x, 0, 0));
    b.at(M, boxAt(-W / 2 - 0.006, H - 0.05, -D / 2 - 0.006, W / 2 + 0.006, H - 0.02, D / 2 + 0.006), iron);
    b.at(M, boxAt(-W / 2 - 0.006, 0.02, -D / 2 - 0.006, W / 2 + 0.006, 0.05, D / 2 + 0.006), iron);
    b.at(M, boxAt(-0.04, H - 0.12, D / 2, 0.04, H, D / 2 + 0.02), iron);
    b.at(M, rbox(0.07, 0.08, 0.03, 0.01), phong("rdBrass", { color: "#d8a440", specular: "#fff0b0", shininess: 80 }), T(0, H - 0.15, D / 2 + 0.03));
    b.at(M, new THREE.TorusGeometry(0.025, 0.007, 6, 12, Math.PI), iron, T(0, H - 0.1, D / 2 + 0.03));
    for (const x of [-W / 2 - 0.01, W / 2 + 0.01]) b.at(M, new THREE.TorusGeometry(0.04, 0.008, 6, 12, Math.PI), iron, T(x, H * 0.6, 0, Math.PI / 2));
    b.build(boxG);
  }
  // ---------------------------------------------------------------- stump + the folded poem
  const poemG = new THREE.Group(); poemG.name = "poem";
  {
    const [sx, , sz] = G.stump, bark = lam("rdStumpBark", { map: ctex("rdStumpBarkT", 256, 256, (g, rr) => { g.fillStyle = "#6a4a32"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "rgba(30,18,10,0.7)"; g.lineWidth = 4; for (let i = 0; i < 26; i++) { const x = U(rr, 0, 256); g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + U(rr, -10, 10), 90, x + U(rr, -10, 10), 170, x + U(rr, -6, 6), 256); g.stroke(); } dabs(g, rr, 256, 256, "200,160,120", "30,20,10", 200, 14, 4); }) });
    const ringsM = lam("rdRings", { map: ctex("rdRingsT", 256, 256, (g) => { g.fillStyle = "#d8b07a"; g.fillRect(0, 0, 256, 256); for (let k = 22; k > 0; k--) { g.strokeStyle = k % 2 ? "rgba(150,100,56,0.55)" : "rgba(236,200,150,0.6)"; g.lineWidth = 3; g.beginPath(); g.ellipse(128 + Math.sin(k) * 3, 128, k * 5.6, k * 5.4, 0, 0, TAU); g.stroke(); } g.strokeStyle = "rgba(80,50,30,0.7)"; g.lineWidth = 3; for (let i = 0; i < 5; i++) { const a = i * 1.3; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a) * 110, 128 + Math.sin(a) * 110); g.stroke(); } g.fillStyle = "#6a4a32"; g.beginPath(); g.arc(128, 128, 128, 0, TAU); g.arc(128, 128, 120, 0, TAU, true); g.fill(); }) });
    b.add(cyl(0.36, 0.42, 0.84, 18), bark, T(sx, 0, sz));
    b.add(new THREE.CircleGeometry(0.36, 24).rotateX(-Math.PI / 2), ringsM, T(sx, 0.842, sz));
    for (let k = 0; k < 5; k++) { const a = k * 1.3 + 0.4; b.add(new THREE.ConeGeometry(0.12, 0.5, 6).translate(0, 0.25, 0), bark, T(sx + Math.cos(a) * 0.38, -0.05, sz + Math.sin(a) * 0.38, 0, 0, 0, 1).multiply(new THREE.Matrix4().makeRotationAxis(V(-Math.sin(a), 0, Math.cos(a)), -1.1))); }
    ao.blob(sx, sz, 0.75, 0.75);
    // the poem: a folded sheet (two tilted halves) held by a pebble + a nail
    const poemTex = ctex("rdPoem", 512, 680, (g, rr) => {
      g.fillStyle = "#f6efdc"; g.fillRect(0, 0, 512, 680); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(160,130,80,${U(rr, 0.03, 0.08)})`; g.fillRect(U(rr, 0, 512), U(rr, 0, 680), U(rr, 2, 10), 1); }
      g.strokeStyle = "rgba(120,150,200,0.35)"; g.lineWidth = 2; for (let y = 120; y < 640; y += 52) { g.beginPath(); g.moveTo(30, y); g.lineTo(482, y); g.stroke(); }
      const lines = ["Here I lay me down to sleep", "To wait the coming morrow,", "Perhaps success, perhaps defeat,", "And everlasting sorrow.", "Let come what will,", "I'll try it on,", "My condition can't be worse;", "", "            Black Bart, the PO8"];
      lines.forEach((s, i) => sText(g, s, 40, 98 + i * 52, 34, VFONT.hand, i === 8 ? "#5a1810" : "#1e2236", { align: "left", weight: "", maxW: 440 }));
      g.strokeStyle = "rgba(120,100,60,0.4)"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 340); g.lineTo(512, 340); g.stroke();
    });
    const paperM = lam("rdPoemM", { map: poemTex, side: THREE.DoubleSide, emissive: "#ffffff", emissiveMap: poemTex, emissiveIntensity: 0.18 });
    const pg = poemG; pg.position.set(sx + 0.02, 0.86, sz + 0.02); pg.rotation.y = 0.3; root.add(pg);
    const half = (v0: number, v1: number, tilt: number, zoff: number) => { const g = new THREE.PlaneGeometry(0.42, 0.28); const uv = g.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setY(i, v0 + (v1 - v0) * uv.getY(i)); g.rotateX(-Math.PI / 2 + tilt).translate(0, Math.sin(Math.abs(tilt)) * 0.14 * 0 + 0.01, zoff); return g; };
    const top = new THREE.Mesh(half(0.5, 1, 0.0, -0.14), paperM), bot = new THREE.Mesh(half(0, 0.5, 0.0, 0.14), paperM);
    top.rotation.x = -0.12; top.position.set(0, 0.016, 0.0); bot.rotation.x = 0.12; bot.position.set(0, 0.016, 0); pg.add(top, bot);
    b.add(rockGeo(51, 1, 0.3), graniteM, T(sx - 0.12, 0.88, sz - 0.12, 0, 0, 0, [0.07, 0.05, 0.07]));
    b.add(cyl(0.01, 0.01, 0.06, 6), phong("rdIron", { color: "#2c2a28", specular: "#9a9aa0", shininess: 40 }), T(sx + 0.14, 0.86, sz + 0.12));
  }
  // ---------------------------------------------------------------- the huge granite boulder (+ companions)
  {
    const [bx, , bz] = G.rock;
    const big = rockGeo(77, 3, 0.16);
    b.add(big, graniteM, T(bx, 1.05, bz, 0.6, 0.05, 0, [1.35, 1.65, 1.05]));
    b.add(rockGeo(91, 2, 0.2), graniteM, T(bx + 1.45, 0.45, bz - 0.4, 1.2, 0, 0.1, [0.9, 0.8, 0.8]));
    b.add(rockGeo(93, 2, 0.2), graniteM, T(bx + 0.7, 0.25, bz - 1.25, 0.2, 0, 0, [0.6, 0.45, 0.55]));
    b.add(rockGeo(95, 2, 0.2), graniteM, T(bx + 2.3, 0.3, bz + 0.5, 0.4, 0, 0, [0.55, 0.5, 0.6]));
    ao.blob(bx, bz, 2.1, 1.7); ao.blob(bx + 1.45, bz - 0.4, 1.2, 1.0);
    // granite outcrops elsewhere
    for (const [x, z, s] of [[-9, 4.5, 1.1], [11, 4.2, 1.4], [-13, -3.5, 1.6], [8, -5, 0.9], [-2, 9, 0.8], [17, -4, 2.0], [-19, 8, 2.2], [3, 11, 1.2]] as [number, number, number][]) {
      b.add(rockGeo(Math.round(x * 5 + z), 2, 0.22), graniteM, T(x, gY(x, z) + s * 0.3, z, x, 0.1, 0, [s * 1.3, s * 0.85, s]));
      ao.blob(x, z, s * 1.7, s * 1.4);
    }
  }
  // ---------------------------------------------------------------- the handkerchief (white, crumpled, laundry mark)
  let hankM: THREE.Mesh = null as unknown as THREE.Mesh;
  const hankY = gY(G.hank[0], G.hank[2]) + 0.035;
  {
    const hTex = ctex("rdHank", 512, 512, (g, rr) => {
      g.fillStyle = "#fbfaf4"; g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(200,200,190,${U(rr, 0.05, 0.12)})`; g.fillRect(U(rr, 0, 512), U(rr, 0, 512), U(rr, 2, 30), 1); }
      g.strokeStyle = "rgba(170,170,160,0.9)"; g.setLineDash([10, 7]); g.lineWidth = 3; g.strokeRect(26, 26, 460, 460); g.setLineDash([]);
      sText(g, "F.O.X.7", 400, 450, 40, VFONT.serif, "rgba(40,40,70,0.85)", { weight: "bold" });
    });
    const g = new THREE.PlaneGeometry(0.5, 0.5, 14, 14).rotateX(-Math.PI / 2), p = g.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, 0.035 * fbm(x * 9 + 2, z * 9) + 0.02 * Math.max(0, x + z) * 2 * (fbm(x * 4, z * 4 + 3) - 0.3)); }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, lam("rdHankM", { map: hTex, side: THREE.DoubleSide, emissive: "#ffffff", emissiveMap: hTex, emissiveIntensity: 0.2 }));
    m.position.set(G.hank[0], gY(G.hank[0], G.hank[2]) + 0.035, G.hank[2]); m.rotation.y = 0.5; m.castShadow = true; m.receiveShadow = true; m.name = "hank"; root.add(m);
    hankM = m;
  }
  // ---------------------------------------------------------------- the gun rock + double-barrel shotgun (breaks open)
  const barrels = new THREE.Group(); const dust: THREE.Mesh[] = [];
  const mothG = new THREE.Group(); const wings: THREE.Mesh[] = []; const sparks: THREE.Sprite[] = [];
  {
    const [gx, , gz] = G.gun, yawR = 0.6;
    // flat-topped granite slab, top y 0.6
    const slab = rockGeo(61, 2, 0.12), sp = slab.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < sp.count; i++) { const y = sp.getY(i); if (y > 0.35) sp.setY(i, 0.42 + (y - 0.35) * 0.08); }
    slab.computeVertexNormals();
    b.add(slab, graniteM, T(gx, 0.04, gz, yawR, 0, 0, [0.75, 1.32, 0.55]));
    ao.blob(gx, gz, 1.2, 1.0);
    // dust on the slab top
    const dustTex = ctex("rdDustPatch", 256, 256, (g, rr) => { g.clearRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { const a = U(rr, 0, TAU), d = Math.pow(rr(), 0.6) * 120; g.fillStyle = `rgba(${rr() < 0.5 ? "214,186,140" : "180,150,110"},${U(rr, 0.2, 0.6)})`; g.beginPath(); g.arc(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, U(rr, 1, 3), 0, TAU); g.fill(); } });
    const dp = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.7).rotateX(-Math.PI / 2), lam("rdDustPatchM", { map: dustTex, transparent: true, depthWrite: false })); dp.position.set(gx, 0.605, gz); dp.renderOrder = 2; root.add(dp);
    // the shotgun: origin = hinge pin, x = muzzle direction, y up, scale 1.3 (toy-readable)
    const gun = new THREE.Group(); gun.name = "shotgun"; root.add(gun);
    const yaw = 0.6, dir = V(Math.cos(yaw), 0, -Math.sin(yaw));
    gun.position.set(gx + dir.x * 0.62, 0.72, gz + dir.z * 0.62); gun.rotation.y = yaw; gun.scale.setScalar(1.6);
    const walnut = phong("rdWalnut", { map: ctex("rdWalnutT", 512, 128, (g, rr) => { g.fillStyle = "#6e3a1c"; g.fillRect(0, 0, 512, 128); for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(${rr() < 0.5 ? "40,18,6" : "160,90,40"},${U(rr, 0.2, 0.5)})`; g.lineWidth = U(rr, 1, 3); const y = U(rr, 0, 128); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y + U(rr, -20, 20), 340, y + U(rr, -20, 20), 512, y + U(rr, -10, 10)); g.stroke(); } }), specular: "#ffe0c0", shininess: 70 });
    const steel = phong("rdSteel", { color: "#5c6070", specular: "#e0e4ee", shininess: 90 }), case_ = phong("rdCase", { color: "#9a9890", specular: "#ffffff", shininess: 70 }), bore = new THREE.MeshBasicMaterial({ color: "#050403" });
    const sb = new Batch();
    // receiver (case-hardened grey) + standing breech face with firing pins
    sb.add(rbox(0.13, 0.075, 0.05, 0.012), case_, T(-0.07, -0.005, 0));
    for (const z of [-0.0115, 0.0115]) sb.add(cyl(0.0025, 0.0025, 0.004, 8), steel, T(0.0005, 0.008, z, 0, 0, -Math.PI / 2));
    sb.add(boxAt(-0.04, 0.03, -0.006, 0.0, 0.04, 0.006), steel); // top lever
    sb.add(new THREE.TorusGeometry(0.03, 0.005, 6, 16, Math.PI), steel, T(-0.08, -0.045, 0, 0, 0, Math.PI));
    sb.add(boxAt(-0.003, -0.04, -0.003, 0.003, -0.015, 0.003), steel, T(-0.08, 0, 0, 0, 0, 0.3));
    sb.add(boxAt(-0.003, -0.04, -0.003, 0.003, -0.015, 0.003), steel, T(-0.065, 0, 0, 0, 0, 0.3));
    // stock: wrist + butt (extruded profile)
    { const s = new THREE.Shape(); s.moveTo(-0.13, 0.03); s.quadraticCurveTo(-0.3, 0.035, -0.72, 0.05); s.lineTo(-0.73, -0.12); s.quadraticCurveTo(-0.4, -0.05, -0.13, -0.035); s.lineTo(-0.13, 0.03);
      sb.add(new THREE.ExtrudeGeometry(s, { depth: 0.036, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2 }).translate(0, 0, -0.018), walnut);
      sb.add(boxAt(-0.745, -0.125, -0.022, -0.728, 0.055, 0.022), gloss("#1a1410", 20)); }
    sb.build(gun);
    // barrels group pivots at the hinge pin (0, -0.03)
    barrels.position.set(0, -0.03, 0); gun.add(barrels);
    const bb = new Batch();
    for (const z of [-0.0115, 0.0115]) {
      bb.add(new THREE.CylinderGeometry(0.0115, 0.0125, 0.72, 20, 1, true).rotateZ(-Math.PI / 2).translate(0.36, 0.038, z), steel);
      bb.add(new THREE.CylinderGeometry(0.0088, 0.0088, 0.72, 16, 1, true).rotateZ(-Math.PI / 2).translate(0.36, 0.038, z), bore);
      bb.add(new THREE.RingGeometry(0.0088, 0.0125, 24).rotateY(-Math.PI / 2).translate(-0.0005, 0.038, z), phong("rdBright", { color: "#c8ccd4", specular: "#ffffff", shininess: 120, side: THREE.DoubleSide }));
      bb.add(new THREE.RingGeometry(0.0088, 0.0118, 24).rotateY(Math.PI / 2).translate(0.7205, 0.038, z), steel);
      bb.add(new THREE.CircleGeometry(0.0088, 16).rotateY(-Math.PI / 2).translate(0.06, 0.038, z), bore);
    }
    bb.add(boxAt(0.0, 0.048, -0.004, 0.72, 0.052, 0.004), steel);           // rib
    bb.add(sph(0.0035, 8, 6), phong("rdBrass", { color: "#d8a440", specular: "#fff0b0", shininess: 80 }), T(0.71, 0.054, 0)); // bead
    bb.add(rbox(0.25, 0.035, 0.04, 0.012), walnut, T(0.17, 0.015, 0));         // fore-end
    bb.add(boxAt(0.0, 0.02, -0.022, 0.06, 0.03, 0.022), case_);                  // lumps
    bb.build(barrels);
    // a few dust motes hanging over the open breech
    const moteM = lam("rdMote", { color: "#e8d4b0", emissive: "#ffe8c0", emissiveIntensity: 0.4 });
    for (let k = 0; k < 9; k++) { const m = new THREE.Mesh(sph(0.004, 6, 4), moteM); m.position.set(-0.02 + hash(k, 1) * 0.06, 0.03 + hash(k, 2) * 0.08, (hash(k, 3) - 0.5) * 0.08); gun.add(m); dust.push(m); }
    // the little moth that lives in the empty breech (flutters out after gunOpen)
    {
      const mothTex = ctex("rdMothWing", 128, 128, (g) => {
        g.clearRect(0, 0, 128, 128); g.fillStyle = "#d8c8a4"; g.beginPath(); g.moveTo(4, 120); g.bezierCurveTo(10, 30, 70, 0, 124, 20); g.bezierCurveTo(110, 70, 70, 110, 4, 120); g.fill();
        g.strokeStyle = "#5a4630"; g.lineWidth = 5; g.stroke(); g.fillStyle = "#8a6e4a"; g.beginPath(); g.arc(70, 50, 12, 0, TAU); g.fill(); g.fillStyle = "#3a2a1a"; g.beginPath(); g.arc(70, 50, 5, 0, TAU); g.fill();
      });
      const wm = new THREE.MeshBasicMaterial({ map: mothTex, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide });
      mothG.add(new THREE.Mesh(new THREE.CapsuleGeometry(0.004, 0.018, 4, 8).rotateZ(Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#4a3824" })));
      for (const s of [-1, 1]) {
        const w = new THREE.Mesh(new THREE.PlaneGeometry(0.028, 0.028).translate(0.0, 0, 0.014).rotateX(-Math.PI / 2), wm);
        w.scale.z = s; const hinge = new THREE.Group(); hinge.add(w); mothG.add(hinge); wings.push(hinge as unknown as THREE.Mesh);
      }
      mothG.visible = false; gun.add(mothG);
      const starTex = ctex("rdStar", 128, 128, (g) => { g.clearRect(0, 0, 128, 128); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.15, "rgba(255,250,220,0.9)"); gr.addColorStop(0.4, "rgba(255,240,200,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); g.fillStyle = "#ffffff"; for (const a of [0, Math.PI / 2]) { g.save(); g.translate(64, 64); g.rotate(a); g.beginPath(); g.moveTo(-62, 0); g.lineTo(0, -5); g.lineTo(62, 0); g.lineTo(0, 5); g.fill(); g.restore(); } });
      for (let k = 0; k < 2; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.visible = false; s.renderOrder = 12; barrels.add(s); sparks.push(s); }
    }
  }

  // ---------------------------------------------------------------- action props: the bandit's bush, his flying derby, dust / smoke / leaf pools
  const BUSH: V3 = [G.bart[0] - 1.35, 0, G.bart[2] + 1.15];
  const bushG = new THREE.Group(); bushG.position.set(BUSH[0], gY(BUSH[0], BUSH[2]), BUSH[2]); root.add(bushG);
  const bushIn = new THREE.Group(); bushG.add(bushIn);
  {
    const bb = new Batch(), ms = [lam("rdBushA", { color: "#5c8a3c" }), lam("rdBushB", { color: "#76a048" }), lam("rdBushC", { color: "#46702e" })];
    const blobs: [number, number, number, number][] = [[0, 0.7, 0, 0.78], [0.6, 0.55, 0.1, 0.62], [-0.6, 0.6, -0.05, 0.64], [0.22, 1.25, -0.1, 0.62], [-0.32, 1.3, 0.05, 0.52], [0.32, 0.42, 0.38, 0.5], [-0.28, 0.38, 0.36, 0.48], [0.04, 1.68, 0, 0.4], [0.85, 0.95, -0.15, 0.42], [-0.85, 1.0, -0.1, 0.4]];
    blobs.forEach(([x, y, z, s], i) => bb.add(clumpGeo(40 + i, 1, 0.3), ms[i % 3], T(x, y, z, i * 1.3, 0, 0, [s * 1.15, s, s * 1.1])));
    const twig = lam("rdTwig", { color: "#7a3e22" });
    for (let k = 0; k < 6; k++) { const a = k * 1.1; bb.add(rod(V(0, 0, 0), V(Math.cos(a) * 0.5, 0.9 + 0.1 * k, Math.sin(a) * 0.3), 0.03, 5), twig); }
    const berry = lam("rdBerry", { color: "#d8342a", emissive: "#801010", emissiveIntensity: 0.2 });
    for (let k = 0; k < 26; k++) { const a = hash(k, 7) * TAU, y = 0.4 + hash(k, 8) * 1.3, rr = 0.75 * Math.sin(Math.PI * Math.min(1, y / 2.0)) + 0.1; bb.add(sph(0.035, 6, 4), berry, T(Math.cos(a) * rr, y, Math.sin(a) * rr * 0.8 + 0.05)); }
    bb.build(bushIn);
    ao.blob(BUSH[0], BUSH[2], 1.3, 1.0);
  }
  const hatG = new THREE.Group(); hatG.name = "flyingDerby"; hatG.visible = false; root.add(hatG);
  {
    const felt = gloss("#3a3138", 30), band = gloss("#1e1a20", 30);
    const hb2 = new Batch();
    hb2.add(new THREE.SphereGeometry(0.115, 18, 10, 0, TAU, 0, Math.PI / 2), felt, T(0, 0.035, 0, 0, 0, 0, [1, 1.05, 0.95]));
    hb2.add(cyl(0.116, 0.118, 0.045, 18), band, T(0, 0.035, 0));
    hb2.add(cyl(0.175, 0.175, 0.012, 22), felt, T(0, 0.012, 0, 0, 0, 0, [1, 1, 0.88]));
    hb2.add(new THREE.TorusGeometry(0.172, 0.012, 6, 28).rotateX(Math.PI / 2), felt, T(0, 0.02, 0, 0, 0, 0, [1, 1, 0.88]));
    hb2.build(hatG);
  }
  const leafT = ctex("rdLeaf", 64, 64, (g) => { g.clearRect(0, 0, 64, 64); g.fillStyle = "#6a9a3a"; g.beginPath(); g.ellipse(32, 32, 26, 12, 0.5, 0, TAU); g.fill(); g.strokeStyle = "#3a5a1e"; g.lineWidth = 3; g.stroke(); g.beginPath(); g.moveTo(10, 46); g.lineTo(54, 18); g.stroke(); });
  const leaves = new Puffs(leafT, 18, "#ffffff"); root.add(leaves.group);
  const dustP = new Puffs(puffTex("rdDustPuff", "rgba(240,220,180,0.95)", "rgba(226,200,156,0.4)"), 64, "#f0dcb4"); root.add(dustP.group);
  const smokeP = new Puffs(puffTex("rdSmoke", "rgba(255,255,255,0.95)", "rgba(230,230,236,0.45)"), 14, "#f4f2ee"); root.add(smokeP.group);
  const flashS = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex("rdFlash", "rgba(255,250,210,1)", "rgba(255,170,60,0.8)"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  flashS.visible = false; flashS.renderOrder = 13; root.add(flashS);
  // the trees Bart runs for: a pair of blue oaks past the boulder
  { const tb2 = new Batch(); for (const [x, z, h, s] of [[11.5, 8.5, 4.6, 71], [14.5, 6.0, 4.0, 83], [9.5, 10.5, 4.2, 97]] as [number, number, number, number][]) { blueOak(tb2, x, gY(x, z), z, h, s); ao.blob(x, z, h * 0.45, h * 0.45); } tb2.build(root); }

  // ---------------------------------------------------------------- fingerpost
  {
    const post = lam("rdPost", { map: ctex("rdPostT", 128, 512, (g, rr) => { g.fillStyle = "#8a6a48"; g.fillRect(0, 0, 128, 512); weather(g, rr, 128, 512, 1.5); }) });
    const [px, pz] = [-8.5, -3.2];
    b.add(boxAt(-0.07, -0.2, -0.07, 0.07, 2.5, 0.07), post, T(px, gY(px, pz), pz));
    const sign = (txt: string, y: number, flip: boolean, key: string) => {
      const tex = ctex("rdFinger" + key, 1024, 200, (g, rr) => { g.fillStyle = "#efe2c0"; g.fillRect(0, 0, 1024, 200); weather(g, rr, 1024, 200, 1); sText(g, txt, flip ? 560 : 464, 104, 108, VFONT.slab, "#2a1a10", { maxW: 820 }); });
      const shp = new THREE.Shape(); if (!flip) { shp.moveTo(0, 0); shp.lineTo(1.05, 0); shp.lineTo(1.25, 0.12); shp.lineTo(1.05, 0.24); shp.lineTo(0, 0.24); } else { shp.moveTo(0, 0); shp.lineTo(-1.05, 0); shp.lineTo(-1.25, 0.12); shp.lineTo(-1.05, 0.24); shp.lineTo(0, 0.24); }
      const gg = new THREE.ExtrudeGeometry(shp, { depth: 0.04, bevelEnabled: false }).translate(0, 0, -0.02);
      const p = gg.getAttribute("position") as THREE.BufferAttribute, uv = gg.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) uv.setXY(i, (flip ? -p.getX(i) : p.getX(i)) / 1.25 * (flip ? -1 : 1) + (flip ? 1 : 0), p.getY(i) / 0.24);
      b.add(gg, lam("rdFingerM" + key, { map: tex, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.15 }), T(px, gY(px, pz) + y, pz + 0.08, -0.15));
    };
    sign("COPPEROPOLIS  4 MI", 2.1, false, "a"); sign("MILTON  12 MI", 1.75, true, "b");
    ao.blob(px, pz, 0.4, 0.4);
  }
  b.build(root);
  ao.build(root);
  pr.attach(root);

  // ---------------------------------------------------------------- per-frame
  const env: NonNullable<SetBuild["env"]> = {};
  const marks: Record<string, V3> = { ...G };
  /** road centre z at world x (from the spaced road points) */
  const roadZ = (x: number) => { let bi = 0, bd = 1e9; for (let i = 0; i < RP.length; i++) { const d = Math.abs(RP[i].x - x); if (d < bd) { bd = d; bi = i; } } return RP[bi].z; };
  const Z0 = roadZ(G.coach[0]);
  const rigAt = (f: number) => {
    const dx = coachXAt(f), x = G.coach[0] + dx, zc = roadZ(x) - Z0 * (1 + dx / COACH_D), zf = roadZ(x + 3) - Z0 * (1 + dx / COACH_D);
    return { x, z: zc, th: -Math.atan2(zf - zc, 3), dx };
  };
  const rot = (th: number, v: V3): V3 => [v[0] * Math.cos(th) + v[2] * Math.sin(th), v[1], -v[0] * Math.sin(th) + v[2] * Math.cos(th)];
  const rigPoint = (f: number, local: V3): V3 => { const r0 = rigAt(f), q = rot(r0.th, local); return [r0.x + q[0], q[1], r0.z + q[2]]; };
  const lerpV = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const shotgunG = root.getObjectByName("shotgun")!;
  const BOX_LOCAL: V3 = [1.15, 1.65 + 0.17, 0.45];
  const update = (f: number, _t: number, shot: number) => {
    const light = lightFor(shot), gold = light === "golden" || light === "morning", t = f / FPS;
    if (gold) { env.sky = ["#4a82cc", "#ffd9a0"]; env.fog = ["#f2d6b0", 60, 900]; }
    else { env.sky = ["#2c74d6", "#cfe6f8"]; env.fog = ["#d2e2ee", 60, 1000]; }
    cloudsDay.visible = !gold; cloudsGold.visible = gold;
    hazeS.forEach((s) => s.material.color.set(gold ? "#ffe2c0" : "#f6f8ff"));
    ringMats.forEach((m, i) => m.color.set(gold ? mixHex("#ffffff", "#ffd6b0", 0.1 * i) : "#ffffff"));
    // ---- the coach rig rolls in and rocks to a stop (props.coachXAt); wheels turn with the distance travelled
    const rg = rigAt(f), sp = Math.min(1, Math.abs(coachSpeedAt(f)) / 4), ns = since(f, "coachStop");
    pivot.position.set(rg.x, 0, rg.z); pivot.rotation.y = rg.th;
    const bob = 0.028 * Math.abs(Math.sin(f * 0.62)) * sp, rockP = ns >= 0 ? 0.045 * Math.sin(ns * 0.42) * Math.exp(-ns / 11) : 0;
    coach.position.y = bob; coach.rotation.z = -rockP + 0.006 * Math.sin(f * 0.31) * sp; coach.rotation.x = 0.014 * Math.sin(f * 0.23) * sp;
    wheels.forEach((w) => { w.g.rotation.z = -(rg.dx + COACH_D) / w.r * (w.g.rotation.y ? -1 : 1); });
    horses.forEach((h, i) => {
      horseIdle(h, t);
      const ph = f * 0.62 + i * 1.7;
      h.root.position.y = 0.07 * Math.abs(Math.sin(ph)) * sp;
      h.body.rotation.z = 0.05 * Math.sin(ph * 2) * sp;
      h.neck.rotation.z += 0.16 * Math.sin(ph * 2 + 0.6) * sp - (ns >= 0 ? 0.32 * Math.exp(-((ns - 6 - i * 2) ** 2) / 30) : 0);
    });
    const dm = rigPoint(f, [G.driver[0] - G.coach[0], G.driver[1], G.driver[2] - G.coach[2]]);
    marks.driver = [dm[0], dm[1] + bob, dm[2]]; marks.coach = [rg.x, 0, rg.z];
    // ---- the strongbox: on the footboard, heaved up (boxToss), arcs down, THUD + bounce on boxLand
    {
      const nT = since(f, "boxToss"), nL = since(f, "boxLand"), onCoach = rigPoint(f, BOX_LOCAL); onCoach[1] += bob;
      const held: V3 = [marks.driver[0] + 0.25, marks.driver[1] + 1.55, marks.driver[2] + 0.2], rest: V3 = [G.box[0], 0.17, G.box[2]];
      if (nT < -10) { boxG.position.set(...onCoach); boxG.rotation.set(0, rg.th, 0); }
      else if (nT < 0) { const k = smooth((nT + 10) / 10); boxG.position.set(...lerpV(onCoach, held, k)); boxG.rotation.set(0, rg.th, 0.25 * k); }
      else if (nL < 0) { const u = nT / (BEATS.boxLand - BEATS.boxToss), p = lerpV(held, rest, u); p[1] += 1.1 * 4 * u * (1 - u); boxG.position.set(...p); boxG.rotation.set(0.1 * (1 - u), 0.35 * u, 0.25 - (TAU + 0.21) * u); }
      else { const b0 = nL < 10 ? 0.16 * Math.sin((Math.PI * nL) / 10) : 0; boxG.position.set(rest[0], rest[1] + b0, rest[2]); boxG.rotation.set(0, 0.35, 0.04 + wobble(nL / FPS, 0.14, 16, 5)); }
    }
    // ---- the bush shakes and sheds leaves as Bart pushes out (bushRustle)
    {
      const tb = since(f, "bushRustle") / FPS;
      bushG.visible = f >= BEATS.bushRustle - 10 && f < BEATS.hatTip - 26; // only the step-out shot (it would block the later over-shoulder angles)
      bushIn.rotation.z = wobble(tb, 0.13, 15, 3.2) + wobble(tb - 0.35, 0.08, 13, 3);
      bushIn.rotation.x = wobble(tb, 0.06, 11, 3);
      bushIn.scale.set(1 + wobble(tb, 0.04, 20, 4), 1 - wobble(tb, 0.05, 20, 4), 1);
      let nl = 0;
      for (let k = 0; k < 18; k++) {
        const a = since(f, "bushRustle") - Math.floor(k / 6) * 4; if (a < 0 || a > 40) continue;
        const ang = hash(k, 3) * TAU, v = 0.6 + hash(k, 4) * 0.9, ax = a / FPS;
        const p: V3 = [BUSH[0] + Math.cos(ang) * (0.4 + v * ax) + 0.08 * Math.sin(a * 0.4 + k), 1.4 + hash(k, 5) * 0.5 + (1.8 + hash(k, 6)) * ax - 2.2 * ax * ax, BUSH[2] + Math.sin(ang) * (0.3 + v * ax)];
        if (p[1] < 0.05) continue;
        leaves.set(nl++, p, 0.17, a > 30 ? (40 - a) / 10 : 1, a * 0.3 + k);
      }
      leaves.done(nl);
    }
    // ---- dust puffs: wheels while rolling, the stop, the box landing, Bart's sprint footfalls
    {
      let n = 0;
      const puff = (p: V3, age: number, life: number, s0: number, grow: number, op: number, seed: number) => {
        if (age < 0 || age > life || n >= 64) return;
        const u = age / life; dustP.set(n++, [p[0] + 0.15 * Math.sin(seed * 3.1) * u, p[1] + 0.25 + 0.45 * u, p[2] + 0.15 * Math.cos(seed * 2.3) * u], s0 + grow * u, op * (1 - u) ** 1.4, seed);
      };
      for (let k = Math.floor((f - 24) / 3) * 3; k <= f; k += 3) {
        if (k < 0 || k >= BEATS.coachStop) continue;
        const s = Math.abs(coachSpeedAt(k)); if (s < 0.6) continue;
        for (const z of [-0.98, 0.98]) puff(rigPoint(k, [-1.25, 0, z]), f - k, 24, 0.35, 1.0, 0.5 * Math.min(1, s / 3), k + z);
        puff(rigPoint(k, [4.9, 0, 0.3 * Math.sin(k)]), f - k, 20, 0.3, 0.8, 0.35 * Math.min(1, s / 3), k * 1.3);
      }
      for (let i = 0; i < 6; i++) puff(rigPoint(BEATS.coachStop, [1.5 + i * 0.7, 0, (i % 2 ? 1 : -1) * 0.8]), ns, 26, 0.4, 1.2, 0.55, i + 50);
      const nL = since(f, "boxLand");
      for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; puff([G.box[0] + 0.5 * Math.cos(a), -0.12, G.box[2] + 0.4 * Math.sin(a)], nL, 24, 0.45, 1.3, 0.95, i + 90); }
      for (let k = 0; k < 13; k++) {
        const fk = BEATS.runStart + 3 + k * 7, q = bartRunAt(fk);
        puff([G.bart[0] + q[0] + 0.15 * (k % 2 ? 1 : -1), -0.12, G.bart[2] + q[2]], f - fk, 16, 0.28, 0.6, 0.7, k + 130);
      }
      dustP.done(n);
    }
    // ---- gunshot: muzzle flash + smoke from the driver's rifle, Bart's derby flies off spinning
    {
      const ng = since(f, "gunshot"), muz: V3 = [marks.driver[0] + 0.78, marks.driver[1] + 1.32, marks.driver[2] + 0.15];
      flashS.visible = ng >= 0 && ng < 4; flashS.position.set(...muz); flashS.scale.setScalar(ng < 4 ? [1.3, 1.0, 0.6, 0.3][Math.max(0, ng)] : 0);
      flashS.material.color.setRGB(2.4, 2.0, 1.4);
      let n = 0;
      for (let i = 0; i < 14; i++) { const a = ng - Math.floor(i / 3) * 2; if (a < 0 || a > 50) continue; const u = a / 50; smokeP.set(n++, [muz[0] + 0.25 + (0.8 + hash(i, 1) * 0.6) * Math.sqrt(u) + 0.1 * Math.sin(i), muz[1] + 0.4 * u + (hash(i, 2) - 0.5) * 0.25, muz[2] + (hash(i, 3) - 0.5) * 0.4], 0.35 + 1.1 * u, 0.85 * (1 - u) ** 1.2, i); }
      smokeP.done(n);
      hatG.visible = ng >= 0;
      if (ng >= 0) {
        const n2 = Math.min(ng, 26), u = n2 / 26, P0: V3 = [G.bart[0] - 0.02, 1.66, G.bart[2] + 0.05], P1: V3 = [G.bart[0] + 1.5, gY(G.bart[0] + 1.5, G.bart[2] + 0.6) + 0.02, G.bart[2] + 0.6];
        const p = lerpV(P0, P1, u); p[1] += 1.5 * 4 * u * (1 - u) * (1 - 0.3 * u);
        const land = since(f, "gunshot") - 26, hop = land >= 0 && land < 8 ? 0.08 * Math.sin((Math.PI * land) / 8) : 0;
        hatG.position.set(p[0], p[1] + hop, p[2]);
        hatG.rotation.set(n2 * 0.5, n2 * 0.21, n2 * 0.33 + (ng >= 26 ? 0.35 : 0));
      }
    }
    // ---- the handkerchief slips from his pocket on hankDrop and flutters down to the grass (~20 f)
    {
      const nh = since(f, "hankDrop");
      hankM.visible = nh >= 0;
      if (nh >= 0) {
        const u = Math.min(1, nh / 20), e = 1 - (1 - u) ** 1.6, sw = (1 - u) * 0.16 * Math.sin(nh * 0.55);
        hankM.position.set(G.hank[0] - 0.12 * (1 - e) + sw, hankY + 0.85 * (1 - e), G.hank[2] + 0.5 * sw);
        hankM.rotation.set(0.6 * (1 - u) * Math.sin(nh * 0.45), 0.5 + 0.9 * (1 - e), 0.5 * (1 - u) * Math.cos(nh * 0.5));
        hankM.scale.set(1, 1, 1 - 0.35 * (1 - u) * Math.abs(Math.sin(nh * 0.5)));
      }
    }
    // ---- the poem is slapped onto the stump (poemPin) and its halves flutter
    {
      const np = since(f, "poemPin");
      poemG.visible = np >= -6;
      const d = np < 0 ? (-np / 6) : 0;
      poemG.position.y = 0.86 + 0.3 * d; poemG.rotation.x = 0.5 * d; poemG.rotation.z = -0.3 * d;
      poemG.children.forEach((c, i) => { c.rotation.x = (i ? 0.12 : -0.12) + (np >= 0 ? wobble(np / FPS, 0.25, 18, 4) * (i ? 1 : -1) : 0) + 0.04 * Math.sin(t * 3 + i); });
    }
    shotgunG.visible = shot >= 15; // only the twist shot (a gun lying in the grass would read in the wide road shots)
    // ---- shotgun break: EMPTY chambers, a moth flutters out, then a sparkle
    const o = gunFor(f), e = smooth(o);
    barrels.rotation.z = -0.62 * e;
    dust.forEach((m, k) => { m.visible = o > 0.6; m.position.y = 0.04 + hash(k, 2) * 0.08 + 0.01 * Math.sin(t * 1.3 + k); });
    {
      const nm = since(f, "gunOpen") - 9;
      mothG.visible = nm >= 0 && nm < 70;
      if (mothG.visible) {
        const u = nm / FPS;
        mothG.position.set(0.02 + 0.05 * u + 0.025 * Math.sin(u * 7), 0.035 + 0.11 * u + 0.02 * Math.sin(u * 11), 0.03 * Math.sin(u * 5) + 0.04 * u);
        mothG.rotation.set(0.3 * Math.sin(u * 6), 0.8 + 0.6 * Math.sin(u * 3), 0.25);
        const fl = 0.2 + 1.1 * Math.abs(Math.sin(nm * 1.9));
        wings.forEach((w, i) => { w.rotation.x = (i ? 1 : -1) * fl; });
      }
      const nsk = since(f, "gunOpen") - 22;
      sparks.forEach((s, i) => { const a = nsk - i * 5; s.visible = a >= 0 && a < 12; if (!s.visible) return; const k = Math.sin((Math.PI * a) / 12); s.position.set(-0.012, 0.038, (i ? 1 : -1) * 0.0115); s.scale.setScalar(0.06 * k); s.material.rotation = a * 0.12; s.material.color.setRGB(2.2, 2.1, 1.8); });
    }
  };
  update(0, 0, 1);
  return { root, marks, update, env };
};
