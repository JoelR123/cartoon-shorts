// STUDIO (THE KANDAHAR GIANT): a late-night AM talk-radio studio, 2016. Room x +-3.5, z -2.6 (back wall) .. +4,
// ceiling 2.8 (env indoor). Acoustic wedge-foam panels in a checker of charcoal + burgundy, dark carpet. Broadcast desk
// (mark desk, top y .78) with a mixing console (faders, knobs, glowing LED meters), two flat monitors (waveform +
// caller list), coffee mug, scattered papers, headphones, a warm desk lamp (practical). Big broadcast mic on a spring
// boom with a pop filter (mark mic). Back wall: a real red ON AIR practical (mark onair), the control-room window with a
// dim blue glow (mark window), the backlit station banner "MIDNIGHT FREQUENCY 1170 AM", an equipment rack. Side walls:
// framed BIGFOOT and UFO posters, a studio clock; front wall: door + whiteboard (tonight's topic).
import * as THREE from "three";
import { Batch, T, V, boxAt, cyl, sph, rbox, rod, plane, lam, col, phong, printed, noInk, rng, U, ptex, text, FONT, TAU, clockTex, paperBase, textLines, torus } from "./_interior_kit";
import { AO, Practicals, hash } from "./cobra_kit";
import { GRAY_MARKS } from "./_graybox";
import { instanced, Inst } from "./kandahar_kit";
import { FPS } from "../timing";
import type { SetBuilder } from "../contract";

const G = GRAY_MARKS.studio;
const XW = 3.5, ZB = -2.6, ZF = 4, CEIL = 2.8, DESK = 0.78;

