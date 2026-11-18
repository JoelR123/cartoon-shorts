// COBRA town props (SETS agent): the story-telling pieces of the square and the yard, each a builder that adds static
// geometry to a Batch and returns a per-frame update where it animates. All pure functions of the film frame f.
import * as THREE from "three";
import { Batch, T, V, boxAt, cyl, sph, lathe, torus, rod, TAU, U, pick, ptex, text, FONT, paperBase, blotch, rbox, mesh, grp } from "./_interior_kit";
import { pm, pc, pp, pg, setGlow, AO, brassM, ironM, printedM, noInk, Practicals, hash, wobble, clamp01, smooth } from "./cobra_kit";
import { woodM, wickerM, tb, wallM, trimM, flowerMound, pot, roofM } from "./cobra_build";
import { Puffs, puffTex, haloTex } from "./_exterior_kit";
import { rng, ctex, jit, tileCob, awningCob, wickerCob } from "../paint";
import { counterAt, counterOverheat, boardAt, SIGN_TEXT, basketsAt, basketsOpen } from "../props";
import { P, wordFrame as W, FPS } from "../timing";
import type { V3, LightId } from "../contract";

type R = () => number;
const gold = () => pp("gold", () => ({ color: "#f2b632", specular: "#fff4c0", shininess: 80 }), 0.5);
const additive = (hex: string, k: number, map: THREE.Texture) => new THREE.SpriteMaterial({ map, color: new THREE.Color(hex).multiplyScalar(k), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });

// ================================================================================================ cartoon cobra (prop)
const cobraGreen = () => pm("cobraSkin", () => ({ color: "#6f9d3a" }));
const cobraBelly = () => pm("cobraBelly", () => ({ color: "#e9d98a" }));
/** a limp cartoon cobra lying along pts (head at the last point): tube body, flat hood, X eyes, tongue */
export const limpCobra = (b: Batch, pts: THREE.Vector3[], r = 0.022, headUp = V(0, 1, 0)) => {
  const c = new THREE.CatmullRomCurve3(pts), g = new THREE.TubeGeometry(c, 40, r, 8, false);
  // taper the tail: scale ring radius by u
  const p = g.getAttribute("position") as THREE.BufferAttribute, n = 41, rs = 9;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), k = Math.min(1, 0.25 + u * 1.6), ctr = c.getPointAt(u);
    for (let j = 0; j < rs; j++) { const idx = i * rs + j; const v = V(p.getX(idx), p.getY(idx), p.getZ(idx)).sub(ctr).multiplyScalar(k).add(ctr); p.setXYZ(idx, v.x, v.y, v.z); }
  }
  g.computeVertexNormals();
  b.add(g, cobraGreen());
  const head = c.getPointAt(1), tan = c.getTangentAt(1).normalize(), side = new THREE.Vector3().crossVectors(tan, headUp).normalize(), up = new THREE.Vector3().crossVectors(side, tan).normalize();
  const M = new THREE.Matrix4().makeBasis(side, up, tan).setPosition(head);
  b.at(M, sph(1, 14, 10), cobraGreen(), T(0, 0, -0.01, 0, 0, 0, [r * 3.2, r * 0.9, r * 2.6])); // hood
  b.at(M, sph(1, 12, 8), cobraBelly(), T(0, -r * 0.2, 0.0, 0, 0, 0, [r * 2.2, r * 0.6, r * 1.8]));
  b.at(M, sph(1, 12, 8), cobraGreen(), T(0, r * 0.2, r * 1.6, 0, 0, 0, [r * 1.4, r * 0.95, r * 1.7])); // snout
  for (const s of [-1, 1]) for (const a of [-1, 1]) b.at(M, new THREE.BoxGeometry(r * 0.9, r * 0.18, r * 0.18), pc("#1d1a18"), T(s * r * 0.75, r * 1.05, r * 1.5, 0, 0, a * 0.8)); // X eyes
  b.at(M, new THREE.BoxGeometry(r * 0.25, r * 0.08, r * 1.8), pc("#d83a4a"), T(0, -r * 0.1, r * 3.1, 0.35)); // tongue
};

// ================================================================================================ baskets
export type Slot = { x: number; z: number; yaw: number; s: number; col: THREE.Color };
const BASKET_A: V3 = [11.9, 0, 1.0];
/** every basket position in the town, in fill order: basket A, the hustler's yard (radially from A), then the
 *  neighbours' yards south, north, east. Base positions (y = 0); the basket rim top is at y = 0.48 * s. */
