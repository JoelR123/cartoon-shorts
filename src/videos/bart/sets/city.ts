// CITY (BLACK BART): a San Francisco commercial street, 1883, golden hour. Painted Victorian Italianate shopfronts with
// bay windows, bracketed cornices and readable signs (WELLS FARGO & CO. EXPRESS, CALIFORNIA STEAM LAUNDRY, CITY / BAY /
// PACIFIC / CHINA LAUNDRY and more laundries on both sides: the detective checks 91 of them), a barber pole, gas lamps,
// a Market Street cable car on its rails with the cable slot, cobbles, plank + granite sidewalks, telegraph poles and
// wires, bunting, the hills behind covered in rows of houses, the bay with ships glimpsed down the street (-x).
// Hero prop: the "$800 REWARD - BLACK BART - STAGE ROBBER" poster on the Wells Fargo wall (mark poster).
import * as THREE from "three";
import { Batch, T, V, boxAt, cyl, sph, rbox, rod, lam, col, phong, rng, U, ctex, TAU } from "./_interior_kit";
import { AO, Practicals, hash, clamp01, smooth } from "./cobra_kit";
import { dabs } from "./doss_kit";
import { cobbleHD } from "../paint";
import { puffTex, Puffs } from "./_exterior_kit";
import { GRAY_MARKS } from "./_graybox";
import { lightFor } from "./_look";
import { FPS } from "../timing";
import { BEATS, since, detXAt, DET_X0, DET_V } from "../props";
import { wobble } from "./cobra_kit";
import { fbm, instanced, Inst, cloudBank, mountainRing, mixHex } from "./kandahar_kit";
import { gloss, satin, VFONT, sText, weather, shopSign } from "./western_kit";
import type { SetBuild, SetBuilder, V3 } from "../contract";

const G = GRAY_MARKS.city;
const ZF = -4, CURB = 2.4, ZS = 14.5, SY = -0.18; // north facade plane, curb line, south facade plane, street level

// ---------------------------------------------------------------- textures
const sidingTex = () => ctex("ctSiding", 512, 512, (g, r) => {
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 32) { g.fillStyle = "rgba(0,0,0,0.16)"; g.fillRect(0, y + 28, 512, 4); g.fillStyle = "rgba(255,255,255,0.5)"; g.fillRect(0, y, 512, 3); }
  dabs(g, r, 512, 512, "255,255,255", "60,40,30", 260, 20, 5);
});
const brickTex = () => ctex("ctBrick", 512, 512, (g, r) => {
  g.fillStyle = "#e6d8c8"; g.fillRect(0, 0, 512, 512);
  const bh = 21, bw = 64;
  for (let row = 0; row * bh < 512; row++) for (let c = -1; c * bw < 512; c++) {
    const x = c * bw + (row % 2 ? bw / 2 : 0), y = row * bh;
    g.fillStyle = ["#b8503a", "#a8442e", "#c45c40", "#9a3e2c", "#b04a36"][Math.floor(r() * 5)]; g.fillRect(x + 2, y + 2, bw - 4, bh - 4);
    g.fillStyle = "rgba(255,220,190,0.15)"; g.fillRect(x + 2, y + 2, bw - 4, 3);
  }
  dabs(g, r, 512, 512, "255,230,200", "50,20,10", 200, 16, 4);
});
const plankTex = () => ctex("ctPlank", 512, 512, (g, r) => {
  g.fillStyle = "#a07850"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8; i++) { const y = i * 64; g.fillStyle = ["#a87e54", "#94704a", "#b08a5e", "#8c6844"][i % 4]; g.fillRect(0, y + 2, 512, 60); g.fillStyle = "rgba(40,24,12,0.8)"; g.fillRect(0, y, 512, 3); for (let k = 0; k < 14; k++) { g.strokeStyle = `rgba(${r() < 0.5 ? "60,36,18" : "200,160,110"},0.35)`; g.lineWidth = 1.5; const yy = y + U(r, 6, 58); g.beginPath(); g.moveTo(0, yy); g.bezierCurveTo(170, yy + U(r, -4, 4), 340, yy + U(r, -4, 4), 512, yy); g.stroke(); } const jx = U(r, 0, 512); g.fillStyle = "rgba(40,24,12,0.8)"; g.fillRect(jx, y, 3, 64); g.fillStyle = "#3a2a1a"; g.fillRect(jx - 10, y + 14, 4, 4); g.fillRect(jx - 10, y + 46, 4, 4); }
  dabs(g, r, 512, 512, "230,200,160", "50,30,16", 300, 18, 4);
});
const flagTex = () => ctex("ctFlags", 512, 512, (g, r) => {
  g.fillStyle = "#d8d0c0"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 128) for (let x = 0; x < 512; x += 128) { g.fillStyle = ["#e8e0d0", "#d4cab8", "#ddd4c2", "#cfc4b0"][Math.floor(r() * 4)]; g.fillRect(x + 3, y + 3, 122, 122); }
  dabs(g, r, 512, 512, "255,250,240", "60,50,40", 260, 18, 5);
});
/** display window: dark interior, goods on shelves, gold-leaf lettering arc, sky reflection streak */
const shopWinTex = (key: string, kind: "laundry" | "express" | "barber" | "goods", leaf: string) => ctex("ctWin" + key, 512, 640, (g, r) => {
  const W = 512, H = 640;
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#3a3230"); gr.addColorStop(1, "#1e1a18"); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  if (kind === "laundry") {
    for (const sy of [300, 430, 560]) { g.fillStyle = "#5a3e28"; g.fillRect(20, sy, W - 40, 10); for (let x = 30; x < W - 60; x += U(r, 52, 70)) { const n = 2 + Math.floor(r() * 3); for (let k = 0; k < n; k++) { g.fillStyle = r() < 0.15 ? "#c8b48c" : "#f6f2ea"; g.fillRect(x, sy - 16 * (k + 1), 48, 14); g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(x, sy - 16 * (k + 1) + 12, 48, 2); } } }
    for (let i = 0; i < 4; i++) { const x = 60 + i * 110; g.fillStyle = "#faf6ee"; g.beginPath(); g.moveTo(x, 120); g.lineTo(x + 70, 120); g.lineTo(x + 80, 230); g.lineTo(x - 10, 230); g.fill(); g.strokeStyle = "#5a4a3a"; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 10, 116); g.lineTo(x + 80, 116); g.stroke(); }
  } else if (kind === "express") {
    g.fillStyle = "#6a4a2a"; g.fillRect(0, 420, W, 220); g.fillStyle = "#c8a050"; g.fillRect(0, 420, W, 10);
    g.fillStyle = "#2f6a3a"; for (const x of [60, 300]) { g.fillRect(x, 340, 140, 80); g.fillStyle = "#d8b048"; g.fillRect(x + 60, 360, 20, 20); g.fillStyle = "#2f6a3a"; }
    g.strokeStyle = "#c8a050"; g.lineWidth = 4; for (let x = 20; x < W; x += 40) { g.beginPath(); g.moveTo(x, 430); g.lineTo(x, 300); g.stroke(); }
  } else if (kind === "barber") {
    g.fillStyle = "#c8c0b0"; g.fillRect(40, 200, 430, 300); g.fillStyle = "#8a2a2a"; g.fillRect(150, 380, 200, 120); g.fillStyle = "#e8e0d0"; g.fillRect(60, 220, 390, 140);
  } else {
    for (const sy of [300, 450, 590]) { g.fillStyle = "#5a3e28"; g.fillRect(20, sy, W - 40, 10); for (let x = 30; x < W - 50; x += U(r, 40, 60)) { g.fillStyle = ["#c84a3a", "#3a6ab0", "#e8c048", "#4a8a4a", "#e8e0d0"][Math.floor(r() * 5)]; const h = U(r, 30, 80); g.fillRect(x, sy - h, U(r, 26, 40), h); } }
  }
  // gold leaf lettering on the glass
  if (leaf) { g.save(); sText(g, leaf, W / 2, 70, 58, VFONT.serif, "#f2c650", { maxW: W - 50, shadow: "rgba(0,0,0,0.6)", stroke: "#6a4a10", sw: 3 }); g.restore(); }
  // reflection streaks
  g.fillStyle = "rgba(200,220,255,0.18)"; g.beginPath(); g.moveTo(W * 0.15, 0); g.lineTo(W * 0.35, 0); g.lineTo(W * 0.1, H); g.lineTo(-W * 0.1, H); g.fill();
  g.fillStyle = "rgba(255,230,190,0.12)"; g.beginPath(); g.moveTo(W * 0.6, 0); g.lineTo(W * 0.68, 0); g.lineTo(W * 0.48, H); g.lineTo(W * 0.4, H); g.fill();
});
const upperWinTex = () => ctex("ctUpWin", 256, 512, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#8ab4d8"); gr.addColorStop(0.5, "#40566e"); gr.addColorStop(1, "#2a3440"); g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
  g.fillStyle = "#f2ead8"; g.beginPath(); g.moveTo(0, 0); g.lineTo(90, 0); g.quadraticCurveTo(60, 200, 20, 330); g.lineTo(0, 330); g.fill(); g.beginPath(); g.moveTo(256, 0); g.lineTo(166, 0); g.quadraticCurveTo(196, 200, 236, 330); g.lineTo(256, 330); g.fill();
  g.fillStyle = "#f8f4ec"; g.fillRect(0, 248, 256, 14); // sash rail
  g.strokeStyle = "#f8f4ec"; g.lineWidth = 10; g.strokeRect(0, 0, 256, 512); g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 512); g.stroke();
});
const posterTex = () => ctex("ctWanted", 760, 1030, (g, r) => {
  const W = 760, H = 1030;
  g.fillStyle = "#efe2bc"; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) { const x = U(r, 0, W), y = U(r, 0, H), rad = U(r, 40, 160), gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, "rgba(170,130,70,0.14)"); gr.addColorStop(1, "rgba(170,130,70,0)"); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
  const edge = g.createLinearGradient(0, 0, 0, H); edge.addColorStop(0, "rgba(150,110,60,0.25)"); edge.addColorStop(0.08, "rgba(150,110,60,0)"); edge.addColorStop(0.92, "rgba(150,110,60,0)"); edge.addColorStop(1, "rgba(150,110,60,0.3)"); g.fillStyle = edge; g.fillRect(0, 0, W, H);
  g.strokeStyle = "#2a1c12"; g.lineWidth = 8; g.strokeRect(22, 22, W - 44, H - 44); g.lineWidth = 2; g.strokeRect(34, 34, W - 68, H - 68);
  sText(g, "$800", W / 2, 135, 190, VFONT.slab, "#a81e1a", { maxW: W - 90, shadow: "rgba(60,20,10,0.35)" });
  sText(g, "REWARD!", W / 2, 268, 118, VFONT.slab, "#a81e1a", { maxW: W - 90 });
  g.fillStyle = "#2a1c12"; g.fillRect(70, 335, W - 140, 5);
  // the masked man: bowler hat + flour-sack hood with eye holes, duster coat, shotgun
  const cx = W / 2, cy = 520;
  g.fillStyle = "#2a1c12"; g.beginPath(); g.moveTo(cx - 120, cy + 170); g.quadraticCurveTo(cx - 110, cy + 60, cx - 60, cy + 40); g.lineTo(cx + 60, cy + 40); g.quadraticCurveTo(cx + 110, cy + 60, cx + 120, cy + 170); g.fill();
  g.fillStyle = "#f6f0de"; g.strokeStyle = "#2a1c12"; g.lineWidth = 6; g.beginPath(); g.moveTo(cx - 62, cy + 50); g.quadraticCurveTo(cx - 72, cy - 70, cx, cy - 78); g.quadraticCurveTo(cx + 72, cy - 70, cx + 62, cy + 50); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#2a1c12"; g.beginPath(); g.ellipse(cx - 24, cy - 18, 13, 10, 0, 0, TAU); g.ellipse(cx + 24, cy - 18, 13, 10, 0, 0, TAU); g.fill();
  g.beginPath(); g.ellipse(cx, cy - 80, 80, 14, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(cx - 48, cy - 82); g.quadraticCurveTo(cx - 50, cy - 140, cx, cy - 142); g.quadraticCurveTo(cx + 50, cy - 140, cx + 48, cy - 82); g.fill();
  g.lineWidth = 9; g.beginPath(); g.moveTo(cx + 70, cy + 160); g.lineTo(cx + 200, cy - 40); g.stroke();
  sText(g, "BLACK BART", W / 2, 740, 116, VFONT.slab, "#1e140c", { maxW: W - 80 });
  sText(g, "STAGE ROBBER", W / 2, 830, 72, VFONT.slab, "#1e140c", { maxW: W - 120 });
  sText(g, "for the arrest and conviction of the robber of the", W / 2, 895, 24, VFONT.serif, "#2a1c12", { weight: "", maxW: W - 110 });
  sText(g, "U.S. Mail and Express stages.  Apply to", W / 2, 925, 24, VFONT.serif, "#2a1c12", { weight: "", maxW: W - 110 });
  sText(g, "WELLS, FARGO & CO.  -  J. B. HUME, Spec. Officer", W / 2, 965, 26, VFONT.serif, "#2a1c12", { maxW: W - 100 });
  dabs(g, r, W, H, "255,250,230", "90,60,30", 160, 16, 4);
});