// ------------------------------------------------------------------ painted textures
const foamTex = () => ptex("stFoam", 256, 256, (g) => {
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 4; k++) { // 4 wedges per tile: lit upper face, dark lower face, crisp valley line
    const y0 = k * 64, gr = g.createLinearGradient(0, y0, 0, y0 + 64);
    gr.addColorStop(0, "rgb(110,110,110)"); gr.addColorStop(0.45, "rgb(250,250,250)"); gr.addColorStop(0.5, "rgb(200,200,200)"); gr.addColorStop(1, "rgb(70,70,70)");
    g.fillStyle = gr; g.fillRect(0, y0, 256, 64);
  }
  for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${hash(i, 1) < 0.5 ? "0,0,0" : "255,255,255"},0.08)`; g.fillRect(hash(i, 2) * 256, hash(i, 3) * 256, 2, 2); }
  g.strokeStyle = "rgba(0,0,0,0.5)"; g.lineWidth = 4; g.strokeRect(2, 2, 252, 252);
});
const carpetTex = () => ptex("stCarpet", 512, 512, (g, r) => {
  g.fillStyle = "#3a3c48"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "20,20,28" : "90,92,110"},0.35)`; g.fillRect(U(r, 0, 512), U(r, 0, 512), 2, 2); }
  g.strokeStyle = "rgba(20,20,30,0.35)"; g.lineWidth = 3; for (let x = 0; x < 512; x += 64) for (let y = 0; y < 512; y += 64) { g.strokeRect(x + 8, y + 8, 48, 48); }
});
const posterBigfoot = () => ptex("stBigfoot", 512, 768, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 768); gr.addColorStop(0, "#f2c86a"); gr.addColorStop(0.55, "#d27a3a"); gr.addColorStop(1, "#3a2a20"); g.fillStyle = gr; g.fillRect(0, 0, 512, 768);
  g.fillStyle = "rgba(255,240,200,0.9)"; g.beginPath(); g.arc(360, 300, 80, 0, TAU); g.fill();
  for (let i = 0; i < 9; i++) { const x = i * 64 + U(r, -10, 10), h = U(r, 220, 360); g.fillStyle = "#1e2a1c"; g.beginPath(); g.moveTo(x, 640); g.lineTo(x + 36, 640 - h); g.lineTo(x + 72, 640); g.fill(); }
  g.fillStyle = "#151a14"; g.fillRect(0, 620, 512, 148);
  // the classic mid-stride silhouette
  g.fillStyle = "#120c08"; g.beginPath();
  g.ellipse(250, 430, 46, 80, 0.15, 0, TAU); g.ellipse(262, 340, 26, 30, 0, 0, TAU); g.fill();
  g.lineCap = "round"; g.strokeStyle = "#120c08"; g.lineWidth = 26;
  g.beginPath(); g.moveTo(230, 400); g.lineTo(190, 480); g.lineTo(196, 520); g.stroke();
  g.beginPath(); g.moveTo(270, 400); g.lineTo(300, 470); g.lineTo(318, 500); g.stroke();
  g.lineWidth = 32; g.beginPath(); g.moveTo(236, 490); g.lineTo(210, 570); g.lineTo(180, 620); g.stroke();
  g.beginPath(); g.moveTo(262, 490); g.lineTo(290, 560); g.lineTo(300, 625); g.stroke();
  text(g, "BIGFOOT", 256, 92, 120, FONT.stencil, "#1a1208", "center", 480);
  text(g, "HAVE YOU SEEN HIM?", 256, 700, 44, FONT.bold, "#f2c86a", "center", 470);
  g.strokeStyle = "#f6ecd2"; g.lineWidth = 14; g.strokeRect(7, 7, 498, 754);
});
const posterUFO = () => ptex("stUFO", 512, 768, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 768); gr.addColorStop(0, "#0a0c2a"); gr.addColorStop(0.7, "#24305a"); gr.addColorStop(1, "#0c0e14"); g.fillStyle = gr; g.fillRect(0, 0, 512, 768);
  for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(255,255,255,${U(r, 0.3, 1)})`; g.beginPath(); g.arc(U(r, 0, 512), U(r, 0, 520), U(r, 0.8, 2.4), 0, TAU); g.fill(); }
  const beam = g.createLinearGradient(0, 330, 0, 680); beam.addColorStop(0, "rgba(160,255,170,0.75)"); beam.addColorStop(1, "rgba(160,255,170,0.05)");
  g.fillStyle = beam; g.beginPath(); g.moveTo(220, 330); g.lineTo(292, 330); g.lineTo(410, 680); g.lineTo(102, 680); g.fill();
  g.fillStyle = "#c8ccd8"; g.beginPath(); g.ellipse(256, 315, 150, 34, 0, 0, TAU); g.fill();
  g.fillStyle = "#8ad8ff"; g.beginPath(); g.ellipse(256, 290, 62, 44, 0, Math.PI, TAU); g.fill();
  g.fillStyle = "#5a6070"; g.fillRect(106, 315, 300, 8);
  for (let k = 0; k < 7; k++) { g.fillStyle = k % 2 ? "#ffde5a" : "#ff5a5a"; g.beginPath(); g.arc(136 + k * 40, 330, 7, 0, TAU); g.fill(); }
  g.fillStyle = "#101408"; g.fillRect(0, 680, 512, 88);
  g.fillStyle = "#101408"; g.beginPath(); g.moveTo(60, 680); g.lineTo(80, 640); g.lineTo(100, 680); g.fill(); // a little farmhouse + cow for scale
  g.fillRect(380, 650, 60, 30); g.beginPath(); g.moveTo(374, 652); g.lineTo(410, 626); g.lineTo(446, 652); g.fill();
  text(g, "UFO", 256, 110, 170, FONT.stencil, "#7dff8a", "center", 480);
  text(g, "THEY ARE WATCHING", 256, 730, 42, FONT.bold, "#7dff8a", "center", 470);
  g.strokeStyle = "#e8e8f0"; g.lineWidth = 14; g.strokeRect(7, 7, 498, 754);
});
const bannerTex = () => ptex("stBanner", 1536, 448, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 1536, 448); gr.addColorStop(0, "#0e1438"); gr.addColorStop(1, "#2a1446"); g.fillStyle = gr; g.fillRect(0, 0, 1536, 448);
  for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(255,255,255,${U(r, 0.2, 0.8)})`; g.beginPath(); g.arc(U(r, 0, 1536), U(r, 0, 448), U(r, 0.8, 2.2), 0, TAU); g.fill(); }
  // crescent moon + radio arcs
  g.fillStyle = "#ffd36a"; g.beginPath(); g.arc(210, 224, 130, 0, TAU); g.fill(); g.fillStyle = "#121640"; g.beginPath(); g.arc(262, 190, 116, 0, TAU); g.fill();
  g.strokeStyle = "#ffd36a"; g.lineCap = "round";
  for (let k = 0; k < 3; k++) { g.lineWidth = 16 - k * 3; g.beginPath(); g.arc(250, 224, 170 + k * 46, -0.55, 0.55); g.stroke(); }
  text(g, "MIDNIGHT FREQUENCY", 960, 150, 128, FONT.bold, "#f4f0ff", "center", 1000);
  text(g, "1170 AM", 960, 320, 170, FONT.stencil, "#ffb42e", "center", 900);
  g.strokeStyle = "#ffb42e"; g.lineWidth = 10; g.strokeRect(14, 14, 1508, 420);
});
const waveTex = () => ptex("stWave", 640, 400, (g, r) => {
  g.fillStyle = "#06080e"; g.fillRect(0, 0, 640, 400);
  g.fillStyle = "#1a2236"; g.fillRect(0, 0, 640, 34); text(g, "ON AIR  |  MIC 1  |  -12 dB", 16, 18, 20, FONT.sans, "#9ab4e0", "left", 600);
  for (let tr = 0; tr < 3; tr++) {
    const y0 = 70 + tr * 110, col2 = ["#3cf2a0", "#4ac8ff", "#ffcc4a"][tr];
    g.fillStyle = "#0e1420"; g.fillRect(10, y0 - 40, 620, 84);
    g.strokeStyle = col2; g.lineWidth = 2; g.beginPath();
    for (let x = 12; x < 628; x += 2) { const a = (0.25 + 0.75 * Math.abs(Math.sin(x * 0.013 + tr) * Math.sin(x * 0.051 + tr * 2))) * 36 * U(r, 0.5, 1); g.moveTo(x, y0 - a); g.lineTo(x, y0 + a); }
    g.stroke();
  }
  g.fillStyle = "#ff3a3a"; g.fillRect(420, 34, 3, 366);
  text(g, "02:14:37", 560, 386, 22, FONT.type, "#ff6a5a", "center", 140);
});
const callersTex = () => ptex("stCallers", 640, 400, (g) => {
  g.fillStyle = "#0a0e1c"; g.fillRect(0, 0, 640, 400);
  g.fillStyle = "#24345e"; g.fillRect(0, 0, 640, 44); text(g, "CALL SCREENER - 4 ON HOLD", 320, 23, 26, FONT.bold, "#e8eeff", "center", 600);
  const rows: [string, string, string][] = [["1", "DALE - TULSA", "SAW IT IN THE ARMY"], ["2", "RHONDA - RENO", "LIGHTS OVER HWY 9"], ["3", "GARY - BOISE", "BIG FOOTPRINTS?!"], ["4", "ANON", "WON'T SAY ON AIR"]];
  rows.forEach(([n, who, what], i) => {
    const y = 76 + i * 80; g.fillStyle = i === 0 ? "#1c3a24" : "#121a30"; g.fillRect(10, y - 30, 620, 70);
    g.fillStyle = i === 0 ? "#3cf26a" : i === 3 ? "#ff4a4a" : "#ffc84a"; g.beginPath(); g.arc(36, y + 4, 12, 0, TAU); g.fill();
    text(g, "L" + n, 74, y - 6, 26, FONT.bold, "#e8eeff", "left", 60);
    text(g, who, 120, y - 8, 28, FONT.bold, "#ffffff", "left", 480);
    text(g, what, 120, y + 22, 22, FONT.sans, "#a8b8e0", "left", 500);
  });
});
const onAirTex = () => ptex("stOnAir", 512, 176, (g) => {
  g.fillStyle = "#ff2a1a"; g.fillRect(0, 0, 512, 176);
  const gr = g.createRadialGradient(256, 88, 10, 256, 88, 260); gr.addColorStop(0, "rgba(255,200,170,0.5)"); gr.addColorStop(1, "rgba(120,0,0,0.4)"); g.fillStyle = gr; g.fillRect(0, 0, 512, 176);
  text(g, "ON AIR", 256, 94, 128, FONT.bold, "#fff4ec", "center", 470);
});

