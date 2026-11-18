// SEA (shots 3, 21, 22): night ocean, the darkest set. Animated stylised waves with foam, a moon with glow and a
// moonlit glitter path, and HMS Seraph-style British submarine (pennant P219): hull, casing deck, conning tower with
// bridge rail and periscopes, deck gun, rails, open aft hatch. It SURFACES in shot 21 with water pouring off.
//
// Layout: sub along x (bow +x), surfaced deck top at y = 1.2. Camera side is +z. Moon at az -38 deg, el 14 deg
// (az 0 = -z, 90 = +x).
//
// MARKS (names ending in "Mark" = actor feet; the rest props / camera hints):
//   crew1Mark   [-3.7, 1.2, 0.2]   CREW variant 0 on the aft deck (shot 3 tipping, shot 22 saluting)
//   crew2Mark   [-2.0, 1.2, 0.2]   CREW variant 1
//   martinMark  [-2.85, 1.2, 0.75] MARTIN held between them at the deck edge (shot 3), lying
//   splash      [-2.85, 0, 3.0]    where MARTIN hits the water (shot 3, at t = SPLASH_T)
//   floatStart / floatEnd  [-3.0, 0, 3.0] -> [-6.4, 0, 5.8]: MARTIN floating face-down in shot 22; use
//               seaFloat(t, f) for the exact bobbing position + tilt (follows the wave surface)
//   hatch       [-5.2, 1.2, 0]     open aft hatch;  tower [1.0, 1.2, 0]; moon direction: moonDir (unit, y up)
//   cam3 / cam3Look        [0.4, 2.3, 7.0] -> [-2.9, 1.9, 0.4]   shot 3 start (low, close)
//   cam3End / cam3EndLook  [2.0, 3.4, 11.0] -> [-2.6, 1.6, 0.6] shot 3 end (pull-out)
//   cam21 / cam21Look      [9.5, 1.9, 14.0] -> [0.5, 2.4, 0]   shot 21 start (wide, moon top-left)
//   cam21End / cam21EndLook [13, 2.8, 20] -> [0.5, 2.4, 0]      shot 21 end (pull-out)
//   cam22 / cam22Look      [0.2, 3.3, 8.8] -> [-3.0, 2.6, 0.4] shot 22 start (crew salute)
//   cam22End / cam22EndLook [0.0, 3.0, 9.6] -> [-5.4, 0.2, 4.9] shot 22 end (tilted down to the floating body)
// ENV: nightSea. Sky #070f38 -> horizon #2b4a98, fog #22407f 30..280 m.
// ANIMATION: waves/foam/moon glitter use film time f / 30. Surfacing uses shot time: shot 21 rises over t 0..SURF_DUR
// (hull from y -4.9 to -0.35, bow first, small settle bob), water sheets pour off for ~3 s after each part breaks the
// surface; shot 22 continues that clock at t + SHOT21_LEN; shot 3 and anything else = fully surfaced and dry-ish.
// Shot 3 splash at t = SPLASH_T. All pure functions of (f, t, shot).
import { THREE, Batch, V, mat, col, metal, glowMat, noInk, bx, M4, quad, ctex, rng, untone, skyDome, skyGroup, skyBody, cloudRing, glow,
  dirAE, Ocean, Puffs, puffTex, smooth, easeOut, clamp01, lerp, lerp3, FPS, TAU, V3 } from "./_exterior_kit";
import type { SetBuilder } from "../contract";

