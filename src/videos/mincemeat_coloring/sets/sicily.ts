// SICILY (shot 33): golden-morning beach. Four Higgins-style landing boats drive in from the sea and hit an almost
// empty beach, ramps dropping; one sandbagged guard post with a little sentry box and a lone guard; golden cliffs on
// both flanks, gentle surf, low warm sun over the sea (left), glitter path, long shadows.
//
// Layout: sea toward -z, sand y = sandY(z) = 0.045 z, still water y = -0.15 (shoreline z = -3.33). Boats travel +z.
//
// MARKS (names ending in "Mark" = actor feet; the rest props / camera hints):
//   guardMark  [0.85, 0.18, 4.1]  lone GUARD (sandwich), facing the sea (-z)
//   post       [6.2, 0, 4.6]      sandbag ring + sentry box
//   boat0..3   boat centres when beached (deck level, where the ALLIES stand); use sicilyBoat(i, t) for the moving
//              boat (pos = deck centre, ramp = ramp angle 0 up .. 1.35 rad down, done = beached)
//   cam33 / cam33Look        [0.6, 2.7, 8.6] -> [-0.4, 0.6, -4.8]  shot 33 start (behind the guard, boats staggered in depth)
//   cam33End / cam33EndLook  [0.6, 2.6, 8.1] -> [-0.35, 0.7, -4.6] shot 33 end (gentle push)
// ENV: golden. Sky #6b5a9a (top) -> #ffcf86 (horizon), fog #f6b989 30..340 m.
// ANIMATION (shot time t): boat i starts 30 m out and beaches at t = BEACH_T[i]; ramp drops over 0.4 s after that;
// bow wave spray while moving. Waves use film time f / 30. Pure functions.
import { THREE, Batch, V, mat, col, metal, noInk, bx, M4, ctex, rng, skyDome, skyGroup, skyBody, cloudRing, tree,
  dirAE, Ocean, Puffs, puffTex, smooth, easeOut, clamp01, lerp, FPS, TAU, V3 } from "./_exterior_kit";
import type { SetBuilder } from "../contract";

const WATER = -0.15, SLOPE = 0.045;
export const sandY = (z: number) => SLOPE * z;
export const sunDir = dirAE(-42, 9);
export const BEACH_T = [0.8, 1.0, 1.15, 1.3];
// staggered in depth so all three ALLIES boats read in the 9:16 frame (boat2 sits behind/above boat0)
const BOAT_X = [-1.4, 1.7, -2.6, 3.6], BEACH_Z = [-3.9, -5.6, -8.6, -10.0], RUN = 16;
let ocean: Ocean | null = null;
/** landing boat i at shot time t */
export const sicilyBoat = (i: number, t: number, f = 0) => {
  const tb = BEACH_T[i], u = clamp01(t / tb);
  const zz = lerp(BEACH_Z[i] - RUN, BEACH_Z[i], 1 - (1 - u) ** 1.6); // decelerates into the sand
  const wy = ocean ? ocean.height(BOAT_X[i], zz, f / FPS) : WATER;
  const ground = smooth((t - tb + 0.15) / 0.3);
  const y = lerp(wy - 0.35, WATER - 0.25, ground) + 0.62; // deck level
  return { pos: [BOAT_X[i], y, zz] as V3, ramp: 1.35 * smooth((t - tb - 0.1) / 0.4), done: t >= tb, speed: t < tb ? RUN / tb : 0 };
};

