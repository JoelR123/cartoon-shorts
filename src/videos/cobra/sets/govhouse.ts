// GOVHOUSE (THE COBRA EFFECT): the governor's bathroom-treasury. Room x -3.5..3.5, z -3..3, ceiling 3.5.
// Clawfoot tub along z (water surface y 0.58 at z -1.0), brass tap at its back end (running in the "runs himself a
// bath" shot), animated bubbles + rubber duck; tall arched window in the back wall (x -2.4) with a warm shaft of light;
// treasure chest at x 2.6 whose gold pile top = 0.45 + 0.45 * goldAt(f); pompous portrait over the tub; brass floor
// lamp (bulb = mark lamp); marble floor, tiled dado, gilt mirror, towels, money sacks.
import * as THREE from "three";
import { Batch, T, V, boxAt, cyl, sph, lathe, torus, rod, TAU, U, pick, ptex, text, FONT, blotch, rbox, mesh, plane, flat, lam, phong, col, brass, printed, glowMat, glass, room, tilesTex, checkerTex, viewTex, plasterTex, woodTex, picture, pottedPlant, halo, lightPool, noInk } from "./_interior_kit";
import { AO, Practicals, lightOf, hash, wobble } from "./cobra_kit";
import { Puffs, puffTex } from "./_exterior_kit";
import { rng } from "../paint";
import { goldAt } from "../props";
import { P } from "../timing";
import { SHOTS, FPS } from "../story";
import { GRAY_MARKS } from "./_graybox";
import type { SetBuilder, V3 } from "../contract";

const G = GRAY_MARKS.govhouse;