type Seg = { k: "win" | "door" | "wall"; a: number; b: number; tex?: string };
type Fac = { x0: number; x1: number; floors: number; wall: string; trim: string; brick?: boolean; sign: string; bg: string; ink: string; sub?: string; ground: Seg[]; win: THREE.Material; bay?: boolean; awning?: [string, string]; door?: string };

export const build: SetBuilder = () => {
  const root = new THREE.Group(); root.name = "set_city";
  const b = new Batch(), ao = new AO(), pr = new Practicals(), r = rng(1883);
  const siding = sidingTex(), brick = brickTex();
  const iron = phong("ctIron", { color: "#2a2a2c", specular: "#8a8a90", shininess: 40 }), brass = phong("ctBrass", { color: "#d8a440", specular: "#fff0b0", shininess: 80 });
  const upWin = phong("ctUpWinM", { map: upperWinTex(), specular: "#ffffff", shininess: 90, emissive: "#ffffff", emissiveMap: upperWinTex(), emissiveIntensity: 0.15 });

  // ---------------------------------------------------------------- ground: sidewalks, curbs, cobbles, rails
  {
    const L = 140;
    const plank = lam("ctPlankM", { map: plankTex() }); const pg = new THREE.PlaneGeometry(L, 3.4).rotateX(-Math.PI / 2); { const uv = pg.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * L / 2, uv.getY(i) * 3.4 / 2); }
    b.add(pg, plank, T(0, 0.0, ZF + 1.7)); b.add(boxAt(-L / 2, -0.4, ZF, L / 2, -0.01, ZF + 3.4), col("#5a4630"));
    const flagM = lam("ctFlagM", { map: flagTex() }); const fg = new THREE.PlaneGeometry(L, 3.0).rotateX(-Math.PI / 2); { const uv = fg.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * L / 2.4, uv.getY(i) * 3.0 / 2.4); }
    b.add(fg, flagM, T(0, 0, -0.6 + 1.5)); b.add(boxAt(-L / 2, -0.4, -0.6, L / 2, -0.01, CURB), col("#8a8070"));
    // granite curbs (north + south)
    b.add(boxAt(-L / 2, SY - 0.1, CURB - 0.25, L / 2, 0.02, CURB), col("#bcb4a6"));
    b.add(boxAt(-L / 2, SY - 0.1, 12.6, L / 2, 0.02, 12.85), col("#bcb4a6"));
    b.add(pg.clone(), plank, T(0, 0.0, 12.85 + 1.7 - 0.05)); b.add(boxAt(-L / 2, -0.4, 12.85, L / 2, -0.01, ZS + 0.1), col("#5a4630"));
    // cobbled street
    const cob = cobbleHD(); const cg = new THREE.PlaneGeometry(L, 10.4).rotateX(-Math.PI / 2); { const uv = cg.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * L / 4.5, uv.getY(i) * 10.4 / 4.5); }
    const cm = new THREE.Mesh(cg, lam("ctCobble", { map: cob, color: "#f4e8d8" })); cm.position.set(0, SY, 7.6); cm.receiveShadow = true; root.add(cm);
    // cable car tracks: rails + cable slot (two tracks)
    for (const tz of [6.8, 9.4]) {
      for (const d of [-0.53, 0.53]) { b.add(boxAt(-L / 2, SY, tz + d - 0.035, L / 2, SY + 0.025, tz + d + 0.035), phong("ctRail", { color: "#8a8a90", specular: "#ffffff", shininess: 90 })); b.add(boxAt(-L / 2, SY - 0.01, tz + d - 0.12, L / 2, SY + 0.006, tz + d + 0.12), col("#6a6258")); }
      b.add(boxAt(-L / 2, SY + 0.004, tz - 0.12, L / 2, SY + 0.008, tz + 0.12), col("#7a7468"));
      b.add(boxAt(-L / 2, SY + 0.006, tz - 0.018, L / 2, SY + 0.012, tz + 0.018), new THREE.MeshBasicMaterial({ color: "#0c0a08" }));
      for (let x = -L / 2 + 3; x < L / 2; x += 9) b.add(boxAt(-0.25, SY + 0.004, tz - 0.32, 0.25, SY + 0.012, tz + 0.32), iron, T(x, 0, 0)); // hatch plates
    }
    ao.wall(-L / 2, ZF, L / 2, ZF, [0, 1], 0.8, 0.6);
    ao.wall(-L / 2, CURB + 0.02, L / 2, CURB + 0.02, [0, 1], 0, 0.35, SY);
  }

  // ---------------------------------------------------------------- facades
  const shopWin = (k: string, kind: "laundry" | "express" | "barber" | "goods", leaf: string) => phong("ctShopWin" + k, { map: shopWinTex(k, kind, leaf), specular: "#ffffff", shininess: 100, emissive: "#ffffff", emissiveMap: shopWinTex(k, kind, leaf), emissiveIntensity: 0.25 });
  const facade = (M0: THREE.Matrix4, f: Fac) => {
    const W = f.x1 - f.x0, cx = (f.x0 + f.x1) / 2, M = M0.clone().multiply(T(cx, 0, 0));
    const H = 4.0 + 3.2 * (f.floors - 1) + 0.6, wallM = f.brick ? lam("ctBrickM" + f.wall, { map: brick, color: f.wall }) : lam("ctSide" + f.wall, { map: siding, color: f.wall });
    const trim = gloss(f.trim, 30), dark = gloss("#2a1e16", 30);
    // body
    const body = boxAt(-W / 2, 0, -9, W / 2, H, 0); { const p = body.getAttribute("position") as THREE.BufferAttribute, uv = body.getAttribute("uv") as THREE.BufferAttribute, n = body.getAttribute("normal") as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const az = Math.abs(n.getZ(i)) > 0.5; uv.setXY(i, (az ? p.getX(i) : p.getZ(i)) / 2.5, p.getY(i) / 2.5); } }
    b.at(M, body, wallM); b.at(M, boxAt(-W / 2 + 0.02, H - 0.05, -8.98, W / 2 - 0.02, H + 0.02, -0.25), col("#6a625a"));
    // storefront: pilasters, sill, windows / door / wall segments
    b.at(M, boxAt(-W / 2, 0, 0, W / 2, 0.45, 0.08), trim);
    for (const x of [-W / 2 + 0.12, W / 2 - 0.12]) { b.at(M, boxAt(-0.14, 0, 0, 0.14, 3.25, 0.16), trim, T(x)); b.at(M, boxAt(-0.18, 3.0, 0, 0.18, 3.25, 0.22), trim, T(x)); }
    for (const s of f.ground) {
      const w = s.b - s.a, c = (s.a + s.b) / 2;
      if (s.k === "win") { b.at(M, new THREE.PlaneGeometry(w - 0.1, 2.35), f.win, T(c, 0.45 + 1.2, 0.03)); b.at(M, boxAt(-w / 2, 0.42, 0, w / 2, 0.5, 0.1), trim, T(c)); b.at(M, boxAt(-w / 2, 2.8, 0, w / 2, 2.9, 0.1), trim, T(c)); b.at(M, boxAt(-0.04, 0.45, 0, 0.04, 2.85, 0.09), trim, T(c)); b.at(M, new THREE.PlaneGeometry(w - 0.1, 0.3), phong("ctTransom", { color: "#3a4a5a", specular: "#ffffff", shininess: 90 }), T(c, 3.0, 0.03)); }
      else if (s.k === "door") {
        b.at(M, boxAt(-w / 2, 0, -0.5, w / 2, 3.05, 0.02), dark, T(c)); // recess
        const dm = gloss(f.door ?? "#5a3420", 40);
        b.at(M, boxAt(-w / 2 + 0.08, 0, -0.48, w / 2 - 0.08, 2.55, -0.42), dm, T(c));
        b.at(M, new THREE.PlaneGeometry(w - 0.4, 1.0), phong("ctDoorGlass", { color: "#46586a", specular: "#ffffff", shininess: 100 }), T(c, 1.85, -0.41));
        b.at(M, sph(0.035, 8, 6), brass, T(c + w / 2 - 0.2, 1.1, -0.4));
        b.at(M, boxAt(-w / 2 - 0.08, 2.55, -0.02, w / 2 + 0.08, 3.05, 0.12), trim, T(c));
        b.at(M, new THREE.PlaneGeometry(w - 0.1, 0.4), phong("ctTransom", { color: "#3a4a5a", specular: "#ffffff", shininess: 90 }), T(c, 2.8, 0.125));
        b.at(M, boxAt(-w / 2, 0, 0, w / 2, 0.06, 0.25), col("#8a8070"), T(c)); // step
      }
    }
    // sign board above the storefront
    const st = shopSign(f.sign.replace(/\W/g, "") + f.bg, f.sign, { bg: f.bg, ink: f.ink, sub: f.sub, w: 1280, h: 220 });
    b.at(M, boxAt(-W / 2 + 0.05, 3.2, 0, W / 2 - 0.05, 3.98, 0.12), trim);
    b.at(M, new THREE.PlaneGeometry(W - 0.3, 0.68), phong("ctSignM" + f.sign + f.bg, { map: st, specular: "#ffffff", shininess: 50, emissive: "#ffffff", emissiveMap: st, emissiveIntensity: 0.22 }), T(0, 3.59, 0.125));
    // upper floors: bay window or tall windows with hoods
    for (let fl = 1; fl < f.floors; fl++) {
      const y0 = 4.0 + 3.2 * (fl - 1);
      b.at(M, boxAt(-W / 2, y0 - 0.06, 0, W / 2, y0 + 0.06, 0.14), trim); // belt course
      const bay = f.bay && W >= 4.2;
      const nW = bay ? 2 : Math.max(2, Math.floor(W / 1.4));
      const xs = bay ? [-W / 2 + 0.75, W / 2 - 0.75] : Array.from({ length: nW }, (_, i) => -W / 2 + (W / nW) * (i + 0.5));
      for (const x of xs) {
        b.at(M, new THREE.PlaneGeometry(0.75, 1.75), upWin, T(x, y0 + 0.75 + 0.87, 0.03));
        b.at(M, boxAt(-0.48, y0 + 0.6, 0, 0.48, y0 + 0.7, 0.14), trim, T(x)); b.at(M, boxAt(-0.5, y0 + 2.5, 0, 0.5, y0 + 2.62, 0.2), trim, T(x)); b.at(M, boxAt(-0.42, y0 + 2.62, 0, 0.42, y0 + 2.72, 0.16), trim, T(x));
        for (const s of [-0.43, 0.43]) b.at(M, boxAt(-0.05, y0 + 0.7, 0, 0.05, y0 + 2.5, 0.08), trim, T(x + s));
      }
      if (bay) { // three-sided Italianate bay window
        const BM = M.clone().multiply(T(0, y0 + 0.4, 0)), bw = 1.5, bd = 0.6, a = Math.atan2(bd, 0.45);
        b.at(BM, boxAt(-bw / 2 - 0.45, 0, 0, bw / 2 + 0.45, 0.3, bd), trim);
        b.at(BM, boxAt(-bw / 2 - 0.45, 2.35, 0, bw / 2 + 0.45, 2.6, bd + 0.06), trim);
        b.at(BM, boxAt(-bw / 2, 0.3, bd - 0.06, bw / 2, 2.35, bd), wallM);
        b.at(BM, new THREE.PlaneGeometry(1.1, 1.7), upWin, T(0, 1.3, bd + 0.01));
        for (const s of [-1, 1]) { const sideL = Math.hypot(0.45, bd); b.at(BM, boxAt(-sideL / 2, 0.3, -0.03, sideL / 2, 2.35, 0.03), wallM, T(s * (bw / 2 + 0.225), 0, bd / 2, s * a)); b.at(BM, new THREE.PlaneGeometry(sideL * 0.6, 1.6), upWin, T(s * (bw / 2 + 0.225) + s * 0.03, 1.3, bd / 2 + 0.035, s * a)); }
        for (let k = 0; k < 5; k++) b.at(BM, boxAt(-0.04, -0.3, 0, 0.04, 0, 0.3), trim, T(-bw / 2 - 0.3 + k * (bw + 0.6) / 4, 0, bd / 2));
      }
    }
    // bracketed cornice + parapet
    b.at(M, boxAt(-W / 2 - 0.1, H - 0.7, 0, W / 2 + 0.1, H - 0.5, 0.25), trim);
    b.at(M, boxAt(-W / 2 - 0.2, H - 0.5, 0, W / 2 + 0.2, H - 0.35, 0.55), trim);
    for (let k = 0; k <= Math.round(W / 0.7); k++) b.at(M, boxAt(-0.06, -0.38, 0, 0.06, 0, 0.42), trim, T(-W / 2 + k * (W / Math.round(W / 0.7)), H - 0.5, 0, 0, 0.0));
    b.at(M, boxAt(-W / 2, H - 0.35, -0.2, W / 2, H + 0.15, 0.05), wallM);
    b.at(M, boxAt(-0.6, H + 0.15, -0.2, 0.6, H + 0.55, 0.05), trim); // pediment block
    // awning
    if (f.awning) {
      const at = ctex("ctAwn" + f.awning.join(""), 256, 128, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = f.awning![i % 2]; g.fillRect(i * 32, 0, 32, 128); } g.fillStyle = "rgba(0,0,0,0.15)"; g.fillRect(0, 100, 256, 28); });
      const ag = new THREE.PlaneGeometry(W - 0.2, 1.5); { const uv = ag.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * (W - 0.2) / 1.2); }
      b.at(M, ag, lam("ctAwnM" + f.awning.join(""), { map: at, side: THREE.DoubleSide }), T(0, 3.1 - 0.45, 0.68, 0, -1.0));
      b.at(M, new THREE.PlaneGeometry(W - 0.2, 0.25), lam("ctAwnM" + f.awning.join(""), { map: at, side: THREE.DoubleSide }), T(0, 2.25, 1.32));
    }
    return H;
  };
  const N = T(0, 0, ZF, 0), S = T(0, 0, ZS, Math.PI);
  const lw = shopWin("ldry", "laundry", "WASHING & IRONING"), lw2 = shopWin("ldry2", "laundry", "SHIRTS 12½¢"), ew = shopWin("exp", "express", "EXPRESS & BANKING"), bw = shopWin("barb", "barber", "SHAVE 10¢  HAIRCUT 25¢"), gw = shopWin("goods", "goods", "DRY GOODS"), gw2 = shopWin("hats", "goods", "HATS & GLOVES");
  const north: Fac[] = [
    { x0: -16.5, x1: -12, floors: 3, wall: "#e8b07a", trim: "#f6efe0", sign: "GOLDEN GATE LAUNDRY", bg: "#1f4a3a", ink: "#f4d070", ground: [{ k: "win", a: -2.1, b: -0.6 }, { k: "door", a: -0.55, b: 0.55 }, { k: "win", a: 0.6, b: 2.1 }], win: lw, bay: true },
    { x0: -12, x1: -8.6, floors: 2, wall: "#a8c8d8", trim: "#ffffff", sign: "BAY LAUNDRY", bg: "#f2ead6", ink: "#1e3e7a", ground: [{ k: "win", a: -1.55, b: -0.4 }, { k: "door", a: -0.35, b: 0.65 }, { k: "win", a: 0.7, b: 1.55 }], win: lw2, awning: ["#2a5a9a", "#f2ead6"] },
    { x0: -8.6, x1: -6.25, floors: 2, wall: "#f2e2b0", trim: "#7a2a22", sign: "BARBER", bg: "#7a2a22", ink: "#ffffff", ground: [{ k: "door", a: -1.0, b: -0.05 }, { k: "win", a: 0.0, b: 1.05 }], win: bw },
    { x0: -6.25, x1: -0.8, floors: 3, wall: "#ffffff", trim: "#3a5a3a", brick: true, sign: "WELLS FARGO & CO. EXPRESS", bg: "#1e3a24", ink: "#f8d468", sub: "BANKING  ·  GOLD DUST BOUGHT  ·  STAGES & STEAMERS", ground: [{ k: "win", a: -2.55, b: -1.0 }, { k: "door", a: -0.95, b: 0.05 }, { k: "wall", a: 0.1, b: 2.6 }], win: ew, door: "#2a4a2a" },
    { x0: -0.8, x1: 1.6, floors: 2, wall: "#f0c8c0", trim: "#ffffff", sign: "CITY LAUNDRY", bg: "#8a2a24", ink: "#fff2d0", ground: [{ k: "win", a: -1.05, b: 0.1 }, { k: "door", a: 0.15, b: 1.05 }], win: lw },
    { x0: 1.6, x1: 6.6, floors: 3, wall: "#f4dc8a", trim: "#ffffff", sign: "CALIFORNIA STEAM LAUNDRY", bg: "#2a3a6a", ink: "#ffd860", sub: "FAMILY WASHING  ·  SHIRTS & COLLARS A SPECIALTY", ground: [{ k: "win", a: -2.35, b: -0.6 }, { k: "door", a: -0.55, b: 0.55 }, { k: "win", a: 0.6, b: 2.35 }], win: lw, bay: true, awning: ["#c83a2a", "#f6eedc"] },
    { x0: 6.6, x1: 9.8, floors: 2, wall: "#c8d8a8", trim: "#5a3a2a", sign: "PACIFIC LAUNDRY", bg: "#f6ecd2", ink: "#7a2418", ground: [{ k: "win", a: -1.45, b: -0.3 }, { k: "door", a: -0.25, b: 0.75 }, { k: "win", a: 0.8, b: 1.45 }], win: lw2 },
    { x0: 9.8, x1: 13.4, floors: 2, wall: "#e89a7a", trim: "#f8e8c8", sign: "CHINA LAUNDRY", bg: "#b8241c", ink: "#ffe070", sub: "SAM LEE  ·  WASHING AND IRONING", ground: [{ k: "door", a: -1.6, b: -0.6 }, { k: "win", a: -0.55, b: 1.6 }], win: lw, awning: ["#e8b030", "#b8241c"] },
    { x0: 13.4, x1: 18, floors: 3, wall: "#b8a8d0".replace("b8a8d0", "a8c0a8"), trim: "#ffffff", sign: "EUREKA LAUNDRY", bg: "#3a2a1a", ink: "#f4d070", ground: [{ k: "win", a: -2.1, b: -0.6 }, { k: "door", a: -0.55, b: 0.55 }, { k: "win", a: 0.6, b: 2.1 }], win: lw2, bay: true },
  ];
  const south: Fac[] = [ // local x of the south side runs -world x (rotated pi): x0..x1 below are -world
    { x0: -16, x1: -11.5, floors: 3, wall: "#f0d0a0", trim: "#ffffff", sign: "STAR LAUNDRY", bg: "#24345a", ink: "#ffe070", ground: [{ k: "win", a: -2.1, b: -0.6 }, { k: "door", a: -0.55, b: 0.55 }, { k: "win", a: 0.6, b: 2.1 }], win: lw, bay: true },
    { x0: -11.5, x1: -7, floors: 2, wall: "#b8d0e0", trim: "#ffffff", sign: "OCCIDENTAL HOTEL", bg: "#5a1e1a", ink: "#ffe8b0", ground: [{ k: "win", a: -2.0, b: -0.6 }, { k: "door", a: -0.55, b: 0.55 }, { k: "win", a: 0.6, b: 2.0 }], win: gw2, awning: ["#2a6a4a", "#f2ead6"] },
    { x0: -7, x1: -3.5, floors: 2, wall: "#e8c0a0", trim: "#4a2a1a", sign: "MISSION LAUNDRY", bg: "#f2e6c8", ink: "#2a4a7a", ground: [{ k: "win", a: -1.6, b: -0.3 }, { k: "door", a: -0.25, b: 0.75 }, { k: "win", a: 0.8, b: 1.6 }], win: lw2 },
    { x0: -3.5, x1: 1.5, floors: 3, wall: "#f2e8d0", trim: "#7a2a22", sign: "DRY GOODS & NOTIONS", bg: "#7a2a22", ink: "#fff0c8", ground: [{ k: "win", a: -2.35, b: -0.6 }, { k: "door", a: -0.55, b: 0.55 }, { k: "win", a: 0.6, b: 2.35 }], win: gw, bay: true, awning: ["#e8b030", "#f6eedc"] },
    { x0: 1.5, x1: 5, floors: 2, wall: "#c0d8b0", trim: "#ffffff", sign: "FRENCH LAUNDRY", bg: "#1e3a5a", ink: "#ffffff", ground: [{ k: "win", a: -1.6, b: -0.3 }, { k: "door", a: -0.25, b: 0.75 }, { k: "win", a: 0.8, b: 1.6 }], win: lw },
    { x0: 5, x1: 9.5, floors: 2, wall: "#e8a888", trim: "#f8f0dc", sign: "SALOON", bg: "#2a1a10", ink: "#f4c860", ground: [{ k: "win", a: -2.0, b: -0.6 }, { k: "door", a: -0.55, b: 0.55 }, { k: "win", a: 0.6, b: 2.0 }], win: gw2 },
    { x0: 9.5, x1: 14, floors: 3, wall: "#f4e4a8", trim: "#ffffff", sign: "UNION STEAM LAUNDRY", bg: "#3a6a3a", ink: "#fff4c0", ground: [{ k: "win", a: -2.0, b: -0.6 }, { k: "door", a: -0.55, b: 0.55 }, { k: "win", a: 0.6, b: 2.0 }], win: lw2, bay: true },
  ];
  north.forEach((f) => facade(N, f));
  south.forEach((f) => facade(S, f));
  // the street continues: simpler facades out to +-60 (both sides), laundry signs among them
  {
    const pal = ["#e8b07a", "#a8c8d8", "#f2e2b0", "#f0c8c0", "#c8d8a8", "#e89a7a", "#f4dc8a", "#d8c0a8", "#b0c8b8"];
    const signs = ["OCEAN LAUNDRY", "HOP SING LAUNDRY", "GEM LAUNDRY", "NEVADA LAUNDRY", "HARDWARE", "DRUGS", "LIVERY", "PIONEER LAUNDRY", "WING LEE LAUNDRY", "CIGARS", "OYSTERS", "LA GRANDE LAUNDRY"];
    let k = 0;
    for (const side of [N, S]) for (const dir of [-1, 1]) {
      let x = dir < 0 ? (side === N ? -16.5 : -16) : (side === N ? 18 : 14);
      while (Math.abs(x) < 62) {
        const W = U(r, 3.6, 5.5), x0 = dir < 0 ? x - W : x, x1 = dir < 0 ? x : x + W;
        facade(side, { x0, x1, floors: 2 + Math.floor(r() * 2), wall: pal[k % pal.length], trim: k % 3 ? "#ffffff" : "#5a3a2a", sign: signs[k % signs.length], bg: ["#1f4a3a", "#7a2a22", "#2a3a6a", "#f2ead6", "#3a2a1a"][k % 5], ink: k % 5 === 3 ? "#7a2418" : "#f4d070", ground: [{ k: "win", a: -W / 2 + 0.3, b: -0.6 }, { k: "door", a: -0.55, b: 0.55 }, { k: "win", a: 0.6, b: W / 2 - 0.3 }], win: k % 2 ? lw : gw, bay: r() < 0.5, awning: r() < 0.35 ? [["#c83a2a", "#2a5a9a", "#2a6a4a"][k % 3], "#f6eedc"] : undefined });
        x += dir * W; k++;
      }
    }
  }

  // ---------------------------------------------------------------- the wanted poster + older bills on the WF wall
  let posterGeo: THREE.BufferGeometry = null as unknown as THREE.BufferGeometry, posterBase = new Float32Array(0);
  {
    const pt = posterTex();
    const pg = new THREE.PlaneGeometry(1.0, 1.35, 6, 6); { const p = pg.getAttribute("position") as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, 0.012 * Math.sin(x * 5 + y * 3) + (x > 0.4 && y < -0.55 ? 0.05 * (x - 0.4) * 10 * (-0.55 - y) * 6 : 0)); } pg.computeVertexNormals(); }
    const pm = new THREE.Mesh(pg, lam("ctWantedM", { map: pt, side: THREE.DoubleSide, emissive: "#ffffff", emissiveMap: pt, emissiveIntensity: 0.22 }));
    pm.position.set(G.poster[0], G.poster[1], ZF + 0.025); pm.rotation.z = -0.015; pm.name = "poster"; root.add(pm);
    posterGeo = pg; posterBase = Float32Array.from((pg.getAttribute("position") as THREE.BufferAttribute).array as Float32Array);
    for (const [x, y] of [[-0.44, 0.62], [0.44, 0.62], [-0.44, -0.62]] as [number, number][]) b.add(sph(0.012, 6, 4), brass, T(G.poster[0] + x, G.poster[1] + y, ZF + 0.04));
    const bill = (key: string, x: number, y: number, w: number, h: number, lines: [string, number, string][], bg: string, rot: number) => {
      const t = ctex("ctBill" + key, 400, Math.round(400 * h / w), (g, rr) => { const H = Math.round(400 * h / w); g.fillStyle = bg; g.fillRect(0, 0, 400, H); let yy = 60; for (const [s, sz, c] of lines) { sText(g, s, 200, yy, sz, VFONT.slab, c, { maxW: 360 }); yy += sz * 1.25; } dabs(g, rr, 400, H, "255,250,230", "90,60,30", 120, 14, 4); });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lam("ctBillM" + key, { map: t, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.15 })); m.position.set(x, y, ZF + 0.018); m.rotation.z = rot; root.add(m);
    };
    bill("stage", -1.05, 2.0, 0.5, 0.7, [["STAGES", 56, "#1e3a24"], ["for", 30, "#333"], ["SONORA", 46, "#7a2418"], ["COPPEROPOLIS", 34, "#7a2418"], ["DAILY 6 A.M.", 34, "#1e1e1e"]], "#f4ecd0", 0.03);
    bill("steamer", -1.1, 1.05, 0.45, 0.55, [["STEAMER", 50, "#2a3a6a"], ["Sacramento", 38, "#1e1e1e"], ["Pier 3", 40, "#7a2418"]], "#e8e0c4", -0.04);
  }

  // ---------------------------------------------------------------- street furniture
  const hb = new Batch();
  // gas lamps (practicals, faint by golden hour)
  const lampGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd890").multiplyScalar(1.6) });
  for (const x of [-12.5, -1.2, 9.5, 22, -24]) {
    const z = 2.05;
    hb.add(cyl(0.08, 0.12, 0.5, 10), iron, T(x, 0, z)); hb.add(cyl(0.045, 0.06, 2.9, 10), iron, T(x, 0.5, z)); hb.add(new THREE.TorusGeometry(0.06, 0.02, 6, 10), iron, T(x, 1.0, z, 0, Math.PI / 2));
    hb.add(boxAt(-0.04, 0, -0.4, 0.04, 0.04, 0.4), iron, T(x, 3.0, z)); // ladder bar
    hb.add(new THREE.CylinderGeometry(0.18, 0.1, 0.42, 4, 1).translate(0, 0.21, 0), phong("ctLampGlass", { color: "#fff0c8", specular: "#ffffff", shininess: 90, emissive: "#ffcc70", emissiveIntensity: 0.5, transparent: true, opacity: 0.85 }), T(x, 3.4, z, Math.PI / 4));
    hb.add(cyl(0.05, 0.05, 0.18, 8), lampGlow, T(x, 3.48, z));
    hb.add(new THREE.ConeGeometry(0.26, 0.2, 4).translate(0, 0.1, 0), iron, T(x, 3.82, z, Math.PI / 4)); hb.add(sph(0.04, 8, 6), iron, T(x, 4.05, z));
    pr.add(root, [x, 3.5, z], "#ffcf80", { golden: 4, night: 10, day: 0.001 }, { kind: "lamp", dist: 7 });
    ao.blob(x, z, 0.3, 0.3, 0.006);
  }
  // street-name sign on the lamp at -1.2
  { const t = ctex("ctStreet", 512, 96, (g) => { g.fillStyle = "#1e2a3a"; g.fillRect(0, 0, 512, 96); sText(g, "MONTGOMERY ST.", 256, 50, 60, VFONT.serif, "#f8f0dc", { maxW: 470 }); }); hb.add(new THREE.PlaneGeometry(0.8, 0.15), lam("ctStreetM", { map: t, side: THREE.DoubleSide, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.2 }), T(-1.2, 2.75, 2.05)); }
  // barber pole
  { const t = ctex("ctBarberPole", 256, 512, (g) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 512); for (let k = -4; k < 12; k++) { g.fillStyle = k % 2 ? "#c8201c" : "#1e3e8a"; g.beginPath(); g.moveTo(0, k * 64); g.lineTo(256, k * 64 + 160); g.lineTo(256, k * 64 + 200); g.lineTo(0, k * 64 + 40); g.fill(); } });
    const bp = new THREE.Mesh(cyl(0.1, 0.1, 1.2, 20), phong("ctBarberM", { map: t, specular: "#ffffff", shininess: 90, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.15 })); bp.position.set(-7.3, 1.2, ZF + 0.5); bp.name = "barberPole"; root.add(bp);
    hb.add(sph(0.13, 14, 10), brass, T(-7.3, 2.45, ZF + 0.5)); hb.add(cyl(0.13, 0.13, 0.1, 14), brass, T(-7.3, 1.1, ZF + 0.5)); hb.add(rod(V(-7.3, 1.6, ZF), V(-7.3, 1.6, ZF + 0.42), 0.025, 6), iron);
    (root.userData as Record<string, unknown>).barber = bp;
  }
  // telegraph poles + wires (along the north curb, and across to the south side)
  const poles = [-28, -17, -6.8, 5.6, 16.5, 28];
  for (const x of poles) {
    const z = 2.18;
    hb.add(cyl(0.11, 0.15, 10.5, 10), lam("ctPole", { color: "#7a5a3a" }), T(x, -0.2, z));
    for (const [y, w] of [[9.6, 2.4], [8.9, 2.0]] as [number, number][]) { hb.add(boxAt(-0.07, -0.06, -w / 2, 0.07, 0.06, w / 2), lam("ctPole", { color: "#7a5a3a" }), T(x, y, z)); for (let k = 0; k < 5; k++) hb.add(cyl(0.035, 0.03, 0.1, 8), phong("ctInsul", { color: "#5aa890", specular: "#ffffff", shininess: 90 }), T(x, y + 0.06, z - w / 2 + 0.12 + k * (w - 0.24) / 4)); }
    hb.add(boxAt(-0.02, 0, -0.3, 0.02, 0.04, 0.3), iron, T(x, 5.5, z)); // climbing steps
  }
  const wireM = col("#1e1a18");
  const wire = (a: THREE.Vector3, c: THREE.Vector3, sag: number) => { const m = a.clone().add(c).multiplyScalar(0.5); m.y -= sag; hb.add(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, m, c), 20, 0.008, 3), wireM); };
  for (let i = 0; i < poles.length - 1; i++) for (const [y, w] of [[9.66, 2.4], [8.96, 2.0]] as [number, number][]) for (let k = 0; k < 5; k++) { const z = 2.18 - w / 2 + 0.12 + k * (w - 0.24) / 4; wire(V(poles[i], y, z), V(poles[i + 1], y, z), 0.35 + 0.05 * k); }
  for (const x of [-6.8, 16.5]) { wire(V(x, 8.8, 2.18), V(x - 1.5, 7.8, ZS), 0.6); wire(V(x, 8.8, 2.18), V(x + 1.0, 8.5, ZF), 0.3); }
  // bunting: fans on the Wells Fargo front + a pennant string across the street
  {
    const fanT = ctex("ctFan", 512, 256, (g) => { const c = ["#c8241c", "#f8f4ec", "#1e3a8a"]; for (let k = 3; k > 0; k--) { g.fillStyle = c[3 - k]; g.beginPath(); g.moveTo(256, 0); g.arc(256, 0, k * 80, 0, Math.PI); g.fill(); } g.fillStyle = "rgba(0,0,0,0.12)"; for (let a = 0.2; a < Math.PI; a += 0.4) { g.beginPath(); g.moveTo(256, 0); g.lineTo(256 + Math.cos(a) * 256, Math.sin(a) * 256); g.lineTo(256 + Math.cos(a + 0.05) * 256, Math.sin(a + 0.05) * 256); g.fill(); } });
    const fanM = lam("ctFanM", { map: fanT, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide });
    for (const x of [-5.4, -3.5, -1.6, 2.6, 5.6]) hb.add(new THREE.PlaneGeometry(1.4, 0.7), fanM, T(x, x > 0 ? 6.75 : 6.75, ZF + 0.2, 0, -0.15));
    const penT = ctex("ctPennant", 64, 64, (g) => { g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(0, 0); g.lineTo(64, 0); g.lineTo(32, 64); g.fill(); });
    const pens: Inst[] = [];
    for (const x0 of [-9.5, 12]) { const a = V(x0, 8.0, ZF + 0.3), c = V(x0 + 1.5, 7.6, ZS - 0.3); for (let k = 1; k < 26; k++) { const u = k / 26, p = a.clone().lerp(c, u); p.y -= 1.2 * Math.sin(Math.PI * u); pens.push({ m: T(p.x, p.y - 0.17, p.z, Math.PI / 2 + 0.1, 0, 0, [0.32, 0.36, 1]), c: ["#d8281c", "#f8f4ec", "#1e48a8", "#f2c030", "#2a8a4a"][k % 5] }); } wire(a, c, 1.2); }
    instanced(root, new THREE.PlaneGeometry(1, 1).translate(0, -0.5, 0), lam("ctPenM", { color: "#ffffff", map: penT, alphaTest: 0.4, side: THREE.DoubleSide }), pens, false, "pennants");
  }
  // barrels, crates, laundry baskets, hitching post, trough, sandwich board
  {
    const wood = lam("ctBarrel", { map: ctex("ctBarrelT", 256, 256, (g, rr) => { g.fillStyle = "#9a6a40"; g.fillRect(0, 0, 256, 256); for (let x = 0; x < 256; x += 22) { g.fillStyle = "rgba(50,28,12,0.7)"; g.fillRect(x, 0, 3, 256); } dabs(g, rr, 256, 256, "220,180,130", "50,30,14", 160, 14, 4); }) });
    const barrel = (x: number, z: number) => { hb.add(new THREE.LatheGeometry([[0, 0], [0.26, 0], [0.31, 0.2], [0.33, 0.42], [0.31, 0.64], [0.26, 0.84], [0, 0.84]].map(([a, c]) => new THREE.Vector2(a, c)), 18), wood, T(x, 0, z)); for (const y of [0.1, 0.3, 0.55, 0.74]) hb.add(new THREE.TorusGeometry(y < 0.2 || y > 0.7 ? 0.29 : 0.325, 0.012, 4, 22), iron, T(x, y, z, 0, Math.PI / 2)); ao.blob(x, z, 0.45, 0.45); };
    barrel(-6.6, ZF + 0.6); barrel(-6.0, ZF + 0.45); barrel(7.4, ZF + 0.55); barrel(-13.5, ZF + 0.5);
    const basket = (x: number, z: number, s = 1) => { hb.add(cyl(0.3 * s, 0.24 * s, 0.38 * s, 16), lam("ctWicker", { color: "#c8a060" }), T(x, 0, z)); hb.add(sph(0.3 * s, 14, 8), lam("ctLinen", { color: "#fbf8f0" }), T(x, 0.36 * s, z, 0, 0, 0, [1, 0.42, 1])); ao.blob(x, z, 0.4 * s, 0.4 * s); };
    basket(2.55, ZF + 0.5); basket(3.1, ZF + 0.45, 0.85); basket(5.4, ZF + 0.55); basket(-0.5, ZF + 0.5, 0.9);
    // sandwich board in front of the steam laundry
    { const t = ctex("ctBoard", 256, 384, (g, rr) => { g.fillStyle = "#1e2a1e"; g.fillRect(0, 0, 256, 384); g.strokeStyle = "#c8a060"; g.lineWidth = 10; g.strokeRect(5, 5, 246, 374); sText(g, "SHIRTS", 128, 80, 56, VFONT.slab, "#ffffff", { maxW: 220 }); sText(g, "12½¢", 128, 160, 76, VFONT.slab, "#f4d060"); sText(g, "COLLARS", 128, 245, 40, VFONT.slab, "#ffffff"); sText(g, "2¢", 128, 310, 64, VFONT.slab, "#f4d060"); weather(g, rr, 256, 384, 0.5); });
      const m = lam("ctBoardM", { map: t, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.15 });
      for (const s of [-1, 1]) hb.add(new THREE.PlaneGeometry(0.55, 0.85), m, T(5.9, 0.42, ZF + 1.3 + s * 0.12, s > 0 ? 0 : Math.PI, s * 0.14)); ao.blob(5.9, ZF + 1.3, 0.4, 0.3); }
    // hitching post + trough at the curb (west of the action)
    for (const x of [-9.5, -8.0]) hb.add(cyl(0.06, 0.07, 1.0, 8), iron, T(x, 0, 2.0)); hb.add(rod(V(-9.5, 0.95, 2.0), V(-8.0, 0.95, 2.0), 0.03, 6), iron);
    hb.add(boxAt(-0.9, 0, -0.3, 0.9, 0.55, 0.3), lam("ctTrough", { color: "#7a5a3a" }), T(-15, SY, 3.2)); hb.add(new THREE.PlaneGeometry(1.7, 0.5).rotateX(-Math.PI / 2), phong("ctWater", { color: "#3a6a8a", specular: "#ffffff", shininess: 120 }), T(-15, SY + 0.5, 3.2));
    // fire hydrant
    hb.add(cyl(0.11, 0.13, 0.6, 12), gloss("#b8241c", 40), T(12.5, 0, 1.9)); hb.add(sph(0.12, 12, 8), gloss("#b8241c", 40), T(12.5, 0.62, 1.9)); hb.add(cyl(0.05, 0.05, 0.36, 8), gloss("#b8241c", 40), T(12.5, 0.4, 1.9 - 0.18, 0, Math.PI / 2));
  }
  hb.build(root);

  // ---------------------------------------------------------------- the cable car (Market St. grip car + trailer), stopped
  {
    const cc = new Batch(), cream = gloss("#f2e2b8", 40), maroon = gloss("#7a1e1a", 50), wood = gloss("#9a6a3a", 30), gold = gloss("#e0b040", 60);
    const car = (cx: number, len: number, trailer: boolean, key: string) => {
      const M = T(cx, SY, 6.8);
      cc.at(M, boxAt(-len / 2, 0.55, -1.05, len / 2, 0.75, 1.05), maroon);           // floor / sill
      cc.at(M, boxAt(-len / 2 - 0.25, 0.55, -1.05, -len / 2, 0.68, 1.05), wood); cc.at(M, boxAt(len / 2, 0.55, -1.05, len / 2 + 0.25, 0.68, 1.05), wood);
      const cab = trailer ? len * 0.6 : len * 0.34;
      // enclosed centre saloon with windows, open ends
      const t = ctex("ctCarSide" + key, 1024, 256, (g) => { g.fillStyle = "#f2e2b8"; g.fillRect(0, 0, 1024, 256); g.fillStyle = "#7a1e1a"; g.fillRect(0, 196, 1024, 60); for (let k = 0; k < 6; k++) { g.fillStyle = "#3a4a5a"; g.fillRect(40 + k * 166, 26, 130, 130); g.strokeStyle = "#7a1e1a"; g.lineWidth = 8; g.strokeRect(40 + k * 166, 26, 130, 130); } sText(g, trailer ? "MARKET ST. CABLE RY." : "No. 7", 512, 226, 42, VFONT.slab, "#f4d060", { maxW: 900 }); });
      const sideM = phong("ctCarSideM" + key, { map: t, specular: "#fff8e8", shininess: 50 });
      for (const s of [-1, 1]) cc.at(M, new THREE.PlaneGeometry(cab, 1.45), sideM, T(0, 0.75 + 0.725, s * 1.0, s > 0 ? 0 : Math.PI));
      for (const s of [-1, 1]) cc.at(M, boxAt(-0.04, 0.75, -1.0, 0.04, 2.2, 1.0), cream, T(s * cab / 2));
      // roof: clerestory
      cc.at(M, rbox(len + 0.5, 0.1, 2.3, 0.04), cream, T(0, 2.75, 0)); cc.at(M, rbox(len * 0.8, 0.18, 1.0, 0.04), maroon, T(0, 2.88, 0));
      cc.at(M, boxAt(-len / 2 - 0.25, 2.6, -1.16, len / 2 + 0.25, 2.7, 1.16), maroon);
      for (const x of [-len / 2, -cab / 2, cab / 2, len / 2]) for (const s of [-1, 1]) cc.at(M, cyl(0.035, 0.035, 2.0, 8), gold, T(x, 0.75, s * 1.0));
      // outward-facing benches on the open ends
      if (!trailer) for (const sx of [-1, 1]) { const x0 = sx * (cab / 2 + 0.05), x1 = sx * (len / 2); cc.at(M, boxAt(Math.min(x0, x1), 1.15, -0.35, Math.max(x0, x1), 1.22, 0.35), wood); cc.at(M, boxAt(Math.min(x0, x1), 1.22, -0.05, Math.max(x0, x1), 1.65, 0.05), wood); }
      // trucks + wheels
      for (const x of [-len / 2 + 0.6, len / 2 - 0.6]) for (const s of [-1, 1]) { cc.at(M, cyl(0.26, 0.26, 0.08, 16), iron, T(x, 0.26, s * 0.53, 0, Math.PI / 2)); cc.at(M, cyl(0.29, 0.29, 0.02, 16), iron, T(x, 0.26, s * 0.53 - s * 0.04, 0, Math.PI / 2)); }
      cc.at(M, boxAt(-len / 2 + 0.3, 0.3, -0.7, len / 2 - 0.3, 0.55, 0.7), iron);
      if (!trailer) { cc.at(M, rod(V(0, 0.75, 0), V(0.15, 2.0, 0), 0.03, 6), iron); cc.at(M, sph(0.05, 8, 6), brass, T(0.15, 2.02, 0)); cc.at(M, cyl(0.12, 0.1, 0.2, 10), brass, T(-len / 2 + 0.2, 2.75, 0)); }
      ao.blob(cx, 6.8, len / 2 + 0.4, 1.2, SY + 0.006);
    };
    car(-8.6, 4.0, false, "grip"); car(-13.6, 5.2, true, "trail");
    cc.build(root);
  }

  // ---------------------------------------------------------------- hills behind with rows of houses, the bay down the street
  {
    // north hill (behind the facades) + south hill
    const hill = (z0: number, sgn: number, key: string) => {
      const g = new THREE.PlaneGeometry(420, 220, 140, 70).rotateX(-Math.PI / 2), p = g.getAttribute("position") as THREE.BufferAttribute, cols: number[] = [], c = new THREE.Color();
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), d = p.getZ(i) + 110; const y = Math.max(0, d) * (0.32 + 0.12 * fbm(x * 0.01 + 3, 1)) + 18 * fbm(x * 0.012, d * 0.012 + (sgn > 0 ? 5 : 0)) * smooth(d / 40) - 0.5 - (x < -60 ? (-60 - x) * 0.25 : 0); p.setXYZ(i, x, y, z0 + sgn * d); c.set("#c8b878").lerp(new THREE.Color("#9ab070"), fbm(x * 0.05, d * 0.05)); cols.push(c.r, c.g, c.b); }
      g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3)); g.computeVertexNormals();
      const m = new THREE.Mesh(g, lam("ctHill" + key, { vertexColors: true, side: THREE.DoubleSide })); m.receiveShadow = true; root.add(m);
      return (x: number, d: number) => Math.max(0, d) * (0.32 + 0.12 * fbm(x * 0.01 + 3, 1)) + 18 * fbm(x * 0.012, d * 0.012 + (sgn > 0 ? 5 : 0)) * smooth(d / 40) - 0.5 - (x < -60 ? (-60 - x) * 0.25 : 0);
    };
    const hN = hill(-13, -1, "n"), hS = hill(24, 1, "s");
    const houseT = ctex("ctHouseT", 256, 256, (g) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 256); for (const y of [40, 150]) for (const x of [30, 110, 190]) { g.fillStyle = "#3a4a5a"; g.fillRect(x, y, 40, 70); g.strokeStyle = "#ffffff"; g.lineWidth = 6; g.strokeRect(x - 3, y - 3, 46, 76); g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(x - 6, y - 10, 52, 6); } g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(0, 230, 256, 26); });
    const bodies: Inst[] = [], roofs: Inst[] = [];
    const pal = ["#f2d8a8", "#e8b890", "#c8dce8", "#f4e8c8", "#d8c0d0".replace("d8c0d0", "e8c8b0"), "#b8d0b0", "#f0c0a0", "#ffffff", "#e8d080", "#c8a888"], rp = ["#6a4a3a", "#7a5a48", "#5a4a44", "#8a5a3a", "#4a4a4a"];
    for (const [hf, z0, sgn] of [[hN, -13, -1], [hS, 24, 1]] as [(x: number, d: number) => number, number, number][]) {
      for (let row = 0; row < 26; row++) for (let x = -150; x < 150; x += U(r, 5.5, 8)) {
        const d = 6 + row * U(r, 7, 9); if (r() < 0.12) continue;
        const z = z0 + sgn * d, y = hf(x, d), w = U(r, 4.5, 6.5), h = U(r, 5, 8), dep = U(r, 6, 9), ry = (sgn > 0 ? Math.PI : 0) + U(r, -0.05, 0.05);
        if (y < -1) continue;
        bodies.push({ m: T(x, y - 1, z, ry, 0, 0, [w, h + 1, dep]), c: pal[Math.floor(r() * pal.length)] });
        roofs.push({ m: T(x, y + h, z, ry + Math.PI / 2, 0, 0, [dep * 0.55, U(r, 1.6, 2.6), w * 0.55]), c: rp[Math.floor(r() * rp.length)] });
      }
    }
    instanced(root, new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), lam("ctHouse", { map: houseT, color: "#ffffff" }), bodies, true, "hillHouses");
    const roofG = new THREE.CylinderGeometry(0, 1, 1, 4, 1).rotateY(Math.PI / 4).translate(0, 0.5, 0).scale(1.42, 1, 1.42);
    instanced(root, roofG, lam("ctRoof", { color: "#ffffff" }), roofs, true, "hillRoofs");
    // dark cypress / eucalyptus dots on the hills
    const trees: Inst[] = [];
    for (let i = 0; i < 260; i++) { const sgn = i % 2 ? 1 : -1, x = U(r, -150, 150), d = U(r, 8, 200), z = (sgn > 0 ? 24 : -13) + sgn * d; const y = (sgn > 0 ? hS : hN)(x, d); if (y < 0) continue; const s = U(r, 2, 4); trees.push({ m: T(x, y + s * 0.8, z, 0, 0, 0, [s * 0.8, s * 1.4, s * 0.8]), c: ["#5a7a48", "#4a6a40", "#6a8a50"][i % 3] }); }
    instanced(root, new THREE.IcosahedronGeometry(1, 1), lam("ctTree", { color: "#ffffff" }), trees, true, "hillTrees");
    // the bay (west, -x) with a far shore and ships
    const water = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600).rotateX(-Math.PI / 2), phong("ctBay", { color: "#4a86b8", specular: "#ffe8c0", shininess: 60 }));
    water.position.set(-870, -1.2, 0); root.add(water);
    const masts: Inst[] = [];
    for (let i = 0; i < 26; i++) { const x = U(r, -150, -90), z = U(r, -30, 50); masts.push({ m: T(x, -1.2, z, 0, 0, 0, [0.25, U(r, 16, 26), 0.25]), c: "#4a3a2a" }); }
    instanced(root, new THREE.CylinderGeometry(0.5, 0.7, 1, 6).translate(0, 0.5, 0), lam("ctMast", { color: "#ffffff" }), masts, false, "masts");
    const hulls: Inst[] = []; masts.forEach((m, i) => { const p = V().setFromMatrixPosition(m.m); hulls.push({ m: T(p.x, -1.2, p.z, U(r, 0, TAU) * 0 + 0.2, 0, 0, [9, 2.2, 2.4]), c: ["#2a2420", "#3a2a22", "#f2ead8"][i % 3] }); });
    instanced(root, new THREE.BoxGeometry(1, 1, 1), lam("ctHull", { color: "#ffffff" }), hulls, false, "hulls");
    const far = new THREE.Group(); root.add(far);
    mountainRing(far, { R: 380, depth: 160, h: [30, 80], seed: 6, col: "#8aa0b8", col2: "#6a84a8", haze: "#b0c4d8", hazeK: 0.5, freq: 1.6, name: "eastbay" });
    mountainRing(far, { R: 700, depth: 160, h: [80, 150], seed: 12, col: "#9ab0cc", col2: "#8aa4c4", haze: "#c4d2e2", hazeK: 0.65, freq: 2.0, name: "diablo" });
  }
  // ---------------------------------------------------------------- action props
  // the agent's barrel with a stack of reports (fist slam -> papers fly, props.BEATS.agentSlam)
  const BARREL: V3 = [G.wf[0] + 1.05, 0, G.wf[2] + 0.95];
  const barrelG = new THREE.Group(); barrelG.position.set(...BARREL); root.add(barrelG);
  const papers: THREE.Mesh[] = [];
  {
    const bb = new Batch(), staves = lam("ctBarrel", { color: "#9a6236" });
    bb.add(new THREE.CylinderGeometry(0.3, 0.3, 0.86, 18, 4).translate(0, 0.43, 0), staves);
    { const g = bb; for (const y of [0.1, 0.42, 0.76]) g.add(new THREE.TorusGeometry(0.315, 0.018, 6, 24).rotateX(Math.PI / 2), iron, T(0, y, 0)); }
    bb.add(new THREE.CircleGeometry(0.29, 18).rotateX(-Math.PI / 2), lam("ctBarrelTop", { color: "#b87a48" }), T(0, 0.862, 0));
    const repT = ctex("ctReport", 128, 170, (g, rr) => { g.fillStyle = "#f6f0de"; g.fillRect(0, 0, 128, 170); g.fillStyle = "#3a2a20"; g.fillRect(14, 14, 70, 9); for (let y = 36; y < 160; y += 12) g.fillRect(14, y, 60 + rr() * 40, 3); g.strokeStyle = "#a0281e"; g.lineWidth = 4; g.strokeRect(70, 120, 46, 34); });
    const pmat = lam("ctReportM", { map: repT, side: THREE.DoubleSide, emissive: "#ffffff", emissiveMap: repT, emissiveIntensity: 0.15 });
    for (let k = 0; k < 4; k++) bb.add(new THREE.PlaneGeometry(0.21, 0.28).rotateX(-Math.PI / 2), pmat, T(0.02 * k, 0.865 + k * 0.004, -0.01 * k, k * 0.3));
    bb.build(barrelG);
    for (let k = 0; k < 11; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.28), pmat); m.visible = false; m.castShadow = true; root.add(m); papers.push(m); }
    ao.blob(BARREL[0], BARREL[2], 0.5, 0.5);
  }
  // swinging doors + door bells on the laundries the detective strides past ([world x of the door centre, width])
  const DOORS: [number, number][] = [[10.5, 1.0], [8.45, 1.0], [4.1, 1.1], [1.0, 0.9]];
  const leafs: THREE.Group[] = [], bells: THREE.Group[] = [];
  {
    const glow = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd8a0").multiplyScalar(1.1) });
    const leafM = gloss("#6a3a20", 40), glassM = phong("ctDoorGlass", { color: "#46586a", specular: "#ffffff", shininess: 100 });
    for (const [xc, w] of DOORS) {
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.16, 2.55).translate(0, 1.275, 0), glow); gl.position.set(xc, 0, ZF - 0.405); root.add(gl);
      const hinge = new THREE.Group(); hinge.position.set(xc - w / 2 + 0.08, 0, ZF - 0.385); root.add(hinge); leafs.push(hinge);
      const lb = new Batch(), lw = w - 0.16;
      lb.add(boxAt(0, 0, -0.025, lw, 2.55, 0.025), leafM);
      lb.add(new THREE.PlaneGeometry(lw - 0.24, 1.0), glassM, T(lw / 2, 1.85, 0.027));
      lb.add(sph(0.035, 8, 6), brass, T(lw - 0.12, 1.1, 0.05));
      lb.build(hinge);
      const bell = new THREE.Group(); bell.position.set(xc + w / 2 - 0.25, 2.5, ZF - 0.3); root.add(bell); bells.push(bell);
      const bl = new Batch();
      bl.add(cyl(0.006, 0.006, 0.12, 5), iron, T(0, -0.06, 0));
      bl.add(new THREE.CylinderGeometry(0.03, 0.07, 0.11, 14, 1, true), brass, T(0, -0.175, 0));
      bl.add(sph(0.032, 10, 6), brass, T(0, -0.13, 0));
      bl.add(sph(0.016, 8, 6), iron, T(0, -0.235, 0));
      bl.build(bell);
      b.add(boxAt(-0.01, -0.01, 0, 0.01, 0.01, 0.3), iron, T(xc + w / 2 - 0.25, 2.5, ZF - 0.32));
    }
  }
  // steam from the laundry roof stack
  const steamT = puffTex("ctSteam", "rgba(255,255,255,0.9)", "rgba(240,240,240,0.4)"), steam = new Puffs(steamT, 10, "#ffffff");
  root.add(steam.group);
  b.add(cyl(0.22, 0.25, 2.2, 12), iron, T(5.2, 10.6, -6.5));
  const clouds = cloudBank({ lit: "#fff2dc", mid: "#ffd8b8", shade: "#d8bcb0" }, [[-60, 12, 260, 1], [-20, 20, 320, 2], [20, 10, 240, 3], [60, 18, 280, 4], [100, 9, 220, 5], [140, 15, 280, 6], [180, 10, 260, 7], [-140, 16, 280, 8], [-100, 22, 250, 9], [0, 32, 360, 11], [90, 34, 320, 12], [-40, 42, 320, 13], [160, 30, 300, 16]], 760, 1.0, "clouds");
  root.add(clouds);
  b.build(root);
  ao.build(root);
  pr.attach(root);

  const env: NonNullable<SetBuild["env"]> = {};
  const update = (f: number, _t: number, shot: number) => {
    const light = lightFor(shot), gold = light === "golden" || light === "morning", t = f / FPS;
    if (gold) { env.sky = ["#4a84cc", "#ffd8a0"]; env.fog = ["#f0d4b0", 70, 900]; } else { env.sky = ["#2c74d6", "#cfe6f8"]; env.fog = ["#d6e4ee", 70, 1000]; }
    clouds.children.forEach((c) => ((c as THREE.Mesh).material as THREE.MeshBasicMaterial).color.set(gold ? "#ffffff" : "#ffffff"));
    pr.update(light, f);
    const bp = (root.userData as Record<string, unknown>).barber as THREE.Mesh; if (bp) bp.rotation.y = -t * 1.6;
    for (let i = 0; i < 10; i++) { const u = (t * 0.12 + i / 10) % 1; steam.set(i, [5.2 + u * 1.5, 12.9 + u * 4, -6.5 + u * 0.6], 1.0 + 3 * u, 0.55 * Math.sin(Math.PI * u), i + u); }
    steam.done(10);
    // ---- the wanted poster: lower corner + edge flap in the wind (hard gusts from posterFlap)
    {
      const p = posterGeo.getAttribute("position") as THREE.BufferAttribute, nf = since(f, "posterFlap");
      const A = 0.035 + (nf >= 0 ? 0.2 * Math.exp(-nf / 40) + 0.06 : 0);
      for (let i = 0; i < p.count; i++) {
        const x = posterBase[i * 3], y = posterBase[i * 3 + 1], w = clamp01((0.55 - y) / 1.25) ** 1.6 * clamp01((x + 0.55) / 1.05);
        const wave = 0.55 + 0.45 * Math.sin(f * 0.75 + x * 4 - y * 3) + 0.25 * Math.sin(f * 1.9 + x * 7);
        p.setXYZ(i, x, y + 0.35 * A * w * w * wave, posterBase[i * 3 + 2] + A * w * wave);
      }
      p.needsUpdate = true; posterGeo.computeVertexNormals();
    }
    // ---- agent slams the barrel: it jolts, the reports burst up and flutter down
    {
      const ns = since(f, "agentSlam"), tsl = ns / FPS;
      barrelG.scale.set(1 + wobble(tsl, 0.06, 30, 6), 1 - wobble(tsl, 0.08, 30, 6), 1 + wobble(tsl, 0.06, 30, 6));
      papers.forEach((m, k) => {
        if (ns < 0) { m.visible = false; return; }
        const a = Math.min(ns, 70) / FPS, ang = hash(k, 1) * TAU, v = 0.5 + hash(k, 2) * 0.9, up = 2.4 + hash(k, 3) * 1.4, g = 3.2;
        const tl = (up + Math.sqrt(up * up + 2 * g * 0.86)) / g, tt = Math.min(a, tl), dr = 1 + 0.4 * Math.sin(tt * 4 + k);
        const y = Math.max(0.005, 0.87 + up * tt - 0.5 * g * tt * tt);
        m.visible = true;
        m.position.set(BARREL[0] + Math.cos(ang) * v * tt * dr + 0.1 * Math.sin(tt * 6 + k) * (a < tl ? 1 : 0), y, BARREL[2] + Math.sin(ang) * v * tt * 0.7);
        if (a < tl) m.rotation.set(tt * (3 + k % 3), tt * 2.1 + k, tt * (2 + (k % 4)));
        else m.rotation.set(-Math.PI / 2, 0, k * 0.7);
      });
    }
    // ---- laundry doors swing open as the detective reaches each one, the bell bobs and rings, then closes behind him
    DOORS.forEach(([xc], i) => {
      const live = f >= BEATS.detectiveGo && f < BEATS.clerkPage, d = detXAt(f) - xc;
      const o = live ? smooth((1.6 - d) / 0.45) * smooth((d + 1.3) / 0.6) : 0;
      leafs[i].rotation.y = -1.35 * o;
      const fo = BEATS.detectiveGo - 2 + ((DET_X0 - xc - 1.6) / DET_V) * FPS, fc = fo + (2.9 / DET_V) * FPS;
      bells[i].rotation.z = live ? wobble((f - fo) / FPS, 0.55, 16, 2.2) + wobble((f - fc) / FPS, 0.4, 16, 2.4) : 0;
      bells[i].rotation.x = live ? wobble((f - fo) / FPS - 0.05, 0.25, 13, 2.2) : 0;
    });
    void hash; void clamp01; void mixHex; void satin; void rbox;
  };
  update(0, 0, 1);
  return { root, marks: { ...G }, update, env };
};
