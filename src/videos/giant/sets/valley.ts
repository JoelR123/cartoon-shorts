// VALLEY (THE KANDAHAR GIANT): mountains near Kandahar, Afghanistan, 2002. A dusty ochre valley floor (pebbles,
// camel-thorn, scrub, rocks: instanced) in front of a 14 m layered-sandstone cliff (face z = -6.5, x +-20, wrapping
// forward at the sides) with a cave mouth on x = 0 (3.8 x 5.2 m, irregular rocky rim, pitch-black tunnel to z -15).
// Story props: the giant's 4.2 m spear (mark spear), six giant bare footprints (mark prints -> the cave), a parked
// desert-tan M1114 Humvee (mark humvee, facing +x) with jerry cans + ammo, a faint goat trail.
// Jagged mountain ranges recede in 4 hazy layers; puffy cloud banks; night = starfield + the preset's moon.
// battleAt > 0: HDR muzzle flashes at the patrol (flicker per frame), dust spurts round the cave mouth, gun smoke.
import * as THREE from "three";
import { Batch, T, V, boxAt, cyl, sph, rod, lam, col, phong, noInk, rng, U, ctex, TAU } from "./_interior_kit";
import { AO, Practicals, hash, clamp01, smooth } from "./cobra_kit";
import { addSprite, softDot, smokeTex, rockTex } from "./doss_kit";
import { Puffs, puffTex } from "./_exterior_kit";
import { GRAY_MARKS } from "./_graybox";
import { lightFor, battleFor } from "./_look";
import { FPS } from "../timing";
import { vn, fbm, ridged, inBox, Box2, dustTex, strataTex, mountainRing, instanced, rockGeo, tuftGeo, scrubGeo, instMat, Inst, cloudBank, CLOUDS, starfield, humvee, jerryCan, ammoCan, crate, mixHex } from "./kandahar_kit";
import type { SetBuild, SetBuilder, V3 } from "../contract";

const G = GRAY_MARKS.valley;
const FACE = -6.5, TOP = 14, CW = 1.9, CH = 5.2; // cliff face z, cliff height, cave half-width, cave height
/** cave outline: y of the arch at x (0 outside) */
const archY = (x: number) => (Math.abs(x) >= CW ? 0 : CH * Math.pow(Math.sqrt(1 - (x / CW) ** 2), 0.8));
/** extra outward bulge of the face round the mouth (so the mark cave, z -6.2, is inside the mouth) */
const mouthBulge = (x: number, y: number) => 0.55 * Math.exp(-((x / 4.2) ** 2) - ((Math.max(0, y - 2.5) / 4.5) ** 2));
const faceZ = (x: number) => FACE + 0.03 * Math.max(0, Math.abs(x) - 12) ** 2;
/** inside the cave mouth (face-plane coords), slightly irregular outline */
const inArch = (x: number, y: number) => y < archY(x) * (1 + 0.07 * (vn(x * 2.2, 0.7) - 0.5)) - 0.02;
/** face vertices just inside the outline are moved onto it, so the cut edge is a clean curve, not a staircase */
const snapArch = (x: number, y: number): [number, number] => {
  if (Math.abs(x) > CW + 0.4 || y > CH + 0.4 || y < -0.3 || !inArch(x, y)) return [x, y];
  let dx = x, dy = y - 1.6; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
  let t = 0; while (t < 0.3 && inArch(x + dx * t, y + dy * t)) t += 0.006;
  return t < 0.26 ? [x + dx * (t + 0.004), y + dy * (t + 0.004)] : [x, y];
};
/** the displaced cliff surface at face-plane (x, y): world y / z + colour drivers */
const cliffAt = (x: number, y: number) => {
  const yy = y + 0.7 * (fbm(x * 0.07, 3.1) - 0.5) * 2, band = yy / 1.35, bi = Math.floor(band), bf = band - bi;
  const step = (hash(bi * 0.73, 4.2) - 0.5) * 0.6 * smooth(bf * 6) + (hash((bi - 1) * 0.73, 4.2) - 0.5) * 0.6 * (1 - smooth(bf * 6));
  const ribs = fbm(x * 0.55 + 7, y * 0.09), big = fbm(x * 0.07, y * 0.06 + 2), crack = 1 - Math.abs(2 * vn(x * 0.42 + 0.3 * vn(1.3, y * 0.2), 1.7) - 1), butt = fbm(x * 0.13 + 5, y * 0.02);
  const calm = 1 - 0.75 * Math.exp(-((x / 3.6) ** 2) - ((Math.max(0, y - 2.6) / 4) ** 2)); // keep the mouth surround near z -6
  let rel = (step * 1.6 + 0.55 * (ribs - 0.5) + 2.4 * (butt - 0.5) + 1.2 * (big - 0.5)) * calm - 1.1 * Math.pow(crack, 12) * calm;
  if (y < 0.8) rel += 0.55 * (0.8 - y) * (0.7 + 0.6 * vn(x * 0.8, 9));                                  // talus foot
  let z = faceZ(x) + rel + mouthBulge(x, y);
  if (y > TOP - 1) z -= (y - (TOP - 1)) * (1.3 + 0.8 * vn(x * 0.3, 5));                                 // crest rolls back
  const yTop = y > TOP - 0.5 ? y + 1.8 * (ridged(x * 0.18, 2.2) - 0.4) * smooth((y - TOP + 0.5) / 2) : y; // jagged crest
  return { y: yTop, z, rel, step, bi, big, crack };
};

