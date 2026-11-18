// LAUNDRY (BLACK BART): inside a San Francisco steam laundry, 1883. Warm lamp-lit shop: a varnished wooden counter
// (top y 0.95, x +-1.5), pigeonhole shelves of folded white shirts and paper parcels with tickets, shirts hanging on
// lines, a riveted vertical steam boiler with brass valves, pipes and a little steam, sad irons on a laundry stove,
// a price board, wall clock, 1883 calendar, kerosene lamps.
// Hero props on the counter: the open leather ledger (mark ledger), THE handkerchief with the laundry mark "F.O.X.7"
// inked large at its +x/+z corner (mark hank), a brass magnifying glass beside it.
import * as THREE from "three";
import { Batch, T, V, boxAt, cyl, sph, rbox, rod, lam, col, phong, rng, U, ctex, TAU } from "./_interior_kit";
import { AO, Practicals, smooth, wobble } from "./cobra_kit";
import { since } from "../props";
import type { V3 } from "../contract";
import { dabs } from "./doss_kit";
import { puffTex, Puffs } from "./_exterior_kit";
import { GRAY_MARKS } from "./_graybox";
import { lightFor } from "./_look";
import { FPS } from "../timing";
import { instanced, Inst } from "./kandahar_kit";
import { gloss, satin, VFONT, sText, weather } from "./western_kit";
import type { SetBuild, SetBuilder } from "../contract";

const G = GRAY_MARKS.laundry;
const XW = 4.2, ZB = -3.2, ZFR = 4.6, CEIL = 3.4, TOP = 0.95;

const floorTex = () => ctex("lnFloor", 1024, 1024, (g, r) => {
  g.fillStyle = "#9a6a40"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 12; i++) { const x = i * 85.3; g.fillStyle = ["#a87444", "#946238", "#b07e4c", "#8c5c34"][i % 4]; g.fillRect(x + 2, 0, 82, 1024); g.fillStyle = "rgba(40,20,8,0.8)"; g.fillRect(x, 0, 3, 1024); for (let k = 0; k < 18; k++) { g.strokeStyle = `rgba(${r() < 0.5 ? "60,30,12" : "210,160,110"},0.3)`; g.lineWidth = 1.5; const xx = x + U(r, 6, 80); g.beginPath(); g.moveTo(xx, 0); g.bezierCurveTo(xx + U(r, -5, 5), 340, xx + U(r, -5, 5), 680, xx, 1024); g.stroke(); } const jy = U(r, 0, 1024); g.fillStyle = "rgba(40,20,8,0.8)"; g.fillRect(x, jy, 85, 3); }
  dabs(g, r, 1024, 1024, "240,200,150", "40,20,8", 500, 20, 5);
});
const wallTex = () => ctex("lnWall", 512, 1024, (g, r) => {
  // upper wall: warm cream paper with a small sprig motif; lower: varnished beadboard wainscot (v < 0.33)
  g.fillStyle = "#f2e2c0"; g.fillRect(0, 0, 512, 1024);
  for (let y = 20; y < 680; y += 60) for (let x = (y / 60) % 2 ? 30 : 0; x < 512; x += 60) { g.fillStyle = "rgba(170,110,70,0.35)"; g.beginPath(); g.ellipse(x, y, 5, 9, 0.6, 0, TAU); g.ellipse(x + 8, y + 4, 5, 9, -0.6, 0, TAU); g.fill(); }
  for (let x = 0; x < 512; x += 128) { g.fillStyle = "rgba(200,150,100,0.12)"; g.fillRect(x, 0, 64, 680); }
  g.fillStyle = "#8a5a32"; g.fillRect(0, 680, 512, 344);
  for (let x = 0; x < 512; x += 32) { g.fillStyle = "rgba(40,20,8,0.6)"; g.fillRect(x, 680, 3, 344); g.fillStyle = "rgba(255,210,160,0.2)"; g.fillRect(x + 3, 680, 3, 344); }
  g.fillStyle = "#5a3418"; g.fillRect(0, 668, 512, 22); g.fillStyle = "#5a3418"; g.fillRect(0, 1000, 512, 24);
  dabs(g, r, 512, 1024, "255,240,210", "60,30,10", 300, 18, 4);
});
const shirtTex = () => ctex("lnShirt", 256, 320, (g) => {
  g.clearRect(0, 0, 256, 320);
  g.fillStyle = "#fbf9f2"; g.beginPath(); g.moveTo(90, 10); g.lineTo(166, 10); g.lineTo(250, 60); g.lineTo(230, 120); g.lineTo(196, 100); g.lineTo(196, 310); g.lineTo(60, 310); g.lineTo(60, 100); g.lineTo(26, 120); g.lineTo(6, 60); g.closePath(); g.fill();
  g.strokeStyle = "rgba(150,150,140,0.7)"; g.lineWidth = 3; g.stroke();
  g.strokeStyle = "rgba(160,160,150,0.8)"; g.beginPath(); g.moveTo(128, 30); g.lineTo(128, 310); g.stroke();
  g.fillStyle = "#c8c8c0"; for (let y = 60; y < 300; y += 44) { g.beginPath(); g.arc(136, y, 4, 0, TAU); g.fill(); }
  g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(96, 10); g.lineTo(128, 40); g.lineTo(160, 10); g.closePath(); g.fill(); g.stroke();
});

