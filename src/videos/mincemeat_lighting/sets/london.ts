// LONDON (shot 9): rainy 1940s London street at night. Brick terraces, wet cobbles with painted light reflections,
// the stone MORTUARY building with its sign over a green door, a yellow sodium streetlamp with glow, animated rain,
// puddles with rain rings.
//
// Layout: street runs along x. Mortuary facade (front) at z = -3.0, x -4..4, door centred at x = 0.
// Pavement y = 0 for z -3..-0.8; kerb; cobbled road y = -0.14 for z -0.8..7; far pavement + terraces at z = 9.2.
//
// MARKS (metres; names ending in "Mark" are actor feet positions, the rest are props / camera hints):
//   heroMark      [0.15, 0, -2.05]  HERO with umbrella, in front of the door, facing it (-z) or 3/4 to camera
//   door          [0, 0, -3.0]      centre of the door at the threshold
//   sign          [0, 2.78, -2.64]  centre of the MORTUARY sign
//   lamp          [1.9, 3.95, -1.15] lantern centre (light source position)
//   puddle        [0.9, -0.14, 1.6] a puddle in the road (feet splash / reflection)
//   cam9 / cam9Look      [-1.3, 1.75, 4.8] -> [1.2, 4.6, -1.6]   shot 9 start: tilted up at lamp + rain
//   cam9End / cam9EndLook [-1.1, 1.6, 4.4] -> [0.05, 1.35, -2.6] shot 9 end: tilted down on HERO at the door
//   (suggested vertical fov 42)
// ENV: nightRain. Sky #0f1a4a -> horizon #3d4f8e, fog #34457e 6..60 m.
// ANIMATION: update(f) drives rain (film time f/30, 9 m/s, slight wind) and puddle rain rings. Deterministic.
import { THREE, Batch, V, mat, col, metal, glowMat, noInk, mesh, bx, M4, quad, ctex, rng, jit, stoneHD, cobbleHD, roofHD, untone,
  skyDome, skyGroup, cloudRing, glow, decal, streakTex, poolTex, signTex, Rain, noiseTex, FPS, V3 } from "./_exterior_kit";
import type { SetBuilder } from "../contract";

