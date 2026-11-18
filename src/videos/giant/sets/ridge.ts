// RIDGE (THE MEDIC WHO REFUSED A GUN): Hacksaw Ridge, Okinawa 1945. Flat ground at the foot (y 0, z > -2), a 12 m
// sheer rock face at z = -2 (wrapping back at the far sides), the plateau on top at y = 12 (rubble, craters, splintered
// trees, sandbags, wire). Cargo nets at ladder0 / ladder1, stretchers + an aid lantern at the foot.
// The rescue rope: stump -> Doss's hands -> lip (mark rope) -> the lowered man (rope + [0, -11.6*lowerAt, 0.35]) in
// the shots whose cast hangs a man on the rope (from "So he ties a rope"; after "When it's over" it hangs slack).
// Battle look (battleAt): drifting smoke, distant muzzle flashes + explosion glows (HDR), burning spots with embers,
// a swaying parachute flare at mark flare that is a REAL practical. dawnAt: smoke thins, warm dawn sky.
import * as THREE from "three";
import { Batch, T, V, boxAt, cyl, sph, rbox, rod, flat, plane, lam, col, printed, noInk, rng, U, ctex } from "./_interior_kit";
import { AO, Practicals, hash, lightOf, smooth, clamp01 } from "./cobra_kit";
import { battleAt, dawnAt, lowerAt } from "../props";
import { P, wordFrame as W, FPS } from "../timing";
import { SHOTS } from "../story";
import { GRAY_MARKS } from "./_graybox";
import { rockTex, earthTex, netTex, stretcher, sandbags, hills, boardTex, addSprite, softDot, smokeTex, ropeSeg, oak } from "./doss_kit";
import type { SetBuild, SetBuilder, V3 } from "../contract";

const G = GRAY_MARKS.ridge;
const TOP = 12;

// smooth value noise + fbm (deterministic)
const vn = (x: number, y: number) => {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const h = (a: number, b: number) => hash(a * 1.37 + 0.11, b * 2.71 + 0.37);
  const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
};
const fbm = (x: number, y: number) => vn(x, y) * 0.55 + vn(x * 2.1, y * 2.1) * 0.28 + vn(x * 4.3, y * 4.3) * 0.17;
const mixHex = (a: string, b: string, u: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), clamp01(u)).getHexString();
const near = (x: number, z: number, pts: V3[], r: number) => pts.some((p) => Math.hypot(p[0] - x, p[2] - z) < r);