export const SURF_DUR = 0.95;     // s: hull rise in shot 21
export const SHOT21_LEN = 1.05;   // s: shot 21 length in the scratch timing (shot 22 continues the pour clock)
export const SPLASH_T = 0.7;      // s into shot 3 when MARTIN hits the water
export const FLOAT_DUR = 1.8;     // s: drift from floatStart to floatEnd in shot 22
export const moonDir = dirAE(-38, 14);
const SUB_UP = -0.35, SUB_DOWN = -4.9, DECK = 1.55; // hull axis y surfaced / submerged, deck top in hull space
const FLOAT_A: V3 = [-3.0, 0, 3.0], FLOAT_B: V3 = [-6.4, 0, 5.8];
let ocean: Ocean | null = null;
/** MARTIN floating in shot 22: position on the wave surface and a small roll from the slope (radians about x, z) */
export const seaFloat = (t: number, f: number) => {
  const u = smooth(t / FLOAT_DUR), p = lerp3(FLOAT_A, FLOAT_B, u), time = f / FPS;
  const y = ocean ? ocean.height(p[0], p[2], time) : 0, s = ocean ? ocean.slope(p[0], p[2], time) : [0, 0];
  return { pos: [p[0], y, p[2]] as V3, rollX: Math.atan(s[1]), rollZ: -Math.atan(s[0]) };
};

/** rise curve: 0 = submerged, 1 = surfaced; bow comes up first (pitch), then settles with a small bob */
const rise = (st: number) => {
  const u = clamp01(st / SURF_DUR);
  const y = lerp(SUB_DOWN, SUB_UP, easeOut(u)) + 0.18 * Math.sin(Math.max(0, st - SURF_DUR) * 4.2) * Math.exp(-Math.max(0, st - SURF_DUR) * 1.6) * (st > SURF_DUR ? 1 : 0);
  const pitch = 0.09 * Math.sin(Math.PI * u) * (1 - u * 0.3);
  return { y, pitch };
};