export const build: SetBuilder = () => {
  const root = new THREE.Group(); root.name = "set_studio";
  const b = new Batch(), shell = new Batch(), ao = new AO(), pr = new Practicals(), r = rng(2016);

  // ---------------------------------------------------------------- shell: carpet, walls (fabric wainscot + foam above), ceiling
  shell.add(boxAt(-XW, -0.05, ZB, XW, 0, ZF, 2), lam("stCarpetM", { map: carpetTex(), color: "#ffffff" }));
  const wainscot = lam("stWain", { color: "#3a3230" }), wallM = lam("stWall", { color: "#3a3634" }), ceilM = lam("stCeil", { map: ptex("stCeilT", 256, 256, (g) => { g.fillStyle = "#2c2c32"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#1a1a1e"; g.lineWidth = 6; g.strokeRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { g.fillStyle = "rgba(0,0,0,0.3)"; g.fillRect(hash(i, 4) * 256, hash(i, 5) * 256, 2, 2); } }) });
  shell.add(boxAt(-XW, 0, ZB - 0.1, XW, CEIL, ZB), wallM); shell.add(boxAt(-XW, 0, ZF, XW, CEIL, ZF + 0.1), wallM);
  shell.add(boxAt(-XW - 0.1, 0, ZB, -XW, CEIL, ZF), wallM); shell.add(boxAt(XW, 0, ZB, XW + 0.1, CEIL, ZF), wallM);
  { const g = new THREE.PlaneGeometry(2 * XW, ZF - ZB).rotateX(Math.PI / 2); const uv = g.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2 * XW / 0.6, uv.getY(i) * (ZF - ZB) / 0.6); shell.add(g, ceilM, T(0, CEIL, (ZB + ZF) / 2)); }
  // fabric wainscot band + chair rail
  shell.add(boxAt(-XW, 0, ZB, XW, 0.9, ZB + 0.03), wainscot); shell.add(boxAt(-XW, 0, ZF - 0.03, XW, 0.9, ZF), wainscot);
  shell.add(boxAt(-XW, 0, ZB, -XW + 0.03, 0.9, ZF), wainscot); shell.add(boxAt(XW - 0.03, 0, ZB, XW, 0.9, ZF), wainscot);
  const rail = lam("stRail", { color: "#4a3426" });
  shell.add(boxAt(-XW, 0.9, ZB, XW, 0.96, ZB + 0.05), rail); shell.add(boxAt(-XW, 0.9, ZB, -XW + 0.05, 0.96, ZF), rail); shell.add(boxAt(XW - 0.05, 0.9, ZB, XW, 0.96, ZF), rail); shell.add(boxAt(-XW, 0.9, ZF - 0.05, XW, 0.96, ZF), rail);
  // ---------------------------------------------------------------- acoustic foam: instanced 0.6 m tiles, wedge direction alternating, charcoal + burgundy checker
  const foam: Inst[] = [], S = 0.6, holes: [number, number, number, number, string][] = [
    [1.45, 1.0, 3.15, 2.0, "b"],   // control-room window (back)
    [-0.5, 2.05, 0.5, 2.5, "b"],   // ON AIR box
    [-3.35, 1.25, -0.75, 2.15, "b"], // banner
    [0.07, 1.03, 0.93, 2.27, "l"], // BIGFOOT poster (left wall, z range)
    [0.07, 1.03, 0.93, 2.27, "r"], // UFO poster (right wall)
    [0.25, 1.0, 2.15, 2.1, "f"],   // whiteboard (front wall, -x so u = -x)
    [-2.3, 1.95, -1.3, 2.75, "l"], // clock
    [1.7, 0.95, 3.0, 2.75, "r"],   // door (right wall)
  ];
  const isHole = (w: string, u: number, y: number) => holes.some(([u0, y0, u1, y1, ww]) => ww === w && u > u0 - 0.28 && u < u1 + 0.28 && y > y0 - 0.28 && y < y1 + 0.28);
  const accent = (i: number, j: number) => ((i + j) % 2 === 0 ? "#5a5450" : (i * 7 + j * 3) % 5 === 0 ? "#963a40" : "#46403e");
  for (let j = 0; j < 3; j++) {
    const y = 1.0 + S / 2 + j * S;
    for (let i = 0; i < 12; i++) { const x = -XW + 0.05 + S / 2 + i * S; if (x > XW - 0.3 || isHole("b", x, y)) continue; foam.push({ m: T(x, y, ZB + 0.04, 0, 0, (i + j) % 2 ? Math.PI / 2 : 0), c: accent(i, j) }); }
    for (let i = 0; i < 11; i++) { const z = ZB + 0.1 + S / 2 + i * S; if (z > ZF - 0.3) continue;
      if (!isHole("l", z, y)) foam.push({ m: T(-XW + 0.04, y, z, Math.PI / 2, 0, (i + j) % 2 ? Math.PI / 2 : 0), c: accent(i, j + 1) });
      if (!isHole("r", z, y)) foam.push({ m: T(XW - 0.04, y, z, -Math.PI / 2, 0, (i + j) % 2 ? Math.PI / 2 : 0), c: accent(i + 1, j) }); }
    for (let i = 0; i < 12; i++) { const x = -XW + 0.05 + S / 2 + i * S; if (x > XW - 0.3 || isHole("f", -x, y)) continue; foam.push({ m: T(x, y, ZF - 0.04, Math.PI, 0, (i + j) % 2 ? Math.PI / 2 : 0), c: accent(i, j) }); }
  }
  instanced(root, rbox(S - 0.03, S - 0.03, 0.07, 0.015, 2), lam("stFoamM", { map: foamTex(), color: "#ffffff" }), foam, false, "foam");

  // ---------------------------------------------------------------- back wall: ON AIR (red practical), window (blue), banner, rack
  {
    const [ox, oy, oz] = G.onair;
    b.add(rbox(0.86, 0.32, 0.12, 0.03), col("#1a1a1c"), T(ox, oy, ZB + 0.06));
    const onM = new THREE.MeshBasicMaterial({ map: onAirTex(), toneMapped: true }); onM.color.setScalar(2.4);
    const on = new THREE.Mesh(plane(0.74, 0.25), onM); on.position.set(ox, oy, ZB + 0.125); root.add(noInk(on));
    pr.add(root, [ox, oy - 0.05, oz + 0.25], "#ff3a24", { interior: 2.2 }, { kind: "wall", dist: 3.2, name: "onAir" });
    // red glow spill on the wall round the box
    const spill = new THREE.Mesh(plane(1.8, 1.0), new THREE.MeshBasicMaterial({ map: ptex("stSpill", 128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }), color: new THREE.Color("#ff2a1a").multiplyScalar(0.55), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    spill.position.set(ox, oy, ZB + 0.11); spill.renderOrder = 2; root.add(noInk(spill));
  }
  {
    const [wx, wy] = G.window, W = 1.6, H = 0.92;
    const frame = lam("stFrame", { color: "#3a3a40" });
    b.add(boxAt(wx - W / 2 - 0.07, wy - H / 2 - 0.07, ZB - 0.02, wx + W / 2 + 0.07, wy + H / 2 + 0.07, ZB + 0.08), frame);
    // the control room behind the glass: dim blue room, a console silhouette, two glowing screens, a lamp
    const cr = new THREE.Group(); root.add(cr);
    const crM = new THREE.MeshBasicMaterial({ color: new THREE.Color("#0c1630") });
    const back = new THREE.Mesh(plane(W + 1, H + 1), new THREE.MeshBasicMaterial({ map: ptex("stCtrlRoom", 512, 288, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, 288); gr.addColorStop(0, "#0a1230"); gr.addColorStop(1, "#1a2a5a"); g.fillStyle = gr; g.fillRect(0, 0, 512, 288);
      g.fillStyle = "#3a6aff"; g.globalAlpha = 0.85; g.fillRect(70, 90, 120, 74); g.fillRect(300, 84, 140, 80); g.globalAlpha = 1;
      g.fillStyle = "#9ac0ff"; for (let k = 0; k < 6; k++) g.fillRect(80 + k * 18, 120 + (k % 3) * 8, 10, 30);
      g.fillStyle = "#060a18"; g.fillRect(0, 200, 512, 88); g.fillStyle = "#14204a"; g.fillRect(0, 196, 512, 6);
      for (let k = 0; k < 40; k++) { g.fillStyle = ["#3cf26a", "#ffcc4a", "#ff4a4a", "#4ac8ff"][k % 4]; g.fillRect(20 + k * 12, 214, 5, 5); }
      g.fillStyle = "#060a18"; g.beginPath(); g.ellipse(250, 190, 26, 30, 0, 0, TAU); g.fill(); g.fillRect(222, 200, 56, 60); // an engineer's silhouette
    }), color: new THREE.Color(1, 1, 1).multiplyScalar(0.9) }));
    back.position.set(wx, wy, ZB - 0.9); cr.add(back);
    for (const [px, pz, w2, d2] of [[wx - W / 2 - 0.5, ZB - 0.45, 0.02, 0.9], [wx + W / 2 + 0.5, ZB - 0.45, 0.02, 0.9]] as [number, number, number, number][]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w2, H + 1, d2), crM); m.position.set(px, wy, pz); cr.add(m); }
    { const m = new THREE.Mesh(new THREE.BoxGeometry(W + 1, 0.02, 0.9), crM); m.position.set(wx, wy - H / 2 - 0.4, ZB - 0.45); cr.add(m); const m2 = m.clone(); m2.position.y = wy + H / 2 + 0.4; cr.add(m2); }
    noInk(cr);
    const gl = new THREE.Mesh(plane(W, H), phong("stGlass", { color: "#2a3a60", specular: "#ffffff", shininess: 120, transparent: true, opacity: 0.32 })); gl.position.set(wx, wy, ZB + 0.03); gl.renderOrder = 3; root.add(gl);
    for (let k = 0; k < 3; k++) { const s = new THREE.Mesh(plane(0.06 + k * 0.04, H * 0.9), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.07, depthWrite: false })); s.position.set(wx - 0.4 + k * 0.18, wy, ZB + 0.04); s.rotation.z = -0.5; s.renderOrder = 4; root.add(noInk(s)); }
    b.add(boxAt(wx - W / 2 - 0.1, wy - H / 2 - 0.12, ZB, wx + W / 2 + 0.1, wy - H / 2 - 0.07, ZB + 0.16), frame);
    pr.add(root, [wx, wy, ZB + 0.35], "#4a6cff", { interior: 1.5 }, { kind: "window", dist: 3.2, name: "ctrlWindow" });
  }
  {
    // backlit banner on the left of the back wall
    const bx = -2.05, by = 1.7, W = 2.5, H = 0.73;
    b.add(rbox(W + 0.08, H + 0.08, 0.06, 0.02), col("#141418"), T(bx, by, ZB + 0.03));
    const bm = new THREE.MeshBasicMaterial({ map: bannerTex() }); bm.color.setScalar(1.25);
    const ban = new THREE.Mesh(plane(W, H), bm); ban.position.set(bx, by, ZB + 0.065); root.add(noInk(ban));
    pr.add(root, [bx, by, ZB + 0.5], "#9a7aff", { interior: 0.7 }, { kind: "window", dist: 2.5, name: "banner" });
  }
  {
    // equipment rack in the back-right corner: rack units with blinking LEDs (an old cart machine + a phone hybrid)
    const rx = 3.05, rz = -1.6, rackM = phong("stRack", { color: "#1c1c20", specular: "#5a5a66", shininess: 40 });
    b.add(boxAt(-0.3, 0, -0.32, 0.3, 1.9, 0.32), rackM, T(rx, 0, rz));
    const ledM = new THREE.MeshBasicMaterial({ vertexColors: true }); const leds: number[] = [], lc: number[] = [];
    for (let u = 0; u < 12; u++) {
      const y = 0.15 + u * 0.14; b.add(boxAt(-0.012, 0, -0.27, 0.0, 0.12, 0.27), col(u % 3 ? "#2a2a30" : "#3a3a42"), T(rx - 0.3, y, rz));
      for (let k = 0; k < 6; k++) { const c3 = new THREE.Color(["#3cf26a", "#ffcc4a", "#ff4a4a", "#4ac8ff"][(u + k) % 4]).multiplyScalar(hash(u, k) > 0.35 ? 3 : 0.3); const p = V(rx - 0.315, y + 0.06, rz - 0.2 + k * 0.04); for (const q of [[0, 0.012, 0.012], [0, -0.012, 0.012], [0, -0.012, -0.012], [0, 0.012, 0.012], [0, -0.012, -0.012], [0, 0.012, -0.012]]) { leds.push(p.x + q[0], p.y + q[1], p.z + q[2]); lc.push(c3.r, c3.g, c3.b); } }
    }
    const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.Float32BufferAttribute(leds, 3)); lg.setAttribute("color", new THREE.Float32BufferAttribute(lc, 3));
    const ledMesh = new THREE.Mesh(lg, ledM); ledMesh.material.side = THREE.DoubleSide; root.add(noInk(ledMesh));
    ao.blob(rx, rz, 0.5, 0.5);
  }
  // ---------------------------------------------------------------- side walls: posters, clock, door, whiteboard
  const frameM = phong("stPosterFrame", { color: "#1a1a1a", specular: "#888888", shininess: 60 });
  const poster = (x: number, z: number, ry: number, tex: THREE.Texture, key: string) => {
    const M = T(x, 1.65, z, ry); b.at(M, boxAt(-0.43, -0.62, -0.02, 0.43, 0.62, 0.02), frameM);
    b.at(M, plane(0.8, 1.16), printed("stPoster" + key, tex, 0.3), T(0, 0, 0.022));
    b.at(M, plane(0.8, 1.16), phong("stPosterGlass", { color: "#ffffff", specular: "#ffffff", shininess: 140, transparent: true, opacity: 0.08 }), T(0, 0, 0.026));
  };
  poster(-XW + 0.03, 0.5, Math.PI / 2, posterBigfoot(), "bf");
  poster(XW - 0.03, 0.5, -Math.PI / 2, posterUFO(), "ufo");
  // brass picture lights over both posters (warm practicals: pools on the side walls)
  for (const s2 of [-1, 1]) {
    const M = T(s2 * (XW - 0.03), 2.38, 0.5, -s2 * Math.PI / 2), brassM = phong("stBrass", { color: "#c9973e", specular: "#ffe6a8", shininess: 70 });
    b.at(M, cyl(0.035, 0.035, 0.44, 14).rotateZ(Math.PI / 2), brassM, T(0, 0, 0.13));
    b.at(M, rod(V(0, -0.02, 0.0), V(0, 0, 0.12), 0.01, 6), brassM);
    const glowB = new THREE.Mesh(boxAt(-0.2, -0.008, -0.02, 0.2, 0.0, 0.02), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd8a0").multiplyScalar(3) })); glowB.applyMatrix4(M.clone().multiply(T(0, -0.03, 0.13))); root.add(noInk(glowB));
    const p = V(0, -0.12, 0.25).applyMatrix4(M);
    pr.add(root, [p.x, p.y, p.z], "#ffc488", { interior: 1.2 }, { kind: "wall", dist: 2.2, name: "picLight" + s2 });
  }
  {
    // studio clock (left wall): face + red seconds ring
    const M = T(-XW + 0.05, 2.35, -1.8, Math.PI / 2);
    b.at(M, cyl(0.24, 0.24, 0.06, 32).rotateX(Math.PI / 2).translate(0, 0, 0.03), col("#18181a"));
    b.at(M, new THREE.CircleGeometry(0.21, 32), printed("stClock", clockTex("st", 2, 14, { face: "#f4f2ea", ink: "#141414", label: "1170 AM" }), 0.4), T(0, 0, 0.062));
    const ringM = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ff3020").multiplyScalar(2.2) });
    for (let k = 0; k < 60; k++) { if (k > 37) continue; const a = Math.PI / 2 - (k / 60) * TAU; const d = new THREE.Mesh(new THREE.CircleGeometry(0.008, 6), ringM); d.position.set(0.225 * Math.cos(a), 0.225 * Math.sin(a), 0.063).applyMatrix4(M); d.quaternion.setFromRotationMatrix(M); root.add(noInk(d)); }
  }
  {
    // door to the hall (right wall) with a small window + "STUDIO A" plate
    const M = T(XW - 0.02, 0, 2.35, -Math.PI / 2);
    b.at(M, boxAt(-0.55, 0, -0.03, 0.55, 2.1, 0.03), lam("stDoor", { color: "#4a3a30" }));
    b.at(M, boxAt(-0.62, 0, -0.04, 0.62, 2.18, 0.0), col("#26262a"));
    b.at(M, boxAt(-0.12, 1.3, 0.03, 0.12, 1.75, 0.035), phong("stDoorGlass", { color: "#1a2440", specular: "#ffffff", shininess: 100 }));
    b.at(M, cyl(0.025, 0.025, 0.14, 8).rotateZ(Math.PI / 2), phong("stHandle", { color: "#c8c8c8", specular: "#ffffff", shininess: 90 }), T(0.4, 1.0, 0.06));
    b.at(M, plane(0.36, 0.1), printed("stPlate", ptex("stPlateT", 256, 72, (g) => { g.fillStyle = "#d8d8dc"; g.fillRect(0, 0, 256, 72); text(g, "STUDIO A", 128, 38, 40, FONT.bold, "#1a1a1a", "center", 240); }), 0.3), T(0, 1.95, 0.036));
  }
  {
    // whiteboard on the front wall: tonight's topic (seen in the reverse angle)
    const M = T(-1.2, 1.55, ZF - 0.03, Math.PI);
    b.at(M, boxAt(-0.95, -0.55, -0.02, 0.95, 0.55, 0.02), col("#c8c8cc"));
    b.at(M, plane(1.84, 1.04), printed("stWhiteboard", ptex("stWB", 1024, 580, (g, rr) => {
      g.fillStyle = "#f4f4f2"; g.fillRect(0, 0, 1024, 580); for (let i = 0; i < 20; i++) { g.fillStyle = "rgba(160,170,190,0.08)"; g.fillRect(U(rr, 0, 900), U(rr, 0, 500), U(rr, 60, 200), U(rr, 10, 40)); }
      text(g, "TONIGHT:", 60, 90, 70, FONT.hand, "#1a3a9a", "left", 600);
      text(g, "THE KANDAHAR GIANT ???", 80, 210, 76, FONT.hand, "#c81e1e", "left", 900);
      text(g, "- 2002 army story", 100, 320, 52, FONT.hand, "#1a1a1a", "left", 800);
      text(g, "- 'no photos, no body'", 100, 400, 52, FONT.hand, "#1a1a1a", "left", 800);
      text(g, "LINES OPEN 1-800-...", 100, 500, 48, FONT.hand, "#1a7a3a", "left", 800);
    }), 0.25), T(0, 0, 0.022));
    b.at(M, boxAt(-0.9, -0.6, 0.0, 0.9, -0.57, 0.08), col("#a8a8ac"));
  }

  // ---------------------------------------------------------------- the broadcast desk
  const deskTop = phong("stDeskTop", { color: "#2c2a2e", specular: "#6a6a78", shininess: 30 }), deskBody = lam("stDeskBody", { map: ptex("stWalnut", 512, 256, (g, rr) => { g.fillStyle = "#5a3a26"; g.fillRect(0, 0, 512, 256); for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(${rr() < 0.5 ? "40,24,14" : "120,80,50"},${U(rr, 0.2, 0.5)})`; g.lineWidth = U(rr, 1, 4); const y = U(rr, 0, 256); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y + U(rr, -12, 12), 340, y + U(rr, -12, 12), 512, y); g.stroke(); } }) });
  {
    b.add(rbox(2.86, 0.05, 0.86, 0.02), deskTop, T(0, DESK - 0.025, 0));
    b.add(boxAt(-1.4, 0.06, 0.34, 1.4, DESK - 0.05, 0.4), deskBody);
    for (const s of [-1, 1]) b.add(boxAt(-0.04, 0.0, -0.38, 0.04, DESK - 0.05, 0.38), deskBody, T(s * 1.34, 0, 0));
    b.add(boxAt(-1.38, 0.0, -0.36, 1.38, 0.06, 0.38), col("#18181a"));
    // lit station logo + an LED strip under the desk-top lip (cool blue glow)
    b.add(plane(1.1, 0.26), printed("stDeskLogo", ptex("stDeskLogoT", 512, 120, (g) => { g.fillStyle = "#1c1424"; g.fillRect(0, 0, 512, 120); text(g, "1170 AM", 256, 64, 84, FONT.stencil, "#ffb42e", "center", 480); }), 0.6), T(0, 0.48, 0.402));
    const strip = new THREE.Mesh(plane(2.76, 0.012), new THREE.MeshBasicMaterial({ color: new THREE.Color("#4a7aff").multiplyScalar(3) })); strip.position.set(0, DESK - 0.06, 0.402); root.add(noInk(strip));
    ao.blob(0, 0, 1.7, 0.7);
  }
  // mixing console: sloped panel, 12 channel strips (fader cap, slot, 3 knobs, LED meter), master section
  {
    const cx = 0, cz = -0.12, W = 1.1, D = 0.42, slope = 0.12;
    const CM = T(cx, DESK, cz, 0, -slope);
    b.at(CM, boxAt(-W / 2, 0, -D / 2, W / 2, 0.06, D / 2), phong("stConsole", { color: "#3a3c44", specular: "#9a9aa8", shininess: 40 }));
    b.at(CM, boxAt(-W / 2 - 0.02, 0, -D / 2 - 0.02, W / 2 + 0.02, 0.05, D / 2 + 0.02), col("#1a1a1e"));
    const slot = col("#0e0e10"), cap = phong("stFaderCap", { color: "#e6e6ea", specular: "#ffffff", shininess: 60 }), knob = phong("stKnob", { color: "#1e1e22", specular: "#aaaaaa", shininess: 50 });
    const ledPos: number[] = [], ledCol: number[] = [];
    for (let k = 0; k < 12; k++) {
      const x = -W / 2 + 0.06 + k * 0.078 + (k > 9 ? 0.03 : 0);
      b.at(CM, boxAt(x - 0.005, 0.061, -0.18, x + 0.005, 0.062, -0.02), slot);
      const fz = -0.17 + 0.13 * hash(k, 7); b.at(CM, boxAt(x - 0.018, 0.06, fz - 0.012, x + 0.018, 0.085, fz + 0.012), k > 9 ? phong("stFaderRed", { color: "#c8302a", specular: "#ffffff", shininess: 60 }) : cap);
      for (let q = 0; q < 3; q++) b.at(CM, cyl(0.011, 0.013, 0.02, 10), knob, T(x, 0.06, 0.02 + q * 0.045));
      // LED meter: 10 segments (green -> yellow -> red), lit to a per-channel level
      const lvl = 3 + Math.floor(7 * hash(k, 3));
      for (let s = 0; s < 10; s++) {
        const c3 = new THREE.Color(s < 6 ? "#3cff6a" : s < 8 ? "#ffd84a" : "#ff3a2a").multiplyScalar(s < lvl ? 4 : 0.25);
        const p = V(x + 0.028, 0.0615, 0.18 - s * 0.012).applyMatrix4(CM);
        for (const [dx, dz] of [[-0.004, -0.004], [0.004, -0.004], [0.004, 0.004], [-0.004, -0.004], [0.004, 0.004], [-0.004, 0.004]]) { ledPos.push(p.x + dx, p.y + 0.0005, p.z + dz); ledCol.push(c3.r, c3.g, c3.b); }
      }
    }
    const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.Float32BufferAttribute(ledPos, 3)); lg.setAttribute("color", new THREE.Float32BufferAttribute(ledCol, 3));
    const lm = new THREE.Mesh(lg, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })); root.add(noInk(lm));
    // meter bridge with two big VU meters facing the host + glowing
    b.add(boxAt(-0.32, 0, -0.04, 0.32, 0.16, 0.04), col("#1c1c20"), T(0, DESK + 0.06, 0.17));
    for (const s of [-1, 1]) { const vu = new THREE.Mesh(plane(0.2, 0.11), new THREE.MeshBasicMaterial({ map: ptex("stVU", 256, 140, (g) => { g.fillStyle = "#ffe6a8"; g.fillRect(0, 0, 256, 140); g.strokeStyle = "#1a1a1a"; g.lineWidth = 3; g.beginPath(); g.arc(128, 150, 110, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); g.strokeStyle = "#d8201a"; g.beginPath(); g.arc(128, 150, 110, Math.PI * 1.65, Math.PI * 1.8); g.stroke(); g.strokeStyle = "#111"; g.lineWidth = 4; g.beginPath(); g.moveTo(128, 150); g.lineTo(190, 50); g.stroke(); text(g, "VU", 128, 110, 30, FONT.bold, "#1a1a1a", "center", 100); }), color: new THREE.Color(1.6, 1.4, 1.1) })); vu.position.set(s * 0.15, DESK + 0.15, 0.128); vu.rotation.y = Math.PI; root.add(noInk(vu)); }
    pr.add(root, [0, DESK + 0.35, -0.2], "#7ad0a0", { interior: 0.5 }, { kind: "bulb", dist: 1.4, name: "consoleGlow" });
  }
  // two flat monitors on stands, angled in toward the host
  const scrMats: THREE.MeshBasicMaterial[] = [];
  for (const [sx, tex, key] of [[-1.05, waveTex(), "wave"], [1.05, callersTex(), "callers"]] as [number, THREE.Texture, string][]) {
    const ry = Math.atan2(-sx, -0.35); // screen normal in toward the host, mostly sideways
    const M = T(sx, DESK, -0.12, ry);
    b.at(M, cyl(0.09, 0.1, 0.012, 20), col("#18181a"));
    b.at(M, boxAt(-0.02, 0, -0.015, 0.02, 0.3, 0.015), col("#222226"), T(0, 0, -0.03));
    b.at(M, rbox(0.62, 0.4, 0.035, 0.012), phong("stBezel", { color: "#121214", specular: "#666", shininess: 60 }), T(0, 0.43, 0));
    const sm = new THREE.MeshBasicMaterial({ map: tex }); sm.color.setScalar(1.35); scrMats.push(sm);
    const scr = new THREE.Mesh(plane(0.58, 0.36), sm); scr.applyMatrix4(M.clone().multiply(T(0, 0.43, 0.019))); root.add(noInk(scr));
    const pos = V(0, 0.43, 0.35).applyMatrix4(M);
    pr.add(root, [pos.x, pos.y, pos.z], key === "wave" ? "#6ab4ff" : "#7a9aff", { interior: 1.1 }, { kind: "bulb", dist: 2.2, name: "mon" + key });
    void key;
  }
  // desk clutter: mug, papers, headphones, pen, a phone handset / talkback
  {
    const mugM = lam("stMug", { map: ptex("stMugT", 256, 128, (g) => { g.fillStyle = "#e8e4dc"; g.fillRect(0, 0, 256, 128); text(g, "1170", 64, 64, 48, FONT.stencil, "#2a1a4a", "center", 120); g.fillStyle = "#ffb42e"; g.beginPath(); g.arc(160, 64, 22, 0, TAU); g.fill(); g.fillStyle = "#e8e4dc"; g.beginPath(); g.arc(170, 58, 20, 0, TAU); g.fill(); }) });
    b.add(cyl(0.045, 0.04, 0.11, 18, true), mugM, T(-0.78, DESK, 0.16, 2.2));
    b.add(new THREE.CircleGeometry(0.043, 18).rotateX(-Math.PI / 2), col("#2a160c"), T(-0.78, DESK + 0.095, 0.16));
    b.add(torus(0.032, 0.008, 6, 14, Math.PI), mugM, T(-0.78 + 0.045 * Math.cos(2.2 + Math.PI / 2), DESK + 0.055, 0.16 - 0.045 * Math.sin(2.2 + Math.PI / 2), 2.2 + Math.PI / 2, 0, -Math.PI / 2));
    const paperT = (k: number) => ptex("stPaper" + k, 256, 330, (g, rr) => { paperBase(g, 256, 330, rr); text(g, k === 0 ? "RUNDOWN 2AM" : k === 1 ? "CALL LOG" : "NOTES", 128, 30, 22, FONT.bold, "#222", "center", 220); textLines(g, rr, 20, 64, 216, 11, 22, 13, FONT.type, "rgba(30,30,40,0.8)"); if (k === 2) text(g, "GIANT??", 170, 280, 34, FONT.hand, "#c81e1e", "center", 160); });
    [[-0.45, 0.22, 0.3], [-0.6, 0.12, -0.2], [0.55, 0.2, -0.35], [0.7, 0.06, 0.15], [-0.25, 0.28, 0.9]].forEach(([x, z, a], k) => b.add(plane(0.21, 0.28).rotateX(-Math.PI / 2), printed("stPaperM" + (k % 3), paperT(k % 3), 0.25), T(x, DESK + 0.002 + k * 0.0012, z, a)));
    // headphones lying by the console
    const hp = phong("stPhones", { color: "#1a1a1c", specular: "#777", shininess: 50 });
    b.add(torus(0.1, 0.012, 6, 20, Math.PI), hp, T(0.62, DESK + 0.02, -0.22, 0.4, -Math.PI / 2 + 0.1));
    for (const s of [-1, 1]) b.add(cyl(0.045, 0.05, 0.035, 16), hp, T(0.62 + Math.cos(0.4) * 0.1 * s, DESK, -0.22 - Math.sin(0.4) * 0.1 * s));
    b.add(rod(V(0.62, DESK + 0.01, -0.22), V(0.35, DESK + 0.01, -0.36), 0.004, 4), hp);
    b.add(rod(V(-0.3, DESK + 0.006, 0.25), V(-0.18, DESK + 0.006, 0.31), 0.005, 6), col("#1a3a9a"));
    // talkback / phone hybrid box
    b.add(rbox(0.22, 0.05, 0.14, 0.01), col("#2a2a30"), T(0.82, DESK + 0.025, 0.12, -0.3));
    for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.008, 8).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(k === 0 ? "#3cf26a" : k === 3 ? "#ff4a4a" : "#ffc84a").multiplyScalar(3) })); m.position.set(0.74 + k * 0.035, DESK + 0.052, 0.1 + k * 0.01); root.add(noInk(m)); }
  }
  // warm desk lamp (anglepoise) at the left end: real practical
  {
    const lx = -1.22, lz = -0.25, lm = phong("stLamp", { color: "#1e1e22", specular: "#888", shininess: 50 });
    b.add(cyl(0.08, 0.09, 0.025, 20), lm, T(lx, DESK, lz));
    const j1 = V(lx, DESK + 0.02, lz), j2 = V(lx + 0.06, DESK + 0.36, lz - 0.05), j3 = V(lx + 0.3, DESK + 0.5, lz + 0.02);
    b.add(rod(j1, j2, 0.008, 6), lm); b.add(rod(j2, j3, 0.008, 6), lm);
    b.add(new THREE.ConeGeometry(0.08, 0.13, 18, 1, true).rotateZ(-0.6), lm, T(j3.x + 0.04, j3.y - 0.05, j3.z));
    const bulb = new THREE.Mesh(sph(0.03, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd8a0").multiplyScalar(5) })); bulb.position.set(j3.x + 0.07, j3.y - 0.1, j3.z); root.add(noInk(bulb));
    pr.add(root, [j3.x + 0.08, j3.y - 0.14, j3.z], "#ffb064", { interior: 2.4 }, { kind: "desk", dist: 3.5, name: "deskLamp" });
  }
  // the host mic: boom arm clamped to the back edge, shock mount, big end-address mic, pop filter toward the host
  {
    const [mx, my, mz] = G.mic, dark = phong("stMicBody", { color: "#2a2a2e", specular: "#aaaab4", shininess: 70 }), grille = lam("stGrille", { map: ptex("stGrilleT", 128, 128, (g) => { g.fillStyle = "#4a4a50"; g.fillRect(0, 0, 128, 128); g.fillStyle = "#1a1a1c"; for (let x = 0; x < 128; x += 8) for (let y = 0; y < 128; y += 8) { g.beginPath(); g.arc(x + 4, y + 4, 2.4, 0, TAU); g.fill(); } }) });
    const aim = V(0, 0.32, -0.65).normalize(); // toward the host's mouth
    const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), aim), MM = new THREE.Matrix4().compose(V(mx, my, mz), q, V(1, 1, 1));
    b.at(MM, cyl(0.048, 0.048, 0.2, 24), dark, T(0, -0.16, 0));
    b.at(MM, cyl(0.056, 0.052, 0.13, 24), grille, T(0, 0.03, 0));
    b.at(MM, sph(0.056, 18, 8), grille, T(0, 0.16, 0, 0, 0, 0, [1, 0.45, 1]));
    for (const yb of [-0.0, 0.16]) b.at(MM, torus(0.054, 0.006, 6, 24), phong("stChrome", { color: "#d8dce4", specular: "#ffffff", shininess: 120 }), T(0, yb, 0, 0, Math.PI / 2));
    b.at(MM, cyl(0.032, 0.036, 0.06, 12), col("#141416"), T(0, -0.22, 0));
    b.at(MM, torus(0.085, 0.008, 6, 28), col("#3a3a40"), T(0, -0.07, 0, 0, Math.PI / 2));
    for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU + 0.4; b.at(MM, rod(V(Math.cos(a) * 0.085, -0.07, Math.sin(a) * 0.085), V(Math.cos(a) * 0.05, -0.03, Math.sin(a) * 0.05), 0.003, 3), col("#c83a1a")); }
    // pop filter: ring + translucent mesh, on a gooseneck
    const pf = V(mx, my, mz).addScaledVector(aim, 0.26);
    const pfq = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), aim);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.007, 6, 28), col("#1a1a1c")); ring.position.copy(pf); ring.quaternion.copy(pfq); root.add(ring);
    const mesh2 = new THREE.Mesh(new THREE.CircleGeometry(0.088, 28), new THREE.MeshBasicMaterial({ map: ptex("stPopT", 128, 128, (g) => { g.clearRect(0, 0, 128, 128); g.strokeStyle = "rgba(20,20,24,0.8)"; g.lineWidth = 1.2; for (let x = 0; x < 128; x += 4) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 128); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(128, x); g.stroke(); } }), transparent: true, opacity: 0.7, depthWrite: false, side: THREE.DoubleSide }));
    mesh2.position.copy(pf); mesh2.quaternion.copy(pfq); mesh2.renderOrder = 3; root.add(noInk(mesh2));
    const gn: THREE.Vector3[] = [pf.clone().add(V(0.09, 0, 0)), pf.clone().add(V(0.16, -0.02, 0.06)), V(mx + 0.16, my - 0.02, mz + 0.06), V(mx + 0.2, my + 0.02, mz)];
    b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(gn), 16, 0.006, 5), col("#1a1a1c"));
    // boom: clamp at the desk back edge, two spring-balanced arms, hanging yoke
    const base = V(0.78, DESK, -0.4), p1 = V(0.78, DESK + 0.14, -0.4), elbow = V(0.66, DESK + 0.5, -0.46), top = V(mx + 0.2, my + 0.02, mz);
    const boomM = phong("stBoom", { color: "#1c1c1e", specular: "#888", shininess: 60 });
    b.add(boxAt(-0.04, -0.06, -0.04, 0.04, 0.03, 0.06), boomM, T(base.x, base.y, base.z));
    b.add(rod(base, p1, 0.016, 8), boomM); b.add(rod(p1, elbow, 0.011, 6), boomM); b.add(rod(p1.clone().add(V(0.03, 0, 0)), elbow.clone().add(V(0.03, -0.02, 0)), 0.007, 6), boomM);
    b.add(rod(elbow, top, 0.011, 6), boomM); b.add(rod(elbow.clone().add(V(0, 0.03, 0)), top.clone().add(V(0, 0.03, 0)), 0.007, 6), boomM);
    for (const [a2, c2] of [[p1, elbow], [elbow, top]] as [THREE.Vector3, THREE.Vector3][]) { const mid = a2.clone().lerp(c2, 0.5); b.add(cyl(0.012, 0.012, 0.12, 8), col("#a8a8b0"), new THREE.Matrix4().compose(mid.add(V(0.02, 0.02, 0)), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), c2.clone().sub(a2).normalize()), V(1, 1, 1))); }
    b.add(sph(0.022, 10, 8), boomM, T(elbow.x, elbow.y, elbow.z));
    const yokeTop = top.clone(), micBack = V(mx, my, mz).addScaledVector(aim, -0.2);
    b.add(rod(yokeTop, V(mx + 0.085, my, mz), 0.009, 6), boomM); b.add(sph(0.016, 8, 6), boomM, T(top.x, top.y, top.z));
    b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([micBack, micBack.clone().add(V(0.05, -0.1, 0.05)), elbow.clone().add(V(0.02, -0.05, 0.02)), p1.clone().add(V(0.02, 0, 0.02))]), 20, 0.005, 4), col("#101012"));
  }
  // a tall stool pushed aside, a guest mic stand by the right end, cables on the floor
  {
    const st = phong("stStool", { color: "#2a2a2e", specular: "#888", shininess: 40 });
    b.add(cyl(0.2, 0.2, 0.06, 20), lam("stSeat", { color: "#5a1e26" }), T(1.75, 0.72, -1.45));
    for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU + 0.3; b.add(rod(V(1.75 + Math.cos(a) * 0.08, 0.72, -1.45 + Math.sin(a) * 0.08), V(1.75 + Math.cos(a) * 0.22, 0, -1.45 + Math.sin(a) * 0.22), 0.012, 6), st); }
    b.add(torus(0.16, 0.008, 6, 20), st, T(1.75, 0.3, -1.45, 0, Math.PI / 2));
    ao.blob(1.75, -1.45, 0.35, 0.35);
    b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0.62, 0.01, -0.45), V(0.9, 0.01, -0.9), V(1.6, 0.01, -0.7), V(2.6, 0.01, -1.3), V(3.0, 0.01, -1.4)]), 30, 0.008, 4), col("#0e0e10"));
    b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-1.2, 0.01, -0.35), V(-1.5, 0.01, -0.8), V(-2.4, 0.01, -1.0), V(-3.3, 0.01, -0.6)]), 30, 0.008, 4), col("#0e0e10"));
  }
  // ceiling: two dim recessed cans (warm) + a cable tray
  for (const [x, z] of [[-1.6, 0.9], [1.6, 0.9], [0, 2.6]] as [number, number][]) {
    b.add(cyl(0.11, 0.11, 0.02, 20), col("#18181a"), T(x, CEIL - 0.02, z));
    const can = new THREE.Mesh(new THREE.CircleGeometry(0.08, 20).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd8a8").multiplyScalar(2.2) })); can.position.set(x, CEIL - 0.025, z); root.add(noInk(can));
  }
  pr.add(root, [0, CEIL - 0.3, 2.6], "#ffc890", { interior: 1.4 }, { kind: "pendant", dist: 3.6, name: "can" });
  b.add(boxAt(-XW, CEIL - 0.25, -1.9, XW, CEIL - 0.2, -1.6), col("#3a3a40"));
  shell.build(root, false);
  b.build(root);
  ao.build(root);
  pr.attach(root);

  const update = (f: number) => {
    // tiny life: monitor flicker, waveform scroll
    const t = f / FPS;
    scrMats.forEach((m, i) => m.color.setScalar(1.3 + 0.04 * Math.sin(t * 7 + i * 2)));
    const wave = scrMats[0].map; if (wave) { wave.wrapS = THREE.RepeatWrapping; wave.offset.x = (t * 0.03) % 1; }
    void r; void rng;
  };
  update(0);
  return { root, marks: { ...G }, update: (f) => update(f), env: { indoor: true } };
};