const portraitTex = () => ptex("cobPortrait", 768, 1024, (g, r) => {
  const W = 768, H = 1024;
  const bg = g.createRadialGradient(W / 2, H * 0.4, 50, W / 2, H / 2, H * 0.7); bg.addColorStop(0, "#6a4a3a"); bg.addColorStop(1, "#2a1a14");
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.fillStyle = "#8a1e22"; g.beginPath(); g.moveTo(0, 0); g.lineTo(220, 0); g.quadraticCurveTo(160, 500, 260, H); g.lineTo(0, H); g.fill(); // drape
  // body: red coat, gold epaulettes, sash, medals
  g.fillStyle = "#b8262a"; g.beginPath(); g.ellipse(W / 2, H * 0.86, 290, 300, 0, Math.PI, 0); g.fill(); g.fillRect(W / 2 - 290, H * 0.86, 580, 200);
  g.fillStyle = "#e8b440"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(W / 2 + s * 240, H * 0.66, 80, 34, s * 0.2, 0, TAU); g.fill(); }
  g.strokeStyle = "#2a5aa8"; g.lineWidth = 60; g.beginPath(); g.moveTo(W / 2 - 220, H * 0.64); g.lineTo(W / 2 + 200, H); g.stroke();
  for (let i = 0; i < 5; i++) { g.fillStyle = pick(r, ["#e8b440", "#d8d8e0", "#e8b440"]); g.beginPath(); g.arc(W / 2 - 150 + i * 46, H * 0.78, 20, 0, TAU); g.fill(); g.fillStyle = pick(r, ["#c2241c", "#2a5aa8"]); g.fillRect(W / 2 - 160 + i * 46, H * 0.74, 20, 26); }
  // head: big round white cartoon head, curled moustache, monocle, tall plumed hat
  g.fillStyle = "#fbf6ee"; g.beginPath(); g.arc(W / 2, H * 0.43, 190, 0, TAU); g.fill();
  g.strokeStyle = "#3a2418"; g.lineWidth = 12; g.stroke();
  g.fillStyle = "#3a2418"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(W / 2 + s * 62, H * 0.41, 16, 20, 0, 0, TAU); g.fill(); }
  g.lineWidth = 8; g.beginPath(); g.moveTo(W / 2 - 100, H * 0.36); g.lineTo(W / 2 - 30, H * 0.375); g.moveTo(W / 2 + 30, H * 0.375); g.lineTo(W / 2 + 100, H * 0.36); g.stroke();
  g.strokeStyle = "#e8b440"; g.lineWidth = 6; g.beginPath(); g.arc(W / 2 + 62, H * 0.41, 38, 0, TAU); g.stroke();
  g.fillStyle = "#3a2418"; g.beginPath(); g.moveTo(W / 2, H * 0.47);
  g.bezierCurveTo(W / 2 - 60, H * 0.44, W / 2 - 130, H * 0.5, W / 2 - 150, H * 0.45); g.bezierCurveTo(W / 2 - 120, H * 0.53, W / 2 - 40, H * 0.52, W / 2, H * 0.49);
  g.bezierCurveTo(W / 2 + 40, H * 0.52, W / 2 + 120, H * 0.53, W / 2 + 150, H * 0.45); g.bezierCurveTo(W / 2 + 130, H * 0.5, W / 2 + 60, H * 0.44, W / 2, H * 0.47); g.fill();
  g.fillStyle = "#1e1e2a"; g.fillRect(W / 2 - 150, H * 0.08, 300, H * 0.17); g.fillRect(W / 2 - 210, H * 0.24, 420, 34);
  g.fillStyle = "#e8b440"; g.fillRect(W / 2 - 150, H * 0.2, 300, 22);
  g.fillStyle = "#f2f2f2"; g.beginPath(); g.ellipse(W / 2 + 120, H * 0.05, 40, 110, 0.5, 0, TAU); g.fill();
  for (let i = 0; i < 30; i++) blotch(g, U(r, 0, W), U(r, 0, H), U(r, 30, 120), 1, "40,20,10", 0.06);
  g.strokeStyle = "rgba(255,240,200,0.08)"; for (let i = 0; i < 200; i++) { g.lineWidth = 2; const x = U(r, 0, W), y = U(r, 0, H); g.beginPath(); g.moveTo(x, y); g.lineTo(x + U(r, -14, 14), y + U(r, -14, 14)); g.stroke(); } // brush strokes
});
const plaqueTex = () => ptex("cobPortPlaque", 512, 96, (g) => { g.fillStyle = "#d8a840"; g.fillRect(0, 0, 512, 96); g.strokeStyle = "#8a6020"; g.lineWidth = 6; g.strokeRect(6, 6, 500, 84); text(g, "HIS EXCELLENCY", 256, 50, 46, FONT.serif, "#4a2a08", "center", 470, "bold"); });
const coinsTex = () => ptex("cobCoinHeap", 512, 512, (g, r) => {
  g.fillStyle = "#b07a1a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 260; i++) { const x = U(r, 0, 512), y = U(r, 0, 512), rad = U(r, 14, 24); g.fillStyle = pick(r, ["#f2c040", "#e8aa2a", "#ffd760", "#d89a20"]); g.beginPath(); g.ellipse(x, y, rad, rad * U(r, 0.5, 1), U(r, 0, 3), 0, TAU); g.fill(); g.strokeStyle = "rgba(120,70,0,0.6)"; g.lineWidth = 2; g.stroke(); g.fillStyle = "rgba(255,250,210,0.6)"; g.beginPath(); g.arc(x - rad * 0.3, y - rad * 0.3, rad * 0.25, 0, TAU); g.fill(); }
});
const sackTex = () => ptex("cobMoneySack", 256, 256, (g, r) => { g.fillStyle = "#c8a46a"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 400; i++) { g.fillStyle = r() < 0.5 ? "rgba(90,60,30,0.2)" : "rgba(255,240,200,0.2)"; g.fillRect(U(r, 0, 256), U(r, 0, 256), 3, 3); } g.fillStyle = "#e8b440"; g.beginPath(); g.arc(128, 150, 50, 0, TAU); g.fill(); text(g, "G", 128, 154, 64, FONT.bold, "#7a4a08", "center", 80); });