const hullTex = () => ctex("ext_subhull", 1024, 256, (g, r) => {
  g.fillStyle = "#6c7891"; g.fillRect(0, 0, 1024, 256);
  for (let i = 0; i < 12; i++) { const x = r() * 1024, y = r() * 256, w = 80 + r() * 200; g.fillStyle = `rgba(${r() < 0.5 ? "40,48,70" : "150,165,195"},0.08)`; g.fillRect(x, y, w, 30 + r() * 60); }
  g.strokeStyle = "rgba(35,40,60,0.45)"; g.lineWidth = 2.5;
  for (let x = 0; x < 1024; x += 96) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
  for (const y of [64, 128, 192]) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
  g.fillStyle = "rgba(30,35,55,0.5)"; for (let x = 6; x < 1024; x += 12) for (const y of [58, 70, 122, 134, 186, 198]) { g.beginPath(); g.arc(x, y, 1.6, 0, TAU); g.fill(); }
  g.fillStyle = "rgba(120,60,50,0.25)"; for (let i = 0; i < 30; i++) { const x = r() * 1024; g.fillRect(x, 0, 3 + r() * 5, 40 + r() * 120); } // rust runs
});
const casingTex = () => ctex("ext_subcasing", 1024, 128, (g) => {
  g.fillStyle = "#77839b"; g.fillRect(0, 0, 1024, 128);
  g.fillStyle = "#2a3048"; // free-flood holes
  for (let x = 20; x < 1024; x += 44) { g.beginPath(); g.ellipse(x, 92, 15, 9, 0, 0, TAU); g.fill(); }
  g.strokeStyle = "rgba(35,40,60,0.5)"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 6); g.lineTo(1024, 6); g.stroke();
  for (let x = 0; x < 1024; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 128); g.stroke(); }
});
const deckTex = () => ctex("ext_subdeck", 1024, 256, (g, r) => {
  g.fillStyle = "#8a8f9a"; g.fillRect(0, 0, 1024, 256);
  for (let y = 0; y < 256; y += 32) { g.fillStyle = `rgba(${r() < 0.5 ? "255,255,255" : "40,40,60"},0.06)`; g.fillRect(0, y, 1024, 32); g.fillStyle = "rgba(40,40,60,0.45)"; g.fillRect(0, y, 1024, 3); }
  for (let i = 0; i < 70; i++) { g.fillStyle = "rgba(40,40,60,0.35)"; const x = r() * 1024, y = Math.floor(r() * 8) * 32; g.fillRect(x, y, 3, 32); }
});
const towerTex = () => ctex("ext_subtower", 1024, 512, (g) => {
  g.fillStyle = "#6f7b94"; g.fillRect(0, 0, 1024, 512);
  g.strokeStyle = "rgba(35,40,60,0.4)"; g.lineWidth = 3;
  for (let x = 0; x < 1024; x += 170) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
  g.beginPath(); g.moveTo(0, 150); g.lineTo(1024, 150); g.stroke();
  g.fillStyle = "rgba(30,35,55,0.45)"; for (let x = 8; x < 1024; x += 14) { g.beginPath(); g.arc(x, 144, 2, 0, TAU); g.fill(); }
  g.font = "bold 190px Arial, Helvetica, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "#e9ecf2"; g.fillText("P219", 512, 330);
  g.strokeStyle = "rgba(40,45,70,0.35)"; g.lineWidth = 4; g.strokeText("P219", 512, 330);
});
/** water sheet pouring off: vertical white-blue streaks, alpha falls off downward */
const pourTex = () => ctex("ext_pour", 256, 512, (g, r) => {
  g.clearRect(0, 0, 256, 512);
  for (let i = 0; i < 26; i++) {
    const x = r() * 256, w = 2 + r() * 6, a = 0.2 + r() * 0.45, y0 = r() * 512, len = 120 + r() * 300;
    const gr = g.createLinearGradient(0, y0, 0, y0 + len);
    gr.addColorStop(0, `rgba(230,240,255,${a})`); gr.addColorStop(1, "rgba(200,220,255,0)");
    g.fillStyle = gr; g.fillRect(x, y0, w, len); g.fillRect(x, y0 - 512, w, len);
  }
});
/** foam ring around the hull at the waterline: ellipse ring + broken patches, alpha */
const ringTex = () => ctex("ext_subfoam", 1024, 256, (g, r) => {
  g.clearRect(0, 0, 1024, 256);
  for (let i = 0; i < 900; i++) {
    const a = r() * TAU, rr = 0.82 + r() * 0.2 + (r() < 0.2 ? r() * 0.25 : 0);
    const x = 512 + Math.cos(a) * 470 * rr, y = 128 + Math.sin(a) * 100 * rr, s = 4 + r() * 12;
    g.fillStyle = `rgba(225,235,255,${0.35 + r() * 0.5})`; g.beginPath(); g.ellipse(x, y, s * 1.8, s * 0.7, 0, 0, TAU); g.fill();
  }
});