export const build: SetBuilder = () => {
  const root = new THREE.Group(); root.name = "set_valley";
  const b = new Batch(), ao = new AO(), pr = new Practicals(), r = rng(2002);

  // ---------------------------------------------------------------- keep-clear zones (contract)
  const CLEAR: Box2[] = [
    [-0.2, 2.2, 5.2, 4.8],      // team (4 soldiers, +-2.2 x / +-0.8 z) + margin
    [-1.3, 0.7, 1.3, 3.3],      // trail
    [-2.4, -3.8, 3.9, -0.6],    // fall (body x -2..3.5, z +-1.2)
    [-2.2, -6.6, 2.2, -2.9],    // cave mouth -> caveOut
    [-2.7, -5.9, -0.6, -1.0],   // spear
    [-0.4, -6.0, 2.3, -0.2],    // footprint line
    [5.0, 3.2, 11.2, 6.8],      // humvee
  ];
  const clearAt = (x: number, z: number, m = 0.3) => inBox(x, z, CLEAR, m);

  // ---------------------------------------------------------------- valley floor: flat round the action, rising to the ranges
  const gY = (x: number, z: number) => {
    const d = Math.hypot(x * 0.8, Math.max(0, z - 2) * 0.6), k = smooth((d - 16) / 30);
    let y = k * (2.5 * (fbm(x * 0.03, z * 0.03) - 0.4) + 0.06 * Math.max(0, d - 30)) + 0.04 * (fbm(x * 0.4, z * 0.4) - 0.5) * (1 - smooth((14 - d) / 6) * 0.9);
    if (z < -7.3) y = -2.5; // hidden under the cliff (the cave has its own floor)
    return y;
  };
  {
    const g = new THREE.PlaneGeometry(560, 560, 224, 224).rotateX(-Math.PI / 2).translate(0, 0, 200);
    const p = g.getAttribute("position") as THREE.BufferAttribute, uv = g.getAttribute("uv") as THREE.BufferAttribute, cols: number[] = [], c = new THREE.Color();
    const a = new THREE.Color("#f4f0ea"), bb = new THREE.Color("#d2c6b6"), cc = new THREE.Color("#e8ded0");
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i); p.setY(i, gY(x, z)); uv.setXY(i, x / 4, -z / 4);
      const n1 = fbm(x * 0.05 + 3, z * 0.05), n2 = fbm(x * 0.18, z * 0.18 + 9);
      c.copy(a).lerp(bb, clamp01((n1 - 0.35) * 1.8)).lerp(cc, clamp01((n2 - 0.5) * 2) * 0.6); cols.push(c.r, c.g, c.b);
    }
    g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, lam("vlGround", { map: dustTex("vl3", "#bdb4a6", "240,236,228", "110,100,90"), vertexColors: true }));
    m.receiveShadow = true; m.name = "ground"; root.add(m);
  }
  // goat trail: a worn paler ribbon with tiny hoof dots, hugging the ground, skirting the cliff foot to the cave's left
  {
    const pts = [V(-26, 0, 16), V(-15, 0, 8), V(-8, 0, 3.4), V(-4.4, 0, -0.4), V(-3.1, 0, -4.2), V(-2.4, 0, -6.0)];
    const cur = new THREE.CatmullRomCurve3(pts), N = 90, pos: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N, p = cur.getPointAt(u), t = cur.getTangentAt(u), s = V(-t.z, 0, t.x).normalize(), w = 0.55 + 0.15 * Math.sin(u * 17);
      for (const k of [-1, 1]) { const x = p.x + s.x * w * k, z = p.z + s.z * w * k; pos.push(x, gY(x, z) + 0.012, z); uv.push(k < 0 ? 0 : 1, u * 30); }
      if (i < N) { const q = i * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const tex = ctex("vlTrail", 128, 512, (g2, rr) => {
      g2.clearRect(0, 0, 128, 512);
      for (let y = 0; y < 512; y += 2) { const a = 0.35 + 0.15 * Math.sin(y * 0.05); const gr = g2.createLinearGradient(0, 0, 128, 0); gr.addColorStop(0, "rgba(246,226,186,0)"); gr.addColorStop(0.3, `rgba(246,226,186,${a})`); gr.addColorStop(0.7, `rgba(246,226,186,${a})`); gr.addColorStop(1, "rgba(246,226,186,0)"); g2.fillStyle = gr; g2.fillRect(0, y, 128, 2); }
      for (let i = 0; i < 120; i++) { g2.fillStyle = "rgba(110,84,56,0.55)"; const x = U(rr, 30, 98), y = U(rr, 0, 512); g2.beginPath(); g2.ellipse(x, y, 2.4, 3.2, 0, 0, TAU); g2.ellipse(x + 4, y, 2.4, 3.2, 0, 0, TAU); g2.fill(); }
    });
    tex.wrapS = THREE.ClampToEdgeWrapping;
    const m = new THREE.Mesh(g, lam("vlTrailM", { map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }));
    m.renderOrder = 1; m.receiveShadow = true; root.add(m);
  }

  // ---------------------------------------------------------------- the cliff face (layered sandstone) with the cave hole
  const strata = strataTex();
  {
    const W = 50, H = 17.5, nx = 250, ny = 88;
    const g = new THREE.PlaneGeometry(W, H, nx, ny).translate(0, H / 2 - 1.2, 0);
    const p = g.getAttribute("position") as THREE.BufferAttribute, uv = g.getAttribute("uv") as THREE.BufferAttribute, cols: number[] = [];
    const flat2: [number, number][] = [];
    const sand = new THREE.Color("#ece4d6"), rust = new THREE.Color("#d6c0a6"), deep = new THREE.Color("#6a5e56"), pale = new THREE.Color("#faf6ee"), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const [x, y] = snapArch(p.getX(i), p.getY(i)); flat2.push([x, y]);
      const q = cliffAt(x, y);
      p.setXYZ(i, x, q.y, q.z); uv.setXY(i, x / 6, q.y / 6);
      // colour: strata bands, darker in recesses + fissures, desert-varnish streaks from the crest, paler hard ledges
      const varnish = smooth((y - 4) / 8) * Math.pow(vn(x * 1.4, 0.5), 3) * 0.8;
      c.copy(sand).lerp(rust, clamp01(0.5 + 1.1 * (hash(q.bi * 1.7, 2) - 0.5) + 0.3 * (q.big - 0.5)));
      c.lerp(pale, clamp01(q.step * 1.4)).lerp(deep, clamp01(-q.rel * 0.3 + 0.05 + varnish + 0.6 * Math.pow(q.crack, 12)));
      cols.push(c.r, c.g, c.b);
    }
    // cut the cave mouth: drop triangles whose centroid lies inside the arch (vertices near the edge were snapped onto it)
    const idx = g.getIndex()!, keep: number[] = [];
    for (let t = 0; t < idx.count; t += 3) {
      const a = idx.getX(t), bq = idx.getX(t + 1), cq = idx.getX(t + 2);
      const cx = (flat2[a][0] + flat2[bq][0] + flat2[cq][0]) / 3, cy = (flat2[a][1] + flat2[bq][1] + flat2[cq][1]) / 3;
      if (inArch(cx, cy)) continue;
      keep.push(a, bq, cq);
    }
    g.setIndex(keep);
    g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3)); g.computeVertexNormals();
    // warm bounce from the sunlit valley floor as a little self-light, so the face never sinks into flat violet shade
    const m = new THREE.Mesh(g, lam("vlCliff", { map: strata, vertexColors: true, side: THREE.DoubleSide, emissive: "#ffd6a8", emissiveMap: strata, emissiveIntensity: 0.26 }));
    m.castShadow = true; m.receiveShadow = true; m.name = "cliff"; root.add(m);
    // invisible thick shadow caster behind the face: no sun leaking under the cliff foot / into the cave
    const blk = new THREE.Mesh(new THREE.BoxGeometry(60, 15, 6).translate(0, 6.3, -10.5), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
    blk.castShadow = true; blk.receiveShadow = false; blk.name = "shadowBlocker"; root.add(blk);
  }
  // the massif on top of the cliff: rough rising rock plateau toward the near range
  {
    const g = new THREE.PlaneGeometry(130, 80, 130, 80).rotateX(-Math.PI / 2).translate(0, 0, -47);
    const p = g.getAttribute("position") as THREE.BufferAttribute, uv = g.getAttribute("uv") as THREE.BufferAttribute, cols: number[] = [], c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), back = -z - 7.5;
      const y = TOP - 0.6 + 34 * smooth(back / 60) * (0.6 + 0.6 * fbm(x * 0.02, 1)) + 7 * ridged(x * 0.06, z * 0.06) * smooth(back / 8) + 0.03 * Math.max(0, Math.abs(x) - 20) ** 2 * 0.4;
      p.setY(i, y); uv.setXY(i, x / 6, z / 6);
      c.set("#d6d0c6").lerp(new THREE.Color("#867c74"), clamp01(ridged(x * 0.1, z * 0.1) * 1.2 - 0.3)); cols.push(c.r, c.g, c.b);
    }
    g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, lam("vlMassif", { map: strata, vertexColors: true })); m.receiveShadow = true; m.castShadow = false; root.add(m);
  }
  const caveFloorM = new THREE.MeshBasicMaterial({ map: dustTex("vl3", "#bdb4a6", "240,236,228", "110,100,90"), vertexColors: true, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, fog: false });
  // ---------------------------------------------------------------- the cave: lumpy tunnel + floor, fading to black within ~2.5 m
  {
    const rings = 16, segs = 28, pos: number[] = [], cols: number[] = [], idx: number[] = [], c = new THREE.Color(), rock = new THREE.Color("#5a4232");
    for (let k = 0; k <= rings; k++) {
      const u = k / rings, z = -5.75 - u * 9.5, sc = 1.07 - 0.3 * smooth(u * 1.5), ox = 0.8 * smooth((u - 0.3) * 2);
      const fade = Math.pow(1 - smooth((-5.75 - z) / 2.2), 2.2);
      for (let s = 0; s <= segs; s++) {
        const th = (s / segs) * Math.PI, cx = Math.cos(th), sy = Math.pow(Math.sin(th), 0.8), j = 1 + 0.12 * (vn(s * 0.7, k * 0.9) - 0.5) * (k > 0 ? 1 : 0.3);
        const xs = ox + CW * cx * sc * j, ys = Math.max(0, CH * sy * sc * j) - (s === 0 || s === segs ? 0.05 : 0);
        const z0 = cliffAt(CW * cx * 1.07, Math.max(0, CH * sy * 1.07)).z - 0.12;           // mouth ring sits just behind the face
        pos.push(xs, ys, k === 0 ? z0 : Math.min(z0 - 0.3 * k, z0 + (z - z0) * smooth(k / 3)));
        c.copy(rock).multiplyScalar(fade * (0.75 + 0.3 * vn(s, k))); cols.push(c.r, c.g, c.b);
        if (k < rings && s < segs) { const q = k * (segs + 1) + s, n = segs + 1; idx.push(q, q + 1, q + n, q + 1, q + n + 1, q + n); }
      }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false })); m.castShadow = true; m.receiveShadow = false; m.name = "caveTunnel"; root.add(m);
    // floor (y 0) receding into darkness + a black back cap
    const fl = new THREE.PlaneGeometry(4.8, 10.6, 8, 32).rotateX(-Math.PI / 2).translate(0.3, 0.004, -10.2);
    const fp = fl.getAttribute("position") as THREE.BufferAttribute, fc: number[] = [], gr = new THREE.Color("#8a7c72");
    for (let i = 0; i < fp.count; i++) { const z = fp.getZ(i), fade = Math.pow(1 - smooth((-5.6 - z) / 2.0), 2.0) * smooth((z + 4.9) / -0.5 + 1) ; c.copy(gr).multiplyScalar(Math.max(0, Math.min(1, fade))); fc.push(c.r, c.g, c.b, clamp01((-4.9 - z) / 0.7)); }
    fl.setAttribute("color", new THREE.Float32BufferAttribute(fc, 4));
    // unlit (no shade lift): the mouth floor is always in the cliff's shade, its colour follows the light preset in update()
    const fm = new THREE.Mesh(fl, caveFloorM);
    fm.receiveShadow = true; root.add(fm);
    const cap = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ color: "#000000" })); cap.position.set(0.8, 2.5, -15.1); root.add(cap);
  }
  // irregular rocky rim round the arch + boulders flanking the mouth
  const rimList: Inst[] = [], boulders: Inst[] = [];
  const rockCols = ["#ece4d8", "#dcd0c0", "#f6f0e6", "#cec2b2"];
  for (let i = 0; i <= 34; i++) {
    const th = (i / 34) * Math.PI, x = CW * Math.cos(th) * 1.1, y = archY(x / 1.1) * 1.05 + 0.1, s = U(r, 0.4, 0.8) * (y < 1 ? 1.5 : 1);
    rimList.push({ m: T(x + U(r, -0.1, 0.1), y + U(r, -0.05, 0.12), cliffAt(x, y).z - 0.12,U(r, 0, TAU), U(r, -0.6, 0.6), U(r, -0.5, 0.5), [s * U(r, 0.8, 1.3), s * U(r, 0.7, 1.1), s * 0.75]), c: rockCols[i % 4] });
  }
  for (const [x, z, s] of [[-2.9, -5.5, 1.25], [-3.9, -5.1, 0.8], [-2.4, -6.0, 0.7], [3.0, -5.4, 1.4], [4.2, -5.6, 0.9], [2.55, -4.8, 0.55], [5.6, -5.3, 1.1], [-5.3, -5.6, 1.3], [-6.8, -5.2, 0.7], [7.2, -4.6, 0.6]] as [number, number, number][])
    boulders.push({ m: T(x, s * 0.35, z, U(r, 0, TAU), U(r, -0.2, 0.2), 0, [s * 1.2, s * 0.85, s]), c: rockCols[Math.floor(r() * 4)] });
  const rockM = instMat("rock", { map: rockTex() });
  // dry tufts + loose stones caught on the strata ledges of the face (breaks up the big wall)
  const ledgeT: Inst[] = [], ledgeR: Inst[] = [];
  for (let i = 0; i < 700; i++) {
    const x = U(r, -23, 23), y = U(r, 0.6, 13.2); if (Math.abs(x) < 3.2 && y < 6.5) continue;
    const q = cliffAt(x, y); if (q.step < -0.02 && r() < 0.7) continue; // mostly on the harder, jutting beds
    if (r() < 0.6) ledgeT.push({ m: T(x, q.y - 0.05, q.z + 0.05, U(r, 0, TAU), 0.3, 0, U(r, 0.3, 0.6)), c: ["#8e9064", "#a4a070", "#7c8458"][i % 3] });
    else ledgeR.push({ m: T(x, q.y, q.z + 0.08, U(r, 0, TAU), 0, 0, [U(r, 0.12, 0.3), U(r, 0.08, 0.16), U(r, 0.1, 0.22)]), c: rockCols[i % 4] });
  }
  instanced(root, tuftGeo(13, 18, 1.0), instMat("tuft"), ledgeT, true, "ledgeTufts");
  instanced(root, rockGeo(29, 0, 0.3), instMat("rock", { map: rockTex() }), ledgeR, true, "ledgeRocks");
  instanced(root, rockGeo(11, 1, 0.3), rockM, rimList, true, "caveRim");
  instanced(root, rockGeo(23, 2, 0.26), rockM, boulders, true, "boulders");
  for (const bo of boulders) { const p = V().setFromMatrixPosition(bo.m), s = V().setFromMatrixScale(bo.m); ao.blob(p.x, p.z, s.x * 1.5, s.z * 1.5); }

  // ---------------------------------------------------------------- instanced scatter: pebbles, rocks, camel-thorn, scrub
  const pebbles: Inst[] = [], rocks: Inst[] = [], tufts: Inst[] = [], tufts2: Inst[] = [], scrub: Inst[] = [];
  const pc = ["#c4bab0", "#a89e94", "#dcd4c8", "#968c84", "#d0c6ba"], tc = ["#8e9064", "#a4a070", "#bcb07e", "#82886a", "#ada27a", "#76805e"], sc = ["#86906e", "#9a9a76", "#78826a", "#a6a282"];
  for (let i = 0; i < 2600; i++) {
    const x = U(r, -22, 22), z = U(r, -6.3, 22); if (clearAt(x, z, -0.1) || z < faceZ(x) + 0.3) continue;
    const s = U(r, 0.03, 0.09) * (r() < 0.1 ? 2 : 1); pebbles.push({ m: T(x, gY(x, z) + s * 0.15, z, U(r, 0, TAU), U(r, -0.5, 0.5), 0, [s * 1.3, s * 0.6, s]), c: pc[i % 5] });
  }
  for (let i = 0; i < 520; i++) {
    const far = r() < 0.5, x = far ? U(r, -70, 70) : U(r, -24, 24), z = far ? U(r, -6, 80) : U(r, -6.2, 24);
    if (clearAt(x, z, 0.5) || z < faceZ(x) + 0.2) continue;
    const foot = z < -3.5 ? 1.6 : 1, s = U(r, 0.1, 0.45) * foot * (r() < 0.08 ? 2.2 : 1);
    rocks.push({ m: T(x, gY(x, z) + s * 0.18, z, U(r, 0, TAU), U(r, -0.3, 0.3), U(r, -0.2, 0.2), [s * 1.3, s * 0.75, s]), c: ["#d4c8b8", "#bcb0a2", "#e2d8ca", "#aca092"][i % 4] });
  }
  for (let i = 0; i < 2800; i++) {
    const far = r() < 0.4, x = far ? U(r, -90, 90) : U(r, -26, 26), z = far ? U(r, -6, 110) : U(r, -6.0, 26);
    if (clearAt(x, z, 0.45) || z < faceZ(x) + 0.5) continue;
    // clumpy: keep more where a low-frequency noise is high
    if (fbm(x * 0.12, z * 0.12) < 0.42 && r() < 0.7) continue;
    const s = U(r, 0.35, 0.8) * (far ? 1.3 : 1);
    (i % 3 ? tufts : tufts2).push({ m: T(x, gY(x, z) - 0.02, z, U(r, 0, TAU), U(r, -0.12, 0.12), U(r, -0.12, 0.12), [s * U(r, 0.8, 1.3), s, s * U(r, 0.8, 1.3)]), c: tc[Math.floor(r() * tc.length)] });
  }
  for (let i = 0; i < 300; i++) {
    const x = U(r, -60, 60), z = U(r, -5.8, 70); if (clearAt(x, z, 0.8) || z < faceZ(x) + 0.6) continue;
    const s = U(r, 0.6, 1.3); scrub.push({ m: T(x, gY(x, z) - 0.05, z, U(r, 0, TAU), 0, 0, [s, s * U(r, 0.7, 1.0), s]), c: sc[Math.floor(r() * sc.length)] });
    if (Math.hypot(x, z) < 30) ao.blob(x, z, s * 0.8, s * 0.8);
  }
  instanced(root, rockGeo(5, 0, 0.3), instMat("pebble"), pebbles, false, "pebbles");
  instanced(root, rockGeo(17, 1, 0.3), rockM, rocks, true, "rocks");
  instanced(root, tuftGeo(3), instMat("tuft"), tufts, true, "camelthorn");
  instanced(root, tuftGeo(9, 30, 1.2), instMat("tuft"), tufts2, true, "camelthorn2");
  instanced(root, scrubGeo(4), instMat("scrub"), scrub, true, "scrub");

  // ---------------------------------------------------------------- the giant's spear (4.2 m), head toward +z, propped on a stone
  {
    const dir = V(-0.3, 0, 0.954).normalize(), ry = Math.atan2(-dir.z, dir.x);
    const M = T(G.spear[0], 0, G.spear[2], ry).multiply(T(0, 0, 0, 0, 0, 0.05));
    const wood = lam("vlSpearWood", { map: ctex("vlWoodT", 512, 128, (g, rr) => { g.fillStyle = "#8a6440"; g.fillRect(0, 0, 512, 128); for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(${rr() < 0.5 ? "60,40,22" : "176,138,96"},${U(rr, 0.25, 0.6)})`; g.lineWidth = U(rr, 1, 4); const y = U(rr, 0, 128); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y + U(rr, -10, 10), 340, y + U(rr, -10, 10), 512, y); g.stroke(); } for (let i = 0; i < 7; i++) { const x = U(rr, 20, 490), y = U(rr, 20, 108); g.fillStyle = "rgba(50,32,18,0.8)"; g.beginPath(); g.ellipse(x, y, 9, 5, 0, 0, TAU); g.fill(); } }) });
    const leather = lam("vlLeather", { color: "#5a3a26" }), leather2 = lam("vlLeather2", { color: "#7a5236" }), sinew = lam("vlSinew", { color: "#c8b088" });
    // shaft: 3 slightly kinked tapering segments (crude, hand-cut)
    const segs: [number, number, number, number][] = [[-2.1, -0.85, 0.12, 0.112], [-0.85, 0.35, 0.112, 0.102], [0.35, 1.35, 0.102, 0.094]];
    segs.forEach(([x0, x1, r0, r1], i) => { const g = new THREE.CylinderGeometry(r1, r0, x1 - x0, 10, 4).rotateZ(-Math.PI / 2).translate((x0 + x1) / 2, r0, 0); b.at(M, g, wood, T(0, 0, 0, 0.02 * (i - 1), 0, 0.01 * (i - 1))); });
    b.at(M, sph(0.13, 10, 8), wood, T(-2.1, 0.12, 0));
    for (const [x, rr2] of [[-1.5, 0.12], [0.9, 0.1]] as [number, number][]) b.at(M, sph(rr2 * 0.55, 6, 5), wood, T(x, 0.1 + rr2 * 0.55, 0.04));
    // leather-wrapped grip: overlapping bands + a hanging thong
    for (let k = 0; k < 9; k++) b.at(M, new THREE.TorusGeometry(0.118, 0.026, 6, 14), k % 2 ? leather : leather2, T(-0.75 + k * 0.1, 0.112, 0, Math.PI / 2, 0.25, 0));
    b.at(M, cyl(0.122, 0.122, 0.85, 12), leather, T(-0.75, 0.112, 0, 0, 0, -Math.PI / 2));
    b.at(M, rod(V(-0.32, 0.06, 0.07), V(-0.18, 0.005, 0.38), 0.012, 4), leather2); b.at(M, rod(V(-0.18, 0.005, 0.38), V(0.05, 0.005, 0.52), 0.012, 4), leather2);
    // sinew binding at the head + a faded red rag
    for (let k = 0; k < 6; k++) b.at(M, new THREE.TorusGeometry(0.1, 0.02, 5, 12), sinew, T(1.16 + k * 0.05, 0.1, 0, Math.PI / 2, 0.18 * (k % 2 ? 1 : -1), 0));
    b.at(M, boxAt(-0.04, -0.12, -0.003, 0.04, 0.0, 0.003), lam("vlRag", { color: "#9a3a2a", side: THREE.DoubleSide }), T(1.25, 0.06, 0.07, 0.3, 0.9, 0.2));
    b.at(M, boxAt(-0.03, -0.1, -0.003, 0.03, 0.0, 0.003), lam("vlRag", { color: "#9a3a2a", side: THREE.DoubleSide }), T(1.32, 0.05, 0.075, 0.6, 1.1, 0.1));
    // chipped stone head: faceted leaf blade (jittered icosphere, flat-shaded), tilted to catch the light
    const head = new THREE.IcosahedronGeometry(1, 2).toNonIndexed(), hp = head.getAttribute("position") as THREE.BufferAttribute, vv = V();
    for (let i = 0; i < hp.count; i++) {
      vv.fromBufferAttribute(hp, i); const tip = vv.x > 0 ? 1 - 0.45 * vv.x : 1, j = 1 + (hash(Math.round(vv.x * 9), Math.round(vv.y * 9) * 3 + Math.round(vv.z * 9)) - 0.5) * 0.22;
      hp.setXYZ(i, vv.x * 0.62 * j, vv.y * 0.09 * j, vv.z * 0.3 * tip * j);
    }
    head.computeVertexNormals();
    { const hc: number[] = [], fc2 = ["#5e5a54", "#7a756c", "#9c968a", "#4c4944", "#b8b2a6"].map((h) => new THREE.Color(h)); for (let i = 0; i < hp.count; i += 3) { const k = fc2[Math.floor(hash(i * 0.37, 5.1) * 5)]; for (let q = 0; q < 3; q++) hc.push(k.r, k.g, k.b); } head.setAttribute("color", new THREE.Float32BufferAttribute(hc, 3)); }
    b.at(M, head, phong("vlFlintC", { color: "#ffffff", vertexColors: true, specular: "#9a9aa0", shininess: 26, flatShading: true }), T(1.95, 0.24, 0, 0, 1.25, 0.1));
    b.at(M, sph(0.05, 8, 6), phong("vlFlint", { color: "#b4aca0", specular: "#8a8a90", shininess: 22, flatShading: true }), T(2.55, 0.28, 0, 0, 0, 0, [1.6, 0.6, 0.8]));
    // the stone it rests on
    b.at(M, rockGeo(41, 1, 0.3), col("#a0806a"), T(1.85, 0.04, 0.0, 0.4, 0, 0, [0.3, 0.22, 0.32]));
    const cx = G.spear[0], cz = G.spear[2]; ao.blob(cx, cz, 0.5, 0.5); ao.blob(cx + dir.x * 1.5, cz + dir.z * 1.5, 0.45, 0.45); ao.blob(cx - dir.x * 1.5, cz - dir.z * 1.5, 0.4, 0.4);
  }
  // ---------------------------------------------------------------- six giant bare footprints, from mark prints toward the cave
  {
    const tex = ctex("vlFoot", 512, 1024, (g, rr) => {
      g.clearRect(0, 0, 512, 1024);
      const toes: [number, number, number, number][] = [[176, 176, 66, 80], [266, 150, 44, 54], [334, 168, 38, 46], [390, 206, 33, 40], [436, 258, 28, 34]];
      const sole = (gg: CanvasRenderingContext2D, grow: number) => {
        gg.beginPath();
        gg.ellipse(266, 800, 112 + grow, 150 + grow, 0, 0, TAU);                                     // heel
        gg.ellipse(250, 430, 168 + grow, 150 + grow, -0.12, 0, TAU);                                  // ball
        gg.moveTo(390 + grow, 450); gg.quadraticCurveTo(372 + grow, 640, 372 + grow, 790); gg.lineTo(170 - grow, 790); gg.quadraticCurveTo(210 - grow, 620, 110 - grow, 450); gg.closePath(); // outer edge + arch
        gg.fill();
        for (const [x, y, rx, ry] of toes) { gg.beginPath(); gg.ellipse(x, y, rx + grow, ry + grow, 0, 0, TAU); gg.fill(); }
      };
      // raised dust lip (pale), then the pressed floor (shadow side darker), then a crisp dark rim inside
      g.filter = "blur(16px)"; g.fillStyle = "rgba(240,224,196,0.45)"; sole(g, 30); g.filter = "none";
      for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(${rr() < 0.5 ? "236,220,190" : "150,120,90"},${U(rr, 0.25, 0.55)})`; g.beginPath(); g.arc(U(rr, 40, 500), U(rr, 60, 1000), U(rr, 3, 9), 0, TAU); g.fill(); }
      g.fillStyle = "rgba(70,52,38,0.95)"; sole(g, 6);
      g.save(); g.globalCompositeOperation = "source-atop";
      const gr = g.createLinearGradient(80, 0, 470, 0); gr.addColorStop(0, "rgba(168,140,112,1)"); gr.addColorStop(0.45, "rgba(146,120,94,1)"); gr.addColorStop(1, "rgba(110,88,68,1)");
      g.filter = "blur(14px)"; g.fillStyle = gr; sole(g, -14); g.filter = "none";
      for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${rr() < 0.5 ? "60,40,24" : "176,140,100"},${U(rr, 0.2, 0.5)})`; g.beginPath(); g.arc(U(rr, 80, 480), U(rr, 100, 960), U(rr, 2, 6), 0, TAU); g.fill(); }
      // creases across the ball + heel texture
      g.strokeStyle = "rgba(60,38,22,0.5)"; g.lineWidth = 5; for (const y of [380, 470, 520]) { g.beginPath(); g.moveTo(130, y); g.quadraticCurveTo(260, y + 20, 380, y - 10); g.stroke(); }
      g.restore();
    });
    const footM = lam("vlFootM", { map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    const d = V(G.cave[0] - G.prints[0], 0, G.cave[2] - G.prints[2]).normalize(), perp = V(-d.z, 0, d.x), ry = Math.atan2(-d.x, -d.z);
    for (let i = 0; i < 6; i++) {
      const right = i % 2 === 0, side = right ? 0.27 : -0.27, along = i * 0.93;
      const x = G.prints[0] + d.x * along + perp.x * side, z = G.prints[2] + d.z * along + perp.z * side;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 1.04).rotateX(-Math.PI / 2), footM);
      m.position.set(x, gY(x, z) + 0.008, z); m.rotation.y = ry + (right ? -0.08 : 0.08); m.scale.set(right ? -1 : 1, 1, 1); m.renderOrder = 2; m.receiveShadow = true; root.add(m);
    }
  }
  // ---------------------------------------------------------------- Humvee + extras
  humvee(b, T(G.humvee[0], 0, G.humvee[2], 0), 1);
  ao.blob(G.humvee[0], G.humvee[2], 2.9, 1.5); ao.blob(G.humvee[0] - 1.66, G.humvee[2], 0.9, 1.4); ao.blob(G.humvee[0] + 1.66, G.humvee[2], 0.9, 1.4);
  jerryCan(b, T(5.45, 0, 6.55, 0.3), "#5b6340"); jerryCan(b, T(5.85, 0, 6.75, 0.1), "#b09a6a"); jerryCan(b, T(5.6, 0, 6.95, 1.75, 0, Math.PI / 2 - 0.02), "#5b6340");
  ammoCan(b, T(10.9, 0, 3.3, 0.4)); ammoCan(b, T(11.25, 0, 3.15, 0.2)); ammoCan(b, T(11.05, 0.215, 3.25, 0.5));
  crate(b, T(11.5, 0, 6.1, -0.3), 0.9, 0.38, 0.45, "RATIONS MRE");
  for (const [x, z, s] of [[5.65, 6.75, 0.5], [11.1, 3.25, 0.45], [11.5, 6.1, 0.6]] as [number, number, number][]) ao.blob(x, z, s, s);
  // a few sentinel rocks for composition (clear of every mark)
  for (const [x, z, s] of [[-5.5, 3.5, 0.9], [-9.5, -1.8, 1.4], [7.2, -2.6, 0.8], [13, 0.5, 1.6], [-14, 6.5, 1.8], [-3.6, 8.8, 0.6], [16, 12, 2.2], [-20, 14, 2.6]] as [number, number, number][]) {
    b.add(rockGeo(Math.round(x * 7 + z), 2, 0.28), lam("vlBoulder", { map: rockTex(), color: "#ece0cc" }), T(x, s * 0.32, z, x, 0.1, 0, [s * 1.3, s * 0.9, s]));
    ao.blob(x, z, s * 1.6, s * 1.4);
  }
  // cliff-foot contact darkening
  ao.wall(-22, FACE + 0.5, 22, FACE + 0.5, [0, 1], 0, 1.6);
  b.build(root);
  ao.build(root);

  // ---------------------------------------------------------------- mountain ranges (4 hazy layers) + sky dressing
  const mountains = new THREE.Group(); mountains.name = "ranges"; root.add(mountains);
  // the valley opens toward +z (azimuth pi): each layer dips lower there so the farther ranges show through
  const gap = (w: number, k: number) => (a: number) => 1 - k * Math.exp(-(((a - Math.PI) / w) ** 2));
  const rings = [
    mountainRing(mountains, { R: 62, depth: 70, h: [10, 34], seed: 3, col: "#c8b49c", col2: "#76665a", haze: "#d8ccb8", hazeK: 0.1, freq: 1.6, skip: gap(0.95, 0.8), cz: 6, map: strata, name: "range0" }),
    mountainRing(mountains, { R: 170, depth: 130, h: [26, 72], seed: 7, col: "#9a8474", col2: "#56484a", haze: "#a49c98", hazeK: 0.32, freq: 2.2, skip: gap(0.42, 0.55), cz: 10, name: "range1" }),
    mountainRing(mountains, { R: 360, depth: 180, h: [50, 125], seed: 13, col: "#847a86", col2: "#524c64", haze: "#9298b0", hazeK: 0.52, freq: 2.4, skip: gap(0.3, 0.35), name: "range2" }),
    mountainRing(mountains, { R: 600, depth: 120, h: [80, 150], seed: 21, col: "#7e86a8", col2: "#666e96", haze: "#a0aac8", hazeK: 0.7, name: "range3", freq: 2.6 }),
  ];
  const ringMats = rings.map((m) => m.material as THREE.MeshLambertMaterial);
  // low aerial dust haze between the layers (soft warm sprites, normal blending)
  const hazeTex = puffTex("vlHaze", "rgba(255,240,215,0.55)", "rgba(255,240,215,0.2)");
  const hazeS: THREE.Sprite[] = [];
  for (let i = 0; i < 26; i++) {
    const a = U(r, -1.3, 1.3) + (i % 2 ? Math.PI : 0), d = U(r, 45, 160), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: hazeTex, transparent: true, depthWrite: false, opacity: 0.35, fog: false }));
    s.position.set(Math.sin(a) * d, U(r, 4, 14), -Math.cos(a) * d + 6); s.scale.set(U(r, 60, 120), U(r, 14, 26), 1); s.renderOrder = 2; root.add(noInk(s)); hazeS.push(s);
  }
  const cloudsDay = cloudBank(CLOUDS.day, [[-40, 14, 230, 1], [-12, 22, 300, 2], [18, 12, 210, 3], [44, 19, 260, 4], [80, 10, 200, 5], [120, 16, 260, 6], [165, 9, 240, 7], [-160, 13, 280, 8], [-120, 20, 230, 9], [-80, 9, 190, 10], [0, 31, 340, 11], [100, 33, 300, 12], [-28, 36, 280, 13], [22, 44, 320, 14], [-8, 52, 300, 15], [160, 30, 300, 16], [-150, 38, 280, 17]], 760, 1.0, "cloudsDay");
  const cloudsGold = cloudBank(CLOUDS.gold, [[-40, 12, 230, 1], [-12, 18, 300, 2], [18, 10, 210, 3], [44, 16, 260, 4], [80, 9, 200, 5], [120, 14, 260, 6], [165, 8, 240, 7], [-160, 11, 280, 8], [-120, 17, 230, 9], [-80, 8, 190, 10], [-28, 30, 280, 13], [22, 38, 320, 14], [160, 26, 300, 16]], 760, 1.0, "cloudsGold");
  const stars = starfield(2400, 980, 11);
  root.add(cloudsDay, cloudsGold, stars);

  // ---------------------------------------------------------------- battle FX
  const fx = new THREE.Group(); fx.name = "battleFx"; root.add(noInk(fx));
  const flashTex = ctex("vlFlash", 256, 256, (g) => {
    const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.18, "rgba(255,240,200,0.9)"); gr.addColorStop(0.5, "rgba(255,200,120,0.25)"); gr.addColorStop(1, "rgba(255,180,90,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    g.fillStyle = "rgba(255,250,230,0.95)"; for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU + 0.3; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a - 0.12) * 40, 128 + Math.sin(a - 0.12) * 40); g.lineTo(128 + Math.cos(a) * 124, 128 + Math.sin(a) * 124); g.lineTo(128 + Math.cos(a + 0.12) * 40, 128 + Math.sin(a + 0.12) * 40); g.fill(); }
  });
  const shooters: V3[] = [[-1.6, 1.32, 0.15], [-0.55, 1.28, -0.35], [0.6, 1.34, 0.3], [1.7, 1.3, -0.2]].map(([x, y, z]) => [G.team[0] + x - 0.25, y, G.team[2] + z - 0.75] as V3);
  const flashes = shooters.map(() => { const s = addSprite(flashTex, "#fff0c8", 8); fx.add(s); return s; });
  const flashP = pr.add(root, [G.team[0], 1.4, G.team[2] - 0.6], "#ffd08a", { night: 7, day: 0.001, golden: 0.001 }, { kind: "fire", dist: 9, name: "muzzle" });
  const dustT = puffTex("vlDust", "rgba(232,206,166,0.95)", "rgba(196,164,124,0.6)"), smokeT = smokeTex();
  const dust = new Puffs(dustT, 40, "#e8d4b0"), smoke = new Puffs(smokeT, 16, "#d8d4cc"), dustTint = (light: string) => (light === "night" ? "#5c6290" : light === "golden" ? "#e8b894" : "#e8dcc8"), sparks = Array.from({ length: 10 }, () => { const s = addSprite(softDot(), "#ffd890", 6); fx.add(s); return s; });
  fx.add(dust.group, smoke.group);
  const hits = Array.from({ length: 20 }, (_, i) => {
    const onRock = i < 13, th = U(r, 0.05, Math.PI - 0.05), x = onRock ? Math.cos(th) * U(r, 2.2, 4.6) : U(r, -3.2, 3.2), y = onRock ? U(r, 0.5, 6.5) : 0.15;
    return { p: [x, y, onRock ? cliffAt(x, y).z + 0.3 : U(r, -5.6, -4.2)] as V3, per: Math.round(U(r, 9, 17)), ph: Math.round(U(r, 0, 17)) };
  });
  pr.attach(root);

  const env: NonNullable<SetBuild["env"]> = {};
  const update = (f: number, _t: number, shot: number) => {
    const light = lightFor(shot), night = light === "night", gold = light === "golden", t = f / FPS, B = battleFor(f);
    // sky + aerial perspective (the valley is dustier than the preset's clean blue)
    if (night) { env.sky = ["#0a1450", "#2c4a98"]; env.fog = ["#25428a", 40, 900]; }
    else if (gold) { env.sky = ["#6c78c0", "#ffc78a"]; env.fog = ["#e8b48a", 30, 820]; }
    else { env.sky = ["#3a7ad0", "#d2dbe0"]; env.fog = ["#d8d2c2", 30, 900]; }
    caveFloorM.color.set(night ? "#3a4670" : gold ? "#c89a8c" : "#d8c8c8");
    cloudsDay.visible = !night && !gold; cloudsGold.visible = gold; stars.visible = night;
    hazeS.forEach((s, i) => { s.visible = !night; s.material.color.set(gold ? "#ffd2a8" : "#fff2dc"); s.material.opacity = (gold ? 0.32 : 0.26) * (0.7 + 0.3 * Math.sin(i)); });
    // far ranges: night = cool silhouettes, day/golden = their painted haze
    ringMats.forEach((m, i) => m.color.set(night ? mixHex("#ffffff", "#6a7ab8", 0.25 + 0.15 * i) : gold ? mixHex("#ffffff", "#ffc8a0", 0.12 * i) : "#ffffff"));
    // ---- battle
    const on = B > 0.02;
    flashes.forEach((s, i) => {
      const k = Math.floor(f / 2), fire = on && hash(i * 3.1, k) > 0.42 && (f + i) % 3 !== 0;
      s.visible = fire; const sh = shooters[i];
      s.position.set(sh[0] + 0.05 * (hash(i, f) - 0.5), sh[1], sh[2] - 0.55); s.scale.setScalar((0.28 + 0.32 * hash(i + 7, f)) * (night ? 1.1 : 0.85));
      s.material.rotation = hash(i, f + 3) * TAU; s.material.color.set("#fff0c8").multiplyScalar((night ? 10 : 7) * (0.7 + 0.3 * B));
    });
    flashP.power = on && night ? 7 * B * (0.4 + 0.6 * hash(f, 1.7)) : 0;
    dust.group.children.forEach((c) => ((c as THREE.Sprite).material.color.set(dustTint(light)))); smoke.group.children.forEach((c) => ((c as THREE.Sprite).material.color.set(night ? "#4a5080" : "#d8d4cc")));
    let n = 0, ns = 0;
    hits.forEach((h, i) => {
      if (!on) return;
      const age = (f + h.ph) % h.per, u = age / h.per;
      for (let k = 0; k < 2; k++) { const kk = (u + k * 0.18) % 1; dust.set(n++, [h.p[0] + 0.25 * (k - 0.5) + 0.3 * kk * Math.sin(i), h.p[1] + kk * 0.9, h.p[2] + 0.1], (0.35 + 1.4 * kk) * (h.p[1] > 1 ? 1 : 1.3), B * 0.85 * (1 - kk) ** 1.5, i + kk); }
      if (age < 2 && ns < sparks.length) { const s = sparks[ns++]; s.visible = true; s.position.set(h.p[0], h.p[1], h.p[2] + 0.15); s.scale.setScalar(0.35); s.material.color.set("#ffe0a0").multiplyScalar(6 * B); }
    });
    dust.done(n); for (let k = ns; k < sparks.length; k++) sparks[k].visible = false;
    let m = 0;
    if (on || B > 0) for (let i = 0; i < 12; i++) { const u = ((t * 0.18 + i / 12) % 1); smoke.set(m++, [G.team[0] - 1.8 + i * 0.35 + u * 2.4, 1.2 + u * 1.6, G.team[2] - 0.8 - u * 0.6], 0.8 + 2.2 * u, B * 0.28 * Math.sin(Math.PI * u), i + u); }
    smoke.done(m);
    void clamp01; void ridged;
  };
  update(0, 0, 1);
  return { root, marks: { ...G }, update, env };
};