export const basketSlots = (() => {
  let cache: Slot[] | null = null;
  return () => {
    if (cache) return cache;
    const r = rng(777), out: Slot[] = [];
    const mk = (x: number, z: number): Slot => ({ x: x + U(r, -0.05, 0.05), z: z + U(r, -0.05, 0.05), yaw: U(r, 0, TAU), s: U(r, 0.93, 1.06), col: new THREE.Color(jit(r, pick(r, ["#e8c48a", "#dcb070", "#f0d29c", "#d6a466"]), 0.08, 5, 0.15)) });
    out.push({ ...mk(BASKET_A[0], BASKET_A[2]), x: BASKET_A[0], z: BASKET_A[2], s: 1 });
    const grid = (x0: number, x1: number, z0: number, z1: number, step: number, ok: (x: number, z: number) => boolean, cx: number, cz: number) => {
      const l: [number, number][] = [];
      for (let x = x0; x <= x1; x += step) for (let z = z0; z <= z1; z += step) if (ok(x, z)) l.push([x, z]);
      l.sort((a, b) => Math.hypot(a[0] - cx, a[1] - cz) - Math.hypot(b[0] - cx, b[1] - cz));
      for (const [x, z] of l) out.push(mk(x, z));
    };
    const far = (x: number, z: number, px: number, pz: number, d: number) => Math.hypot(x - px, z - pz) > d;
    grid(9.25, 17.35, -3.3, 5.05, 0.56, (x, z) => !(x < 11.6 && z < -1.5) && far(x, z, 11.2, 1.6, 0.55) && far(x, z, 12.35, 1.45, 0.42) && far(x, z, 11.9, 1.0, 0.45), 11.9, 1.0);
    grid(9.1, 23.2, 6.0, 14.6, 0.58, (x, z) => Math.abs(x - 16) > 0.35 && far(x, z, 13.6, 8.0, 0.5), 13.0, 9.0);
    grid(9.1, 23.2, -10.6, -4.4, 0.58, (x, z) => far(x, z, 12.5, -4.4, 1.3) && far(x, z, 14.2, -6.4, 0.5), 13.0, -6.0);
    grid(24.0, 31.0, -10.6, 14.6, 0.58, () => true, 24, 0);
    cache = out;
    return out;
  };
})();
/** instanced baskets (bodies + lids). update(f) shows basketsAt(f) of them; lids fly off on "open the baskets" */
export const makeBaskets = (parent: THREE.Object3D) => {
  const slots = basketSlots(), N = slots.length;
  const body = lathe([[0.001, 0.0], [0.17, 0.0], [0.205, 0.04], [0.235, 0.16], [0.24, 0.26], [0.22, 0.38], [0.2, 0.44], [0.215, 0.46], [0.215, 0.48], [0.19, 0.48], [0.18, 0.44], [0.17, 0.12], [0.001, 0.12]], 18);
  { const uv = body.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 5, uv.getY(i) * 1.6); }
  const lidG = lathe([[0.001, 0.075], [0.04, 0.072], [0.05, 0.085], [0.06, 0.085], [0.07, 0.06], [0.16, 0.045], [0.225, 0.012], [0.228, 0.0], [0.19, 0.0], [0.001, 0.02]], 18);
  { const uv = lidG.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 5, uv.getY(i) * 0.6); }
  const m = pm("basketI", () => ({ color: "#ffffff", map: wickerCob() }));
  const dark = pc("#3a2414");
  const bodies = new THREE.InstancedMesh(body, m, N), lids = new THREE.InstancedMesh(lidG, m, N);
  const inner = new THREE.InstancedMesh(new THREE.CircleGeometry(0.18, 14).rotateX(-Math.PI / 2).translate(0, 0.3, 0), dark, N); // dark inside
  for (const im of [bodies, lids, inner]) { im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; parent.add(im); }
  inner.castShadow = false;
  const M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  slots.forEach((s, i) => {
    M4.compose(V(s.x, 0, s.z), q.setFromEuler(e.set(0, s.yaw, 0)), V(s.s, s.s, s.s));
    bodies.setMatrixAt(i, M4); inner.setMatrixAt(i, M4);
    bodies.setColorAt(i, s.col); lids.setColorAt(i, s.col.clone().multiplyScalar(0.95));
  });
  bodies.instanceMatrix.needsUpdate = true; inner.instanceMatrix.needsUpdate = true;
  // basket A's own lid: leaning on its side, always off (the hook / "starts with two")
  const lidA = new THREE.Mesh(lidG, wickerM("#e2b878")); lidA.position.set(BASKET_A[0] + 0.33, 0.2, BASKET_A[2] - 0.08); lidA.rotation.set(0, 0.3, 1.35); lidA.castShadow = true;
  parent.add(lidA);
  const fOpen = W(P("open the baskets"));
  return (f: number) => {
    const n = Math.min(N, basketsAt(f)), open = basketsOpen(f);
    bodies.count = n; inner.count = n; lids.count = n;
    for (let i = 0; i < n; i++) {
      const s = slots[i];
      if (i === 0) { M4.makeScale(0, 0, 0); lids.setMatrixAt(0, M4); continue; }
      const top = V(s.x, 0.465 * s.s, s.z);
      let p = top, rx = 0, rz = 0;
      if (open) {
        const a = hash(i, 3) * TAU, dd = 0.36 + 0.12 * hash(i, 5), gp = V(s.x + Math.cos(a) * dd, 0.02, s.z + Math.sin(a) * dd);
        const u = clamp01((f - fOpen - 2 - hash(i, 7) * 16) / 9);
        p = top.clone().lerp(gp, u); p.y += 0.75 * Math.sin(Math.PI * u) * (0.6 + hash(i, 9));
        rx = u * (1.1 + 2 * hash(i, 11)) * (hash(i, 13) < 0.5 ? 1 : -1); rz = u * 0.4;
        if (u >= 1) { rx = 0.25 * (hash(i, 13) < 0.5 ? 1 : -1); rz = 0.1; }
      }
      M4.compose(p, q.setFromEuler(e.set(rx, s.yaw, rz)), V(s.s, s.s, s.s));
      lids.setMatrixAt(i, M4);
    }
    lids.instanceMatrix.needsUpdate = true;
  };
};

// ================================================================================================ text textures
const signPaper = (key: string, lines: [string, string], o: { W: number; H: number; red: string; big?: number; torn?: boolean; tilt?: number }) => ptex("cobSign" + key, o.W, o.H, (g, r) => {
  const { W: w, H: h } = o;
  g.clearRect(0, 0, w, h);
  g.save();
  // deckled edge
  g.beginPath();
  const edge = (x: number, y: number) => [x + U(r, -6, 6), y + U(r, -6, 6)] as [number, number];
  g.moveTo(...edge(10, 10));
  for (let x = 10; x < w - 10; x += 40) g.lineTo(...edge(x, 10));
  for (let y = 10; y < h - 10; y += 40) g.lineTo(...edge(w - 10, y));
  for (let x = w - 10; x > 10; x -= 40) g.lineTo(...edge(x, h - 10));
  for (let y = h - 10; y > 10; y -= 40) g.lineTo(...edge(10, y));
  g.closePath(); g.clip();
  paperBase(g, w, h, r, "#f4e6c4");
  for (let i = 0; i < 8; i++) blotch(g, U(r, 0, w), U(r, 0, h), U(r, 60, 220), 1.3, "180,140,80", U(r, 0.06, 0.12));
  const edgeG = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.65);
  edgeG.addColorStop(0, "rgba(150,100,40,0)"); edgeG.addColorStop(1, "rgba(150,100,40,0.35)");
  g.fillStyle = edgeG; g.fillRect(0, 0, w, h);
  g.strokeStyle = o.red; g.lineWidth = 10; g.strokeRect(34, 34, w - 68, h - 68);
  g.lineWidth = 3; g.strokeRect(50, 50, w - 100, h - 100);
  // header ribbon
  text(g, "REWARD", w / 2, h * 0.15, h * 0.1, FONT.serif, "#3a2a1a", "center", w * 0.6, "bold");
  // big line (red, with a dark drop shadow)
  const big = o.big ?? 0.27;
  g.save(); g.translate(5, 6); text(g, lines[0], w / 2, h * 0.43, h * big, FONT.bold, "rgba(40,20,10,0.55)", "center", w * 0.86); g.restore();
  text(g, lines[0], w / 2, h * 0.43, h * big, FONT.bold, o.red, "center", w * 0.86);
  text(g, lines[1], w / 2, h * 0.67, h * 0.1, FONT.bold, "#2a1f18", "center", w * 0.84);
  // coin + dead cobra doodles
  const coin = (x: number, y: number, rad: number) => { g.fillStyle = "#e8a92a"; g.beginPath(); g.arc(x, y, rad, 0, TAU); g.fill(); g.strokeStyle = "#8a5a10"; g.lineWidth = rad * 0.12; g.stroke(); text(g, "1", x, y + 2, rad * 1.1, FONT.serif, "#8a5a10", "center", rad * 2, "bold"); };
  coin(w * 0.2, h * 0.83, h * 0.065); coin(w * 0.8, h * 0.83, h * 0.065);
  g.strokeStyle = "#4f7f2a"; g.lineWidth = h * 0.03; g.lineCap = "round"; g.beginPath(); g.moveTo(w * 0.33, h * 0.85); g.bezierCurveTo(w * 0.42, h * 0.78, w * 0.5, h * 0.9, w * 0.6, h * 0.82); g.stroke();
  g.fillStyle = "#4f7f2a"; g.beginPath(); g.ellipse(w * 0.635, h * 0.81, h * 0.04, h * 0.03, 0, 0, TAU); g.fill();
  g.strokeStyle = "#1a1a1a"; g.lineWidth = 3; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(w * 0.628 + s * 6 - 6, h * 0.8 - 6); g.lineTo(w * 0.628 + s * 6 + 6, h * 0.8 + 6); g.moveTo(w * 0.628 + s * 6 + 6, h * 0.8 - 6); g.lineTo(w * 0.628 + s * 6 - 6, h * 0.8 + 6); g.stroke(); }
  text(g, "- THE GOVERNOR", w * 0.5, h * 0.93, h * 0.045, FONT.hand, "#3a2a1a", "center", w * 0.5);
  g.restore();
});