export const build: SetBuilder = () => {
  const root = new THREE.Group(); root.name = "set_sea";
  // ---------------- ocean ----------------
  ocean = new Ocean({
    size: 1400, seg: 280, fade: [70, 320],
    waves: [{ dir: 25, len: 16, amp: 0.34, peak: 2.0 }, { dir: -35, len: 10, amp: 0.22, peak: 1.8 }, { dir: 70, len: 6.2, amp: 0.12, peak: 1.6 },
      { dir: 5, len: 3.6, amp: 0.06, peak: 1.4 }, { dir: -70, len: 26, amp: 0.26, peak: 1.6 }, { dir: 110, len: 4.4, amp: 0.05 }],
    // lifted for readability (median luma target ~0.3) but still the darkest act; teal-blue body, moonlit crests
    near: "#2258a2", mid: "#3072b6", far: "#4f88c6", crest: "#78b0e6", trough: "#18468a", foam: "#d6e4fb", glint: "#f4f7ff",
    sunDir: moonDir, glintK: 3.0, shin: 34, foamThr: 0.64, foamK: 0.9, foamScale: 9, rippleK: 0.55,
  });
  root.add(ocean.mesh);
  // ---------------- submarine ----------------
  const sub = new THREE.Group(); sub.name = "submarine";
  const b = new Batch();
  const hullM = mat("subHull", () => ({ map: hullTex() })), casM = mat("subCasing", () => ({ map: casingTex() })), deckM = mat("subDeck", () => ({ map: deckTex() }));
  const towM = mat("subTower", () => ({ map: towerTex() })), dark = col("#3a4258"), steel = metal("#7a849a", "#c8d2e8", 50), black = col("#232838");
  // hull: lathe along y, laid along x; pointed bow (+x), tapered stern
  const prof: THREE.Vector2[] = [];
  for (let i = 0; i <= 40; i++) { const u = i / 40, y = -13 + 26 * u, k = y > 0 ? (y / 13) ** 2.2 : (-y / 13) ** 3.0; prof.push(new THREE.Vector2(Math.max(0.02, 1.55 * Math.sqrt(Math.max(0, 1 - k))), y)); }
  const hull = new THREE.LatheGeometry(prof, 32).rotateZ(-Math.PI / 2);
  b.add(hull, hullM, M4(0, 0, 0, 0, [1, 0.92, 1]));
  // casing (flood-hole sides) + deck planking
  b.add(quad(V(-10.5, 0.85, 1.0), V(9.5, 0.85, 1.0), V(9.5, DECK, 1.0), V(-10.5, DECK, 1.0), 2.5, 1), casM);
  b.add(quad(V(9.5, 0.85, -1.0), V(-10.5, 0.85, -1.0), V(-10.5, DECK, -1.0), V(9.5, DECK, -1.0), 2.5, 1), casM);
  b.add(quad(V(-10.5, DECK, 1.0), V(9.5, DECK, 1.0), V(9.5, DECK, -1.0), V(-10.5, DECK, -1.0), 3, 1), deckM);
  for (const [x0, x1, dir] of [[9.5, 12.2, 1], [-10.5, -12.6, -1]] as const) { // tapered deck ends
    b.add(quad(V(x0, DECK, dir > 0 ? 1 : -1), V(x1, DECK - 0.35, 0), V(x1, DECK - 0.35, 0), V(x0, DECK, dir > 0 ? -1 : 1)), deckM);
    for (const s of [-1, 1]) b.add(quad(V(x0, 0.6, s), V(x1, 0.3, s * 0.05), V(x1, DECK - 0.35, s * 0.05), V(x0, DECK, s)), casM);
    b.add(quad(V(x0, DECK, 1), V(x0, DECK, -1), V(x1, DECK - 0.35, 0), V(x1, DECK - 0.35, 0)), casM);
  }
  // conning tower: rounded box, front half-cylinder, bridge rail, windscreen, periscope standards, mast
  const TX = 1.0, TL = 5.0, TW = 1.7, TH = 2.6;
  const tb = new THREE.Shape();
  tb.moveTo(-TL / 2, -TW / 2); tb.lineTo(TL / 2 - TW / 2, -TW / 2); tb.absarc(TL / 2 - TW / 2, 0, TW / 2, -Math.PI / 2, Math.PI / 2, false); tb.lineTo(-TL / 2 + 0.4, TW / 2);
  tb.quadraticCurveTo(-TL / 2, TW / 2, -TL / 2, TW / 2 - 0.4); tb.lineTo(-TL / 2, -TW / 2);
  const towerG = new THREE.ExtrudeGeometry(tb, { depth: TH, bevelEnabled: false, curveSegments: 16 }).rotateX(-Math.PI / 2);
  // uv: around (x) and height
  const tp = towerG.attributes.position as THREE.BufferAttribute, tuv = towerG.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < tp.count; i++) tuv.setXY(i, (tp.getX(i) + TL / 2) / TL + (tp.getZ(i) < 0 ? 0 : 0), tp.getY(i) / TH);
  b.add(towerG, towM, M4(TX, DECK, 0));
  b.add(new THREE.ExtrudeGeometry(tb, { depth: 0.12, bevelEnabled: false, curveSegments: 16 }).rotateX(-Math.PI / 2), dark, M4(TX, DECK + TH, 0, 0, [1.04, 1, 1.08])); // top lip
  // bridge windscreen (front, slanted) + rail posts
  bx(b, steel, TX + TL / 2 - 0.9, DECK + TH + 0.1, -0.7, TX + TL / 2 - 0.75, DECK + TH + 0.55, 0.7);
  for (let k = 0; k < 9; k++) { const x = TX - TL / 2 + 0.2 + k * 0.5; for (const s of [-1, 1]) bx(b, steel, x - 0.02, DECK + TH + 0.1, s * 0.8 - 0.02, x + 0.02, DECK + TH + 0.95, s * 0.8 + 0.02); }
  for (const s of [-1, 1]) bx(b, steel, TX - TL / 2 + 0.2, DECK + TH + 0.92, s * 0.8 - 0.025, TX + TL / 2 - 0.6, DECK + TH + 0.97, s * 0.8 + 0.025);
  // periscope standards + periscopes + radio mast
  b.add(new THREE.CylinderGeometry(0.22, 0.32, 1.6, 12).translate(0, 0.8, 0), towM, M4(TX - 0.6, DECK + TH, 0));
  b.add(new THREE.CylinderGeometry(0.07, 0.07, 2.4, 10).translate(0, 1.2, 0), steel, M4(TX - 0.6, DECK + TH + 1.4, 0));
  b.add(new THREE.CylinderGeometry(0.1, 0.1, 0.3, 10).rotateX(Math.PI / 2), steel, M4(TX - 0.6, DECK + TH + 3.75, 0.08));
  b.add(new THREE.CylinderGeometry(0.06, 0.06, 3.0, 8).translate(0, 1.5, 0), steel, M4(TX - 1.4, DECK + TH, 0));
  b.add(new THREE.CylinderGeometry(0.03, 0.03, 1.3, 6).rotateZ(Math.PI / 2), steel, M4(TX - 1.4, DECK + TH + 2.7, 0));
  // deck gun forward of the tower (3-inch on a pedestal, small shield)
  b.add(new THREE.CylinderGeometry(0.28, 0.38, 0.7, 14).translate(0, 0.35, 0), dark, M4(5.4, DECK, 0));
  bx(b, steel, 5.0, DECK + 0.65, -0.45, 5.75, DECK + 1.25, 0.45);
  b.add(new THREE.CylinderGeometry(0.075, 0.09, 2.3, 12).rotateZ(-Math.PI / 2 + 0.12), black, M4(6.7, DECK + 1.08, 0));
  bx(b, steel, 5.75, DECK + 0.55, -0.6, 5.85, DECK + 1.45, 0.6);
  // rails along the casing edges (stanchions + two wires), aft section and fore section
  for (const [x0, x1] of [[-9.8, TX - TL / 2 - 0.3], [TX + TL / 2 + 0.2, 8.8]]) {
    for (const s of [-1, 1]) {
      for (let x = x0; x <= x1 + 0.01; x += 1.1) bx(b, steel, x - 0.025, DECK, s * 0.95 - 0.025, x + 0.025, DECK + 0.95, s * 0.95 + 0.025);
      for (const h of [0.5, 0.92]) b.add(new THREE.CylinderGeometry(0.018, 0.018, x1 - x0, 6).rotateZ(Math.PI / 2), steel, M4((x0 + x1) / 2, DECK + h, s * 0.95));
    }
  }
  // aft hatch: coaming + open lid
  const HX = -5.2;
  b.add(new THREE.CylinderGeometry(0.4, 0.42, 0.28, 18).translate(0, 0.14, 0), steel, M4(HX, DECK, 0));
  b.add(new THREE.CylinderGeometry(0.34, 0.34, 0.02, 18), black, M4(HX, DECK + 0.285, 0));
  b.add(new THREE.CylinderGeometry(0.42, 0.42, 0.07, 18).translate(0, 0, -0.42).rotateX(-1.9), steel, M4(HX, DECK + 0.3, -0.42 + 0.42));
  // forward hatch (closed), bollards, hydroplanes, stern rudder + screws
  b.add(new THREE.CylinderGeometry(0.36, 0.38, 0.2, 16).translate(0, 0.1, 0), steel, M4(7.6, DECK, 0));
  for (const x of [-8.8, 8.2]) for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(0.09, 0.1, 0.35, 10).translate(0, 0.17, 0), dark, M4(x, DECK, s * 0.6));
  for (const s of [-1, 1]) bx(b, dark, 9.6, 0.15, s * 1.0, 11.2, 0.25, s * 2.2);
  for (const s of [-1, 1]) bx(b, dark, -12.3, -0.05, s * 0.4, -11.0, 0.05, s * 1.8);
  bx(b, dark, -13.1, -1.2, -0.06, -12.0, 1.0, 0.06);
  // jumping wire bow -> tower top -> stern (thin)
  const wire = (a: THREE.Vector3, c: THREE.Vector3) => { const len = a.distanceTo(c), g = new THREE.CylinderGeometry(0.015, 0.015, len, 5).translate(0, len / 2, 0);
    b.add(g, steel, new THREE.Matrix4().compose(a, new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), c.clone().sub(a).normalize()), V(1, 1, 1))); };
  wire(V(12.1, DECK - 0.3, 0), V(TX - 1.4, DECK + TH + 2.7, 0)); wire(V(TX - 1.4, DECK + TH + 2.7, 0), V(-12.5, DECK - 0.3, 0));
  b.build(sub);
  // red / green running lights off at war -> one dim blue-shaded bridge lamp
  sub.add(noInk(new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), glowMat("#9fc0ff", 2.2)).translateX(TX + 0.8).translateY(DECK + TH + 0.9).translateZ(0.8)));
  sub.add(glow([TX + 0.8, DECK + TH + 0.9, 0.8], 0.9, "#8fb4ff", 0.6));
  root.add(sub);
  // pouring water sheets (attached to the sub, scroll down; opacity driven by the surfacing clock)
  const pourT = pourTex(), pourMats: THREE.MeshBasicMaterial[] = [];
  const sheet = (w: number, h: number, pos: V3, ry: number, key: number) => {
    const m = new THREE.MeshBasicMaterial({ map: pourT.clone(), transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: true });
    m.map!.needsUpdate = true; m.map!.repeat.set(w / 2.2, 1); m.map!.offset.x = key * 0.37; m.color.set("#dfe8ff").multiplyScalar(1.15);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(...pos); p.rotation.y = ry; p.renderOrder = 2;
    pourMats.push(m); sub.add(noInk(p));
  };
  sheet(20, 1.4, [-0.5, DECK - 0.62, 1.04], 0, 0); sheet(20, 1.4, [-0.5, DECK - 0.62, -1.04], Math.PI, 1);
  sheet(TL - 0.6, TH + 0.4, [TX - 0.4, DECK + TH / 2 - 0.1, TW / 2 + 0.04], 0, 2); sheet(TL - 0.6, TH + 0.4, [TX - 0.4, DECK + TH / 2 - 0.1, -TW / 2 - 0.04], Math.PI, 3);
  sheet(TW + 0.2, TH + 0.4, [TX + TL / 2 + 0.05, DECK + TH / 2 - 0.1, 0], Math.PI / 2, 4);
  // waterline foam: a grid that follows the waves around the hull
  const ringM = new THREE.MeshBasicMaterial({ map: ringTex(), transparent: true, depthWrite: false, fog: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  ringM.color.set("#cdd9f5");
  const ringG = new THREE.PlaneGeometry(31, 6.8, 48, 10).rotateX(-Math.PI / 2);
  const ring = new THREE.Mesh(ringG, ringM); ring.renderOrder = 1; ring.frustumCulled = false; root.add(noInk(ring));
  const ringBase = Float32Array.from((ringG.attributes.position as THREE.BufferAttribute).array as Float32Array);
  // spray puffs (surfacing, splash)
  const spray = new Puffs(puffTex("spray", "rgba(235,242,255,0.95)", "rgba(190,210,250,0.5)"), 40, "#dbe6ff");
  root.add(spray.group);
  // briefcase glint (shot 22): a tiny star that twinkles where MARTIN floats
  const glint = glow([0, -10, 0], 0.5, "#ffffff", 2.5, true); glint.name = "briefcaseGlint"; root.add(glint);
  // ---------------- sky: dome, moon + glow, stars, clouds, far coast ----------------
  const starsG = new THREE.BufferGeometry(), sp: number[] = [], sr = rng(77);
  for (let i = 0; i < 420; i++) { const az = sr() * 360, el = 4 + (sr() ** 0.7) * 80, d = dirAE(az, el); sp.push(d[0] * 850, d[1] * 850, d[2] * 850); }
  starsG.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3));
  const stars = new THREE.Points(starsG, new THREE.PointsMaterial({ color: new THREE.Color("#dfe6ff").multiplyScalar(1.4), size: 2.2, sizeAttenuation: false, fog: false, depthWrite: false }));
  const coast = new THREE.Mesh(new THREE.CylinderGeometry(560, 560, 30, 64, 1, true, THREE.MathUtils.degToRad(170), THREE.MathUtils.degToRad(80)),
    new THREE.MeshBasicMaterial({ color: untone("#1d3474"), side: THREE.BackSide, fog: false, map: ctex("ext_coast", 1024, 64, (g) => {
      g.fillStyle = "#fff"; g.fillRect(0, 0, 1024, 64); g.globalCompositeOperation = "destination-out"; g.fillStyle = "#000"; g.beginPath(); g.moveTo(0, 0);
      for (let x = 0; x <= 1024; x += 16) g.lineTo(x, 34 + 18 * Math.sin(x * 0.011) + 10 * Math.sin(x * 0.037 + 1)); g.lineTo(1024, 0); g.fill(); }), transparent: true, depthWrite: false }));
  coast.position.y = 13; coast.renderOrder = -1;
  root.add(skyGroup(
    skyDome(["#3a62ac", "#30559e", "#24448a", "#1a3474", "#11245c", "#0a1644"], [0, 3, 8, 16, 30, 60]),
    skyBody(moonDir, 2.4, "#eef3ff", 1.6, 16, "#6f8fe0", 0.55, true),
    stars, coast,
    cloudRing({ lit: "#7f97d8", mid: "#4d64aa", shade: "#2e4282" }, [[-60, 22, 260, 1], [-10, 9, 300, 2], [30, 16, 340, 3], [80, 12, 280, 4], [-120, 14, 300, 5], [150, 18, 320, 6]], 720),
  ));
  // ---------------- update ----------------
  const surfClock = (shot: number, t: number) => (shot === 21 ? t : shot === 22 ? t + SHOT21_LEN : 60);
  const q = new THREE.Quaternion();
  const update = (f: number, t: number, shot: number) => {
    const time = f / FPS, oc = ocean!;
    oc.setTime(time);
    const st = surfClock(shot, t), { y, pitch } = rise(st);
    // surfaced: ride the swell a little (heave + roll from the water under the tower)
    const heave = 0.5 * (oc.height(0, 0, time) + oc.height(4, 0, time)) * 0.35, [sx, sz] = oc.slope(0, 0, time);
    sub.position.set(0, y + heave, 0);
    sub.rotation.set(Math.atan(sz) * 0.25, 0, pitch + Math.atan(sx) * 0.12);
    // pour: each sheet fades in when its top breaks the surface and drains over ~3 s
    const dry = (top: number) => { const tUp = st - (top < 2 ? 0.45 : 0.15); return st >= 50 ? 0 : clamp01(tUp * 5) * (1 - smooth((tUp - 0.4) / 2.8)); };
    pourMats.forEach((m, i) => { m.opacity = dry(i < 2 ? 1 : 3) * (i < 2 ? 0.7 : 0.6); m.map!.offset.y = (time * 1.4 + i * 0.21) % 1; });
    // waterline foam ring: follow the waves; stronger while surfacing
    const pa = ringG.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pa.count; i++) { const x = ringBase[i * 3], z = ringBase[i * 3 + 2]; pa.setXYZ(i, x, oc.height(x, z, time) + 0.04, z); }
    pa.needsUpdate = true;
    ringM.opacity = st >= 50 ? 0.55 : 0.55 + 0.45 * (1 - smooth((st - 0.6) / 3));
    // spray: surfacing burst along the hull, or shot 3 splash
    let n = 0;
    if (st < 3 && st > -0.2) {
      for (let k = 0; k < 24; k++) {
        const ph = (k * 0.618) % 1, x = -11 + 22 * ph, s = k % 2 ? 1 : -1, life = clamp01((st - ph * 0.35) / 1.4);
        if (life <= 0 || life >= 1) continue;
        spray.set(n++, [x, oc.height(x, s * 1.6, time) + 0.3 + life * 1.6, s * (1.7 + life * 0.9)], 1.4 + life * 2.4, (1 - life) * 0.85, ph * 6);
      }
    }
    if (shot === 3 && t > SPLASH_T) {
      const u = (t - SPLASH_T) / 1.2, [x0, , z0] = [-2.85, 0, 3.0];
      for (let k = 0; k < 12 && u < 1; k++) {
        const a = (k / 12) * TAU, rr = 0.3 + u * 1.3, h = 2.2 * u * (1 - u) * 2.2;
        spray.set(n++, [x0 + Math.cos(a) * rr, oc.height(x0, z0, time) + h * (0.6 + 0.4 * ((k * 7) % 3) / 2), z0 + Math.sin(a) * rr * 0.6], 0.6 + u * 1.2, (1 - u) ** 1.2, a);
      }
      if (u < 1) spray.set(n++, [x0, oc.height(x0, z0, time) + 0.6 + u * 1.4, z0], 1.2 + 1.5 * u, (1 - u) * 0.9);
    }
    spray.done(n);
    // briefcase glint while MARTIN floats (shot 22)
    if (shot === 22) {
      const fl = seaFloat(t, f), tw2 = 0.5 + 0.5 * Math.sin(time * 9.0) * Math.sin(time * 5.3 + 1);
      glint.position.set(fl.pos[0] + 0.35, fl.pos[1] + 0.12, fl.pos[2] + 0.25); glint.scale.setScalar(0.25 + 0.6 * tw2); glint.visible = true;
    } else glint.visible = false;
    void q;
  };
  return {
    root,
    marks: {
      crew1Mark: [-3.7, SUB_UP + DECK, 0.2], crew2Mark: [-2.0, SUB_UP + DECK, 0.2], martinMark: [-2.85, SUB_UP + DECK, 0.75],
      splash: [-2.85, 0, 3.0], floatStart: FLOAT_A, floatEnd: FLOAT_B, hatch: [-5.2, SUB_UP + DECK, 0], tower: [1.0, SUB_UP + DECK, 0], moonDir,
      cam3: [0.4, 2.3, 7.0], cam3Look: [-2.9, 1.9, 0.4], cam3End: [2.0, 3.4, 11.0], cam3EndLook: [-2.6, 1.6, 0.6],
      cam21: [9.5, 1.9, 14.0], cam21Look: [0.5, 2.4, 0], cam21End: [13, 2.8, 20], cam21EndLook: [0.5, 2.4, 0],
      cam22: [0.2, 3.3, 8.8], cam22Look: [-3.0, 2.6, 0.4], cam22End: [0.0, 3.0, 9.6], cam22EndLook: [-5.4, 0.2, 4.9],
    },
    update,
    env: { sky: ["#070f38", "#2b4a98"], fog: ["#22407f", 30, 280] },
  };
};