export const build: SetBuilder = () => {
  const root = new THREE.Group(); root.name = "set_ridge";
  const b = new Batch(), ao = new AO(), pr = new Practicals(), r = rng(1945);
  const clear: V3[] = [G.w0, G.w1, G.w2, G.w3, G.w4, G.dossTop, G.edge, [4, 0, -2.6], [-4, 0, -2.6]];
  const footClear: V3[] = [G.landing, G.troops, G.medics, G.base, G.ladder0, G.ladder1];

  // ---- the cliff face: displaced plane, vertex-coloured strata + painted rock
  const cliff = new THREE.PlaneGeometry(76, 12.6, 152, 32).translate(0, 6.0, 0);
  { const p = cliff.getAttribute("position") as THREE.BufferAttribute, uv = cliff.getAttribute("uv") as THREE.BufferAttribute, cols: number[] = [];
    const dark = new THREE.Color("#5e4838"), light = new THREE.Color("#c8a882"), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = Math.min(TOP, p.getY(i)), ax = Math.abs(x);
      const ribs = fbm(x * 0.7 + 3, y * 0.16), blobs = fbm(x * 0.25, y * 0.3 + 7);
      const dIn = 0.06 + 0.42 * ribs, dOut = -0.7 + 1.9 * (0.6 * ribs + 0.4 * blobs), k = smooth((ax - 5.5) / 3);
      let d = dIn * (1 - k) + dOut * k;
      if (y <= 0.05) d -= 0.25 + 0.3 * blobs;                       // talus foot
      const z = -2 - d - 0.02 * Math.max(0, ax - 11) ** 2;
      p.setXYZ(i, x, y, z); uv.setXY(i, x / 4, y / 4);
      c.copy(dark).lerp(light, clamp01(0.6 - d * 0.45 + 0.35 * (blobs - 0.5) + 0.12 * Math.sin(y * 2.3 + ribs * 5) + 0.05 * y / TOP)); cols.push(c.r, c.g, c.b);
    }
    cliff.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3)); cliff.computeVertexNormals(); }
  // the face is mostly in shade (sun behind the ridge, moon / flare beyond it): the painted rock carries a little
  // self-light (like printed()), so strata + fissures still read in wide shots instead of a flat slab
  const cliffM = lam("rgCliff", { map: rockTex(), vertexColors: true, emissive: "#ffffff", emissiveMap: rockTex(), emissiveIntensity: 0.2 }) as THREE.MeshLambertMaterial;
  b.add(cliff, cliffM);
  // ---- plateau on top (y 12): flat near the action, rolling + rising far off
  const plat = new THREE.PlaneGeometry(84, 72, 84, 72).rotateX(-Math.PI / 2).translate(0, 0, -37.95);
  { const p = plat.getAttribute("position") as THREE.BufferAttribute, uv = plat.getAttribute("uv") as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), keep = Math.max(0, 1 - Math.max(Math.abs(x) - 6, -z - 10, 0) / 6);
      const amp = (1 - keep) * 1.3 * smooth((-z - 2.2) / 2) + 0.03, far = smooth((-z - 50) / 20) * 3.0;
      p.setY(i, TOP + amp * (fbm(x * 0.12, z * 0.12) - 0.5) * 2 + far + (Math.abs(x) > 38 ? -40 : 0)); uv.setXY(i, x / 6, z / 6);
    }
    plat.computeVertexNormals(); }
  b.add(plat, lam("rgPlateau", { map: earthTex("top", "#6a5642", "176,150,112", "40,30,24") }));
  // ---- foot ground
  b.add(flat(130, 76, 6), lam("rgFoot", { map: earthTex("foot", "#7c6a4e", "190,170,128", "56,44,32") }), T(0, 0, 35.6));
  // ---- cargo nets at the two ladder marks (draped over the lip onto the plateau)
  const netM = lam("rgNet", { map: netTex(), alphaTest: 0.45, side: THREE.DoubleSide }), ropeM = lam("rgRope", { color: "#c8a46e" });
  for (const L of [G.ladder0, G.ladder1]) {
    const x = L[0];
    const net = new THREE.Mesh(plane(2.2, 12.4, 1, 1), netM); net.position.set(x, 6.15, -1.93); root.add(net);
    const lipNet = new THREE.Mesh(plane(2.2, 1.4, 1, 1).rotateX(-Math.PI / 2), netM); lipNet.position.set(x, TOP + 0.03, -2.6); root.add(lipNet);
    for (const s of [-1.1, 1.1]) { b.add(rod(V(x + s, -0.05, -1.92), V(x + s, TOP + 0.05, -1.95), 0.03, 6), ropeM); b.add(rod(V(x + s, TOP + 0.05, -1.95), V(x + s, TOP + 0.05, -3.4), 0.03, 6), ropeM); b.add(cyl(0.05, 0.06, 0.5, 6), lam("rgStake", { color: "#5a4030" }), T(x + s, TOP - 0.1, -3.45)); }
    b.add(rod(V(x - 1.1, 0.15, -1.9), V(x + 1.1, 0.15, -1.9), 0.035, 6), ropeM);
  }
  // ---- lip boulders + talus rocks + plateau rubble (seeded, clear of the marks)
  const rockM = [lam("rgRock0", { color: "#8a7462" }), lam("rgRock1", { color: "#6e5c4c" }), lam("rgRock2", { color: "#a08a72" })];
  for (let x = -30; x <= 30; x += U(r, 1.2, 2.2)) { if (Math.abs(x) < 1.3 || Math.abs(Math.abs(x) - 4) < 1.4) continue; const s = U(r, 0.25, 0.6); b.add(sph(1, 7, 5), rockM[Math.floor(r() * 3)], T(x, TOP + s * 0.3, -2.25 - U(r, 0, 0.5), U(r, 0, 6), 0, 0, [s * 1.3, s * 0.7, s])); }
  for (let i = 0; i < 90; i++) { const x = U(r, -14, 14), z = U(r, -3.0, -26); if (near(x, z, clear, 0.95)) continue; const s = U(r, 0.08, 0.32) * (i < 15 ? 2 : 1); b.add(sph(1, 6, 4), rockM[i % 3], T(x, TOP + s * 0.25, z, U(r, 0, 6), U(r, -0.4, 0.4), 0, [s * 1.4, s * 0.7, s])); }
  for (let i = 0; i < 60; i++) { const x = U(r, -16, 16), z = U(r, -2.5, -0.6); if (near(x, z, footClear, 1.1)) continue; const s = U(r, 0.15, 0.7); b.add(sph(1, 7, 5), rockM[i % 3], T(x, s * 0.3, z, U(r, 0, 6), 0, 0, [s * 1.3, s * 0.8, s])); }
  for (let i = 0; i < 26; i++) { const x = U(r, -18, 18), z = U(r, 0, 16); if (near(x, z, footClear, 2.0) || Math.abs(x) < 7 && z < 7) continue; oak(b, x, z, U(r, 1.2, 2.2), i, i % 2 ? "#4f6a3a" : "#5e7a44"); }
  // ---- craters on the plateau: painted dark bowl + raised rim
  const craterM = lam("rgCrater", { map: ctex("rgCraterT", 256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(30,22,16,1)"); gr.addColorStop(0.55, "rgba(60,44,32,0.95)"); gr.addColorStop(0.8, "rgba(120,96,70,0.6)"); gr.addColorStop(1, "rgba(120,96,70,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const rimM = lam("rgRim", { color: "#5e4a38" });
  for (const [cx, cz, cr] of [[-4.6, -4.2, 1.3], [3.6, -8.6, 1.8], [-2.6, -11.5, 2.2], [5.8, -5.6, 1.1], [-7.5, -8.0, 1.9], [1.2, -14.5, 2.4], [9.5, -12, 2.0], [-10, -15, 2.5]]) {
    const y = TOP + 0.02 + (Math.abs(cx) > 6 || cz < -10 ? 0.15 : 0);
    const m = new THREE.Mesh(new THREE.CircleGeometry(cr * 1.25, 24).rotateX(-Math.PI / 2), craterM); m.position.set(cx, y, cz); m.renderOrder = 2; root.add(m);
    b.add(new THREE.TorusGeometry(cr, cr * 0.22, 6, 20).rotateX(Math.PI / 2), rimM, T(cx, y, cz, 0, 0, 0, [1, 0.35, 1]));
  }
  // ---- splintered trees (charred trunks with jagged tops and broken limbs)
  const charM = lam("rgChar", { color: "#3e3228" }), woodM = lam("rgSplinter", { color: "#b49a72" });
  const trees: [number, number, number][] = [[1.5, -4.3, 1.1], [-5.5, -6.2, 3.2], [6.5, -7.5, 4.0], [-1.6, -13, 4.6], [4.2, -16, 3.5], [-8.5, -11, 5.0], [9.8, -9.0, 2.6], [-12, -18, 4.2], [12, -20, 5.2], [-3.8, -21, 3.8]];
  trees.forEach(([x, z, h], i) => {
    const y = TOP + (Math.abs(x) > 6 || z < -10 ? 0.1 : 0);
    b.add(cyl(0.13, 0.22, h, 8), charM, T(x, y - 0.1, z, i));
    for (let k = 0; k < 5; k++) { const a = k * 1.25 + i; b.add(new THREE.ConeGeometry(0.06, U(r, 0.3, 0.8), 4).translate(0, 0.3, 0), k % 2 ? woodM : charM, T(x + Math.cos(a) * 0.07, y + h - 0.1, z + Math.sin(a) * 0.07, a, U(r, -0.3, 0.3), U(r, -0.3, 0.3))); }
    if (h > 2.5) for (let k = 0; k < 2; k++) { const a = i * 2 + k * 2.6, yy = y + h * U(r, 0.5, 0.8), L = U(r, 0.6, 1.4); b.add(rod(V(x, yy, z), V(x + Math.cos(a) * L, yy + L * 0.4, z + Math.sin(a) * L), 0.05, 5), charM); }
    ao.blob(x, z, 0.5, 0.5, y + 0.01);
  });
  // ---- sandbags, wire, the rope stump
  sandbags(b, 1.9, -2.75, 3.3, -2.75, 2, TOP, 3); sandbags(b, -3.0, -2.9, -1.5, -2.9, 2, TOP, 5); sandbags(b, -6.0, -5.0, -8.0, -7.2, 3, TOP, 7); sandbags(b, 6.0, -3.6, 7.6, -5.4, 3, TOP, 9);
  sandbags(b, -5.6, 0.8, -5.6, 3.4, 3, 0, 11); sandbags(b, 6.4, -0.4, 6.4, 2.6, 2, 0, 13);
  const postM = lam("rgPost", { color: "#4a3a2a" }), wireM = lam("rgWire", { color: "#3a3a3a" });
  for (let x = -14; x <= 14; x += 2.5) { const z = -18 + 0.6 * Math.sin(x), y = TOP + 0.1; b.add(boxAt(-0.04, 0, -0.04, 0.04, 1.1, 0.04), postM, T(x, y, z, 0, 0, 0.12 * Math.sin(x * 3))); for (const hh of [0.4, 0.8]) b.add(rod(V(x, y + hh, z), V(x + 2.5, y + hh - 0.05, -18 + 0.6 * Math.sin(x + 2.5)), 0.008, 3), wireM); }
  const stump: V3 = [1.5, TOP, -4.3];
  // ---- the foot: stretchers in rows, medical crates with a readable stencil, an aid lantern
  // two columns of stretchers laid along x at the medics mark (story's rescued men lie ON them: medics + [+-1.25, 0.2, 1.1 k])
  const strs: [number, number, number][] = [[5.6, 0.6, 0.15]];
  for (const sx of [-1.25, 1.25]) for (const k of [0, 1, 2, 3]) strs.push([G.medics[0] + sx, G.medics[2] + 1.1 * k, 0]);
  for (const [x, z, ry] of strs) { stretcher(b, x, z, ry); ao.blob(x, z, 1.1, 0.4); }
  const crateM = lam("rgCrate", { color: "#6a6a40" }), stencil = printed("rgMed", boardTex("med", [["U.S. ARMY", 110], ["MEDICAL DEPT.", 90]], "#6a6a40", "#efe8d0", 1024, 384, "#efe8d0"), 0.3);
  for (const [x, z, h] of [[6.4, 4.8, 0], [6.4, 4.8, 0.55], [7.2, 5.0, 0], [-0.9, 5.6, 0]]) { b.add(boxAt(-0.4, 0, -0.3, 0.4, 0.55, 0.3), crateM, T(x, h, z)); b.add(plane(0.72, 0.27), stencil, T(x, h + 0.3, z + 0.31)); ao.blob(x, z, 0.6, 0.5); }
  b.add(cyl(0.07, 0.08, 0.22, 10), lam("rgLantern", { color: "#3a3a30" }), T(6.4, 1.1, 4.8));
  const lanternGlow = new THREE.Mesh(sph(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffb05a").multiplyScalar(5) })); lanternGlow.position.set(6.4, 1.22, 4.8); root.add(noInk(lanternGlow));
  const lanternP = pr.add(root, [6.4, 1.3, 4.8], "#ffb060", { night: 3 }, { kind: "lantern", dist: 9, name: "aidLantern" });
  // two dropped ground flares at the foot: warm light up the lower cliff face, the nets and the rope at night
  const footFl: V3[] = [[-2.0, 0.15, 0.4], [2.6, 0.15, -0.6]];
  const footFlP = footFl.map((p, i) => { const s = addSprite(softDot(), "#ff7a3a", 5); s.position.set(...p); s.scale.setScalar(1.2); root.add(s); b.add(cyl(0.03, 0.03, 0.25, 6), col("#8a2a22"), T(p[0], 0.02, p[2], 0, 0, Math.PI / 2.3)); return { s, pl: pr.add(root, [p[0], 0.6, p[2] + 0.4], "#ff8a4a", { night: 9 }, { kind: "fire", dist: 16, name: "footFlare" + i }) }; });
  hills(b, 22, 160, 260, 11, ["#4f6a4a", "#5a7452", "#465e44"], 16, 40);
  b.build(root);
  ao.build(root);

  // ---- rope (3 segments)
  const ropeMat = lam("rgRopeR", { color: "#dcb67a" });
  const segA = ropeSeg(ropeMat), segB = ropeSeg(ropeMat), segC = ropeSeg(ropeMat);
  root.add(segA.m, segB.m, segC.m);
  const coil = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.03, 5, 16).rotateX(Math.PI / 2), ropeMat); coil.position.set(stump[0], TOP + 0.95, stump[2]); root.add(coil);
  const ropeFrom = 1e9, lowFrom = 1e9, overF = 1e9; void P; void W; // GIANT: no rescue rope

  // ---- battle FX: smoke, flashes, explosion glows, fires, embers, flare
  const fx = new THREE.Group(); root.add(noInk(fx));
  const sTex = smokeTex(), dot = softDot();
  type Smk = { s: THREE.Sprite; x: number; y: number; z: number; size: number; sp: number; warm: boolean; foot: boolean };
  const smoke: Smk[] = [];
  for (let i = 0; i < 54; i++) {
    const foot = i >= 44, nearOne = i < 10;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: sTex, transparent: true, depthWrite: false, opacity: 0 })); s.renderOrder = 5; fx.add(s);
    smoke.push({ s, foot, warm: i % 4 === 0, sp: U(r, 0.25, 0.6),
      x: foot ? (i % 2 ? U(r, 4, 14) : -U(r, 4, 14)) : U(r, -22, 22), y: foot ? U(r, 1.5, 7) : TOP + U(r, 0.8, 4.5),
      z: foot ? U(r, -1, 6) : nearOne ? U(r, -5, -9) : U(r, -9, -45), size: foot ? U(r, 4, 7) : nearOne ? U(r, 2.5, 4) : U(r, 6, 13) });
  }
  const flashes = Array.from({ length: 16 }, (_, i) => { const s = addSprite(dot, "#ffd890", 1); s.position.set(U(r, -26, 26), TOP + U(r, 0.5, 1.6), U(r, -22, -55)); fx.add(s); return s; });
  const booms = Array.from({ length: 6 }, (_, i) => { const s = addSprite(dot, "#ff7a30", 1); s.position.set(U(r, -24, 24), TOP + U(r, 2, 5), U(r, -18, -60)); s.scale.setScalar(U(r, 12, 22)); fx.add(s); return { s, w: U(r, 0.6, 1.3), ph: i * 1.7 }; });
  const fires: V3[] = [[-5.2, TOP, -9.8], [5.6, TOP, -9.4], [-1.2, TOP, -16.5], [8.5, TOP, -15], [-9.5, TOP, -13.5]];
  const flames = fires.map((p, i) => {
    const sc = new THREE.Mesh(new THREE.CircleGeometry(1.0, 16).rotateX(-Math.PI / 2), craterM); sc.position.set(p[0], p[1] + 0.2, p[2]); root.add(sc);
    const parts = [0, 1, 2].map((k) => { const s = addSprite(dot, "#ff9a3a", 1); fx.add(s); return s; });
    const pl = pr.add(root, [p[0], p[1] + 0.8, p[2]], "#ff8a3a", { night: 5 }, { kind: "fire", dist: 9, name: "fire" + i });
    return { p, parts, pl };
  });
  const booml = [pr.add(root, [-6, TOP + 3, -20], "#ff7a30", { night: 30 }, { kind: "fire", dist: 30, name: "boomL" }), pr.add(root, [8, TOP + 3, -26], "#ff7a30", { night: 30 }, { kind: "fire", dist: 30, name: "boomR" })];
  const embers = Array.from({ length: 56 }, () => { const s = addSprite(dot, "#ffa040", 1); fx.add(s); return s; });
  // parachute flare
  const flareG = new THREE.Group(); root.add(flareG);
  const chute = new THREE.Mesh(new THREE.SphereGeometry(0.9, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.55, 1), lam("rgChute", { color: "#f0ece0", side: THREE.DoubleSide })); chute.position.y = 1.8; flareG.add(chute);
  for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; flareG.add(new THREE.Mesh(rod(V(0, 0.05, 0), V(Math.cos(a) * 0.85, 1.8, Math.sin(a) * 0.85), 0.008, 3), col("#d8d0c0"))); }
  const core = addSprite(dot, "#fff4d8", 30); core.scale.setScalar(1.3); flareG.add(core);
  const flHalo = addSprite(dot, "#ffb070", 1.0); flHalo.scale.setScalar(18); flareG.add(flHalo);
  const trail = Array.from({ length: 7 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: sTex, transparent: true, depthWrite: false, opacity: 0 })); fx.add(s); return s; });
  const flareP = pr.add(root, [...G.flare] as V3, "#ffdcaa", { night: 110 }, { kind: "lantern", dist: 70, flick: 0.05, name: "flare" });
  pr.attach(root);

  const env: NonNullable<SetBuild["env"]> = {};
  const update = (f: number, _t: number, shot: number) => {
    const light = lightOf(shot), night = light === "night", morn = light === "morning", t = f / FPS;
    const bat = battleAt(f), dawn = dawnAt(f), B = night ? bat : 0;
    // golden hour: the shaded face would take the preset's violet shade; warm sun-bounce self-light keeps it ochre rock
    const gold = light === "golden";
    cliffM.emissive.set(gold ? "#ff9638" : "#ffffff"); cliffM.emissiveIntensity = gold ? 0.7 : 0.2;
    // sky / fog
    if (night) { env.sky = ["#14204e", mixHex("#3c3e70", "#a2563e", 0.25 + 0.5 * bat)]; env.fog = [mixHex("#2a2c50", "#4a3440", bat), 28, 170]; }
    else if (morn) { env.sky = [mixHex("#4a5a90", "#7aa4d8", dawn), mixHex("#c88a78", "#ffcf96", dawn)]; env.fog = [mixHex("#a89090", "#e6cdb0", dawn), 35, 230]; }
    else { delete env.sky; delete env.fog; }
    // smoke
    const amt = night ? 0.42 * bat : morn ? 0.1 * (1 - dawn) : 0; // GIANT: smoke only from the gunfire
    const tint = night ? "#6e6a8e" : morn ? "#e4d6c6" : "#e8d8c0", warmTint = night ? "#b07a64" : tint;
    for (const [i, s] of smoke.entries()) {
      if (s.foot && !night) { s.s.visible = false; continue; }
      const span = s.foot ? 30 : 48, x = ((s.x + 24 + t * s.sp + span * 4) % span) - span / 2;
      s.s.visible = amt > 0.01;
      s.s.position.set(s.foot ? Math.sign(s.x) * (4 + Math.abs(x) % 10) : x, s.y + 0.4 * Math.sin(t * 0.3 + i) + (morn ? dawn * 1.5 : 0), s.z);
      s.s.scale.setScalar(s.size * (1 + 0.1 * Math.sin(t * 0.2 + i * 2)));
      s.s.material.opacity = amt * (s.foot ? 0.5 : 1) * (0.6 + 0.4 * hash(i, 3));
      s.s.material.color.set(s.warm ? warmTint : tint); s.s.material.rotation = i + t * 0.05 * (i % 2 ? 1 : -1);
    }
    // flashes + booms (HDR, night battle only)
    flashes.forEach((s, i) => { const on = night && hash(i, Math.floor(f / 2)) > 0.84; s.visible = on && bat > 0.05; s.scale.setScalar(0.9 + 1.4 * hash(i, Math.floor(f / 2) + 9)); s.material.color.set("#ffd890").multiplyScalar(9 * bat); });
    booms.forEach((o, i) => { const e = Math.max(0, Math.sin(t * o.w + o.ph)) ** 6; o.s.visible = night && bat > 0.05; o.s.material.color.set("#ff7a30").multiplyScalar(2.6 * e * bat + 0.15 * bat); void i; });
    booml.forEach((p, i) => { const e = Math.max(0, Math.sin(t * booms[i].w + booms[i].ph)) ** 6; p.power = night ? 40 * e * bat : 0; });
    // fires + embers
    const fireK = 0 * bat; // GIANT: no burning spots
    flames.forEach((o, i) => {
      o.pl.power = 5 * fireK;
      o.parts.forEach((s, k) => { const fl = 0.75 + 0.25 * Math.sin(t * (9 + k * 3) + i * 2 + k); s.visible = fireK > 0; s.position.set(o.p[0] + (k - 1) * 0.3, o.p[1] + 0.35 + k * 0.25, o.p[2]); s.scale.setScalar((1.4 - k * 0.3) * fl * 1.3); s.material.color.set(k === 0 ? "#ff6a20" : "#ffb050").multiplyScalar(4 * fireK * fl); });
    });
    embers.forEach((s, i) => { const src = fires[i % fires.length], u = (t * (0.18 + 0.1 * hash(i, 1)) + hash(i, 2)) % 1; s.visible = fireK > 0; s.position.set(src[0] + Math.sin(t * 1.3 + i) * 0.6 + u * 2.2 * (hash(i, 4) - 0.5) * 2, src[1] + 0.4 + u * 7, src[2] + Math.cos(t * 1.1 + i) * 0.5); s.scale.setScalar(0.09 + 0.05 * hash(i, 5)); s.material.color.set("#ffa040").multiplyScalar(8 * fireK * (1 - u)); });
    // flare: swaying practical
    const fp: V3 = [G.flare[0] + 0.7 * Math.sin(t * 0.8), G.flare[1] + 0.25 * Math.sin(t * 1.3), G.flare[2] + 0.3 * Math.cos(t * 0.6)];
    flareG.visible = night; flareG.position.set(...fp); flareG.rotation.z = 0.12 * Math.sin(t * 0.8 + 0.6);
    flareP.pos = [fp[0], fp[1], fp[2]]; flareP.power = night ? 110 * (0.6 + 0.4 * B) * (1 + 0.06 * Math.sin(f * 1.7)) : 0;
    core.material.color.set("#fff4d8").multiplyScalar(30 * (1 + 0.1 * Math.sin(f * 2.3)));
    trail.forEach((s, k) => { s.visible = night; s.position.set(fp[0] - 0.7 * Math.sin(t * 0.8 - k * 0.5) * 0.3, fp[1] + 2.6 + k * 1.1, fp[2]); s.scale.setScalar(1.0 + k * 0.6); s.material.opacity = 0.35 * (1 - k / 7); s.material.color.set("#d8c8c0"); });
    lanternP.power = 0;
    footFlP.forEach((o, i) => { const fl = 1 + 0.15 * Math.sin(f * 1.9 + i * 3); o.s.visible = false; o.s.material.color.set("#ff7a3a").multiplyScalar(5 * fl); o.pl.power = 0; });
    // rope
    const sd = SHOTS[shot - 1], cast = sd?.cast ?? [], hasMan = cast.some((c) => c.at === "rope"), dossTop = cast.some((c) => c.id === "DOSS" && c.at === "dossTop");
    const live = f >= ropeFrom && f < overF, after = f >= overF;
    const lip: V3 = [G.rope[0], G.rope[1] + 0.05, G.rope[2]], st: V3 = [stump[0], TOP + 0.5, stump[2]];
    const hh = hasMan ? 0.07 * Math.sin((2 * Math.PI * f) / 16) : 0; // hand over hand (story: Doss's rope cyc = f / 16)
    const hands: V3 = [G.dossTop[0] - 0.25 - hh, TOP + (hasMan ? 1.05 : 0.6) - 0.3 * Math.abs(hh), G.dossTop[2] + 0.25];
    segA.m.visible = segB.m.visible = live || after; coil.visible = live || after;
    if (live && dossTop) { segA.aim(st, hands); segB.aim(hands, lip); } else { segA.aim(st, [lip[0] + 0.3, TOP + 0.05, lip[2] - 0.6]); segB.aim([lip[0] + 0.3, TOP + 0.05, lip[2] - 0.6], lip); }
    const L = hasMan && f >= lowFrom ? lowerAt(f) : -1;
    segC.m.visible = L >= 0 || after;
    // taut rope straight to the man's harness: from his own cast path, so it follows his swing exactly
    const man = cast.find((c) => c.at === "rope"), mo = man?.off ?? [0, 0, 0], mp = man?.path ? man.path(_t, f) : [0, -11.6 * L, 0.35];
    if (L >= 0) segC.aim(lip, [G.rope[0] + mo[0] + mp[0], G.rope[1] + mo[1] + mp[1] + 0.3, G.rope[2] + mo[2] + mp[2]]);
    else if (after) segC.aim(lip, [G.rope[0], 0.05, G.rope[2] + 0.4]);
  };
  // ---- KANDAHAR GIANT: a dark cave mouth in the cliff face (mark cave = the giant's feet just inside it)
  {
    const sh = new THREE.Shape(); sh.moveTo(-1.8, 0); sh.bezierCurveTo(-2.0, 2.8, -1.1, 4.9, 0, 5.0); sh.bezierCurveTo(1.1, 4.9, 2.0, 2.8, 1.8, 0); sh.lineTo(-1.8, 0);
    const hole = new THREE.Mesh(new THREE.ShapeGeometry(sh, 24), new THREE.MeshBasicMaterial({ color: "#060509" }));
    const rim = new THREE.Mesh(new THREE.ShapeGeometry(sh, 24).scale(1.14, 1.07, 1), new THREE.MeshBasicMaterial({ color: "#241a14" }));
    rim.position.z = -0.02;
    const cg = new THREE.Group(); cg.name = "cave"; cg.add(rim, hole); cg.position.set(G.cave[0], 0.01, -1.62); root.add(cg);
  }
  update(0, 0, 1);  void rbox; void cyl;
  return { root, marks: { ...G }, update, env };
};