// ================================================================================================ notice board
/** bounty notice board on the facade (centre of the face = mark board). update(f) shows boardAt(f) */
export const makeNoticeBoard = (parent: THREE.Object3D, b: Batch, c: V3) => {
  const [cx, cy, cz] = c, wood = woodM("#8a5a34", "board"), dark = woodM("#5e3a22", "boardDk");
  const BW = 1.3, BH = 1.15, back = cz - 0.05;
  b.add(tb(cx - BW / 2, cy - BH / 2, back - 0.05, cx + BW / 2, cy + BH / 2, back, 1), wood);             // board
  b.add(tb(cx - BW / 2 - 0.07, cy - BH / 2 - 0.07, back - 0.06, cx - BW / 2, cy + BH / 2 + 0.07, back + 0.05, 1), dark); // frame
  b.add(tb(cx + BW / 2, cy - BH / 2 - 0.07, back - 0.06, cx + BW / 2 + 0.07, cy + BH / 2 + 0.07, back + 0.05, 1), dark);
  b.add(tb(cx - BW / 2 - 0.07, cy - BH / 2 - 0.07, back - 0.06, cx + BW / 2 + 0.07, cy - BH / 2, back + 0.05, 1), dark);
  b.add(tb(cx - BW / 2 - 0.07, cy + BH / 2, back - 0.06, cx + BW / 2 + 0.07, cy + BH / 2 + 0.07, back + 0.05, 1), dark);
  // little tiled roof
  const rM = roofM("#b85a3a");
  b.add(new THREE.BoxGeometry(BW + 0.4, 0.04, 0.42).translate(0, 0, 0.21), rM, T(cx, cy + BH / 2 + 0.12, back - 0.06, 0, 0.35));
  for (const s of [-1, 1]) b.add(tb(cx + s * (BW / 2 + 0.12) - 0.03, cy + BH / 2, back - 0.06, cx + s * (BW / 2 + 0.12) + 0.03, cy + BH / 2 + 0.12, back + 0.3, 1), dark);
  // old notices pinned around the edges
  const r = rng(51);
  const old = ["LOST GOAT", "BREAD 2 FOR 1", "BAND TONIGHT", "MIND THE COBRAS"];
  old.forEach((s, i) => {
    const tex = ptex("cobOld" + i, 256, 320, (g, rr) => { paperBase(g, 256, 320, rr, pick(rr, ["#efe2c0", "#e6d8b8", "#f0e8d0"])); text(g, s, 128, 70, 34, FONT.bold, "#2a2a2a", "center", 220); for (let k = 0; k < 6; k++) { g.fillStyle = "rgba(40,40,40,0.35)"; g.fillRect(30, 130 + k * 26, U(rr, 120, 196), 6); } });
    const x = cx + [-0.5, 0.5, -0.48, 0.47][i], y = cy + [0.32, 0.36, -0.36, -0.33][i];
    b.add(new THREE.PlaneGeometry(0.22, 0.28), printedM("cobOld" + i, tex, 0.12), T(x, y, back + 0.004, 0, 0, U(r, -0.15, 0.15)));
  });
  // the bounty signs (own meshes so they can wobble / tear)
  const S1 = { w: 0.82, h: 0.62 }, S4 = { w: 0.98, h: 0.76 };
  const t1 = signPaper("1", SIGN_TEXT[1], { W: 1024, H: 776, red: "#c2241c" });
  const t2 = signPaper("2", SIGN_TEXT[2], { W: 1024, H: 776, red: "#c2241c", big: 0.25 });
  const t4 = signPaper("4", SIGN_TEXT[4], { W: 1024, H: 794, red: "#d0201a", big: 0.24 });
  const nailG = cyl(0.012, 0.012, 0.012, 8).rotateX(Math.PI / 2);
  const sign = (tex: THREE.Texture, s: { w: number; h: number }, key: string) => {
    const g = new THREE.Group(), pv = new THREE.Group(); // pivot at the top nail
    pv.position.set(0, s.h / 2 - 0.04, 0); g.add(pv);
    const m = mesh(new THREE.PlaneGeometry(s.w, s.h).translate(0, -(s.h / 2 - 0.04), 0), printedM("cobSignM" + key, tex, 0.2, THREE.DoubleSide));
    m.castShadow = true; pv.add(m);
    for (const [x, y] of [[0, 0], [-s.w / 2 + 0.05, -s.h + 0.12], [s.w / 2 - 0.05, -s.h + 0.12]]) pv.add(mesh(nailG, ironM(), T(x, y, 0.006)));
    parent.add(g);
    return { g, pv };
  };
  const s1 = sign(t1, S1, "1"), s2 = sign(t2, S1, "2"), s4 = sign(t4, S4, "4");
  s1.g.position.set(cx - 0.02, cy + 0.03, back + 0.01); s2.g.position.set(cx + 0.05, cy + 0.0, back + 0.02); s2.g.rotation.z = -0.06;
  s4.g.position.set(cx, cy + 0.05, back + 0.03);
  // scraps (state 3): torn corners left on the nails + flying pieces (sub-rectangles of sign 2)
  const scrapM = printedM("cobSignM2", t2, 0.2, THREE.DoubleSide);
  const mkPiece = (u0: number, v0: number, u1: number, v1: number) => {
    const g = new THREE.PlaneGeometry((u1 - u0) * S1.w, (v1 - v0) * S1.h), uv = g.getAttribute("uv") as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + uv.getX(i) * (u1 - u0), v0 + uv.getY(i) * (v1 - v0));
    const m = mesh(g, scrapM); parent.add(m); return { m, u: (u0 + u1) / 2 - 0.5, v: (v0 + v1) / 2 - 0.5 };
  };
  const scraps = [mkPiece(0.42, 0.86, 0.58, 1.0), mkPiece(0.0, 0.0, 0.16, 0.18), mkPiece(0.84, 0.0, 1.0, 0.16)];
  const pieces: { m: THREE.Mesh; u: number; v: number }[] = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) pieces.push(mkPiece(i * 0.25, j * 0.33, (i + 1) * 0.25, (j + 1) * 0.33));
  return (f: number) => {
    const { sign: st, nailT } = boardAt(f);
    const wob = (sg: typeof s1, t: number) => { sg.pv.rotation.z = wobble(t, 0.13, 13, 3.6); sg.pv.rotation.x = -wobble(t - 0.03, 0.05, 9, 4); };
    s1.g.visible = st === 1 || st === 2; s2.g.visible = st === 2; s4.g.visible = st === 4;
    if (st === 1) wob(s1, nailT); else s1.pv.rotation.set(0, 0, 0);
    if (st === 2) wob(s2, nailT);
    if (st === 4) wob(s4, nailT);
    for (const s of scraps) { s.m.visible = st === 3 || st === 4; s.m.position.set(cx + 0.05 + s.u * S1.w, cy + s.v * S1.h, back + 0.025); s.m.rotation.set(0, 0, 0.3 * s.u); }
    // flying pieces: burst from the board when ripped, flutter down, then lie on the cobbles
    const tt = st === 3 || st === 4 ? (st === 3 ? nailT : 99) : -1;
    pieces.forEach((p, i) => {
      if (tt < 0) { p.m.visible = false; return; }
      p.m.visible = true;
      const vx = (p.u * 2.4 + (hash(i, 1) - 0.5) * 1.6), vz = 0.9 + hash(i, 2) * 1.4, vy = 1.0 + hash(i, 3) * 1.4;
      const fallT = Math.min(tt, 2.4), drag = 1 - Math.exp(-fallT * 1.6);
      let x = cx + p.u * S1.w + vx * drag * 0.62, z = back + 0.05 + vz * drag * 0.62, y = cy + p.v * S1.h + vy * drag * 0.5 - 0.9 * fallT * fallT * 0.5 + Math.sin(fallT * 6 + i) * 0.04;
      const ground = 0.012 + i * 0.0015;
      if (y <= ground) y = ground;
      const landed = y <= ground;
      p.m.position.set(x, y, z);
      if (landed) p.m.rotation.set(-Math.PI / 2, 0, hash(i, 4) * 6); else p.m.rotation.set(Math.sin(fallT * 7 + i) * 1.2 - 0.3 * fallT, fallT * (hash(i, 5) - 0.5) * 6, Math.sin(fallT * 5 + i * 2) * 0.8);
      x += 0; z += 0;
    });
  };
};

