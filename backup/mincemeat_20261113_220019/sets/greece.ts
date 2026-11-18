// GREECE (shot 32): white Greek village with blue domes, a cobbled street, bougainvillea, and a column of THREE
// chunky grey cartoon tanks (no insignia) rolling in along the street toward the camera, treads moving, dust behind.
// Deep blue sky, strong sun, the Aegean glimpsed beyond the village.
//
// Layout: street runs along z (tanks drive toward +z), street x -3..3, houses both sides; chapel with blue dome at
// the far end (z -38), sea below the village beyond z -60.
//
// MARKS (names ending in "Mark" = actor feet; the rest props / camera hints):
//   tankman0Mark [0, 2.15, -6.2]  TANKMAN in the lead tank's hatch at t = 0 (feet at hatch rim). For the exact moving
//                                 position use greeceTank(i, t).hatch  (i = 0 lead, 1, 2)
//   tank0 / tank1 / tank2         tank centres at t = 0: [0,0,-6.2], [0,0,-14.2], [0,0,-22.2]
//   chapel [0, 0, -38]
//   cam32 / cam32Look        [1.2, 3.0, 9.5] -> [0, 1.3, -9]   shot 32 start
//   cam32End / cam32EndLook  [1.8, 5.8, 17] -> [0, 1.6, -10]   shot 32 end (wide pull-out)
// ENV: medDay. Sky #1f5fc8 (top) -> #9cc8f0 (horizon), fog #a9cdf0 40..380 m.
// ANIMATION (shot time t, any t incl. negative for the dissolve): tanks advance TANK_SPEED m/s, 8 m apart, treads
// scroll and road wheels turn in sync, small hull bob, dust puffs behind each tank; pure function of t.
import { THREE, Batch, V, mat, col, metal, noInk, bx, M4, ctex, rng, jit, skyDome, skyGroup, skyBody, cloudRing, flowers, Ocean,
  dirAE, Puffs, puffTex, FPS, TAU, CLOUD, V3 } from "./_exterior_kit";
import type { SetBuilder } from "../contract";

export const TANK_SPEED = 3.0;
const TANK_Z0 = -6.2, TANK_GAP = 8;
/** tank i (0 = lead) at shot time t: centre, hatch (TANKMAN feet), travelled distance */
export const greeceTank = (i: number, t: number) => {
  const z = TANK_Z0 - TANK_GAP * i + TANK_SPEED * t, bob = 0.03 * Math.sin(t * 9 + i * 2);
  return { pos: [0, bob, z] as V3, hatch: [0, 2.15 + bob, z - 0.2] as V3, dist: TANK_SPEED * t };
};

const plasterTex = () => ctex("ext_plaster", 512, 512, (g, r) => {
  g.fillStyle = "#f6f3ec"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 30; i++) { const x = r() * 512, y = r() * 512, rad = 30 + r() * 90, gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, r() < 0.6 ? "rgba(225,215,200,0.12)" : "rgba(255,255,255,0.3)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); }
});
const cobTex = () => ctex("ext_grcobble", 1024, 1024, (g, r) => {
  g.fillStyle = "#b8ab98"; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; y += 40) for (let x = -(y % 80) / 2; x < 1024; x += 52) {
    g.fillStyle = jit(r, ["#d9cdb8", "#cfc2ab", "#e3d8c4", "#c7b9a2"][Math.floor(r() * 4)], 0.07);
    g.beginPath(); g.ellipse(x + 26, y + 20, 22, 16, 0, 0, TAU); g.fill();
  }
  g.strokeStyle = "rgba(255,255,255,0.9)"; g.lineWidth = 10; g.beginPath(); g.moveTo(0, 0); // whitewashed joint lines (island style)
  for (const yy of [256, 768]) { g.beginPath(); g.moveTo(0, yy); g.lineTo(1024, yy); g.stroke(); }
});
const treadTex = () => ctex("ext_tread", 256, 64, (g) => {
  g.fillStyle = "#4a4f57"; g.fillRect(0, 0, 256, 64);
  for (let x = 0; x < 256; x += 32) { g.fillStyle = "#2c3036"; g.fillRect(x, 0, 9, 64); g.fillStyle = "#6a707a"; g.fillRect(x + 12, 6, 14, 52); }
});