export const build: SetBuilder = () => {
  const root = new THREE.Group(); root.name = "set_laundry";
  const b = new Batch(), ao = new AO(), pr = new Practicals(), r = rng(1883);
  const magG = new THREE.Group(); magG.name = "magnifier"; const flipG = new THREE.Group(); flipG.name = "ledgerFlip"; const flipPivot = flipG;
  const brass = phong("lnBrass", { color: "#dcaa48", specular: "#fff2c0", shininess: 90 }), iron = phong("lnIron", { color: "#2e2a28", specular: "#9a9aa0", shininess: 40 });
  const varnish = phong("lnVarnish", { map: ctex("lnVarnishT", 512, 256, (g, rr) => { g.fillStyle = "#74401e"; g.fillRect(0, 0, 512, 256); for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(${rr() < 0.5 ? "50,22,8" : "200,130,70"},${U(rr, 0.2, 0.45)})`; g.lineWidth = U(rr, 1, 3); const y = U(rr, 0, 256); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y + U(rr, -12, 12), 340, y + U(rr, -12, 12), 512, y); g.stroke(); } }), specular: "#ffe0b8", shininess: 70 });
  const wood = (k: string, hex: string) => phong("lnWood" + k, { map: ctex("lnVarnishT", 512, 256, () => undefined), color: hex, specular: "#ffe0b8", shininess: 50 });

  // ---------------------------------------------------------------- room shell
  {
    const fg = new THREE.PlaneGeometry(2 * XW, ZFR - ZB).rotateX(-Math.PI / 2); { const uv = fg.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2 * XW / 4, uv.getY(i) * (ZFR - ZB) / 4); }
    b.add(fg, lam("lnFloorM", { map: floorTex() }), T(0, 0, (ZFR + ZB) / 2));
    const wt = wallTex(), wallM = lam("lnWallM", { map: wt });
    const wall = (w: number, M: THREE.Matrix4) => { const g = new THREE.PlaneGeometry(w, CEIL).translate(0, CEIL / 2, 0); const uv = g.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * w / 1.6); b.add(g, wallM, M); };
    wall(2 * XW, T(0, 0, ZB)); wall(ZFR - ZB, T(-XW, 0, (ZFR + ZB) / 2, Math.PI / 2)); wall(ZFR - ZB, T(XW, 0, (ZFR + ZB) / 2, -Math.PI / 2));
    // wainscot cap + baseboards, ceiling + beams
    for (const [x0, z0, x1, z1] of [[-XW, ZB + 0.02, XW, ZB + 0.06], [-XW, ZB, -XW + 0.04, ZFR], [XW - 0.04, ZB, XW, ZFR]] as [number, number, number, number][]) { b.add(boxAt(x0, 1.1, z0, x1, 1.16, z1), varnish); b.add(boxAt(x0, 0, z0, x1, 0.14, z1), varnish); }
    b.add(new THREE.PlaneGeometry(2 * XW, ZFR - ZB).rotateX(Math.PI / 2), lam("lnCeil", { color: "#c8a878" }), T(0, CEIL, (ZFR + ZB) / 2));
    for (let z = ZB + 0.6; z < ZFR; z += 1.4) b.add(boxAt(-XW, CEIL - 0.22, -0.1, XW, CEIL, 0.1), wood("beam", "#7a4a26"), T(0, 0, z));
    ao.wall(-XW, ZB, XW, ZB, [0, 1], 0.5, 0.5); ao.wall(-XW, ZB, -XW, ZFR, [1, 0], 0.5, 0.5); ao.wall(XW, ZFR, XW, ZB, [-1, 0], 0.5, 0.5);
  }
  // side window (right wall) with daylight + curtains
  {
    const vt = ctex("lnView", 512, 640, (g) => { const gr = g.createLinearGradient(0, 0, 0, 640); gr.addColorStop(0, "#8cc0f0"); gr.addColorStop(0.6, "#ffe8c0"); gr.addColorStop(1, "#d8b890"); g.fillStyle = gr; g.fillRect(0, 0, 512, 640); g.fillStyle = "#d89a6a"; g.fillRect(0, 300, 200, 340); g.fillStyle = "#e8d0a0"; g.fillRect(260, 260, 252, 380); for (const [x, y] of [[40, 340], [120, 340], [300, 300], [400, 300], [300, 420], [400, 420]]) { g.fillStyle = "#4a5a6a"; g.fillRect(x, y, 50, 80); } g.strokeStyle = "#f8f4ec"; g.lineWidth = 16; g.strokeRect(0, 0, 512, 640); g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 640); g.moveTo(0, 320); g.lineTo(512, 320); g.stroke(); });
    const wm = new THREE.MeshBasicMaterial({ map: vt }); wm.color.setScalar(1.25);
    b.add(new THREE.PlaneGeometry(1.4, 1.75), wm, T(XW - 0.01, 1.95, 1.2, -Math.PI / 2));
    b.add(boxAt(-0.06, -0.06, -0.8, 0.06, 0.06, 0.8), varnish, T(XW - 0.05, 1.05, 1.2)); b.add(boxAt(-0.06, -0.06, -0.8, 0.06, 0.06, 0.8), varnish, T(XW - 0.05, 2.86, 1.2));
    for (const s of [-1, 1]) b.add(new THREE.PlaneGeometry(0.5, 2.0), lam("lnCurtain", { color: "#c8443a", side: THREE.DoubleSide }), T(XW - 0.12, 1.9, 1.2 + s * 0.85, -Math.PI / 2));
    pr.add(root, [XW - 0.6, 2.0, 1.2], "#fff0d8", { interior: 5 }, { kind: "window", dist: 7 });
  }

  // ---------------------------------------------------------------- the counter
  {
    b.add(rbox(3.1, 0.06, 0.82, 0.02), phong("lnTop", { map: ctex("lnVarnishT", 512, 256, () => undefined), color: "#b89880", specular: "#a08060", shininess: 40 }), T(0, TOP - 0.03, 0));
    b.add(boxAt(-1.5, 0, -0.32, 1.5, TOP - 0.06, 0.32), wood("ctr", "#a0643a"));
    for (let k = 0; k < 5; k++) { const x = -1.5 + 0.3 + k * 0.6; b.add(boxAt(-0.24, 0.16, 0, 0.24, 0.8, 0.02), wood("panel", "#8a5230"), T(x, 0, 0.32)); b.add(boxAt(-0.2, 0.2, 0, 0.2, 0.76, 0.03), wood("panel2", "#b0744a"), T(x, 0, 0.32)); }
    b.add(boxAt(-1.52, 0, 0.3, 1.52, 0.12, 0.36), varnish); b.add(boxAt(-1.53, TOP - 0.16, 0.32, 1.53, TOP - 0.1, 0.38), varnish);
    ao.blob(0, 0.3, 1.8, 0.5);
    // the open ledger at mark ledger
    {
      const [lx, , lz] = G.ledger;
      const pageT = (key: string, right: boolean) => ctex("lnPage" + key, 512, 700, (g, rr) => {
        g.fillStyle = "#f6ecd2"; g.fillRect(0, 0, 512, 700); g.strokeStyle = "rgba(120,150,200,0.5)"; g.lineWidth = 2; for (let y = 90; y < 680; y += 34) { g.beginPath(); g.moveTo(20, y); g.lineTo(492, y); g.stroke(); }
        g.strokeStyle = "rgba(200,80,80,0.6)"; for (const x of [70, 380]) { g.beginPath(); g.moveTo(x, 40); g.lineTo(x, 690); g.stroke(); }
        sText(g, right ? "Oct. 1883" : "MARKS", 256, 50, 34, VFONT.serif, "#2a1c12");
        const marks = right ? ["F.X.O.3", "J.W.12", "T.R.K.", "F.O.X.7", "A.L.M.9", "P.Q.2"] : ["H.B.", "W.S.4", "C.D.E.1", "M.N.5", "R.T.11", "S.S.8"];
        for (let i = 0; i < 17; i++) { const y = 90 + 34 * i + 22; sText(g, String(i + 1 + (right ? 17 : 0)), 45, y, 20, VFONT.serif, "#3a2a20", { weight: "" }); sText(g, i < 6 ? marks[i] : ["Jones", "Lee", "Brown", "Wong", "Miller", "Smith"][i % 6] + " " + (i % 4 ? "shirts" : "collars"), 90, y, 22, VFONT.hand, "#1e2440", { align: "left", weight: "", maxW: 280 }); sText(g, `${(rr() * 1.2 + 0.1).toFixed(2)}`, 430, y, 22, VFONT.hand, "#1e2440", { weight: "" }); }
        if (right) { g.strokeStyle = "rgba(170,30,20,0.85)"; g.lineWidth = 4; g.beginPath(); g.ellipse(160, 90 + 34 * 3 + 20, 90, 18, 0, 0, TAU); g.stroke(); }
        dabs(g, rr, 512, 700, "255,250,230", "120,90,50", 100, 14, 4);
      });
      const pmL = lam("lnPageL", { map: pageT("L", false), emissive: "#ffffff", emissiveMap: pageT("L", false), emissiveIntensity: 0.15 }), pmR = lam("lnPageR", { map: pageT("R", true), emissive: "#ffffff", emissiveMap: pageT("R", true), emissiveIntensity: 0.15 });
      const M = T(lx, TOP, lz, 0.08);
      b.at(M, rbox(0.62, 0.025, 0.42, 0.01), satin("#5a2a18"), T(0, 0.012, 0));
      for (const s of [-1, 1]) {
        const pg = new THREE.PlaneGeometry(0.29, 0.39, 8, 1).rotateX(-Math.PI / 2), p = pg.getAttribute("position") as THREE.BufferAttribute;
        for (let i = 0; i < p.count; i++) { const x = p.getX(i) + 0.145; p.setY(i, 0.012 + 0.03 * Math.sin(Math.min(1, x / 0.29) * Math.PI * 0.5) * (1 - x / 0.29 * 0.4)); p.setX(i, s * x); }
        pg.computeVertexNormals();
        b.at(M, pg, s < 0 ? pmL : pmR, T(0, 0.025, 0));
        b.at(M, boxAt(0, 0.02, -0.195, 0.29, 0.034, 0.195), col("#efe4c8"), T(0, 0, 0, s > 0 ? 0 : Math.PI));
      }
      b.at(M, boxAt(-0.004, 0.02, -0.2, 0.004, 0.05, 0.2), satin("#5a2a18"));
      // inkwell + dip pen
      b.add(cyl(0.035, 0.04, 0.05, 12), phong("lnInk", { color: "#1a2030", specular: "#ffffff", shininess: 100 }), T(lx - 0.42, TOP, lz - 0.12)); b.add(cyl(0.02, 0.02, 0.012, 10), brass, T(lx - 0.42, TOP + 0.05, lz - 0.12));
      b.add(rod(V(lx - 0.18, TOP + 0.03, lz + 0.14), V(lx + 0.02, TOP + 0.01, lz + 0.2), 0.005, 6), satin("#2a1a10"));
    }
    // the hero handkerchief at mark hank (laundry mark F.O.X.7 at the +x/+z corner)
    {
      const ht = ctex("lnHank", 1024, 1024, (g, rr) => {
        g.fillStyle = "#fdfcf6"; g.fillRect(0, 0, 1024, 1024);
        for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(200,198,186,${U(rr, 0.04, 0.1)})`; g.fillRect(U(rr, 0, 1024), U(rr, 0, 1024), U(rr, 4, 60), 1.5); }
        g.strokeStyle = "rgba(160,158,146,0.9)"; g.setLineDash([16, 10]); g.lineWidth = 5; g.strokeRect(46, 46, 932, 932); g.setLineDash([]);
        g.strokeStyle = "rgba(190,188,176,0.8)"; g.lineWidth = 3; g.strokeRect(30, 30, 964, 964);
        // the laundry mark: inked, slightly bled, big in the corner (canvas bottom-right = +x / +z)
        g.save(); g.translate(700, 850); g.rotate(-0.06);
        g.filter = "blur(3px)"; sText(g, "F.O.X.7", 0, 0, 120, VFONT.serif, "rgba(30,34,80,0.35)", { weight: "bold", maxW: 520 }); g.filter = "none";
        sText(g, "F.O.X.7", 0, 0, 120, VFONT.serif, "#1c2258", { weight: "bold", maxW: 520 });
        g.restore();
      });
      const g = new THREE.PlaneGeometry(0.4, 0.4, 16, 16).rotateX(-Math.PI / 2), p = g.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, 0.004 + 0.012 * Math.max(0, Math.sin(x * 14 + 1.2) * Math.cos(z * 9)) + 0.018 * Math.max(0, -x - 0.12) * 8 * Math.max(0, -z) * 3); }
      g.computeVertexNormals();
      const m = new THREE.Mesh(g, lam("lnHankM", { map: ht, side: THREE.DoubleSide, emissive: "#ffffff", emissiveMap: ht, emissiveIntensity: 0.18 }));
      m.position.set(G.hank[0], TOP + 0.003, G.hank[2]); m.rotation.y = 0.12; m.castShadow = true; m.receiveShadow = true; m.name = "hank"; root.add(m);
    }
    // brass magnifying glass beside it
    {
      const mb = new Batch(), M = T();
      mb.at(M, new THREE.TorusGeometry(0.075, 0.011, 10, 32), brass, T(0, 0, 0, 0, Math.PI / 2));
      mb.at(M, cyl(0.072, 0.072, 0.008, 28), phong("lnLens", { color: "#cfe6ee", specular: "#ffffff", shininess: 140, transparent: true, opacity: 0.3 }), T(0, -0.004, 0));
      mb.at(M, cyl(0.014, 0.012, 0.03, 10), brass, T(0.088, 0, 0, 0, 0, -Math.PI / 2));
      mb.at(M, new THREE.CapsuleGeometry(0.014, 0.13, 4, 10).rotateZ(Math.PI / 2), gloss("#3a1c0e", 60), T(0.19, 0.0, 0));
      mb.build(magG);
      root.add(magG);
    }
    // the page the clerk flips (lies on the right page, turns over the spine onto the left on clerkPage)
    {
      const [lx, , lz] = G.ledger;
      const flipT = ctex("lnPageFlip", 512, 700, (g, rr) => { g.fillStyle = "#f4e8cc"; g.fillRect(0, 0, 512, 700); g.strokeStyle = "rgba(120,150,200,0.5)"; g.lineWidth = 2; for (let y = 90; y < 680; y += 34) { g.beginPath(); g.moveTo(20, y); g.lineTo(492, y); g.stroke(); } sText(g, "Sept. 1883", 256, 50, 34, VFONT.serif, "#2a1c12"); for (let i = 0; i < 15; i++) sText(g, ["Jones", "Lee", "Brown", "Wong", "Miller", "Smith", "Kelly"][i % 7] + " " + (i % 3 ? "shirts" : "collars"), 90, 90 + 34 * i + 22, 22, VFONT.hand, "#1e2440", { align: "left", weight: "", maxW: 280 }); dabs(g, rr, 512, 700, "255,250,230", "120,90,50", 100, 14, 4); });
      const pg = new THREE.PlaneGeometry(0.29, 0.39, 8, 1).rotateX(-Math.PI / 2), p = pg.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i) + 0.145; p.setY(i, 0.003 * Math.sin(Math.min(1, x / 0.29) * Math.PI)); p.setX(i, x); }
      pg.computeVertexNormals();
      const page = new THREE.Mesh(pg, lam("lnPageFlipM", { map: flipT, side: THREE.DoubleSide, emissive: "#ffffff", emissiveMap: flipT, emissiveIntensity: 0.15 }));
      page.castShadow = true; flipG.add(page);
      flipG.position.set(lx, TOP + 0.036, lz); flipG.rotation.y = 0.08; root.add(flipG);
    }
    // counter dressing: bell, ticket spike, folded shirts, wrapped parcels, a scale
    b.add(new THREE.SphereGeometry(0.05, 14, 8, 0, TAU, 0, Math.PI / 2), brass, T(1.15, TOP, 0.15)); b.add(cyl(0.06, 0.06, 0.012, 14), iron, T(1.15, TOP, 0.15)); b.add(cyl(0.006, 0.006, 0.02, 6), brass, T(1.15, TOP + 0.05, 0.15));
    b.add(cyl(0.035, 0.04, 0.015, 10), iron, T(-1.25, TOP, 0.18)); b.add(cyl(0.002, 0.003, 0.16, 6), iron, T(-1.25, TOP, 0.18));
    for (let k = 0; k < 6; k++) b.add(boxAt(-0.04, 0, -0.035, 0.04, 0.002, 0.035), col(["#f6e8b0", "#f0d0d0", "#d8e8f0"][k % 3]), T(-1.25, TOP + 0.03 + k * 0.012, 0.18, k * 0.4));
    const shirtStack = (x: number, y: number, z: number, n: number, ry = 0) => { for (let k = 0; k < n; k++) { b.add(rbox(0.3, 0.05, 0.24, 0.015), satin(k % 5 === 3 ? "#e8eef6" : "#fbf8f0"), T(x, y + 0.025 + k * 0.052, z, ry + (k % 2) * 0.03)); b.add(boxAt(-0.07, 0.049, -0.12, 0.07, 0.052, 0.04), satin("#ffffff"), T(x, y + k * 0.052, z, ry)); } };
    shirtStack(0.95, TOP, -0.1, 5, 0.05); shirtStack(-1.15, TOP, -0.15, 3, -0.1);
    const parcel = (x: number, y: number, z: number, w: number, h: number, d: number, ry: number, tag = true) => { b.add(rbox(w, h, d, 0.02), satin("#c89a62"), T(x, y + h / 2, z, ry)); b.add(boxAt(-w / 2 - 0.003, -0.003, -0.006, w / 2 + 0.003, h + 0.003, 0.006), col("#efe2c4"), T(x, y, z, ry)); b.add(boxAt(-0.006, -0.003, -d / 2 - 0.003, 0.006, h + 0.003, d / 2 + 0.003), col("#efe2c4"), T(x, y, z, ry)); if (tag) b.add(boxAt(-0.03, 0, -0.02, 0.03, 0.002, 0.02), col("#f8f0dc"), T(x + w * 0.3, y + h + 0.003, z, ry + 0.4)); };
    parcel(1.3, TOP, -0.2, 0.32, 0.12, 0.24, 0.2); parcel(1.32, TOP + 0.12, -0.2, 0.26, 0.1, 0.2, -0.1);
  }

  // ---------------------------------------------------------------- back wall: pigeonhole shelves full of shirts + parcels
  {
    const x0 = -2.3, x1 = 2.6, z = ZB + 0.25, H = 2.6, cols = 8, rows = 6, cw = (x1 - x0) / cols, rh = (H - 0.2) / rows;
    const sw = wood("shelf", "#9a5e32");
    b.add(boxAt(x0, 0, ZB, x1, H, ZB + 0.04), wood("shelfBack", "#6a3e1e"));
    for (let i = 0; i <= cols; i++) b.add(boxAt(-0.025, 0, ZB, 0.025, H, z + 0.22), sw, T(x0 + i * cw));
    for (let j = 0; j <= rows; j++) b.add(boxAt(x0, -0.02, ZB, x1, 0.02, z + 0.24), sw, T(0, 0.2 + j * rh));
    b.add(boxAt(x0 - 0.06, H, ZB, x1 + 0.06, H + 0.14, z + 0.3), varnish);
    const folded: Inst[] = [], parcels: Inst[] = [], tags: Inst[] = [];
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const cx = x0 + (i + 0.5) * cw, y = 0.22 + j * rh, kind = (i * 7 + j * 3) % 5;
      if (kind < 3) { const n = 2 + Math.floor(r() * 3); for (let k = 0; k < n; k++) folded.push({ m: T(cx + U(r, -0.02, 0.02), y + 0.03 + k * 0.058, z + 0.02, U(r, -0.06, 0.06), 0, 0, [cw * 0.82, 0.055, 0.3]), c: r() < 0.12 ? "#e4ecf4" : r() < 0.1 ? "#f2e4c8" : "#fbf9f2" }); }
      else { const h = U(r, 0.12, 0.25); parcels.push({ m: T(cx, y + h / 2 + 0.005, z + 0.02, U(r, -0.08, 0.08), 0, 0, [cw * 0.8, h, 0.28]), c: ["#c89a62", "#d8b07a", "#b8885a"][Math.floor(r() * 3)] }); tags.push({ m: T(cx + U(r, -0.1, 0.1), y + h * 0.6, z + 0.165, 0, 0, U(r, -0.3, 0.3), [0.06, 0.08, 0.005]), c: "#fbf2d8" }); }
    }
    instanced(root, rbox(1, 1, 1, 0.12), satin("#ffffff"), folded, true, "foldedShirts");
    instanced(root, rbox(1, 1, 1, 0.06), satin("#ffffff"), parcels, true, "parcels");
    instanced(root, new THREE.BoxGeometry(1, 1, 1), lam("lnTag", { color: "#ffffff", emissive: "#ffffff", emissiveIntensity: 0.15 }), tags, false, "tags");
    // price board above
    const pt = ctex("lnPrice", 1536, 320, (g, rr) => { g.fillStyle = "#1e3a28"; g.fillRect(0, 0, 1536, 320); g.strokeStyle = "#e0b448"; g.lineWidth = 12; g.strokeRect(10, 10, 1516, 300); sText(g, "CALIFORNIA STEAM LAUNDRY", 768, 92, 104, VFONT.slab, "#ffd860", { maxW: 1420, shadow: "rgba(0,0,0,0.6)" }); sText(g, "SHIRTS 12½¢  ·  COLLARS 2¢  ·  CUFFS 4¢  ·  HANDKERCHIEFS 2¢", 768, 210, 56, VFONT.serif, "#fff6e0", { maxW: 1420 }); sText(g, "ALL WORK MARKED  ·  NOT RESPONSIBLE AFTER 30 DAYS", 768, 272, 34, VFONT.serif, "#e8d8a8", { maxW: 1300 }); weather(g, rr, 1536, 320, 0.5); });
    b.add(new THREE.PlaneGeometry(4.0, 0.83), lam("lnPriceM", { map: pt, emissive: "#ffffff", emissiveMap: pt, emissiveIntensity: 0.2 }), T(0.15, 3.05 - 0.1 + 0.02, ZB + 0.03));
  }
  // ---------------------------------------------------------------- steam boiler (back-left corner) + pipes
  const steam = new Puffs(puffTex("lnSteam", "rgba(255,255,255,0.85)", "rgba(250,250,250,0.35)"), 14, "#ffffff"); root.add(steam.group);
  {
    const bx = -3.35, bz = -2.25, boilerM = phong("lnBoiler", { color: "#3a3634", specular: "#c0b8b0", shininess: 50 });
    b.add(cyl(0.62, 0.62, 2.1, 28), boilerM, T(bx, 0.25, bz)); b.add(new THREE.SphereGeometry(0.62, 28, 10, 0, TAU, 0, Math.PI / 2), boilerM, T(bx, 2.35, bz));
    b.add(boxAt(-0.75, 0, -0.75, 0.75, 0.28, 0.75), col("#8a4030"), T(bx, 0, bz)); // brick base
    b.add(boxAt(-0.25, 0.05, -0.02, 0.25, 0.28, 0.02), iron, T(bx + 0.2, 0, bz + 0.75, -0.6)); // fire door
    b.add(new THREE.PlaneGeometry(0.4, 0.16), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ff9a40").multiplyScalar(1.6) }), T(bx + 0.2, 0.15, bz + 0.77, -0.6));
    for (let k = 0; k < 6; k++) b.add(new THREE.TorusGeometry(0.625, 0.012, 6, 36), brass, T(bx, 0.45 + k * 0.36, bz, 0, Math.PI / 2));
    for (let k = 0; k < 40; k++) { const a = (k / 40) * TAU; for (const y of [0.45, 1.53, 2.25]) b.add(sph(0.012, 6, 4), iron, T(bx + Math.cos(a) * 0.625, y + 0.03, bz + Math.sin(a) * 0.625)); }
    // pressure gauge + sight glass + valves
    b.add(cyl(0.11, 0.11, 0.04, 20), brass, T(bx + 0.48, 1.8, bz + 0.48, -Math.PI / 4, Math.PI / 2)); b.add(new THREE.CircleGeometry(0.095, 20), lam("lnGauge", { color: "#fbf6e8", emissive: "#fff8e0", emissiveIntensity: 0.3 }), T(bx + 0.51, 1.8, bz + 0.51, Math.PI / 4));
    b.add(boxAt(-0.004, -0.002, 0, 0.004, 0.07, 0.003), col("#a01810"), T(bx + 0.515, 1.8, bz + 0.515, Math.PI / 4, 0, -0.7));
    b.add(cyl(0.025, 0.025, 0.5, 10), phong("lnGlass", { color: "#c8e0e8", specular: "#ffffff", shininess: 120, transparent: true, opacity: 0.7 }), T(bx + 0.64, 1.0, bz));
    const pipe = phong("lnPipe", { color: "#8a6a4a", specular: "#ffd8a0", shininess: 60 });
    const run = (pts: THREE.Vector3[], rad: number) => { for (let i = 0; i < pts.length - 1; i++) { b.add(rod(pts[i], pts[i + 1], rad, 12), pipe); b.add(sph(rad * 1.35, 10, 8), brass, T(pts[i + 1].x, pts[i + 1].y, pts[i + 1].z)); } };
    run([V(bx, 2.9, bz), V(bx, 3.1, bz), V(bx + 1.2, 3.1, bz), V(bx + 1.2, 3.1, ZB + 0.2), V(3.4, 3.1, ZB + 0.2), V(3.4, 1.6, ZB + 0.2)], 0.05);
    run([V(bx + 0.55, 2.1, bz + 0.3), V(bx + 0.9, 2.1, bz + 0.3), V(bx + 0.9, 2.1, -0.9 - 0.6), V(-2.3, 2.1, -1.5)], 0.035);
    for (const [x, y, z] of [[bx + 1.2, 3.1, bz - 0.3], [bx + 0.9, 2.1, bz + 0.8]] as [number, number, number][]) { b.add(new THREE.TorusGeometry(0.07, 0.015, 6, 12), col("#b8241c"), T(x, y + 0.12, z, 0, Math.PI / 2)); b.add(cyl(0.012, 0.012, 0.12, 6), brass, T(x, y, z)); }
    b.add(cyl(0.16, 0.16, 1.4, 14), iron, T(bx - 0.2, 2.0, bz - 0.4)); // flue to the ceiling
    ao.blob(bx, bz, 1.1, 1.1);
    (root.userData as Record<string, unknown>).steamAt = [bx + 0.35, 2.75, bz + 0.2];
  }
  // ---------------------------------------------------------------- laundry stove with sad irons (back-right)
  {
    const sx = 3.3, sz = -1.9;
    b.add(boxAt(-0.45, 0.2, -0.35, 0.45, 0.85, 0.35), iron, T(sx, 0, sz));
    for (const [x, z] of [[-0.38, -0.28], [0.38, -0.28], [-0.38, 0.28], [0.38, 0.28]] as [number, number][]) b.add(cyl(0.04, 0.05, 0.2, 8), iron, T(sx + x, 0, sz + z));
    b.add(boxAt(-0.52, 0.85, -0.42, 0.52, 0.92, 0.42), iron, T(sx, 0, sz)); // iron heater top with ledges
    b.add(new THREE.PlaneGeometry(0.3, 0.12), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ff8a30").multiplyScalar(1.4) }), T(sx - 0.46, 0.5, sz, -Math.PI / 2));
    const sadIron = (x: number, z: number, ry: number) => { const s = new THREE.Shape(); s.moveTo(-0.09, 0); s.lineTo(0.09, 0); s.quadraticCurveTo(0.12, 0, 0.13, 0.0); s.lineTo(-0.09, 0.0); const g = new THREE.CylinderGeometry(0.05, 0.065, 0.06, 3).scale(1.6, 1, 1); b.add(g, iron, T(x, 0.95, z, ry)); b.add(new THREE.TorusGeometry(0.045, 0.01, 6, 12, Math.PI), iron, T(x, 0.98, z, ry)); void s; };
    for (let k = 0; k < 6; k++) sadIron(sx - 0.35 + (k % 3) * 0.3, sz - 0.18 + Math.floor(k / 3) * 0.36, k * 0.4);
    b.add(cyl(0.08, 0.08, CEIL - 0.92, 12), iron, T(sx + 0.3, 0.92, sz - 0.25));
    // ironing board with a shirt
    b.add(rbox(1.3, 0.04, 0.4, 0.15), wood("board", "#c89a62"), T(2.4, 0.86, -0.95 - 0.5, 0.3));
    for (const s of [-1, 1]) b.add(rod(V(2.4 + s * 0.4, 0, -1.45 - s * 0.12), V(2.4 - s * 0.35, 0.84, -1.45 + s * 0.1), 0.02, 6), wood("board", "#c89a62"));
    b.add(new THREE.PlaneGeometry(0.5, 0.6).rotateX(-Math.PI / 2), lam("lnShirtFlat", { map: shirtTex(), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }), T(2.35, 0.885, -1.45, 0.3 + Math.PI / 2));
    ao.blob(sx, sz, 0.7, 0.6);
    pr.add(root, [sx - 0.5, 0.5, sz], "#ff9a50", { interior: 1.5 }, { kind: "fire", dist: 2.5 });
  }
  // ---------------------------------------------------------------- shirts hanging on lines overhead (clear of faces)
  {
    const sm = lam("lnShirtM", { map: shirtTex(), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide });
    const line = col("#d8cca8"), pegs = col("#c8a070");
    for (const [z, xa, xb] of [[-1.6, 1.3, 3.7], [-2.3, 1.5, 3.7], [-1.3, -2.6, -1.2]] as [number, number, number][]) {
      b.add(rod(V(xa, 2.78, z), V(xb, 2.78, z), 0.006, 4), line);
      for (let x = xa + 0.35; x < xb - 0.2; x += U(r, 0.55, 0.7)) { const sw = U(r, 0.5, 0.6); b.add(new THREE.PlaneGeometry(sw, sw * 1.25), sm, T(x, 2.78 - sw * 0.6, z, U(r, -0.15, 0.15), U(r, -0.04, 0.04))); b.add(boxAt(-0.01, -0.04, -0.01, 0.01, 0.02, 0.01), pegs, T(x - sw * 0.35, 2.78, z)); b.add(boxAt(-0.01, -0.04, -0.01, 0.01, 0.02, 0.01), pegs, T(x + sw * 0.35, 2.78, z)); }
    }
  }
  // ---------------------------------------------------------------- wall dressing: clock, calendar, washtubs, baskets
  {
    const ct = ctex("lnClock", 256, 256, (g) => { g.fillStyle = "#fbf4e2"; g.beginPath(); g.arc(128, 128, 124, 0, TAU); g.fill(); g.strokeStyle = "#2a1c12"; g.lineWidth = 4; g.stroke(); for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; sText(g, ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"][k], 128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96, 24, VFONT.serif, "#2a1c12"); } g.lineWidth = 6; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + 50, 128 - 30); g.moveTo(128, 128); g.lineTo(128 - 10, 128 - 80); g.stroke(); });
    b.add(new THREE.CircleGeometry(0.22, 32), lam("lnClockM", { map: ct, emissive: "#ffffff", emissiveMap: ct, emissiveIntensity: 0.15 }), T(-XW + 0.04, 2.45, 0.6, Math.PI / 2));
    b.add(new THREE.TorusGeometry(0.23, 0.03, 8, 32), varnish, T(-XW + 0.04, 2.45, 0.6, Math.PI / 2));
    const cal = ctex("lnCal", 256, 384, (g, rr) => { g.fillStyle = "#f6ecd4"; g.fillRect(0, 0, 256, 384); g.fillStyle = "#a82a20"; g.fillRect(0, 0, 256, 90); sText(g, "1883", 128, 48, 64, VFONT.slab, "#fff4d8"); sText(g, "OCTOBER", 128, 120, 34, VFONT.serif, "#2a1c12"); for (let i = 0; i < 31; i++) sText(g, String(i + 1), 26 + (i % 7) * 34, 170 + Math.floor(i / 7) * 40, 22, VFONT.serif, "#2a1c12", { weight: "" }); weather(g, rr, 256, 384, 0.3); });
    b.add(new THREE.PlaneGeometry(0.4, 0.6), lam("lnCalM", { map: cal, emissive: "#ffffff", emissiveMap: cal, emissiveIntensity: 0.15 }), T(-XW + 0.03, 1.75, 1.6, Math.PI / 2));
    // washtubs + baskets of linen along the left wall
    const tub = (x: number, z: number) => { b.add(new THREE.LatheGeometry([[0, 0], [0.34, 0], [0.4, 0.45], [0.42, 0.48], [0.38, 0.48], [0.33, 0.04], [0, 0.04]].map(([a, c]) => new THREE.Vector2(a, c)), 24), phong("lnTub", { color: "#a8b0b8", specular: "#ffffff", shininess: 70, side: THREE.DoubleSide }), T(x, 0, z)); b.add(new THREE.CircleGeometry(0.37, 24).rotateX(-Math.PI / 2), phong("lnSuds", { color: "#e8f0f4", specular: "#ffffff", shininess: 90 }), T(x, 0.4, z)); for (let k = 0; k < 7; k++) b.add(sph(0.06, 8, 6), lam("lnFoam", { color: "#ffffff" }), T(x + Math.cos(k) * 0.22, 0.42, z + Math.sin(k * 1.3) * 0.2)); ao.blob(x, z, 0.5, 0.5); };
    tub(-3.5, -0.6); tub(-3.55, 0.35);
    const basket = (x: number, z: number, s = 1) => { b.add(cyl(0.3 * s, 0.24 * s, 0.4 * s, 18), lam("lnWicker", { map: ctex("lnWickerT", 128, 128, (g) => { g.fillStyle = "#c89a58"; g.fillRect(0, 0, 128, 128); g.strokeStyle = "rgba(90,60,20,0.6)"; g.lineWidth = 3; for (let y = 0; y < 128; y += 12) { g.beginPath(); g.moveTo(0, y); g.lineTo(128, y + 6); g.stroke(); } }) }), T(x, 0, z)); b.add(sph(0.3 * s, 14, 8), satin("#fbf8f0"), T(x, 0.38 * s, z, 0, 0, 0, [1, 0.45, 1])); ao.blob(x, z, 0.45 * s, 0.45 * s); };
    basket(2.0, 0.9); basket(2.6, 1.6, 0.85); basket(-2.4, 1.4, 0.9); basket(-2.1, -0.95, 0.8);
    // mangle (wringer) by the tubs
    b.add(boxAt(-0.3, 0, -0.2, 0.3, 0.8, 0.2), wood("mangle", "#7a4a26"), T(-3.5, 0, 1.4)); for (const y of [0.92, 1.06]) b.add(cyl(0.065, 0.065, 0.6, 14), lam("lnRoller", { color: "#e8e0d0" }), T(-3.5 - 0.3, y, 1.4, 0, 0, -Math.PI / 2)); b.add(new THREE.TorusGeometry(0.16, 0.015, 6, 16), iron, T(-3.5 + 0.34, 1.0, 1.4, Math.PI / 2));
  }
  // ---------------------------------------------------------------- kerosene lamps (practicals)
  {
    const glowM = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd890").multiplyScalar(2.2) });
    for (const x of [-1.0, 1.0]) {
      const y = 2.45, z = 0.05;
      b.add(cyl(0.006, 0.006, CEIL - y - 0.3, 6), iron, T(x, y + 0.3, z));
      b.add(new THREE.SphereGeometry(0.24, 20, 8, 0, TAU, 0, Math.PI / 2.4), phong("lnShade", { color: "#f8f0dc", specular: "#ffffff", shininess: 60, side: THREE.DoubleSide, emissive: "#ffe0a0", emissiveIntensity: 0.35 }), T(x, y + 0.02, z, 0, Math.PI));
      b.add(new THREE.LatheGeometry([[0, 0], [0.09, 0.02], [0.1, 0.1], [0.06, 0.14], [0.03, 0.16]].map(([a, c]) => new THREE.Vector2(a, c)), 16), brass, T(x, y + 0.02, z));
      b.add(cyl(0.045, 0.05, 0.16, 14), phong("lnChimney", { color: "#fff8e8", transparent: true, opacity: 0.7, specular: "#ffffff", shininess: 120 }), T(x, y + 0.16, z));
      b.add(sph(0.03, 10, 8), glowM, T(x, y + 0.2, z));
      pr.add(root, [x, y - 0.05, z], "#ffd29a", { interior: 5, night: 5, golden: 5, day: 5 }, { kind: "pendant", dist: 6 });
    }
    for (const [x, z, ry] of [[-XW + 0.12, -1.0, Math.PI / 2], [XW - 0.12, -0.6, -Math.PI / 2]] as [number, number, number][]) {
      b.add(boxAt(-0.04, -0.12, -0.06, 0.04, 0.12, 0.06), brass, T(x, 2.0, z, ry)); b.add(cyl(0.05, 0.06, 0.18, 12), phong("lnChimney", { color: "#fff8e8", transparent: true, opacity: 0.7, specular: "#ffffff", shininess: 120 }), T(x + (x > 0 ? -0.12 : 0.12), 2.05, z)); b.add(sph(0.028, 8, 6), glowM, T(x + (x > 0 ? -0.12 : 0.12), 2.12, z));
      pr.add(root, [x + (x > 0 ? -0.25 : 0.25), 2.1, z], "#ffcf90", { interior: 2.5, night: 2.5, golden: 2.5, day: 2.5 }, { kind: "wall", dist: 4 });
    }
  }
  // ---------------------------------------------------------------- shop front wall (seen in reverses): door + display window onto the street
  {
    const wm = lam("lnWallM", {});
    const street = ctex("lnStreet", 1024, 640, (g) => { const gr = g.createLinearGradient(0, 0, 0, 640); gr.addColorStop(0, "#86b8e8"); gr.addColorStop(0.5, "#ffe2b0"); gr.addColorStop(1, "#c8a070"); g.fillStyle = gr; g.fillRect(0, 0, 1024, 640); for (let k = 0; k < 6; k++) { g.fillStyle = ["#e8b07a", "#a8c8d8", "#f2e2b0", "#f0c8c0", "#c8d8a8", "#e89a7a"][k]; g.fillRect(k * 175, 140 + (k % 2) * 30, 170, 360); g.fillStyle = "#4a5a6a"; for (const y of [200, 300]) for (const x of [30, 100]) g.fillRect(k * 175 + x, y + (k % 2) * 30, 40, 60); } g.fillStyle = "#b09070"; g.fillRect(0, 500, 1024, 140); });
    const glassM = new THREE.MeshBasicMaterial({ map: street }); glassM.color.setScalar(1.15);
    const wt = wallTex();
    const seg = (xa: number, xb: number, ya: number, yb: number) => { const g = new THREE.PlaneGeometry(xb - xa, yb - ya).translate((xa + xb) / 2, (ya + yb) / 2, 0); const uv = g.getAttribute("uv") as THREE.BufferAttribute, p = g.getAttribute("position") as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 1.6, p.getY(i) / CEIL); b.add(g, lam("lnWallF", { map: wt }), T(0, 0, ZFR, Math.PI)); };
    // wall pieces around a window (x -3.4..-0.6, y 0.9..2.7) and a door (x 0.6..1.6, y 0..2.5); facing -z (rotated pi: local x = -world x)
    seg(-XW, -1.6, 0, CEIL); seg(-0.6, 0.6, 0, CEIL); seg(3.4, XW, 0, CEIL); seg(-1.6, -0.6, 2.5, CEIL); seg(0.6, 3.4, 2.7, CEIL); seg(0.6, 3.4, 0, 0.9);
    b.add(new THREE.PlaneGeometry(2.8, 1.8), glassM, T(-2.0, 1.8, ZFR + 0.02, Math.PI));
    b.add(new THREE.PlaneGeometry(1.0, 2.5), gloss("#3a2014", 40), T(1.1, 1.25, ZFR + 0.01, Math.PI));
    b.add(new THREE.PlaneGeometry(0.7, 1.0), glassM, T(1.1, 1.8, ZFR - 0.005, Math.PI));
    for (const [x, y, w, h] of [[-2.0, 0.9, 2.9, 0.08], [-2.0, 2.7, 2.9, 0.08], [-2.0, 1.8, 0.06, 1.8], [1.1, 2.5, 1.1, 0.1]] as [number, number, number, number][]) b.add(boxAt(-w / 2, -h / 2, -0.06, w / 2, h / 2, 0.02), varnish, T(x, y, ZFR));
    // gold-leaf lettering on the window, read from inside (mirrored)
    const gl = ctex("lnGoldLeaf", 1024, 160, (g) => { g.clearRect(0, 0, 1024, 160); g.translate(1024, 0); g.scale(-1, 1); sText(g, "STEAM LAUNDRY", 512, 80, 110, VFONT.serif, "#f2c650", { maxW: 960, stroke: "#6a4a10", sw: 4 }); });
    b.add(new THREE.PlaneGeometry(2.6, 0.4), lam("lnGoldLeafM", { map: gl, transparent: true, alphaTest: 0.3, emissive: "#ffffff", emissiveMap: gl, emissiveIntensity: 0.3 }), T(-2.0, 2.35, ZFR - 0.01, Math.PI));
    pr.add(root, [-2.0, 1.8, ZFR - 0.6], "#fff0d8", { interior: 4 }, { kind: "window", dist: 6 });
    void wm;
  }
  b.build(root);
  ao.build(root);
  pr.attach(root);

  const env: NonNullable<SetBuild["env"]> = { indoor: true, sky: ["#6a4a30", "#a07850"], fog: ["#8a6a4a", 30, 200] };
  const update = (f: number, _t: number, shot: number) => {
    const light = lightFor(shot), t = f / FPS;
    pr.update(light, f);
    const at = (root.userData as Record<string, unknown>).steamAt as number[];
    for (let i = 0; i < 14; i++) { const u = (t * 0.22 + i / 14) % 1; steam.set(i, [at[0] + u * 0.5 + 0.06 * Math.sin(t + i), at[1] + u * 0.6, at[2] + u * 0.35], 0.18 + 0.7 * u, 0.5 * Math.sin(Math.PI * u) ** 1.3, i + u); }
    steam.done(14);
    // ---- the magnifier slides off its rest and over the F.O.X.7 corner (magnifier beat), hovering, breathing
    {
      const k = smooth(since(f, "magnifier") / 16), A: V3 = [G.hank[0] + 0.42, TOP + 0.016, G.hank[2] + 0.04];
      const c = 0.12, mx = 0.075 * Math.cos(c) + 0.13 * Math.sin(c), mz = -0.075 * Math.sin(c) + 0.13 * Math.cos(c);
      const B: V3 = [G.hank[0] + mx, TOP + 0.075, G.hank[2] + mz];
      const hov = k * (0.004 * Math.sin(f * 0.21) + 0.003 * Math.sin(f * 0.53));
      magG.position.set(A[0] + (B[0] - A[0]) * k + hov, A[1] + (B[1] - A[1]) * k + 0.05 * Math.sin(Math.PI * k), A[2] + (B[2] - A[2]) * k + hov * 0.6);
      magG.rotation.set(0.12 * k, -0.5 + 0.2 * k, -0.1 * Math.sin(Math.PI * k));
    }
    // ---- the clerk flips the ledger page (clerkPage): 0 -> pi over the spine in 12 f with a little overshoot flutter
    {
      const n = since(f, "clerkPage"), u = smooth(n / 12);
      flipPivot.rotation.z = Math.PI * u - (n >= 12 ? wobble((n - 12) / FPS, 0.06, 18, 6) : 0);
    }
  };
  update(0, 0, 1);
  return { root, marks: { ...G }, update, env };
};