// ================================================================================================ flip counter
const digitAtlas = () => ptex("cobDigits", 1408, 256, (g) => {
  for (let i = 0; i < 11; i++) {
    const x = i * 128;
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, "#2a2a30"); gr.addColorStop(0.49, "#202026"); gr.addColorStop(0.51, "#18181c"); gr.addColorStop(1, "#24242a");
    g.fillStyle = gr; g.fillRect(x + 2, 2, 124, 252);
    g.fillStyle = "rgba(255,255,255,0.07)"; g.fillRect(x + 6, 6, 116, 14);
    if (i < 10) text(g, String(i), x + 64, 136, 230, FONT.bold, "#fbefd2", "center", 120);
    g.fillStyle = "#0a0a0c"; g.fillRect(x, 126, 128, 5);
    g.fillStyle = "rgba(255,255,255,0.12)"; g.fillRect(x, 131, 128, 2);
  }
});
const counterFace = () => ptex("cobCounterFace", 768, 1024, (g, r) => {
  const w = 768, h = 1024;
  const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, "#1f5a5e"); bg.addColorStop(1, "#174448"); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 12; i++) blotch(g, U(r, 0, w), U(r, 0, h), U(r, 60, 200), 1.2, r() < 0.5 ? "255,255,255" : "0,0,0", 0.05);
  g.fillStyle = "#f3e2b4"; g.beginPath(); g.roundRect(36, 40, w - 72, 300, 24); g.fill();
  g.strokeStyle = "#c2241c"; g.lineWidth = 10; g.beginPath(); g.roundRect(52, 56, w - 104, 268, 18); g.stroke();
  text(g, "COBRAS", w / 2, 140, 132, FONT.bold, "#c2241c", "center", w - 150);
  text(g, "PAID FOR", w / 2, 262, 92, FONT.bold, "#2a1f18", "center", w - 170);
  g.fillStyle = "#0e2a2c"; g.beginPath(); g.roundRect(30, 384, w - 60, 400, 20); g.fill(); // digit well
  text(g, "BY ORDER OF THE GOVERNOR", w / 2, 900, 38, FONT.bold, "#f3e2b4", "center", w - 120);
  for (const [x, y] of [[24, 24], [w - 24, 24], [24, h - 24], [w - 24, h - 24], [w / 2, h - 24]]) { g.fillStyle = "#c79a3a"; g.beginPath(); g.arc(x, y, 12, 0, TAU); g.fill(); g.fillStyle = "rgba(255,255,255,0.5)"; g.beginPath(); g.arc(x - 3, y - 3, 4, 0, TAU); g.fill(); }
});
/** the big "COBRAS PAID FOR" flip counter, face centre at c (facing +z). update(f) flips to counterAt(f) */
export const makeCounter = (parent: THREE.Object3D, c: V3) => {
  const g = grp("counter", c[0], c[1], c[2]); parent.add(g);
  const BW = 0.98, BH = 1.5;
  const frame = woodM("#6e4026", "counter"), b = new Batch();
  b.add(tb(-BW / 2 - 0.08, -BH / 2 - 0.08, -0.3, BW / 2 + 0.08, BH / 2 + 0.08, -0.02, 1), frame);
  b.add(rbox(BW + 0.24, 0.12, 0.34, 0.04), brassM(), T(0, BH / 2 + 0.1, -0.12));
  b.add(rbox(BW + 0.2, 0.08, 0.3, 0.03), brassM(), T(0, -BH / 2 - 0.08, -0.12));
  for (const s of [-1, 1]) b.add(tb(s * (BW / 2 + 0.02) - 0.05, -0.9, -0.42, s * (BW / 2 + 0.02) + 0.05, -0.7, -0.02, 1), ironM()); // brackets
  b.add(new THREE.PlaneGeometry(BW, BH), printedM("cobCounterFace", counterFace(), 0.18), T(0, 0, -0.015));
  b.build(g);
  // digits: 4 flip units in the well (face uv: well y 384..784 of 1024 -> local y)
  const atlas = digitAtlas(), dm = printedM("cobDigits", atlas, 0.35, THREE.DoubleSide);
  const DW = 0.17, DH = 0.36, GAP = 0.02, yC = BH / 2 - ((384 + 784) / 2 / 1024) * BH;
  const units = [0, 1, 2, 3].map((k) => {
    const x = (k - 1.5) * (DW + GAP);
    const half = (top: boolean) => { const geo = new THREE.PlaneGeometry(DW, DH / 2).translate(0, top ? DH / 4 : -DH / 4, 0); const m = mesh(geo, dm); m.castShadow = false; return m; };
    const top = half(true), bot = half(false), flapT = half(true), flapB = half(false);
    const u = grp("unit" + k, x, yC, 0.005); u.add(top, bot, flapT, flapB); g.add(u);
    return { top, bot, flapT, flapB };
  });
  const setUV = (m: THREE.Mesh, d: number, top: boolean) => {
    const uv = m.geometry.getAttribute("uv") as THREE.BufferAttribute, u0 = (d < 0 ? 10 : d) / 11, u1 = u0 + 1 / 11;
    // PlaneGeometry uv order: (0,1) (1,1) (0,0) (1,0)
    const v0 = top ? 0.5 : 0, v1 = top ? 1 : 0.5;
    uv.setXY(0, u0, v1); uv.setXY(1, u1, v1); uv.setXY(2, u0, v0); uv.setXY(3, u1, v0); uv.needsUpdate = true;
  };
  const digits = (n: number) => { const s = String(Math.max(0, Math.min(9999, Math.round(n)))); return [0, 1, 2, 3].map((k) => { const i = k - (4 - s.length); return i < 0 ? -1 : Number(s[i]); }); };
  const steam = new Puffs(puffTex("cobSteam", "rgba(255,255,255,0.9)", "rgba(230,230,235,0.45)"), 14, "#f4f2ee"); g.add(steam.group);
  const sparks = new Puffs(haloTex(), 18, "#ffb040", true); g.add(sparks.group);
  for (let i = 0; i < 18; i++) (sparks.group.children[i] as THREE.Sprite).material.color.set("#ffa030").multiplyScalar(5);
  const D = 4; // flip frames
  return (f: number) => {
    const now = digits(counterAt(f));
    // per digit: find the most recent change within the last D frames
    units.forEach((un, k) => {
      let fc = -1, prev = now[k];
      for (let j = 0; j < D; j++) { const a = digits(counterAt(f - j))[k], b2 = digits(counterAt(f - j - 1))[k]; if (a !== b2) { fc = f - j; prev = b2; break; } }
      const cur = now[k];
      if (fc < 0) { setUV(un.top, cur, true); setUV(un.bot, cur, false); un.flapT.visible = un.flapB.visible = false; return; }
      const u = (f - fc + 0.5) / D;
      setUV(un.top, cur, true); setUV(un.bot, prev, false);
      if (u < 0.5) { un.flapT.visible = true; un.flapB.visible = false; setUV(un.flapT, prev, true); un.flapT.rotation.x = (u / 0.5) * (Math.PI / 2); }
      else { un.flapB.visible = true; un.flapT.visible = false; setUV(un.flapB, cur, false); un.flapB.rotation.x = -(1 - (u - 0.5) / 0.5) * (Math.PI / 2); }
    });
    const oh = counterOverheat(f);
    g.position.set(c[0] + (oh > 0 ? (hash(f, 1) - 0.5) * 0.03 * oh : 0), c[1] + (oh > 0 ? (hash(f, 2) - 0.5) * 0.02 * oh : 0), c[2]);
    g.rotation.z = oh > 0 ? (hash(f, 3) - 0.5) * 0.02 * oh : 0;
    let ns = 0, nk = 0;
    if (oh > 0) {
      const time = f / FPS;
      for (let i = 0; i < 14; i++) { const age = (time * 0.9 + i / 14) % 1; steam.set(ns++, [(hash(i, 4) - 0.5) * BW + Math.sin(age * 5 + i) * 0.1, BH / 2 + 0.1 + age * 1.6, 0.05 + age * 0.3], 0.35 + age * 1.2, oh * 0.75 * (1 - age) * Math.min(1, age * 6), i); }
      for (let i = 0; i < 18; i++) { const age = (time * 2.2 + hash(i, 6)) % 1, a = hash(i, 8) * TAU, sp = 0.6 + hash(i, 9); sparks.set(nk++, [Math.cos(a) * sp * age * 0.8 + (hash(i, 10) - 0.5) * 0.9, yC + Math.sin(a) * sp * age * 0.6 - age * age * 0.6, 0.15 + age * 0.4], 0.07 + 0.05 * (1 - age), oh * (1 - age), 0); }
    }
    steam.done(ns); sparks.done(nk);
  };
};