export const build: SetBuilder = () => {
  const root = new THREE.Group(); root.name = "set_govhouse";
  const b = new Batch(), ao = new AO(), pr = new Practicals(), r = rng(77);
  const HW = 3.5, HD = 3, CH = 3.5;
  // ---- shell: marble checker floor, teal tile dado, warm damask-ish plaster above, cornice
  room(root, {
    w: HW * 2, d: HD * 2, h: CH, floor: lam("gvFloor", { map: checkerTex("gvMarble", "#f2ead8", "#3a6a68", 8) }), floorTile: 2.4,
    wall: lam("gvWall", { map: plasterTex("gvWall", "#f0c890", 1.2) }), wallTile: [3, 3],
    dado: { mat: lam("gvDado", { map: tilesTex("gvDado", { cols: ["#2f8a8a", "#3a9a96", "#e8e0c8"], grout: "#d8d0bc", tw: 128, th: 128, gloss: 0.3 }) }), h: 1.15, tile: [1, 1] },
    ceiling: lam("gvCeil", { color: "#f4e8d0" }), skirting: brass(), cornice: col("#f4e4c4"), rail: brass(), skipFront: true,
  });
  // ---- window (back wall, x -2.4): arched, painted view, velvet drapes, light shaft + floor pool
  const [wx, wy, wz] = G.window, WW = 1.2, WH = 2.3, wyb = wy - WH / 2;
  const view = new THREE.Mesh(new THREE.PlaneGeometry(WW, WH), new THREE.MeshBasicMaterial({ map: viewTex("spain"), color: new THREE.Color(1, 1, 1).multiplyScalar(1.6) }));
  view.position.set(wx, wy, -HD + 0.01); root.add(view);
  const fr = brass();
  b.add(boxAt(wx - WW / 2 - 0.08, wyb - 0.08, -HD, wx + WW / 2 + 0.08, wyb, -HD + 0.2), col("#f4e4c4"));
  for (const s of [-1, 1]) b.add(boxAt(wx + s * (WW / 2 + 0.04) - 0.04, wyb, -HD, wx + s * (WW / 2 + 0.04) + 0.04, wyb + WH, -HD + 0.06), col("#f4e4c4"));
  b.add(boxAt(wx - WW / 2 - 0.08, wyb + WH, -HD, wx + WW / 2 + 0.08, wyb + WH + 0.12, -HD + 0.08), col("#f4e4c4"));
  b.add(boxAt(wx - 0.02, wyb, -HD, wx + 0.02, wyb + WH, -HD + 0.04), fr); for (let k = 1; k < 4; k++) b.add(boxAt(wx - WW / 2, wyb + k * WH / 4 - 0.015, -HD, wx + WW / 2, wyb + k * WH / 4 + 0.015, -HD + 0.04), fr);
  const velvet = lam("gvVelvet", { color: "#9a1e2a" });
  for (const s of [-1, 1]) {
    const dr = lathe([[0.001, 0], [0.22, 0], [0.16, 0.9], [0.1, 1.3], [0.18, 1.7], [0.24, 2.7], [0.001, 2.7]], 14).scale(1, 1, 0.45);
    b.add(dr, velvet, T(wx + s * (WW / 2 + 0.28), 0, -HD + 0.15));
    b.add(torus(0.1, 0.02, 6, 12), brass(), T(wx + s * (WW / 2 + 0.24), 1.3, -HD + 0.22));
  }
  b.add(rod(V(wx - WW / 2 - 0.6, 2.9, -HD + 0.12), V(wx + WW / 2 + 0.6, 2.9, -HD + 0.12), 0.025), brass());
  const shaftM = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd8a0").multiplyScalar(0.22), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
  const sg = new THREE.BufferGeometry();
  { const a = [V(wx - WW / 2, wyb + WH, -HD + 0.02), V(wx + WW / 2, wyb + WH, -HD + 0.02), V(wx + WW / 2 + 0.3, 0.01, -HD + 2.4), V(wx - WW / 2 + 0.3, 0.01, -HD + 2.4)];
    const c = [V(wx - WW / 2, wyb, -HD + 0.02), V(wx + WW / 2, wyb, -HD + 0.02)];
    const p = [a[0], a[1], a[2], a[0], a[2], a[3], c[0], c[1], a[2], c[0], a[2], a[3], a[0], c[0], a[3], a[1], c[1], a[2]];
    sg.setAttribute("position", new THREE.Float32BufferAttribute(p.flatMap((v) => [v.x, v.y, v.z]), 3)); }
  const shaft = new THREE.Mesh(sg, shaftM); shaft.renderOrder = 8; root.add(noInk(shaft));
  lightPool(root, [wx + 0.35, 0.012, -HD + 2.0], 1.0, "#ffd8a0", 0.25, false, 0.8);
  pr.add(root, [wx + 0.2, wy, -HD + 0.6], "#ffe2b8", { interior: 14, morning: 14 }, { kind: "window" }).always = true;
  // ---- clawfoot tub along z, centred (0, -1.0); rim top 0.66, water 0.58
  const enamel = phong("gvEnamel", { color: "#fbf8f2", specular: "#ffffff", shininess: 80 }), outer = phong("gvTubOut", { color: "#2f7a78", specular: "#c8fff0", shininess: 60 });
  const [tx, ty, tz] = G.tub, TL = 0.84, TW = 0.46;
  const shellG = lathe([[0.001, 0.16], [0.72, 0.16], [0.9, 0.3], [0.98, 0.55], [1.0, 0.66], [1.04, 0.68], [1.0, 0.7], [0.93, 0.68], [0.9, 0.6], [0.85, 0.3], [0.001, 0.24]], 36);
  b.add(shellG.clone(), outer, T(tx, 0, tz, 0, 0, 0, [TW, 1, TL]));
  b.add(lathe([[0.93, 0.68], [0.9, 0.6], [0.85, 0.3], [0.001, 0.24]], 36), enamel, T(tx, 0.002, tz, 0, 0, 0, [TW * 0.99, 1, TL * 0.99]));
  b.add(torus(1, 0.035, 8, 48).rotateX(Math.PI / 2), enamel, T(tx, 0.685, tz, 0, 0, 0, [TW * 1.01, 1, TL * 1.01]));
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const fx = tx + sx * TW * 0.62, fz = tz + sz * TL * 0.68;
    b.add(lathe([[0.001, 0.0], [0.07, 0.0], [0.06, 0.04], [0.035, 0.1], [0.05, 0.2], [0.001, 0.22]], 12), brass(), T(fx, 0, fz));
    for (let k = 0; k < 3; k++) b.add(sph(0.025, 8, 6), brass(), T(fx + Math.cos(k * 2.1 + sx) * 0.05, 0.02, fz + Math.sin(k * 2.1 + sz) * 0.05));
  }
  ao.blob(tx, tz, 0.75, 1.15);
  const water = new THREE.Mesh(new THREE.CircleGeometry(1, 36).rotateX(-Math.PI / 2), phong("gvWater", { color: "#9ad8e8", specular: "#ffffff", shininess: 100, transparent: true, opacity: 0.85 }));
  water.scale.set(TW * 0.9, 1, TL * 0.9); water.position.set(tx, ty, tz); root.add(water);
  // bubbles: instanced spheres, foam mounds, bobbing
  const NB = 260, bubM = phong("gvBubble", { color: "#ffffff", specular: "#ffffff", shininess: 120, emissive: "#c8e8ff", emissiveIntensity: 0.18 });
  const bub = new THREE.InstancedMesh(sph(1, 12, 9), bubM, NB); bub.castShadow = false; root.add(bub);
  const bubs = Array.from({ length: NB }, (_, i) => { const a = hash(i, 1) * TAU, d = Math.sqrt(hash(i, 2)) * 0.95; return { x: Math.cos(a) * d * TW * 0.88, z: Math.sin(a) * d * TL * 0.86, s: 0.03 + 0.07 * hash(i, 3) ** 2 * (0.6 + 0.6 * d), ph: hash(i, 4) * 6 }; });
  // tap + stand pipe at the back end, spout over the rim; running water stream
  const [px2, py2, pz2] = G.tap;
  b.add(cyl(0.035, 0.035, py2 + 0.05, 12), brass(), T(px2, 0, pz2 - 0.12));
  b.add(rod(V(px2, py2 + 0.05, pz2 - 0.12), V(px2, py2 + 0.1, pz2 + 0.05), 0.03, 12), brass());
  b.add(rod(V(px2, py2 + 0.1, pz2 + 0.05), V(px2, py2 - 0.02, pz2 + 0.2), 0.026, 12), brass());
  for (const s of [-1, 1]) { b.add(rod(V(px2 + s * 0.02, py2, pz2 - 0.12), V(px2 + s * 0.14, py2 + 0.05, pz2 - 0.12), 0.015), brass()); b.add(sph(0.04, 10, 8), phong("gvKnob", { color: "#f4f4f4", specular: "#ffffff", shininess: 90 }), T(px2 + s * 0.15, py2 + 0.07, pz2 - 0.12)); }
  const streamM = new THREE.MeshBasicMaterial({ color: new THREE.Color("#d8f4ff").multiplyScalar(1.1), transparent: true, opacity: 0.7, depthWrite: false });
  const stream = new THREE.Mesh(cyl(0.018, 0.026, 1, 10, true), streamM); stream.position.set(px2, ty, pz2 + 0.2); stream.scale.y = py2 - 0.03 - ty; root.add(noInk(stream));
  const splash = new Puffs(puffTex("gvSplash", "rgba(255,255,255,0.9)", "rgba(220,240,255,0.4)"), 8, "#ffffff"); root.add(splash.group);
  // rubber duck
  const duck = new THREE.Group(); root.add(duck);
  { const yel = phong("gvDuck", { color: "#ffd21e", specular: "#fff8c0", shininess: 70 }), ob = phong("gvBeak", { color: "#ff7a1a", specular: "#ffffff", shininess: 60 });
    duck.add(mesh(sph(1, 16, 12), yel, T(0, 0.03, 0, 0, 0, 0, [0.07, 0.05, 0.09])), mesh(sph(0.045, 14, 10), yel, T(0, 0.1, 0.05)), mesh(sph(1, 10, 8), ob, T(0, 0.095, 0.1, 0, 0, 0, [0.025, 0.012, 0.03])));
    for (const s of [-1, 1]) duck.add(mesh(sph(0.008, 6, 6), col("#111111"), T(s * 0.025, 0.115, 0.085))); }
  // ---- portrait over the tub, gilt frame + plaque
  const gilt = phong("gvGilt", { color: "#d8a83a", specular: "#fff0b0", shininess: 70 });
  picture(b, T(0.25, 2.25, -HD + 0.01), 1.05, 1.36, printed("cobPortrait", portraitTex(), 0.18), gilt, 0.11);
  b.add(plane(0.5, 0.09), printed("cobPortPlaque", plaqueTex(), 0.2), T(0.25, 1.48, -HD + 0.05));
  // ---- chest with the gold pile (mark chest = top of the pile when full)
  const [cx, cy, cz] = G.chest, chestW = woodTex("gvChest", "#7a3e22");
  const cw = lam("gvChestW", { map: chestW });
  b.add(boxAt(cx - 0.5, 0, cz - 0.32, cx + 0.5, 0.45, cz + 0.32, 0.6), cw);
  for (const x of [-0.42, 0, 0.42]) b.add(boxAt(cx + x - 0.035, -0.001, cz - 0.335, cx + x + 0.035, 0.455, cz + 0.335), brass());
  b.add(boxAt(cx - 0.06, 0.28, cz + 0.32, cx + 0.06, 0.42, cz + 0.36), brass());
  const lid = new THREE.Group(); lid.position.set(cx, 0.45, cz - 0.32); lid.rotation.x = -1.9; root.add(lid);
  { const lb = new Batch(); lb.add(new THREE.CylinderGeometry(0.32, 0.32, 1.0, 16, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(Math.PI / 2).scale(1, 0.6, 1).translate(0, 0, 0.32), cw); lb.add(boxAt(-0.5, -0.02, 0, 0.5, 0.02, 0.64), cw); for (const x of [-0.42, 0, 0.42]) lb.add(torus(0.33, 0.02, 6, 16, Math.PI).rotateY(Math.PI / 2).scale(1, 0.6, 1).translate(x, 0, 0.32), brass()); lb.build(lid); }
  const heap = new THREE.Group(); heap.position.set(cx, 0.43, cz); root.add(heap);
  const heapM = phong("gvHeap", { map: coinsTex(), specular: "#fff0b0", shininess: 60 });
  heap.add(mesh(sph(1, 24, 12, ).scale(0.56, 0.47, 0.4), heapM));
  const coinG = cyl(0.03, 0.03, 0.006, 16), goldM = phong("gvGold", { color: "#f2b632", specular: "#fff4c0", shininess: 80 });
  for (let i = 0; i < 40; i++) { const a = U(r, 0, TAU), d = Math.sqrt(r()) * 0.5; heap.add(mesh(coinG, goldM, T(Math.cos(a) * d, 0.47 * Math.sqrt(Math.max(0, 1 - (d / 0.56) ** 2)), Math.sin(a) * d * 0.72, 0, U(r, -0.6, 0.6), U(r, -0.6, 0.6)))); }
  for (let i = 0; i < 30; i++) b.add(coinG, goldM, T(cx + U(r, -0.9, 0.7), 0.003, cz + U(r, -0.3, 0.8), 0, U(r, -0.05, 0.05), U(r, -0.05, 0.05)));
  b.add(lathe([[0.001, 0], [0.06, 0], [0.02, 0.03], [0.015, 0.13], [0.07, 0.18], [0.075, 0.26], [0.001, 0.2]], 14), goldM, T(cx - 0.75, 0, cz + 0.35)); // goblet
  for (let i = 0; i < 5; i++) b.add(sph(0.03, 8, 6), phong("gvGem" + (i % 3), { color: ["#d8243a", "#2a7ad8", "#2ab868"][i % 3], specular: "#ffffff", shininess: 120 }), T(cx + U(r, -0.6, 0.5), 0.03, cz + U(r, 0.3, 0.7)));
  ao.blob(cx, cz, 0.85, 0.55);
  // money sacks + gilt mirror on the right wall
  for (let i = 0; i < 4; i++) b.add(lathe([[0.001, 0], [0.2, 0.02], [0.24, 0.18], [0.18, 0.4], [0.07, 0.48], [0.1, 0.56], [0.001, 0.58]], 14).scale(1, 1, 0.8), lam("gvSack", { map: sackTex() }), T(HW - 0.35, 0, -0.9 + i * 0.5, -Math.PI / 2 + U(r, -0.3, 0.3)));
  picture(b, T(HW - 0.01, 1.9, 0.6, -Math.PI / 2), 0.9, 1.3, phong("gvMirror", { color: "#b8d4e0", specular: "#ffffff", shininess: 120, emissive: "#506878", emissiveIntensity: 0.4 }), gilt, 0.1);
  // brass floor lamp (bulb at mark lamp) with a pleated shade
  const [lx, ly, lz] = G.lamp;
  b.add(cyl(0.16, 0.18, 0.04, 20), brass(), T(lx, 0, lz)); b.add(cyl(0.018, 0.018, ly - 0.05, 10), brass(), T(lx, 0.04, lz));
  b.add(lathe([[0.12, 0], [0.14, 0.02], [0.22, 0.28], [0.24, 0.3]], 20).translate(0, 0, 0), phong("gvShade", { color: "#f4dcae", specular: "#ffffff", shininess: 10, side: THREE.DoubleSide, emissive: "#ffb060", emissiveIntensity: 0.35 }), T(lx, ly - 0.12, lz, 0, Math.PI));
  const bulb = new THREE.Mesh(sph(0.05, 10, 8), glowMat("#fff0c8", 6)); bulb.position.set(lx, ly, lz); root.add(noInk(bulb));
  halo(root, [lx, ly - 0.05, lz], 0.9, "#ffcf8a", 0.45);
  pr.add(root, [lx, ly - 0.1, lz], "#ffc070", { interior: 6, morning: 4 }, { kind: "lamp" });
  // towels on a brass rail, a stool with soap + brush, potted palm, bath mat
  b.add(rod(V(-HW + 0.05, 1.1, 0.4), V(-HW + 0.05, 1.1, 1.4), 0.018), brass());
  for (const [z, c] of [[0.65, "#f4f0ea"], [1.12, "#e88aa0"]] as const) b.add(rbox(0.1, 0.7, 0.42, 0.04), lam("gvTowel" + c, { color: c }), T(-HW + 0.08, 0.78, z));
  b.add(cyl(0.2, 0.2, 0.05, 16), lam("gvStool", { map: woodTex("gvStool", "#8a4a2a") }), T(1.0, 0.45, -0.4)); for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU; b.add(rod(V(1.0 + Math.cos(a) * 0.15, 0, -0.4 + Math.sin(a) * 0.15), V(1.0 + Math.cos(a) * 0.12, 0.45, -0.4 + Math.sin(a) * 0.12), 0.018), brass()); }
  b.add(rbox(0.12, 0.05, 0.08, 0.02), lam("gvSoap", { color: "#f2a0c0" }), T(1.0, 0.525, -0.4)); b.add(rbox(0.06, 0.04, 0.2, 0.02), lam("gvBrush", { color: "#a06a3a" }), T(1.08, 0.52, -0.33, 0.4));
  pottedPlant(b, T(-2.9, 0, -0.6), 1.6, "#c0603c", "#4f9a46", 4);
  b.add(rbox(1.1, 0.02, 0.6, 0.01), lam("gvMat", { color: "#2f6aa8" }), T(0.9, 0.01, -0.95));
  // ---- the mounts: crown moulding medallion + small chandelier
  b.add(cyl(0.35, 0.35, 0.04, 24), col("#f4e4c4"), T(0, CH - 0.04, -0.6));
  for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; b.add(rod(V(0, 3.0, -0.6), V(Math.cos(a) * 0.35, 2.85, -0.6 + Math.sin(a) * 0.35), 0.012), brass()); const cm = new THREE.Mesh(sph(0.03, 8, 6), glowMat("#fff0c8", 3)); cm.position.set(Math.cos(a) * 0.35, 2.9, -0.6 + Math.sin(a) * 0.35); root.add(noInk(cm)); }
  b.add(rod(V(0, CH, -0.6), V(0, 2.95, -0.6), 0.015), brass());
  b.build(root);
  ao.build(root);
  pr.attach(root);

  const wRun = P("and runs himself");
  const update = (f: number, t: number, shot: number) => {
    const light = lightOf(shot), time = f / FPS, run = SHOTS[shot - 1]?.word === wRun;
    void light;
    // bubbles
    const M4 = new THREE.Matrix4(), q = new THREE.Quaternion();
    bubs.forEach((bb, i) => { const s = bb.s * (1 + 0.06 * Math.sin(time * 2 + bb.ph)); M4.compose(V(tx + bb.x, ty + s * 0.35 + 0.01 * Math.sin(time * 1.7 + bb.ph), tz + bb.z), q, V(s, s * 0.85, s)); bub.setMatrixAt(i, M4); });
    bub.instanceMatrix.needsUpdate = true;
    const [dx, dy, dz] = G.duck; duck.position.set(dx + 0.02 * Math.sin(time * 0.9), dy - 0.02 + 0.012 * Math.sin(time * 2.1), dz); duck.rotation.set(0.06 * Math.sin(time * 1.6), 0.4 + 0.2 * Math.sin(time * 0.5), 0.05 * Math.sin(time * 2.2));
    stream.visible = run;
    for (let i = 0; i < 8; i++) { const age = (time * 2.5 + i / 8) % 1; splash.set(i, [px2 + Math.cos(i * 2.3) * 0.12 * age, ty + 0.03 + age * 0.12, pz2 + 0.2 + Math.sin(i * 2.3) * 0.12 * age], 0.06 + age * 0.12, run ? 0.6 * (1 - age) : 0, i); }
    splash.done(8);
    const k = goldAt(f); heap.scale.set(1, Math.max(0.04, k), 1);
    lid.rotation.x = -1.9 + wobble(t, 0, 1, 1);
    void dy;
  };
  update(0, 0, 1);
  return { root, marks: { ...G }, update, env: { indoor: true } };
};
void boxAt; void flat; void glass; void pick; void blotch;