const sandTex = () => ctex("ext_goldsand", 1024, 1024, (g, r) => {
  g.fillStyle = "#e9c38a"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 16; i++) { const x = r() * 1024, y = r() * 1024, rad = 120 + r() * 220, gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, r() < 0.5 ? "rgba(255,230,190,0.3)" : "rgba(190,135,85,0.22)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
  for (let i = 0; i < 300; i++) { g.fillStyle = r() < 0.6 ? "rgba(255,245,225,0.7)" : "rgba(150,105,70,0.45)"; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 2 + r() * 4, 1.5 + r() * 3, r() * 3, 0, TAU); g.fill(); }
});
const hullTex = () => ctex("ext_lcvp", 512, 256, (g, r) => {
  g.fillStyle = "#4b5a38"; g.fillRect(0, 0, 512, 256); g.fillStyle = "#e8dcb8"; g.fillRect(0, 18, 512, 14);
  for (let i = 0; i < 10; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "40,50,35" : "170,180,150"},0.12)`; g.fillRect(r() * 512, r() * 256, 60 + r() * 120, 20 + r() * 50); }
  g.strokeStyle = "rgba(40,45,35,0.45)"; g.lineWidth = 3; for (let x = 0; x < 512; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
  g.fillStyle = "rgba(250,246,232,0.95)"; g.font = "bold 96px Arial, sans-serif"; g.textAlign = "center"; g.fillText("PA-" + (10 + Math.floor(r() * 80)), 256, 150);
});

/** Higgins-style landing craft: open box hull, bow ramp hinged at the bottom front (+z), stern cockpit. Origin = deck centre. */
const makeBoat = (i: number) => {
  const g = new THREE.Group(), b = new Batch(), L = 7.0, W = 2.9, H = 1.5;
  const hull = mat("lcvpHull" + i, () => ({ map: hullTex() })), inner = col("#6e7a58"), deck = col("#9a8a68"), steel = metal("#3e4a32", "#c8d0b0", 30);
  bx(b, hull, -W / 2, -0.7, -L / 2, -W / 2 + 0.12, H - 0.7, L / 2 - 0.3, 0); bx(b, hull, W / 2 - 0.12, -0.7, -L / 2, W / 2, H - 0.7, L / 2 - 0.3, 0);
  bx(b, hull, -W / 2, -0.7, -L / 2, W / 2, H - 0.4, -L / 2 + 0.15); // stern
  bx(b, deck, -W / 2 + 0.12, -0.05, -L / 2 + 0.15, W / 2 - 0.12, 0.0, L / 2 - 0.3);
  bx(b, inner, -W / 2 - 0.02, -0.9, -L / 2, W / 2 + 0.02, -0.7, L / 2 - 0.3);  // bottom
  bx(b, steel, -W / 2 - 0.06, H - 0.75, -L / 2, -W / 2 + 0.16, H - 0.65, L / 2 - 0.3); bx(b, steel, W / 2 - 0.16, H - 0.75, -L / 2, W / 2 + 0.06, H - 0.65, L / 2 - 0.3); // gunwales
  bx(b, steel, -0.7, H - 0.4, -L / 2 + 0.15, 0.7, H + 0.1, -L / 2 + 0.95); // coxswain station
  b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 8).translate(0, 0.45, 0), steel, M4(1.1, H - 0.7, -L / 2 + 0.6)); // gun post
  b.add(new THREE.CylinderGeometry(0.06, 0.06, 1.2, 8).rotateX(Math.PI / 2 - 0.3), col("#2e3328"), M4(1.1, H + 0.3, -L / 2 + 0.95));
  b.build(g);
  // ramp: pivot at the bow bottom
  const pivot = new THREE.Group(); pivot.position.set(0, -0.7, L / 2 - 0.3);
  const rb = new Batch();
  bx(rb, hull, -W / 2 + 0.05, 0, 0, W / 2 - 0.05, H + 0.1, 0.16);
  for (let k = 0; k < 5; k++) bx(rb, steel, -W / 2 + 0.2, 0.2 + k * 0.3, 0.16, W / 2 - 0.2, 0.25 + k * 0.3, 0.2);
  rb.build(pivot); g.add(pivot);
  g.traverse((o) => { o.castShadow = true; });
  return { g, ramp: pivot };
};

/** golden cliff: lumpy displaced blob, warm lit / cool shade by the two-tone light, flat top with scrub */
const cliff = (b: Batch, x: number, z: number, sx: number, sy: number, sz: number, seed: number) => {
  const r = rng(seed), g = new THREE.IcosahedronGeometry(1, 3), p = g.attributes.position as THREE.BufferAttribute;
  const ph = [r() * 6, r() * 6, r() * 6];
  for (let i = 0; i < p.count; i++) {
    const v = V(p.getX(i), p.getY(i), p.getZ(i)), k = 1 + 0.16 * Math.sin(v.x * 3 + ph[0]) * Math.sin(v.z * 3.4 + ph[1]) + 0.08 * Math.sin(v.y * 7 + ph[2]);
    v.multiplyScalar(k); if (v.y > 0.55) v.y = 0.55 + (v.y - 0.55) * 0.25; // mesa top
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  b.add(g, col("#d49a62"), M4(x, -0.5, z, r() * 3, [sx, sy, sz]));
  for (let k = 0; k < 6; k++) tree(b, "plant_bushLarge", x + (r() - 0.5) * sx * 1.1, z + (r() - 0.5) * sz * 1.1, 1.6 + r(), 0.55 * sy - 0.5 - 0.3, r() * 6);
};

export const build: SetBuilder = () => {
  const root = new THREE.Group(); root.name = "set_sicily";
  const b = new Batch(), r = rng(33);
  // ---------------- sand ----------------
  const sg = new THREE.PlaneGeometry(220, 90, 60, 45).rotateX(-Math.PI / 2), sp = sg.attributes.position as THREE.BufferAttribute, su = sg.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < sp.count; i++) { const x = sp.getX(i), z = sp.getZ(i) + 25; sp.setXYZ(i, x, z < -10 ? sandY(-10) - (-10 - z) * 0.12 : sandY(z) + (z > 14 ? 0.08 * (z - 14) + 0.5 * Math.sin(x * 0.1) * smooth((z - 14) / 8) : 0), z); su.setXY(i, x / 4, z / 4); }
  sg.computeVertexNormals();
  b.add(sg, mat("goldSand", () => ({ map: sandTex() })));
  // ---------------- guard post: sandbag ring, sentry box, sign post, barbed-wire stakes ----------------
  const bag = col("#c4a774"), wood = col("#8b6440"), PX = 6.2, PZ = 4.6, py = sandY(PZ);
  const bagG = new THREE.SphereGeometry(1, 12, 8);
  for (let row = 0; row < 3; row++) for (let k = 0; k < 16; k++) {
    const a = (k / 16) * TAU + row * 0.2; if (a > 1.1 && a < 2.0) continue; // gap toward the beach (+z side) for the entry
    b.add(bagG, bag, M4(PX + Math.cos(a) * 1.55, py + 0.13 + row * 0.24, PZ + Math.sin(a) * 1.55, -a, [0.3, 0.13, 0.2]));
  }
  bx(b, wood, PX - 0.6, py, PZ + 0.4, PX + 0.6, py + 2.2, PZ + 1.4); // sentry box
  b.add(new THREE.ConeGeometry(1.0, 0.6, 4).rotateY(Math.PI / 4), col("#6d4a30"), M4(PX, py + 2.5, PZ + 0.9));
  bx(b, col("#2d241c"), PX - 0.4, py + 0.1, PZ + 0.38, PX + 0.4, py + 1.9, PZ + 0.42);
  b.add(new THREE.CylinderGeometry(0.05, 0.05, 2.0, 6).translate(0, 1, 0), wood, M4(-4.0, sandY(8), 8));
  bx(b, col("#f0e6cf"), -4.5, sandY(8) + 1.5, 7.97, -3.5, sandY(8) + 1.85, 8.0); // blank sign board
  for (let k = 0; k < 9; k++) { const x = -14 + k * 3.5; bx(b, wood, x - 0.04, sandY(1.5) - 0.2, 1.46, x + 0.04, sandY(1.5) + 0.8, 1.54); }
  for (let k = 0; k < 8; k++) { const x = -14 + k * 3.5; b.add(new THREE.CylinderGeometry(0.01, 0.01, 3.5, 4).rotateZ(Math.PI / 2), col("#4a4a50"), M4(x + 1.75, sandY(1.5) + 0.5 + 0.08 * Math.sin(k), 1.5)); }
  // ---------------- cliffs on both flanks + distant headlands ----------------
  cliff(b, 30, -6, 16, 14, 22, 1); cliff(b, 44, 10, 18, 18, 20, 2); cliff(b, -34, 4, 16, 12, 18, 3); cliff(b, -50, -14, 18, 16, 20, 4);
  cliff(b, 110, -120, 50, 26, 40, 5); cliff(b, -130, -140, 60, 30, 40, 6);
  for (let k = 0; k < 8; k++) tree(b, "plant_bushLarge", -20 + r() * 40, 14 + r() * 8, 1 + r(), sandY(16) + 0.6);
  b.build(root);
  // ---------------- boats, spray ----------------
  const boats = [0, 1, 2, 3].map((i) => { const bt = makeBoat(i); root.add(bt.g); return bt; });
  const spray = new Puffs(puffTex("spray2", "rgba(255,248,235,0.95)", "rgba(255,225,190,0.5)"), 40, "#fff0dc");
  root.add(spray.group);
  // ---------------- ocean, sky ----------------
  ocean = new Ocean({
    size: 1600, seg: 260, y: WATER, center: [0, -30], fade: [40, 400],
    waves: [{ dir: 5, len: 10, amp: 0.1, peak: 2.2 }, { dir: -25, len: 6, amp: 0.06 }, { dir: 40, len: 3.5, amp: 0.035 }, { dir: -60, len: 17, amp: 0.08 }],
    near: "#2a6aa6", mid: "#4f86b8", far: "#f0b48a", crest: "#7fb0d0", trough: "#1f5590", foam: "#fff4e4", glint: "#ffd28a",
    sunDir, glintK: 3.0, shin: 30, foamThr: 0.8, foamK: 0.85, foamScale: 7, shore: { z: -3.33, width: 0.55 }, rippleK: 0.5,
  });
  root.add(ocean.mesh);
  root.add(skyGroup(
    skyDome(["#ffcf86", "#ffb97c", "#f6a07e", "#d0968a", "#7f92ae", "#4f76a4"], [0, 3, 7, 14, 26, 55]),
    skyBody(sunDir, 2.6, "#fff3d6", 3.0, 20, "#ffb060", 0.85),
    cloudRing({ lit: "#ffe0b8", mid: "#f6b39a", shade: "#b490c0" }, [[-60, 14, 300, 1], [-15, 11, 280, 2], [30, 16, 320, 3], [80, 10, 260, 4], [150, 13, 300, 5], [-120, 9, 280, 6]], 720),
  ));
  const update = (f: number, t: number) => {
    const time = f / FPS;
    ocean!.setTime(time);
    let n = 0;
    boats.forEach((bt, i) => {
      const s = sicilyBoat(i, t, f);
      bt.g.position.set(...s.pos); bt.g.rotation.set(s.done ? 0.04 : -0.05 + 0.03 * Math.sin(time * 3 + i), 0, 0.02 * Math.sin(time * 2.3 + i));
      bt.ramp.rotation.x = s.ramp;
      if (!s.done) for (let k = 0; k < 6; k++) { // bow wave
        const age = ((time * 3 + k / 6 + i * 0.29) % 1), side = k % 2 ? 1 : -1;
        spray.set(n++, [s.pos[0] + side * (1.6 + age * 1.6), WATER + 0.2 + age * 0.6, s.pos[2] + 3.2 - age * 3], 0.8 + age * 1.6, 0.7 * (1 - age), k);
      } else if (t - BEACH_T[i] < 0.8) { // the hit: a burst at the bow
        const u = (t - BEACH_T[i]) / 0.8;
        for (let k = 0; k < 4; k++) spray.set(n++, [s.pos[0] + (k - 1.5) * 0.8, WATER + 0.4 + u * 1.2, s.pos[2] + 3.4], 1.2 + u * 1.5, (1 - u) * 0.8, k);
      }
    });
    spray.done(n);
  };
  update(0, 0);
  const marks: Record<string, V3> = {
    guardMark: [0.85, sandY(4.1), 4.1], post: [PX, 0, PZ],
    cam33: [0.6, 2.7, 8.6], cam33Look: [-0.4, 0.6, -4.8], cam33End: [0.6, 2.6, 8.1], cam33EndLook: [-0.35, 0.7, -4.6],
  };
  [0, 1, 2, 3].forEach((i) => { marks["boat" + i] = sicilyBoat(i, 5).pos; });
  return { root, marks, update, env: { sky: ["#4f76a4", "#ffcf86"], fog: ["#f6b989", 30, 340] } };
};
void noInk;