/** chunky cute tank: rounded hull, track units with scrolling tread texture, road wheels, turret, short barrel, hatch */
const makeTank = (seed: number) => {
  const g = new THREE.Group(), b = new Batch();
  const grey = col(["#8e949c", "#868c95", "#969ca3"][seed % 3]), dark = col("#5d636c"), steel = metal("#6d737c", "#c0c8d4", 40);
  // hull: rounded box via scaled sphere-ish capsule + box core
  bx(b, grey, -1.05, 0.55, -1.75, 1.05, 1.25, 1.75);
  b.add(new THREE.CylinderGeometry(0.35, 0.35, 2.1, 16).rotateZ(Math.PI / 2), grey, M4(0, 0.9, 1.72));
  b.add(new THREE.CylinderGeometry(0.35, 0.35, 2.1, 16).rotateZ(Math.PI / 2), grey, M4(0, 0.9, -1.72));
  bx(b, dark, -1.0, 1.25, -1.5, 1.0, 1.3, 1.4);
  // turret + barrel + hatch
  b.add(new THREE.SphereGeometry(1, 24, 14, 0, TAU, 0, Math.PI / 2), grey, M4(0, 1.28, -0.2, 0, [0.85, 0.62, 0.95]));
  b.add(new THREE.CylinderGeometry(0.11, 0.13, 1.9, 14).rotateX(Math.PI / 2), dark, M4(0, 1.55, 1.55));
  b.add(new THREE.CylinderGeometry(0.17, 0.17, 0.18, 14).rotateX(Math.PI / 2), dark, M4(0, 1.55, 2.5));
  b.add(new THREE.CylinderGeometry(0.3, 0.32, 0.12, 16), steel, M4(0, 1.88, -0.4));
  b.add(new THREE.CylinderGeometry(0.31, 0.31, 0.05, 16).translate(0, 0, -0.31).rotateX(-1.9), steel, M4(0, 1.96, -0.71 + 0.31));
  b.add(new THREE.CylinderGeometry(0.02, 0.02, 1.4, 6).translate(0, 0.7, 0), steel, M4(0.5, 1.6, -0.9)); // antenna
  // tool box + spare wheel on the back
  bx(b, dark, -0.8, 1.0, -2.1, 0.8, 1.35, -1.9);
  // track guards
  for (const s of [-1, 1]) bx(b, dark, s * 1.05, 0.95, -2.0, s * 1.5, 1.02, 2.0);
  b.build(g);
  // tracks (scrolling), wheels (rotating)
  const tread = treadTex();
  const tracks: THREE.MeshLambertMaterial[] = [], wheels: THREE.Object3D[] = [];
  for (const s of [-1, 1]) {
    const shape = new THREE.Shape(); shape.absarc(1.6, 0.45, 0.45, -Math.PI / 2, Math.PI / 2, false); shape.absarc(-1.6, 0.45, 0.45, Math.PI / 2, Math.PI * 1.5, false);
    const tg = new THREE.ExtrudeGeometry(shape, { depth: 0.42, bevelEnabled: false, curveSegments: 10 }).rotateY(-Math.PI / 2);
    const uv = tg.attributes.uv as THREE.BufferAttribute, p = tg.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (Math.atan2(p.getY(i) - 0.45, p.getZ(i)) / TAU + p.getZ(i) / 7.0) * 6, p.getX(i) / 0.42); // running coordinate around the loop
    const tm = mat("tread" + s + seed, () => ({ map: tread.clone() }));
    tm.map!.needsUpdate = true; tm.map!.wrapS = tm.map!.wrapT = THREE.RepeatWrapping;
    const tr = new THREE.Mesh(tg, tm); tr.position.set(s * 1.07 + (s > 0 ? 0.42 : 0), 0, 0); tr.castShadow = true; tr.receiveShadow = true;
    g.add(tr); tracks.push(tm);
    for (let k = 0; k < 5; k++) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.12, 14).rotateZ(Math.PI / 2), col("#4b5058"));
      const hub = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.4, 0.08), col("#7a808a")); w.add(hub);
      w.position.set(s * (1.07 + 0.21) + s * 0.24, 0.42, -1.6 + k * 0.8); g.add(w); wheels.push(w);
    }
  }
  return { g, tracks, wheels };
};