// ================================================================================================ bounty desk
const ledgerTex = () => ptex("cobLedger", 1024, 700, (g, r) => {
  paperBase(g, 1024, 700, r, "#f1e6c8");
  g.fillStyle = "rgba(120,90,50,0.25)"; g.fillRect(506, 0, 12, 700);
  for (const ox of [0, 520]) {
    text(g, ox ? "GOLD PAID" : "COBRAS", ox + 250, 60, 50, FONT.serif, "#6a1a12", "center", 420, "bold");
    g.strokeStyle = "rgba(60,90,160,0.35)"; g.lineWidth = 2;
    for (let y = 110; y < 680; y += 44) { g.beginPath(); g.moveTo(ox + 30, y); g.lineTo(ox + 480, y); g.stroke(); }
    g.strokeStyle = "#2a2a4a"; g.lineWidth = 5; g.lineCap = "round";
    for (let row = 0; row < 11; row++) { // tally marks
      let x = ox + 50;
      const groups = 1 + Math.floor(r() * 4);
      for (let k = 0; k < groups; k++) {
        for (let j = 0; j < 4; j++) { g.beginPath(); g.moveTo(x + j * 14, 120 + row * 44 + 6); g.lineTo(x + j * 14 + 2, 120 + row * 44 + 34); g.stroke(); }
        g.beginPath(); g.moveTo(x - 6, 120 + row * 44 + 30); g.lineTo(x + 52, 120 + row * 44 + 10); g.stroke();
        x += 80;
      }
    }
  }
});
const deskBanner = () => ptex("cobDeskBanner", 1024, 384, (g, r) => {
  g.fillStyle = "#a8261e"; g.fillRect(0, 0, 1024, 384);
  for (let i = 0; i < 10; i++) blotch(g, U(r, 0, 1024), U(r, 0, 384), U(r, 60, 200), 1.4, r() < 0.5 ? "255,200,180" : "60,0,0", 0.08);
  g.fillStyle = "#e8b440"; g.fillRect(0, 18, 1024, 14); g.fillRect(0, 330, 1024, 14);
  for (let x = 10; x < 1024; x += 30) { g.fillStyle = "#e8b440"; g.beginPath(); g.moveTo(x, 344); g.lineTo(x + 15, 384); g.lineTo(x + 30, 344); g.fill(); }
  text(g, "COBRA BOUNTY", 512, 120, 120, FONT.bold, "#fbe9bf", "center", 940);
  text(g, "PAID HERE", 512, 250, 84, FONT.bold, "#e8b440", "center", 700);
});
/** payout desk with its surface top at y = top, centred at (x, z); coins, ledger, bucket of limp cobras, cash box.
 *  Returns update(f): the "paying" coin slaps down at P("paying"). */