const BRICKS: [string[], string][] = [
  [["#8f4a36", "#9b5440", "#844232", "#a35c45"], "#c9b9a2"],   // red-brown London brick
  [["#b08a5c", "#a57f52", "#bb9668", "#9c7a50"], "#d9cdb5"],   // yellow London stock
  [["#7d4a3e", "#8a5446", "#73423a", "#93604f"], "#bfae98"],   // dark red
];
type Win = { x: number; y: number; w: number; h: number; lit: boolean };
const houseWins = (w: number, h: number, seed: number, doorLeft: boolean): Win[] => {
  const r = rng(seed), out: Win[] = [];
  const floors = Math.floor((h - 0.6) / 3.1);
  for (let fl = 0; fl < floors; fl++) for (const u of [0.27, 0.73]) {
    if (fl === 0 && (u < 0.5) === doorLeft) continue; // the door takes that bay
    const ww = 1.0, wh = fl === 0 ? 1.8 : fl === 1 ? 1.9 : 1.5;
    out.push({ x: u * w - ww / 2, y: fl * 3.1 + 0.95, w: ww, h: wh, lit: r() < (fl === 0 ? 0.25 : 0.4) });
  }
  return out;
};
/** brick terrace facade with white sash windows (dark glass), door with fanlight; 64 px/m */
const facadeTex = (key: string, w: number, h: number, si: number, wins: Win[], doorX: number) => ctex("ext_ldnfac_" + key, Math.round(w * 64), Math.round(h * 64), (g, r) => {
  const PX = 64, W = w * PX, H = h * PX, [cols, mortar] = BRICKS[si % BRICKS.length];
  g.fillStyle = mortar; g.fillRect(0, 0, W, H);
  const bw = 0.23 * PX, bh = 0.08 * PX;
  for (let y = 0, row = 0; y < H; y += bh, row++) for (let x = -(row % 2) * bw / 2; x < W; x += bw) {
    g.fillStyle = jit(r, cols[Math.floor(r() * cols.length)], 0.08, 4, 0.12); g.fillRect(x + 1, y + 1, bw - 2, bh - 2);
  }
  // soot and rain streaks
  for (let i = 0; i < 10; i++) {
    const x = r() * W, y = r() * H * 0.5, gw = 10 + r() * 30, gh = 80 + r() * 220, gr = g.createLinearGradient(0, y, 0, y + gh);
    gr.addColorStop(0, "rgba(40,30,40,0.18)"); gr.addColorStop(1, "rgba(40,30,40,0)"); g.fillStyle = gr; g.fillRect(x, y, gw, gh);
  }
  // string course + plinth band
  g.fillStyle = "#e6dccb"; for (let fl = 1; fl * 3.1 < h - 0.5; fl++) g.fillRect(0, H - (fl * 3.1 + 0.05) * PX, W, 0.14 * PX);
  g.fillStyle = "#6f6a66"; g.fillRect(0, H - 0.5 * PX, W, 0.5 * PX);
  const Y = (m: number) => H - m * PX;
  for (const wn of wins) {
    const x = wn.x * PX, y = Y(wn.y + wn.h), ww = wn.w * PX, wh = wn.h * PX;
    g.fillStyle = "#efe9dc"; g.fillRect(x - 6, y - 6, ww + 12, wh + 12);              // white surround
    g.fillStyle = "#e3d7c2"; g.fillRect(x - 12, y - 18, ww + 24, 12);                 // lintel
    const gr = g.createLinearGradient(0, y, 0, y + wh); gr.addColorStop(0, "#3a4d86"); gr.addColorStop(1, "#283868");
    g.fillStyle = gr; g.fillRect(x, y, ww, wh);                                      // glass (lit windows get a glow plane in front)
    g.fillStyle = "rgba(170,190,240,0.35)"; g.beginPath(); g.moveTo(x + ww * 0.15, y + wh); g.lineTo(x + ww * 0.45, y); g.lineTo(x + ww * 0.6, y); g.lineTo(x + ww * 0.3, y + wh); g.fill();
    g.strokeStyle = "#efe9dc"; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y + wh / 2); g.lineTo(x + ww, y + wh / 2); g.moveTo(x + ww / 2, y); g.lineTo(x + ww / 2, y + wh); g.stroke();
    // blackout tape crosses on a few panes (1940s)
    if (r() < 0.3) { g.strokeStyle = "rgba(235,225,200,0.75)"; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + ww / 2, y + wh / 2); g.moveTo(x + ww / 2, y); g.lineTo(x, y + wh / 2); g.stroke(); }
  }
  if (doorX >= 0) { // door + fanlight
    const x = doorX * PX, dw = 1.05 * PX, dh = 2.3 * PX, y = Y(0.15 + 2.3);
    g.fillStyle = "#efe9dc"; g.fillRect(x - 10, y - 0.55 * PX, dw + 20, dh + 0.55 * PX);
    g.fillStyle = ["#2d4a3a", "#6b2a2a", "#22314f"][si % 3]; g.fillRect(x, y, dw, dh);
    g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = 3; for (const [a, b] of [[0.12, 0.08], [0.12, 0.55]]) { g.strokeRect(x + a * dw, y + b * dh, dw * 0.32, dh * 0.36); g.strokeRect(x + (0.56) * dw, y + b * dh, dw * 0.32, dh * 0.36); }
    g.fillStyle = "#d8b45a"; g.beginPath(); g.arc(x + dw * 0.85, y + dh * 0.52, 4, 0, 7); g.fill();
    g.fillStyle = "#33467e"; g.beginPath(); g.arc(x + dw / 2, y - 2, dw / 2, Math.PI, 0); g.fill();
    g.strokeStyle = "#efe9dc"; g.lineWidth = 3; for (let k = 1; k < 5; k++) { const a = Math.PI + (k * Math.PI) / 5; g.beginPath(); g.moveTo(x + dw / 2, y - 2); g.lineTo(x + dw / 2 + Math.cos(a) * dw / 2, y - 2 + Math.sin(a) * dw / 2); g.stroke(); }
  }
});
/** lit window: warm curtained glow (HDR via material colour) */
const litTex = () => ctex("ext_ldn_lit", 128, 192, (g) => {
  const gr = g.createRadialGradient(64, 110, 10, 64, 100, 120); gr.addColorStop(0, "#fff1c2"); gr.addColorStop(1, "#f0a64a");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 192);
  g.fillStyle = "#c8553f"; g.fillRect(0, 0, 26, 192); g.fillRect(102, 0, 26, 192);           // curtains
  g.fillStyle = "rgba(120,40,30,0.4)"; for (let x = 4; x < 26; x += 7) { g.fillRect(x, 0, 2, 192); g.fillRect(102 + x - 4, 0, 2, 192); }
  g.fillStyle = "#efe9dc"; g.fillRect(0, 93, 128, 6); g.fillRect(61, 0, 6, 192);
});
/** puddle: dark reflective blue with rain rings (shader) */
const PUD_FS = `uniform vec3 uCol, uRing, uLampCol; uniform vec3 uLamp; uniform float uTime; varying vec3 vWP; varying vec2 vUv;
#include <fog_pars_fragment>
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main(){
  vec2 q = vUv * 2.0 - 1.0; float e = length(q);
  float wob = 0.06 * sin(atan(q.y, q.x) * 5.0 + vWP.x * 3.0);
  if (e > 0.95 + wob) discard;
  vec3 c = uCol;
  float ring = 0.0; vec2 p = vWP.xz * 2.2;
  for (int k = 0; k < 2; k++) { vec2 cell = floor(p + float(k) * 0.5), f = fract(p + float(k) * 0.5) - 0.5;
    float ph = fract(uTime * 1.3 + h2(cell + float(k) * 7.1)); vec2 o = vec2(h2(cell + 1.3), h2(cell + 4.7)) * 0.4 - 0.2;
    float d = length(f - o); ring += smoothstep(0.035, 0.0, abs(d - ph * 0.42)) * (1.0 - ph); }
  float lampR = 1.0 - smoothstep(0.0, 3.2, length(vWP.xz - uLamp.xz));
  c += uLampCol * lampR * lampR * 0.9;
  c = mix(c, uRing, clamp(ring, 0.0, 1.0) * 0.7);
  c *= 1.0 - 0.25 * smoothstep(0.75, 0.95 + wob, e);
  gl_FragColor = vec4(c, 1.0);
  #include <fog_fragment>
}`;
const PUD_VS = `varying vec3 vWP; varying vec2 vUv;
#include <fog_pars_vertex>
void main(){ vUv = uv; vec4 wp = modelMatrix * vec4(position, 1.0); vWP = wp.xyz; vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition;
#include <fog_vertex>
}`;