export const build: SetBuilder = () => {
  const root = new THREE.Group(); root.name = "set_greece";
  const b = new Batch(), r = rng(32);
  const white = mat("grWhite", () => ({ map: plasterTex() })), blue = col("#2f62c9"), blueD = col("#244ea6"), trim = col("#ffffff");
  // ---------------- street + ground ----------------
  const cob = mat("grCobble", () => { const t = cobTex(); t.repeat.set(1, 1); return { map: t }; });
  const sg = new THREE.PlaneGeometry(7, 90).rotateX(-Math.PI / 2), suv = sg.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < suv.count; i++) suv.setXY(i, suv.getX(i) * 1.75, suv.getY(i) * 22.5);
  b.add(sg, cob, M4(0, 0, -25));
  b.add(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), col("#d8c8a8"), M4(0, -0.02, -20));
  // ---------------- houses both sides ----------------
  const house = (x0: number, x1: number, z0: number, z1: number, h: number, face: 1 | -1, seed: number) => {
    const rr = rng(seed);
    bx(b, white, x0, 0, z0, x1, h, z1, 3);
    bx(b, trim, x0 - 0.08, h, z0 - 0.08, x1 + 0.08, h + 0.35, z1 + 0.08);          // parapet lip
    const fx = face > 0 ? x1 : x0, out = face;                                          // street-facing wall at x = fx
    const n = Math.max(1, Math.floor((z1 - z0) / 2.6));
    for (let k = 0; k < n; k++) {
      const zc = z0 + ((k + 0.5) * (z1 - z0)) / n;
      if (k === Math.floor(n / 2) && rr() < 0.8) { // door with a frame and a step
        bx(b, rr() < 0.5 ? blue : col("#2e8a7a"), fx - 0.02 * out, 0.1, zc - 0.55, fx + 0.06 * out, 2.25, zc + 0.55);
        bx(b, trim, fx, 0, zc - 0.8, fx + 0.35 * out, 0.12, zc + 0.8);
      } else if (h > 3) {
        bx(b, blue, fx - 0.02 * out, 1.0, zc - 0.45, fx + 0.07 * out, 2.1, zc + 0.45);           // shutters (closed)
        bx(b, trim, fx, 0.92, zc - 0.55, fx + 0.12 * out, 0.98, zc + 0.55);
      }
      if (h > 5) bx(b, blueD, fx - 0.02 * out, 3.7, zc - 0.4, fx + 0.07 * out, 4.7, zc + 0.4);
    }
    if (rr() < 0.55) { // bougainvillea spilling over the wall
      const zc = z0 + rr() * (z1 - z0);
      flowers(b, fx + 0.35 * out, h - 0.3, zc, 0.6, 0.9, 1.4, ["#d8288a", "#e94aa0", "#b91f78"], 22, seed);
      flowers(b, fx + 0.25 * out, h - 1.4, zc + 0.5, 0.4, 0.7, 0.8, ["#d8288a", "#e94aa0"], 10, seed + 1);
    }
    if (rr() < 0.4) { // small blue dome or a chimney
      b.add(new THREE.SphereGeometry(0.9, 18, 10, 0, TAU, 0, Math.PI / 2), blue, M4((x0 + x1) / 2, h + 0.35, (z0 + z1) / 2));
    } else bx(b, white, (x0 + x1) / 2 - 0.3, h, (z0 + z1) / 2 - 0.3, (x0 + x1) / 2 + 0.3, h + 1.0, (z0 + z1) / 2 + 0.3);
    if (rr() < 0.5) { // potted plants by the door
      b.add(new THREE.CylinderGeometry(0.22, 0.16, 0.4, 10).translate(0, 0.2, 0), col("#c8653a"), M4(fx + 0.4 * out, 0, z0 + 0.6));
      flowers(b, fx + 0.4 * out, 0.62, z0 + 0.6, 0.25, 0.22, 0.25, ["#e8423c", "#ffffff"], 6, seed + 5);
    }
  };
  for (const side of [-1, 1] as const) {
    let z = 6;
    let i = 0;
    while (z > -34) {
      const w = 4 + r() * 3.5, h = [3.2, 5.6, 5.6, 7.4][Math.floor(r() * 4)], depth = 5 + r() * 2, x0 = side > 0 ? 3.3 + r() * 0.5 : -3.3 - r() * 0.5 - depth;
      house(x0, x0 + depth, z - w, z, h, side > 0 ? -1 : 1, 100 + i * 7 + (side > 0 ? 50 : 0));
      // stairs up to a terrace on some houses
      if (r() < 0.3 && h > 5) for (let k = 0; k < 8; k++) bx(b, white, side > 0 ? x0 - 0.9 : x0 + depth, k * 0.35, z - w + 0.3 + k * 0.3, side > 0 ? x0 : x0 + depth + 0.9, (k + 1) * 0.35, z - w + 0.6 + k * 0.3);
      z -= w + (r() < 0.25 ? 1.2 : 0.05); i++;
    }
  }
  // back rows climbing the hill (behind the street houses)
  for (let i = 0; i < 40; i++) {
    const x = (r() - 0.5) * 70, z = -10 - r() * 40, y = 0.5 + Math.max(0, (Math.abs(x) - 9)) * 0.25;
    if (Math.abs(x) < 9) continue;
    const w = 3 + r() * 3, h = 3 + r() * 3;
    bx(b, white, x - w / 2, y - 1, z - w / 2, x + w / 2, y + h, z + w / 2);
    if (r() < 0.3) b.add(new THREE.SphereGeometry(1.2, 16, 8, 0, TAU, 0, Math.PI / 2), blue, M4(x, y + h, z));
  }
  b.add(new THREE.SphereGeometry(1, 32, 16, 0, TAU, 0, Math.PI / 2), col("#c9b38a"), M4(-34, -2, -28, 0, [22, 10, 40]));
  b.add(new THREE.SphereGeometry(1, 32, 16, 0, TAU, 0, Math.PI / 2), col("#bfa47a"), M4(36, -2, -30, 0, [24, 12, 42]));
  // chapel at the end of the street: cube, drum, big blue dome with cross, bell arch
  bx(b, white, -4.5, 0, -42, 4.5, 6.5, -34, 3);
  b.add(new THREE.CylinderGeometry(3.2, 3.2, 1.6, 32).translate(0, 0.8, 0), white, M4(0, 6.5, -38));
  b.add(new THREE.SphereGeometry(3.3, 32, 16, 0, TAU, 0, Math.PI / 2), mat("grDome", () => ({ color: "#2457c4" })), M4(0, 8.1, -38));
  bx(b, white, -0.06, 11.4, -38.06, 0.06, 13, -37.94); bx(b, white, -0.5, 12.3, -38.06, 0.5, 12.42, -37.94);
  bx(b, white, 2.2, 6.5, -34.4, 4.4, 9.4, -33.8); bx(b, col("#9a7a4a"), 2.9, 7.3, -33.9, 3.7, 8.6, -33.7);
  b.add(new THREE.CylinderGeometry(0.28, 0.4, 0.5, 12), col("#c9a24e"), M4(3.3, 7.8, -33.75));
  bx(b, blue, -1.0, 0, -34.05, 1.0, 3.0, -33.9);
  // ---------------- tanks ----------------
  b.build(root);
  const tanks = [0, 1, 2].map((i) => { const t = makeTank(i); root.add(t.g); return t; });
  const dust = new Puffs(puffTex("dust", "rgba(235,215,180,0.9)", "rgba(210,185,150,0.5)"), 36, "#efdcc0");
  root.add(dust.group);
  // ---------------- sea beyond, sky ----------------
  const sea = new Ocean({ size: 1600, seg: 120, y: -6, center: [0, -300], fade: [100, 400],
    waves: [{ dir: 10, len: 14, amp: 0.2 }, { dir: -30, len: 7, amp: 0.1 }],
    near: "#1f6fc0", mid: "#2a86cc", far: "#7ab8e8", crest: "#5fb0e6", trough: "#155aa8", foam: "#ffffff", glint: "#ffffff",
    sunDir: dirAE(30, 55), glintK: 1.5, shin: 60, foamThr: 0.9, foamK: 0.6, foamScale: 12 });
  root.add(sea.mesh);
  root.add(skyGroup(
    skyDome(["#9cc8f0", "#7fb6ec", "#4f94e2", "#2f78d8", "#1f5fc8", "#164bb0"], [0, 3, 8, 16, 30, 60]),
    skyBody(dirAE(150, 62), 1.6, "#fffbea", 2.6, 14, "#fff4cc", 0.4),
    cloudRing(CLOUD, [[-20, 8, 220, 1], [40, 11, 260, 2], [-70, 7, 240, 3], [110, 9, 220, 4], [170, 12, 260, 5]], 700),
  ));
  const update = (f: number, t: number) => {
    sea.setTime(f / FPS);
    let n = 0;
    tanks.forEach((tk, i) => {
      const s = greeceTank(i, t);
      tk.g.position.set(...s.pos); tk.g.rotation.x = 0.012 * Math.sin(t * 7 + i);
      tk.tracks.forEach((m) => { m.map!.offset.x = -s.dist / 7.0 * 6 / 6; });
      tk.wheels.forEach((w) => { w.rotation.x = s.dist / 0.3; });
      for (let k = 0; k < 6; k++) { // dust trailing from the tracks
        const age = ((t * 2.2 + k / 6 + i * 0.37) % 1 + 1) % 1, side = k % 2 ? 1 : -1;
        dust.set(n++, [side * 1.4 + side * age * 0.8, 0.35 + age * 1.4, s.pos[2] - 2.0 - age * 2.4], 0.9 + age * 2.4, 0.55 * (1 - age), k);
      }
    });
    dust.done(n);
  };
  update(0, 0);
  return {
    root,
    marks: {
      tankman0Mark: greeceTank(0, 0).hatch, tank0: greeceTank(0, 0).pos, tank1: greeceTank(1, 0).pos, tank2: greeceTank(2, 0).pos, chapel: [0, 0, -38],
      cam32: [1.2, 3.0, 9.5], cam32Look: [0, 1.3, -9], cam32End: [1.8, 5.8, 17], cam32EndLook: [0, 1.6, -10],
    },
    update,
    env: { sky: ["#1f5fc8", "#9cc8f0"], fog: ["#a9cdf0", 40, 380] },
  };
};
void V; void noInk;