export const makeDesk = (parent: THREE.Object3D, b: Batch, ao: AO, x: number, top: number, z: number) => {
  const wood = woodM("#8a5432", "desk"), dk = woodM("#5a321e", "deskDk"), r = rng(9);
  const W2 = 0.85, D2 = 0.42;
  b.add(tb(x - W2, top - 0.06, z - D2, x + W2, top, z + D2, 1), wood);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(tb(x + sx * (W2 - 0.08) - 0.05, 0, z + sz * (D2 - 0.08) - 0.05, x + sx * (W2 - 0.08) + 0.05, top - 0.06, z + sz * (D2 - 0.08) + 0.05, 1), dk);
  b.add(tb(x - W2 + 0.04, top - 0.2, z - D2 + 0.05, x + W2 - 0.04, top - 0.06, z + D2 - 0.05, 1), dk);
  // front cloth banner (hangs over the front edge)
  b.add(new THREE.PlaneGeometry(1.6, 0.6), printedM("cobDeskBanner", deskBanner(), 0.15), T(x, top - 0.32, z + D2 + 0.012));
  b.add(tb(x - 0.82, top - 0.02, z + D2 - 0.02, x + 0.82, top + 0.003, z + D2 + 0.012, 1), pc("#a8261e"));
  ao.blob(x, z, 1.1, 0.65);
  // ledger (open), quill + inkpot
  const lg = new THREE.Group(); lg.position.set(x + 0.45, top, z - 0.04); lg.rotation.y = -0.12; parent.add(lg);
  for (const s of [-1, 1]) lg.add(mesh(new THREE.BoxGeometry(0.25, 0.018, 0.34).translate(s * 0.125, 0.009, 0), pc("#5a2a1a"), T(0, 0, 0, 0, 0, s * -0.03)));
  lg.add(mesh(new THREE.PlaneGeometry(0.48, 0.33).rotateX(-Math.PI / 2), printedM("cobLedger", ledgerTex(), 0.2), T(0, 0.03, 0)));
  b.add(cyl(0.035, 0.04, 0.06, 12), pp("ink", () => ({ color: "#1c2a4a", specular: "#ffffff", shininess: 90 })), T(x + 0.74, top, z - 0.22));
  b.add(rod(V(x + 0.74, top + 0.05, z - 0.22), V(x + 0.62, top + 0.3, z - 0.12), 0.004), pc("#f4f0e6"));
  b.add(sph(1, 8, 6), pc("#f4f0e6"), T(x + 0.66, top + 0.22, z - 0.15, 0, 0.6, 0.5, [0.012, 0.09, 0.03]));
  // coin stacks
  const coinG = cyl(0.026, 0.026, 0.0055, 20);
  const stacks: [number, number, number][] = [[0.13, 0.04, 9], [0.19, -0.06, 14], [0.2, 0.09, 5], [0.27, 0.0, 11], [0.08, -0.12, 7], [0.29, 0.12, 3]];
  for (const [sx, sz, n] of stacks) for (let i = 0; i < n; i++) b.add(coinG, gold(), T(x + sx + U(r, -0.003, 0.003), top + i * 0.0058, z + sz + U(r, -0.003, 0.003)));
  for (let i = 0; i < 8; i++) b.add(coinG, gold(), T(x + U(r, 0.05, 0.36), top + 0.001, z + U(r, -0.16, 0.2), 0, U(r, -0.1, 0.1), U(r, -0.1, 0.1)));
  // cash box with a heap of coins
  const bx2 = x - 0.58, bz2 = z - 0.12;
  b.add(tb(bx2 - 0.16, top, bz2 - 0.11, bx2 + 0.16, top + 0.13, bz2 + 0.11, 1), woodM("#6e3a20", "cash"));
  b.add(tb(bx2 - 0.165, top + 0.02, bz2 - 0.115, bx2 + 0.165, top + 0.04, bz2 + 0.115, 1), brassM());
  b.add(tb(bx2 - 0.16, top + 0.13, bz2 - 0.13, bx2 + 0.16, top + 0.35, bz2 - 0.1, 1), woodM("#6e3a20", "cash"));
  for (let i = 0; i < 30; i++) b.add(coinG, gold(), T(bx2 + U(r, -0.13, 0.13), top + 0.12 + U(r, 0, 0.04) * (1 - Math.abs(U(r, -1, 1))), bz2 + U(r, -0.09, 0.09), 0, U(r, -0.5, 0.5), U(r, -0.5, 0.5)));
  // bucket of limp cobras
  const kx = x - 0.24, kz = z - 0.14;
  b.add(lathe([[0.001, 0], [0.12, 0], [0.145, 0.24], [0.15, 0.25], [0.138, 0.25], [0.11, 0.02], [0.001, 0.02]], 20), woodM("#9a6a40", "bucket"), T(kx, top, kz));
  for (const y of [0.05, 0.19]) b.add(torus(0.125 + y * 0.1, 0.006, 6, 24).rotateX(Math.PI / 2), ironM(), T(kx, top + y, kz));
  b.add(torus(0.15, 0.005, 6, 24, Math.PI).rotateX(0.4), ironM(), T(kx, top + 0.25, kz));
  const P3 = (a: number, b3: number, c: number) => V(kx + a, top + b3, kz + c);
  limpCobra(b, [P3(0.0, 0.08, 0.0), P3(0.06, 0.22, 0.04), P3(0.15, 0.26, 0.09), P3(0.2, 0.15, 0.13), P3(0.22, 0.02, 0.18), P3(0.27, 0.01, 0.26)], 0.02);
  limpCobra(b, [P3(-0.03, 0.1, 0.0), P3(-0.08, 0.24, -0.02), P3(-0.16, 0.24, 0.02), P3(-0.2, 0.12, 0.08), P3(-0.21, 0.04, 0.15)], 0.019, V(0, 1, 0.3));
  limpCobra(b, [P3(0.02, 0.1, -0.03), P3(0.01, 0.26, -0.06), P3(0.02, 0.33, -0.12), P3(0.0, 0.3, -0.2)], 0.018, V(0.3, 1, 0));
  // desk bell + a stool for the clerk
  b.add(lathe([[0.001, 0.07], [0.03, 0.066], [0.05, 0.03], [0.055, 0.005], [0.06, 0.0]], 18), brassM(), T(x + 0.66, top, z + 0.22));
  b.add(sph(0.01), brassM(), T(x + 0.66, top + 0.075, z + 0.22));
  b.add(cyl(0.2, 0.2, 0.05, 16), wood, T(x + 0.15, 0.6, z - 1.1)); for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU; b.add(rod(V(x + 0.15 + Math.cos(a) * 0.15, 0, z - 1.1 + Math.sin(a) * 0.15), V(x + 0.15 + Math.cos(a) * 0.1, 0.6, z - 1.1 + Math.sin(a) * 0.1), 0.02), dk); }
  // the paying coin
  const coin = mesh(coinG, gold()); parent.add(coin);
  const fPay = W(P("paying"));
  return (f: number) => {
    const t = (f - fPay) / FPS;
    coin.visible = f >= fPay - 6;
    if (!coin.visible) return;
    if (t < 0) { const u = (f - (fPay - 6)) / 6; coin.position.set(x + 0.01, top + 0.32 * (1 - u * u) + 0.003, z + 0.02); coin.rotation.set(1.2 * (1 - u), u * 3, 0); }
    else { coin.position.set(x + 0.01, top + 0.003 + Math.max(0, 0.025 * Math.sin(t * 22) * Math.exp(-t * 9)), z + 0.02); coin.rotation.set(wobble(t, 0.35, 26, 5), t * 2, wobble(t + 0.02, 0.25, 24, 5)); }
  };
};