export const build: SetBuilder = () => {
  const root = new THREE.Group(); root.name = "set_london";
  const b = new Batch(), r = rng(91);
  const ROAD = -0.14, FRONT = -3.0;
  // ---------------- ground ----------------
  const cobM = mat("ldnCobble", () => { const t = cobbleHD().clone(); t.repeat.set(1.6, 1.6); t.needsUpdate = true; return { map: t, color: "#7c87a6" }; });
  const paveM = mat("ldnPave", () => ({ map: stoneHD("ext_ldnPave", ["#9a9ca6", "#8f929e", "#a3a5ad", "#8a8c96"], "#5d5f6c"), color: "#a9b0c8" }));
  const kerbM = col("#8d8f9c");
  b.add(quad(V(-60, ROAD, 7), V(60, ROAD, 7), V(60, ROAD, -0.8), V(-60, ROAD, -0.8), 30, 2), cobM);
  for (const [z0, z1] of [[-0.8, FRONT], [9.2, 7]]) {
    const y = 0; b.add(quad(V(-60, y, Math.max(z0, z1)), V(60, y, Math.max(z0, z1)), V(60, y, Math.min(z0, z1)), V(-60, y, Math.min(z0, z1)), 60, 2), paveM);
  }
  bx(b, kerbM, -60, ROAD - 0.1, -0.95, 60, 0.0, -0.8, 1); bx(b, kerbM, -60, ROAD - 0.1, 7, 60, 0.0, 7.15, 1);
  // far ground to the fog
  b.add(quad(V(-200, ROAD - 0.02, 60), V(200, ROAD - 0.02, 60), V(200, ROAD - 0.02, -60), V(-200, ROAD - 0.02, -60), 1, 1), col("#2a3358"));
  // ---------------- terraces ----------------
  const slate = mat("ldnSlate", () => ({ map: roofHD("#5a6378", true), color: "#9aa3c0", side: THREE.DoubleSide }));
  const trim = col("#e2d9c8"), iron = metal("#2b3040", "#7c86a0", 30), pot = col("#a2563c"), stack = col("#7a4434");
  const litM = glowMat("#ffffff", 1.9, { map: litTex() });
  const terrace = (x0: number, x1: number, z: number, face: 1 | -1, seed: number) => {
    let x = x0, i = 0;
    while (x < x1 - 1) {
      const w = 5, h = [9.5, 9.5, 12.6][(seed + i) % 3 === 2 && r() < 0.5 ? 2 : 0], si = (seed + i) % 3, doorLeft = (i + seed) % 2 === 0;
      const wins = houseWins(w, h, seed * 100 + i, doorLeft), key = `${seed}_${i}`;
      const tex = facadeTex(key, w, h, si, wins, doorLeft ? 0.27 * w - 0.52 : 0.73 * w - 0.52);
      const fm = mat("ldnFac" + key, () => ({ map: tex }));
      const m = new THREE.Matrix4().makeRotationY(face > 0 ? 0 : Math.PI).setPosition(face > 0 ? x : x + w, 0, z);
      b.add(quad(V(0, 0, 0), V(w, 0, 0), V(w, h, 0), V(0, h, 0)), fm, m);
      // party-wall sides (visible down the street through the gaps) + roof
      const sideM = mat("ldnSide" + si, () => ({ color: BRICKS[si][0][0] }));
      b.add(quad(V(w, 0, 0), V(w, 0, -9), V(w, h, -9), V(w, h, 0)), sideM, m);
      b.add(quad(V(0, 0, -9), V(0, 0, 0), V(0, h, 0), V(0, h, -9)), sideM, m);
      bx(b, trim, -0.05, h - 0.45, -0.05, w + 0.05, h - 0.25, 0.22, 0, m);              // cornice
      bx(b, BRICKS[si][0].length ? sideM : trim, 0, h - 0.25, -0.3, w, h + 0.7, 0.05, 0, m); // parapet
      b.add(quad(V(-0.1, h + 0.5, -0.4), V(w + 0.1, h + 0.5, -0.4), V(w + 0.1, h + 3.2, -4.5), V(-0.1, h + 3.2, -4.5), 1.3, 1.1), slate, m);
      bx(b, stack, w - 0.6, h + 0.2, -4.8, w + 0.6, h + 4.3, -3.6, 0, m);               // chimney stack on the party wall
      for (let k = 0; k < 4; k++) b.add(new THREE.CylinderGeometry(0.11, 0.14, 0.55, 8).translate(0, 0.27, 0), pot, new THREE.Matrix4().multiplyMatrices(m, M4(w - 0.45 + k * 0.3, h + 4.3, -4.2)));
      for (const wn of wins) {
        bx(b, trim, wn.x - 0.12, wn.y - 0.16, 0, wn.x + wn.w + 0.12, wn.y - 0.04, 0.16, 0, m);   // sill
        bx(b, trim, wn.x - 0.14, wn.y + wn.h + 0.1, 0, wn.x + wn.w + 0.14, wn.y + wn.h + 0.28, 0.1, 0, m); // lintel
        if (wn.lit) {
          const p = new THREE.Mesh(new THREE.PlaneGeometry(wn.w, wn.h), litM);
          p.applyMatrix4(new THREE.Matrix4().multiplyMatrices(m, M4(wn.x + wn.w / 2, wn.y + wn.h / 2, 0.02)));
          root.add(noInk(p));
        }
      }
      // door step + area railings with a gate gap
      const dx = doorLeft ? 0.27 * w : 0.73 * w;
      bx(b, paveM, dx - 0.7, 0, 0, dx + 0.7, 0.15, 0.45, 0, m);
      for (let px = 0.08; px < w; px += 0.16) if (Math.abs(px - dx) > 0.75) bx(b, iron, px - 0.015, 0, 1.1, px + 0.015, 1.0, 1.13, 0, m);
      bx(b, iron, 0, 0.95, 1.08, dx - 0.75, 1.0, 1.15, 0, m); bx(b, iron, dx + 0.75, 0.95, 1.08, w, 1.0, 1.15, 0, m);
      x += w; i++;
    }
  };
  terrace(-40, -4, FRONT - 0.2, 1, 1);
  terrace(4, 40, FRONT - 0.2, 1, 2);
  terrace(-40, 40, 9.2, -1, 3);
  // ---------------- mortuary (Portland stone, x -4..4) ----------------
  const stoneM = mat("ldnPortland", () => ({ map: stoneHD("ext_portland", ["#c9c6bd", "#bdbab1", "#d2cfc6", "#b6b2a8"], "#8c887f"), color: "#c4c8d8" }));
  const rustM = mat("ldnRust", () => ({ map: stoneHD("ext_portland", ["#c9c6bd", "#bdbab1", "#d2cfc6", "#b6b2a8"], "#8c887f"), color: "#aeb3c6" }));
  bx(b, rustM, -4, 0, FRONT - 9, -0.9, 3.4, FRONT, 1.5); bx(b, rustM, 0.9, 0, FRONT - 9, 4, 3.4, FRONT, 1.5); // rusticated ground floor around the door
  bx(b, rustM, -0.9, 2.75, FRONT - 9, 0.9, 3.4, FRONT, 1.5); bx(b, rustM, -0.9, 0, FRONT - 9, 0.9, 2.75, FRONT - 0.36, 1.5);
  bx(b, stoneM, -4, 3.4, FRONT - 9, 4, 8.6, FRONT - 0.05, 1.5);
  bx(b, trim, -4.15, 3.3, FRONT - 0.1, 4.15, 3.55, FRONT + 0.12);      // string course
  bx(b, trim, -4.2, 8.4, FRONT - 0.1, 4.2, 8.75, FRONT + 0.2);         // cornice
  bx(b, stoneM, -4, 8.75, FRONT - 0.4, 4, 9.5, FRONT);                 // parapet
  for (const px of [-3.9, 3.6]) bx(b, trim, px, 0, FRONT, px + 0.3, 8.4, FRONT + 0.14);  // quoins
  // door recess, door, steps, side pilasters, pediment hood
  const doorM = mat("ldnMortDoor", () => ({ map: ctex("ext_mortdoor", 256, 512, (g) => {
    g.fillStyle = "#24453a"; g.fillRect(0, 0, 256, 512);
    g.fillStyle = "#1a352c"; g.fillRect(124, 0, 8, 512);
    g.strokeStyle = "rgba(10,25,20,0.6)"; g.lineWidth = 6;
    for (const x of [18, 142]) for (const y of [30, 200, 340]) g.strokeRect(x, y, 96, y === 200 ? 110 : 140);
    g.fillStyle = "rgba(160,200,180,0.18)"; for (const x of [22, 146]) g.fillRect(x, 34, 10, 132);
    g.fillStyle = "#d8b45a"; g.beginPath(); g.arc(112, 290, 9, 0, 7); g.arc(144, 290, 9, 0, 7); g.fill();
  }) }));
  bx(b, col("#55596a"), -0.9, 0, FRONT - 0.35, 0.9, 2.75, FRONT - 0.3);                 // recess back
  b.add(quad(V(-0.68, 0.16, FRONT - 0.29), V(0.68, 0.16, FRONT - 0.29), V(0.68, 2.55, FRONT - 0.29), V(-0.68, 2.55, FRONT - 0.29)), doorM);
  bx(b, col("#8f93a3"), -0.9, 2.5, FRONT - 0.35, 0.9, 2.75, FRONT - 0.05);              // recess lintel soffit
  for (const s of [-1, 1]) bx(b, trim, s * 0.9 - 0.2, 0, FRONT, s * 0.9 + 0.2, 2.6, FRONT + 0.18); // pilasters
  bx(b, trim, -1.35, 3.0, FRONT, 1.35, 3.25, FRONT + 0.32);                              // hood
  bx(b, paveM, -1.1, 0, FRONT - 0.35, 1.1, 0.16, FRONT + 0.35);                          // step
  // windows of the mortuary: frosted, barred
  const frost = mat("ldnFrost", () => ({ map: ctex("ext_frost", 128, 192, (g) => {
    g.fillStyle = "#6e7fa8"; g.fillRect(0, 0, 128, 192);
    g.fillStyle = "rgba(220,230,255,0.22)"; for (let i = 0; i < 40; i++) g.fillRect((i * 37) % 128, (i * 53) % 192, 18, 4);
    g.strokeStyle = "#e9e4d8"; g.lineWidth = 6; g.strokeRect(3, 3, 122, 186); g.beginPath(); g.moveTo(64, 0); g.lineTo(64, 192); g.moveTo(0, 96); g.lineTo(128, 96); g.stroke();
  }) }));
  for (const wx of [-2.6, 2.6]) {
    b.add(quad(V(wx - 0.55, 0.9, FRONT + 0.01), V(wx + 0.55, 0.9, FRONT + 0.01), V(wx + 0.55, 2.6, FRONT + 0.01), V(wx - 0.55, 2.6, FRONT + 0.01)), frost);
    for (let k = 0; k < 5; k++) bx(b, iron, wx - 0.45 + k * 0.225 - 0.02, 0.85, FRONT + 0.06, wx - 0.45 + k * 0.225 + 0.02, 2.65, FRONT + 0.1);
    bx(b, trim, wx - 0.7, 0.75, FRONT, wx + 0.7, 0.88, FRONT + 0.18);
  }
  for (const wx of [-2.6, 0, 2.6]) {
    b.add(quad(V(wx - 0.55, 4.3, FRONT - 0.04), V(wx + 0.55, 4.3, FRONT - 0.04), V(wx + 0.55, 6.3, FRONT - 0.04), V(wx - 0.55, 6.3, FRONT - 0.04)), frost);
    bx(b, trim, wx - 0.7, 4.15, FRONT - 0.05, wx + 0.7, 4.28, FRONT + 0.15); bx(b, trim, wx - 0.7, 6.35, FRONT - 0.05, wx + 0.7, 6.6, FRONT + 0.12);
  }
  // MORTUARY sign: painted board (unlit face, warm-tinted by the lamp), bracket frame
  const signM = new THREE.MeshBasicMaterial({ map: signTex("mortuary", 1024, 240, "#1d2b3f", [["MORTUARY", 150, "#f2e6c4", "bold"]], "#c9a24e") });
  signM.color.setRGB(0.95, 0.85, 0.62);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.54), signM); sign.position.set(0, 2.78, FRONT + 0.36);
  root.add(sign);
  bx(b, metal("#3a3428", "#b09a6a", 30), -1.2, 2.48, FRONT + 0.2, 1.2, 3.08, FRONT + 0.34);
  // ---------------- streetlamp (cast iron post, lantern) ----------------
  const LX = 1.9, LZ = -1.15, LY = 3.95;
  const post = metal("#1f2a2a", "#6f8a86", 35);
  b.add(new THREE.CylinderGeometry(0.17, 0.22, 0.5, 12).translate(0, 0.25, 0), post, M4(LX, 0, LZ));
  b.add(new THREE.CylinderGeometry(0.07, 0.1, 3.3, 10).translate(0, 1.65, 0), post, M4(LX, 0.4, LZ));
  b.add(new THREE.TorusGeometry(0.12, 0.03, 8, 16), post, M4(LX, 2.6, LZ, 0, 1, Math.PI / 2));
  for (const ry of [0, Math.PI / 2]) b.add(new THREE.CylinderGeometry(0.025, 0.025, 0.7, 6).rotateZ(Math.PI / 2), post, M4(LX, 3.35, LZ, ry)); // ladder bar
  b.add(new THREE.CylinderGeometry(0.12, 0.2, 0.18, 4).rotateY(Math.PI / 4), post, M4(LX, 3.55, LZ));
  b.add(new THREE.ConeGeometry(0.42, 0.42, 4).rotateY(Math.PI / 4), post, M4(LX, LY + 0.5, LZ));
  b.add(new THREE.SphereGeometry(0.07, 8, 6), post, M4(LX, LY + 0.76, LZ));
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) bx(b, post, LX + sx * 0.19 - 0.025, LY - 0.33, LZ + sz * 0.19 - 0.025, LX + sx * 0.19 + 0.025, LY + 0.32, LZ + sz * 0.19 + 0.025);
  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.22, 0.62, 4, 1).rotateY(Math.PI / 4), glowMat("#ffc35a", 3.2));
  lantern.position.set(LX, LY, LZ); root.add(noInk(lantern));
  root.add(glow([LX, LY, LZ], 3.2, "#ffb347", 1.25), glow([LX, LY, LZ], 9, "#ff9a3a", 0.35));
  // light pools (two-tone world ignores point lights: the sodium light is painted as additive decals)
  const pool = poolTex(), streak = streakTex();
  root.add(decal(pool, [LX - 0.2, 0.012, LZ + 0.1], 6.0, 4.8, "#ffb050", 0.5));
  root.add(decal(pool, [LX - 0.5, ROAD + 0.012, LZ + 2.6], 7.5, 5.0, "#ffa040", 0.35));
  const wallPool = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), new THREE.MeshBasicMaterial({ map: pool, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2 }));
  wallPool.scale.setScalar(0.75); wallPool.material.color.set("#ffaa48").multiplyScalar(0.32); wallPool.position.set(LX - 0.6, 3.0, FRONT + 0.03); root.add(noInk(wallPool));
  // reflections of the lamp and lit windows in the wet road, streaking toward the camera side (+z)
  root.add(decal(streak, [LX - 0.15, ROAD + 0.015, 1.9], 0.8, 5.2, "#ffbe5a", 1.4));
  root.add(decal(streak, [LX - 0.15, 0.015, -1.6 + 0.6], 0.6, 1.4, "#ffbe5a", 0.9));
  // ---------------- props: pillar box, sandbags, drainpipes, a parked car silhouette ----------------
  const red = mat("ldnRed", () => ({ color: "#c1272d" }));
  b.add(new THREE.CylinderGeometry(0.28, 0.3, 1.35, 16).translate(0, 0.675, 0), red, M4(-3.0, 0, -1.25));
  b.add(new THREE.SphereGeometry(0.29, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), red, M4(-3.0, 1.35, -1.25));
  bx(b, col("#1b1b22"), -3.15, 1.05, -0.98, -2.85, 1.1, -0.95);
  const bag = mat("ldnBag", () => ({ color: "#b49a6c" }));
  const bagG = new THREE.SphereGeometry(1, 12, 8);
  for (let row = 0; row < 3; row++) for (let k = 0; k < 4 - row; k++) for (const side of [-1, 1])
    b.add(bagG, bag, M4(side * (1.55 + k * 0.48 + row * 0.24), 0.14 + row * 0.24, FRONT + 0.45, 0, [0.26, 0.13, 0.2]));
  for (const px of [-4.05, 4.05]) b.add(new THREE.CylinderGeometry(0.05, 0.05, 9, 8).translate(0, 4.5, 0), iron, M4(px, 0, FRONT + 0.1));
  // dark van parked down the street (silhouette, gives depth)
  const van = col("#1e2436");
  bx(b, van, -9.6, ROAD + 0.35, 0.0, -5.4, ROAD + 1.6, 1.8); bx(b, van, -10.6, ROAD + 0.35, 0.05, -9.6, ROAD + 1.1, 1.75);
  for (const wx of [-10.0, -6.2]) for (const wz of [-0.02, 1.82]) b.add(new THREE.CylinderGeometry(0.34, 0.34, 0.22, 14).rotateX(Math.PI / 2), col("#111219"), M4(wx, ROAD + 0.34, wz));
  b.build(root);

  // ---------------- puddles (shader: dark sky reflection, lamp glow, rain rings) ----------------
  const pu = { uCol: { value: untone("#25305c") }, uRing: { value: untone("#8fa3d6") }, uLampCol: { value: new THREE.Color("#ffb048").multiplyScalar(0.9) },
    uLamp: { value: V(LX, LY, LZ) }, uTime: { value: 0 } };
  const pudM = new THREE.ShaderMaterial({ uniforms: { ...THREE.UniformsLib.fog, ...pu }, vertexShader: PUD_VS, fragmentShader: PUD_FS, fog: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  for (const [x, y, z, w, d, rot] of [[0.9, ROAD, 1.6, 2.6, 1.3, 0.2], [-2.2, ROAD, 3.4, 1.8, 0.9, -0.3], [3.4, ROAD, 0.4, 1.5, 0.8, 0.5], [-1.0, 0, -1.5, 1.2, 0.6, 0.1], [2.8, 0, -2.2, 0.9, 0.5, 0.9], [-5.5, ROAD, 2.2, 2.2, 1.0, 0.1], [6.0, ROAD, 4.5, 2.4, 1.1, -0.2]] as const) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), pudM);
    p.rotation.set(-Math.PI / 2, 0, rot); p.position.set(x, y + 0.008, z); p.renderOrder = 1;
    root.add(noInk(p));
  }
  // ---------------- rain ----------------
  const rain = new Rain({ min: [-10, -0.2, -3], size: [22, 11, 13], count: 5200, speed: 10, len: 0.6, width: 0.007, wind: [1.2, 0, 0.4],
    col: "#a9bcf0", opacity: 0.42, lamp: [LX, LY - 0.6, LZ + 0.5], lampR: 3.4, lampCol: "#ffc060", lampK: 2.2 });
  root.add(rain.mesh);
  // ---------------- sky ----------------
  root.add(skyGroup(
    skyDome(["#3d4f8e", "#34467f", "#25356a", "#182456", "#0f1a4a", "#0c1640"], [0, 3, 8, 16, 30, 60]),
    cloudRing({ lit: "#56669e", mid: "#3c4a80", shade: "#2b3768" }, [[-20, 14, 340, 1], [25, 18, 300, 2], [70, 12, 360, 3], [-70, 16, 320, 4], [160, 15, 340, 5], [-140, 12, 320, 6]], 700),
  ));
  return {
    root,
    marks: {
      heroMark: [0.15, 0, -2.05], door: [0, 0, -3.0], sign: [0, 2.78, FRONT + 0.36], lamp: [LX, LY, LZ], puddle: [0.9, ROAD, 1.6],
      cam9: [-1.3, 1.75, 4.8], cam9Look: [1.2, 4.6, -1.6], cam9End: [-1.1, 1.6, 4.4], cam9EndLook: [0.05, 1.35, -2.6],
    },
    update: (f: number) => {
      const time = f / FPS;
      rain.setTime(time); pu.uTime.value = time;
    },
    env: { sky: ["#0f1a4a", "#3d4f8e"], fog: ["#34457e", 6, 60] },
  };
};
export type { V3 };