// ================================================================================================ lanterns & lamps
/** hanging lantern (iron cage, warm glass) at bulb position p; returns the glass + bulb materials */
export const lantern = (b: Batch, parent: THREE.Object3D, p: V3, key: string, s = 1) => {
  const glassM = pg("lanternGlass" + key, "#ffcf7a", 0.3, { transparent: false });
  const bulbM = pg("lanternBulb" + key, "#fff0c0", 0.4);
  const iron = ironM(), [x, y, z] = p;
  b.add(cyl(0.11 * s, 0.13 * s, 0.03 * s, 8), iron, T(x, y - 0.17 * s, z));
  b.add(new THREE.ConeGeometry(0.15 * s, 0.13 * s, 8).translate(0, 0.065 * s, 0), iron, T(x, y + 0.14 * s, z));
  b.add(torus(0.035 * s, 0.008 * s, 6, 12), iron, T(x, y + 0.3 * s, z));
  for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU + Math.PI / 4; b.add(cyl(0.008 * s, 0.008 * s, 0.31 * s, 5), iron, T(x + Math.cos(a) * 0.105 * s, y - 0.16 * s, z + Math.sin(a) * 0.105 * s)); }
  const gl = new THREE.Mesh(cyl(0.095 * s, 0.1 * s, 0.29 * s, 8, true), glassM); gl.position.set(x, y - 0.155 * s, z); parent.add(noInk(gl));
  const bl = new THREE.Mesh(sph(0.045 * s, 10, 8), bulbM); bl.position.set(x, y - 0.03 * s, z); parent.add(noInk(bl));
  const halo = new THREE.Sprite(additive("#ffb760", 1, haloTex())); halo.position.set(x, y - 0.03 * s, z); halo.scale.setScalar(0.9 * s); halo.renderOrder = 3; parent.add(noInk(halo));
  return { glassM, bulbM, halo };
};
export type Lamp = ReturnType<typeof lantern>;
/** connect a lantern to a practical light: glass + bulb + halo follow the light's on/off */
export const lampPractical = (pr: Practicals, parent: THREE.Object3D, l: Lamp, pos: V3, on: Partial<Record<LightId, number>>, dist = 9) => {
  const p = pr.add(parent, [pos[0], pos[1] - 0.05, pos[2]], "#ffb45a", on, { dist, glows: [[l.glassM, 2.6], [l.bulbM, 6]] });
  return p;
};
/** iron lamp post with a lantern head, base at (x, z), head bulb at height h */
export const lampPost = (b: Batch, parent: THREE.Object3D, x: number, z: number, h: number, key: string) => {
  const iron = ironM();
  b.add(cyl(0.12, 0.16, 0.3, 10), iron, T(x, 0, z));
  b.add(cyl(0.05, 0.07, h - 0.3, 10), iron, T(x, 0.3, z));
  b.add(torus(0.08, 0.015, 6, 12).rotateX(Math.PI / 2), iron, T(x, 1.0, z));
  return lantern(b, parent, [x, h + 0.2, z], key, 1.25);
};

// ================================================================================================ string lights
/** catenary of bulbs from a to b (sag), bulbs every `step`; returns the bulb material */
export const stringLights = (b: Batch, parent: THREE.Object3D, a: V3, c: V3, sag: number, step: number, key: string) => {
  const L = Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]), n = Math.max(2, Math.round(L / step));
  const pt = (u: number) => V(a[0] + (c[0] - a[0]) * u, a[1] + (c[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (c[2] - a[2]) * u);
  for (let i = 0; i < 24; i++) b.add(rod(pt(i / 24), pt((i + 1) / 24), 0.006, 4), pc("#2a2420"));
  const cols = ["#fff0c0", "#ffd890", "#ffc0a0", "#fff6d8"];
  const mats = cols.map((cc, k) => pg("strBulb" + key + k, cc, 0.5));
  const geo = sph(0.045, 8, 6).scale(1, 1.25, 1);
  for (let i = 1; i < n; i++) { const p = pt(i / n); const m = new THREE.Mesh(geo, mats[i % 4]); m.position.set(p.x, p.y - 0.06, p.z); parent.add(noInk(m)); b.add(cyl(0.012, 0.012, 0.04, 6), pc("#2a2420"), T(p.x, p.y - 0.04, p.z)); }
  return { mats, mid: pt(0.5) };
};

// ================================================================================================ vegetation
/** palm tree (curved ringed trunk, drooping fronds, coconuts); own materials so it shares the Cobra lighting */
export const palm = (b: Batch, x: number, z: number, h: number, lean = 0, seed = 3) => {
  const r = rng(seed * 17 + 5);
  const bark = pm("palmBark", () => ({ map: ctex("cobPalmBark", 256, 256, (g) => { g.fillStyle = "#a07a52"; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 32) { g.fillStyle = "rgba(90,60,35,0.5)"; g.fillRect(0, y + 22, 256, 10); g.fillStyle = "rgba(255,235,200,0.2)"; g.fillRect(0, y, 256, 6); } }) }));
  const frond = pm("palmFrond", () => ({ side: THREE.DoubleSide, alphaTest: 0.5, map: ctex("cobFrond", 128, 512, (g) => {
    g.clearRect(0, 0, 128, 512); g.lineCap = "round";
    for (let y = 10; y < 500; y += 11) { const w = 60 * Math.sin(Math.PI * Math.min(1, y / 520 + 0.05)); for (const s of [-1, 1]) { g.lineWidth = 9; g.strokeStyle = y % 22 ? "#58a83c" : "#469436"; g.beginPath(); g.moveTo(64, y); g.lineTo(64 + s * w, y + 24); g.stroke(); } }
    g.strokeStyle = "#8a9a3a"; g.lineWidth = 7; g.beginPath(); g.moveTo(64, 0); g.lineTo(64, 512); g.stroke();
  }) }));
  const segs = 10, bend = h * 0.22;
  const pt = (u: number) => V(x + Math.sin(lean) * bend * u * u, h * u, z + Math.cos(lean) * bend * u * u);
  let top = V(x, 0, z);
  for (let i = 0; i < segs; i++) {
    const a = pt(i / segs), c = pt((i + 1) / segs), len = a.distanceTo(c), rad = 0.2 - 0.07 * (i / segs);
    const g = new THREE.CylinderGeometry(rad * 0.9, rad * 1.1, len * 1.04, 10, 1).translate(0, len / 2, 0);
    b.add(g, bark, new THREE.Matrix4().compose(a, new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), c.clone().sub(a).normalize()), V(1, 1, 1)));
    top = c;
  }
  const nF = 10;
  for (let k = 0; k < nF; k++) {
    const az = (k / nF) * TAU + r() * 0.4, L = h * (0.4 + r() * 0.12), up = 0.3 + r() * 0.35;
    const pos: number[] = [], uv: number[] = [], idx: number[] = [], S = 8, Wd = L * 0.3;
    const dir = V(Math.cos(az), 0, Math.sin(az)), side = V(-dir.z, 0, dir.x);
    for (let i = 0; i <= S; i++) {
      const u = i / S, y = up * L * u - 0.85 * L * u * u;
      const cc = top.clone().addScaledVector(dir, L * u).add(V(0, y, 0)), w = Wd * Math.sin(Math.PI * Math.min(1, u * 1.15 + 0.08)) * 0.5;
      for (const s of [-1, 1]) { const p = cc.clone().addScaledVector(side, s * w).add(V(0, -w * 0.35, 0)); pos.push(p.x, p.y, p.z); uv.push(s < 0 ? 0 : 1, u); }
      if (i < S) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    b.add(g, frond);
  }
  for (let k = 0; k < 4; k++) b.add(sph(0.13, 10, 8), pc("#6b4a2a"), T(top.x + Math.cos(k * 1.7) * 0.2, top.y - 0.22, top.z + Math.sin(k * 1.7) * 0.2));
  return top;
};
/** round-canopy tree: trunk + clustered lobes (olive / blossom / orange tree) */
export const lobeTree = (b: Batch, x: number, z: number, h: number, kind: "olive" | "blossom" | "orange" | "fig", seed: number) => {
  const r = rng(seed * 13 + 1);
  const cols = kind === "olive" ? ["#8a9a5a", "#7a8c4e", "#9aaa6a"] : kind === "blossom" ? ["#f7b8cc", "#f29ab8", "#fbd0dc", "#ffffff"] : kind === "orange" ? ["#3f7f34", "#4a8f3a", "#367230"] : ["#4f8a3a", "#5a9a42"];
  const trunk = pm("treeBark", () => ({ color: "#7a5236" }));
  const tr = h * 0.42;
  b.add(cyl(0.07 * h / 3, 0.12 * h / 3, tr, 8), trunk, T(x, 0, z, 0, 0, 0.06));
  for (let k = 0; k < 3; k++) { const a = r() * TAU; b.add(rod(V(x, tr * 0.8, z), V(x + Math.cos(a) * h * 0.18, tr * 1.15, z + Math.sin(a) * h * 0.18), 0.035 * h / 3, 6), trunk); }
  const n = 9 + Math.round(h * 2);
  for (let i = 0; i < n; i++) {
    const a = r() * TAU, d = Math.sqrt(r()) * h * 0.3, y = tr + h * 0.12 + r() * h * 0.38, s = h * (0.13 + r() * 0.1);
    b.add(sph(1, 12, 9), pc(pick(r, cols)), T(x + Math.cos(a) * d, y, z + Math.sin(a) * d, 0, 0, 0, [s, s * 0.85, s]));
  }
  if (kind === "orange") for (let i = 0; i < 14; i++) { const a = r() * TAU, d = h * (0.22 + r() * 0.14); b.add(sph(0.06, 8, 6), pc("#f39a22"), T(x + Math.cos(a) * d, tr + h * 0.15 + r() * h * 0.35, z + Math.sin(a) * d)); }
};
/** cypress: tall flame of lobes */
export const cypress = (b: Batch, x: number, z: number, h: number, seed = 1) => {
  const r = rng(seed * 31 + 7), a = pc("#2f6a3c"), c2 = pc("#3a7a43");
  b.add(cyl(0.08, 0.12, h * 0.2, 6), pc("#6b4a32"), T(x, 0, z));
  for (let i = 0; i < 7; i++) { const u = i / 6, rad = h * (0.13 * Math.sin(Math.PI * (0.15 + 0.85 * (1 - u))) ** 0.9 + 0.02); b.add(sph(1, 12, 9), i % 2 ? a : c2, T(x + (r() - 0.5) * 0.12, h * (0.18 + 0.74 * u), z + (r() - 0.5) * 0.12, r() * 6, 0, 0, [rad, h * 0.11, rad])); }
};

// ================================================================================================ petals
/** drifting spring petals in a box around a moving centre (golden shots) */
export const makePetals = (parent: THREE.Object3D, n = 320) => {
  const tex = ctex("cobPetal", 64, 64, (g) => { g.clearRect(0, 0, 64, 64); g.fillStyle = "#ffd0e0"; g.beginPath(); g.ellipse(32, 32, 26, 15, 0.4, 0, TAU); g.fill(); g.fillStyle = "#ff9fc0"; g.beginPath(); g.ellipse(40, 36, 12, 7, 0.4, 0, TAU); g.fill(); });
  const m = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, depthWrite: true });
  m.color.set("#ffffff").multiplyScalar(1.05);
  const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.05, 0.05), m, n); im.frustumCulled = false; parent.add(noInk(im));
  const M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), BX = 9, BY = 5, BZ = 9;
  return (f: number, on: boolean, ctr: THREE.Vector3) => {
    im.visible = on; if (!on) return;
    const t = f / FPS;
    for (let i = 0; i < n; i++) {
      const fx = hash(i, 1), fy = hash(i, 2), fz = hash(i, 3), sp = 0.25 + 0.25 * hash(i, 4);
      const yy = ((fy * BY - t * sp) % BY + BY) % BY, xx = ((fx * BX + t * 0.35 + Math.sin(t * 1.3 + i) * 0.2) % BX + BX) % BX, zz = ((fz * BZ + t * 0.12) % BZ + BZ) % BZ;
      const p = V(Math.floor(ctr.x / BX) * BX + xx, yy, Math.floor(ctr.z / BZ) * BZ + zz);
      if (p.x < ctr.x - BX / 2) p.x += BX; if (p.z < ctr.z - BZ / 2) p.z += BZ;
      M4.compose(p, q.setFromEuler(e.set(t * 3 * hash(i, 5) + i, t * 2 * hash(i, 6), t * 2.5 * hash(i, 7))), V(1, 1, 1));
      im.setMatrixAt(i, M4);
    }
    im.instanceMatrix.needsUpdate = true;
  };
};

// ================================================================================================ misc yard / square props
export const barrel = (b: Batch, x: number, z: number, h = 0.62, hex = "#8a5a34", lidded = true) => {
  const w = woodM(hex, "barrel");
  b.add(lathe([[0.001, 0], [0.24, 0], [0.29, h * 0.5], [0.24, h], [0.001, h]], 18), w, T(x, 0, z));
  for (const y of [0.1, 0.5, 0.9]) b.add(torus(0.25 + 0.04 * Math.sin(Math.PI * y), 0.012, 5, 20).rotateX(Math.PI / 2), ironM(), T(x, h * y, z));
  if (lidded) b.add(cyl(0.24, 0.24, 0.01, 18), woodM("#6e4628", "barrelTop"), T(x, h, z));
};
export const crate = (b: Batch, x: number, z: number, w: number, h: number, d: number, yaw = 0, y = 0) => {
  const m = woodM("#b08050", "crate"), M = T(x, y, z, yaw);
  b.at(M, tb(-w / 2, 0, -d / 2, w / 2, h, d / 2, 0.6), m);
  b.at(M, tb(-w / 2 - 0.01, h * 0.1, -d / 2 - 0.01, w / 2 + 0.01, h * 0.22, d / 2 + 0.01, 0.6), woodM("#8a5a34", "crateB"));
  b.at(M, tb(-w / 2 - 0.01, h * 0.78, -d / 2 - 0.01, w / 2 + 0.01, h * 0.9, d / 2 + 0.01, 0.6), woodM("#8a5a34", "crateB"));
};
export const sack = (b: Batch, x: number, z: number, s: number, hex = "#c8ad7a", yaw = 0) => {
  const m = pm("sack" + hex, () => ({ color: hex, map: wickerCob() }));
  b.add(lathe([[0.001, 0], [0.2, 0.02], [0.24, 0.18], [0.2, 0.42], [0.1, 0.5], [0.06, 0.56], [0.001, 0.58]], 14).scale(s, s, s * 0.85), m, T(x, 0, z, yaw));
  b.add(torus(0.05 * s, 0.015 * s, 5, 10).rotateX(Math.PI / 2), pc("#6a4a2a"), T(x, 0.5 * s, z));
};
export const boot = (b: Batch, x: number, y: number, z: number, yaw: number, tilt = 0) => {
  const L = pp("bootLeather", () => ({ color: "#6a3a20", specular: "#e0b090", shininess: 30 })), M = T(x, y, z, yaw, 0, tilt);
  b.at(M, rbox(0.11, 0.08, 0.26, 0.04), L, T(0, 0.04, 0.05));
  b.at(M, rbox(0.12, 0.025, 0.28, 0.01), pc("#2e1c12"), T(0, 0.0125, 0.05));
  b.at(M, lathe([[0.055, 0], [0.062, 0.1], [0.065, 0.22], [0.072, 0.27], [0.06, 0.27], [0.052, 0.04]], 16), L, T(0, 0.04, -0.03));
  b.at(M, torus(0.066, 0.01, 6, 16).rotateX(Math.PI / 2), pc("#4e2a16"), T(0, 0.3, -0.03));

};
void tileCob; void awningCob; void wallM; void trimM; void flowerMound; void pot; void boxAt; void smooth; void setGlow;
