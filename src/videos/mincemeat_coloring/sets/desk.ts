// DESK (shots 12-17): close-up tabletop for the macro inserts. A mahogany writing desk (2.0 x 1.1 m, top y = 0.76)
// with a tooled green-leather top, standing in a small panelled study (x -2..2, z -1.8..1.8; window + shelves behind
// the desk so low macro angles get a soft background). Every hero prop is its OWN named group, listed in
// root.userData.props and with its position in `marks` (top surface y = 0.762), so the story can animate them:
//   idCard        Naval identity card "MAJOR W. MARTIN / ROYAL MARINES" (0.16 x 0.10 m). child "idStampInk" = the red
//                 ADMIRALTY stamp mark (hidden; show it on the stamp kick)
//   stamp         rubber stamp (origin = rubber face centre, lift it in y for the stamp kick); inkPad beside it
//   wallet        open leather wallet; child "walletFlap" = left half, hinge along local z (rotation.z 0 = open flat,
//                 -PI = closed)
//   photo         loose photo card of PAM; child mesh "pamPhoto" = the picture area (placeholder texture: swap its
//                 material.map for the characters agent's pamPhotoTexture). marks.photoSlot = where it ends in the wallet
//   letter1/2     love letters (envelopes with red heart wax seals); loveNote = an open handwritten page
//   ringBox       velvet ring box; child "ringLid" hinge (userData.setLid(k): 0 shut .. 1 open), "ringSparkle" sprite
//                 (userData.setSparkle(a)); receipt "1 DIAMOND RING" next to it
//   bankLetter    bank letter with a huge red "OVERDRAWN!" (shake it for shot 17)
//   briefcase     leather briefcase lying flat, chain + open handcuff (userData.setCuff(k))
//   envelope      manila envelope "TOP SECRET" (userData.setOpen(k))
//   typewriter, lamp (brass desk lamp, practical)
// MARKS: desk (top centre), each prop name above, photoSlot, lamp, keyLight/keyTarget,
//  cam<N>Pos / cam<N>Look for shots 12 (overhead: use cam12Up = [0,0,-1] as the camera up vector), 13 (ID card),
//  14 (wallet + photo), 15 (letters), 16 (ring box + receipt), 17 (bank letter). Macro hints assume fov ~40.
// ANIMATION (update): shot 16 ring lid snaps shut at t 0.3 s with a sparkle, unless root.userData.manual is true.
import * as THREE from "three";
import type { SetBuilder, V3 } from "../contract";
import { wordFrame } from "../timing";
import {
  Batch, T, V, box, boxAt, rbox, plane, flat, cyl, sph, lathe, torus, rod, lam, col, phong, brass, chrome, printed, glass,
  woodTex, panelTex, plasterTex, leatherTex, labelTex, viewTex, ptex, paperBase, text, textLines, FONT, stampText, blotch,
  room, deskLamp, lightPool, windowUnit, bookshelf, cupSaucer, papers, pottedPlant, heartShape, extrude, makeBriefcase,
  makeEnvelope, setPracticals, WOOD, mesh, grp, batchInto, noInk, docTex, U, softTex, rr,
} from "./_interior_kit";

const TOPY = 0.762;
type P = { x: number; z: number; ry: number };
const POS: Record<string, P> = {
  typewriter: { x: 0.0, z: -0.3, ry: 0 }, lamp: { x: -0.78, z: -0.36, ry: 0.5 },
  idCard: { x: 0.02, z: 0.2, ry: 0.04 }, stamp: { x: 0.21, z: 0.17, ry: 0 }, inkPad: { x: 0.33, z: 0.33, ry: -0.2 },
  wallet: { x: -0.4, z: 0.25, ry: -0.08 }, photo: { x: -0.58, z: 0.4, ry: 0.25 },
  letter1: { x: -0.7, z: -0.02, ry: 0.15 }, letter2: { x: -0.63, z: 0.07, ry: -0.12 }, loveNote: { x: -0.82, z: 0.25, ry: 0.3 },
  ringBox: { x: 0.52, z: 0.1, ry: -0.3 }, receipt: { x: 0.68, z: 0.3, ry: 0.15 },
  bankLetter: { x: 0.43, z: -0.27, ry: 0.08 }, briefcase: { x: 0.85, z: -0.2, ry: -Math.PI / 2 }, envelope: { x: -0.3, z: -0.1, ry: 0.12 },
};

export const build: SetBuilder = () => {
  const root = new THREE.Group(); root.name = "set_desk";
  const mah = WOOD.mahog(), dark = WOOD.dark();
  room(root, {
    w: 4, d: 3.6, h: 3,
    floor: lam("deskFloor", { map: woodTex("deskFloor", "#8a5a34", { planks: 128 }) }), floorTile: 1.6,
    wall: lam("deskWall", { map: plasterTex("desk", "#d9b98a") }), wallTile: [2.5, 2.5],
    dado: { mat: lam("deskPanel", { map: panelTex("desk", "#7a4a2a", 1.2, [[0.08, 0.88]]) }), h: 1.2, tile: [1, 1.2] },
    ceiling: lam("deskCeil", { map: plasterTex("deskC", "#eadcc0", 0.6) }), skirting: dark, rail: dark, cornice: col("#efe2c8"),
  });
  const b = new Batch();
  // ---------------- the desk
  const DW = 2.0, DD = 1.1;
  b.add(boxAt(-DW / 2, TOPY - 0.05, -DD / 2, DW / 2, TOPY - 0.004, DD / 2, 0.8), mah);
  b.add(flat(DW - 0.16, DD - 0.16, 0.25), lam("deskLeather", { map: leatherTex("deskGreen", "#2a5a52") }), T(0, TOPY - 0.0035, 0));
  b.add(boxAt(-DW / 2, TOPY - 0.004, -DD / 2, DW / 2, TOPY, -DD / 2 + 0.08, 0.8), mah);
  b.add(boxAt(-DW / 2, TOPY - 0.004, DD / 2 - 0.08, DW / 2, TOPY, DD / 2, 0.8), mah);
  b.add(boxAt(-DW / 2, TOPY - 0.004, -DD / 2 + 0.08, -DW / 2 + 0.08, TOPY, DD / 2 - 0.08, 0.8), mah);
  b.add(boxAt(DW / 2 - 0.08, TOPY - 0.004, -DD / 2 + 0.08, DW / 2, TOPY, DD / 2 - 0.08, 0.8), mah);
  const gold = phong("tooling", { color: "#d6ad55", specular: "#fff0c0", shininess: 60 });
  for (const [w, d] of [[DW - 0.22, DD - 0.22], [DW - 0.25, DD - 0.25]]) {
    b.add(box(w, 0.0008, 0.005), gold, T(0, TOPY - 0.003, -d / 2)); b.add(box(w, 0.0008, 0.005), gold, T(0, TOPY - 0.003, d / 2));
    b.add(box(0.005, 0.0008, d), gold, T(-w / 2, TOPY - 0.003, 0)); b.add(box(0.005, 0.0008, d), gold, T(w / 2, TOPY - 0.003, 0));
  }
  for (const sx of [-1, 1]) {
    b.add(boxAt(sx * DW / 2 - (sx > 0 ? 0.5 : 0), 0.05, -DD / 2 + 0.03, sx * DW / 2 + (sx < 0 ? 0.5 : 0), TOPY - 0.05, DD / 2 - 0.03, 0.8), mah);
    for (let i = 0; i < 3; i++) {
      const cx = sx * (DW / 2 - 0.25), y = 0.15 + i * 0.19;
      b.add(boxAt(cx - 0.22, y, DD / 2 - 0.03, cx + 0.22, y + 0.17, DD / 2 - 0.015, 0.8), mah);
      b.add(rod(V(cx - 0.05, y + 0.085, DD / 2), V(cx + 0.05, y + 0.085, DD / 2), 0.007), brass());
    }
  }
  // ---------------- background: window + shelves + plant
  windowUnit(b, root, T(-0.6, 1.05, -1.79), 1.2, 1.4, viewTex("london"), col("#efe6d2"), { blinds: 0.3, glowK: 1.25 });
  bookshelf(b, T(1.15, 0, -1.6), 1.1, 2.0, 0.36, dark, 7, 5);
  pottedPlant(b, T(-1.6, 0, -1.4), 0.9, "#a8563a", "#4a9442", 8);
  b.build(root);

  // ---------------- desk dressing (static)
  const s = new Batch();
  const at = (x: number, z: number, ry = 0, y = TOPY) => T(x, y, z, ry);
  // blotter
  s.add(box(0.5, 0.006, 0.36), col("#e9dfc6"), at(0.02, 0.22, 0.02, TOPY + 0.003));
  for (const sx of [-1, 1]) s.add(boxAt(-0.02, 0, -0.18, 0.02, 0.012, 0.18), dark, T(0.02 + sx * 0.25, TOPY, 0.22));
  for (let i = 0; i < 6; i++) s.add(box(0.12, 0.0005, 0.002), col("#7a90b8"), at(0.02 + U(rng0, -0.2, 0.15), 0.22 + U(rng0, -0.15, 0.15), U(rng0, -0.3, 0.3), TOPY + 0.0062));
  // fountain pen + inkwell + pencils + clips
  s.add(rod(V(0, 0, 0), V(0.14, 0, 0.01), 0.006), phong("penBody", { color: "#1c2a4a", specular: "#cfe0ff", shininess: 80 }), at(0.26, 0.42, 0.3, TOPY + 0.006));
  s.add(rod(V(0.14, 0, 0.01), V(0.165, 0, 0.012), 0.004), brass(), at(0.26, 0.42, 0.3, TOPY + 0.006));
  s.add(lathe([[0.001, 0], [0.035, 0], [0.04, 0.03], [0.02, 0.045], [0.015, 0.06], [0.001, 0.06]], 20), glass("#2a3a6a", 0.7), at(-0.15, 0.42));
  s.add(cyl(0.017, 0.017, 0.012, 12), brass(), at(-0.15, 0.42, 0, TOPY + 0.055));
  for (let k = 0; k < 3; k++) s.add(rod(V(0, 0, 0), V(0.17, 0, 0), 0.0045, 6), col(["#d9a627", "#3a6b3a", "#b8331e"][k]), at(0.18 + k * 0.01, -0.02 + k * 0.012, -0.4 + k * 0.1, TOPY + 0.0045));
  for (let k = 0; k < 5; k++) s.add(torus(0.008, 0.0012, 4, 12).scale(1.6, 1, 1).rotateX(Math.PI / 2), chrome(), at(0.12 + k * 0.02, 0.05 + (k % 2) * 0.012, k, TOPY + 0.0015));
  // tea cup + loose papers
  cupSaucer(s, at(-0.88, 0.43));
  papers(s, at(-0.25, -0.12, 0.25), 0.21, 0.297, 3, [printed("deskDocA", docTex("deskA", { head: "ADMIRALTY", sub: "SECRET - NOT TO BE COPIED", lines: 15 }), 0.25)], 3);
  papers(s, at(0.1, 0.0, -0.1), 0.21, 0.297, 2, [printed("deskDocB", docTex("deskB", { head: "MEMORANDUM", sub: "Room 39", lines: 15 }), 0.25)], 4);
  s.build(root);

  // ---------------- hero props
  const props: Record<string, THREE.Object3D> = {};
  const place = (name: string, o: THREE.Object3D, y = TOPY) => { const p = POS[name]; o.position.set(p.x, y, p.z); o.rotation.y = p.ry; o.name = name; props[name] = o; root.add(o); return o; };
  // typewriter
  place("typewriter", typewriter());
  // lamp
  const lampG = new THREE.Group(); deskLamp(lampG, T(), "brass"); place("lamp", lampG);
  lightPool(root, [POS.lamp.x + 0.25, TOPY + 0.004, POS.lamp.z + 0.35], 0.45, "#ffd890", 0.3);
  // ID card
  const id = grp("idCard"); place("idCard", id, TOPY + 0.0068);
  const idTex = ptex("idCard", 2048, 1280, (g, r) => {
    paperBase(g, 2048, 1280, r, "#efe4c4");
    g.fillStyle = "#3f5f8a"; g.fillRect(0, 0, 2048, 210);
    text(g, "NAVAL  IDENTITY  CARD", 1024, 110, 120, FONT.serif, "#f6efdc", "center", 1900, "bold");
    text(g, "No. 148228", 1780, 300, 70, FONT.type, "#7a1418", "center", 500, "bold");
    // photo
    g.fillStyle = "#d8cdb0"; g.fillRect(90, 290, 560, 720); g.strokeStyle = "#5a4a30"; g.lineWidth = 8; g.strokeRect(90, 290, 560, 720);
    const gr = g.createLinearGradient(0, 290, 0, 1010); gr.addColorStop(0, "#b9ad92"); gr.addColorStop(1, "#8f8470"); g.fillStyle = gr; g.fillRect(100, 300, 540, 700);
    g.fillStyle = "#4d5a3e"; g.beginPath(); g.ellipse(370, 1000, 230, 260, 0, Math.PI, 0); g.fill(); // khaki tunic
    g.fillStyle = "#f2ece0"; g.strokeStyle = "#2a2020"; g.lineWidth = 10; g.beginPath(); g.ellipse(370, 560, 150, 165, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = "#2a2020"; g.beginPath(); g.arc(320, 545, 14, 0, 7); g.arc(420, 545, 14, 0, 7); g.fill();
    g.lineWidth = 9; g.beginPath(); g.arc(370, 610, 40, 0.3, Math.PI - 0.3); g.stroke();
    // fields
    const F = (lbl: string, val: string, y: number, big = 0) => { text(g, lbl, 720, y, 46, FONT.serif, "#4a4030", "left", 400, "italic"); text(g, val, 720, y + 70 + big * 0.4, 70 + big, FONT.type, "#141414", "left", 1250, "bold"); };
    F("Rank & Name", "MAJOR W. MARTIN", 380, 34);
    F("Corps", "ROYAL MARINES", 600, 34);
    F("Place of Birth", "Cardiff", 820);
    text(g, "Signature of Bearer", 720, 1060, 42, FONT.serif, "#4a4030", "left", 600, "italic");
    text(g, "W. Martin", 1300, 1150, 110, FONT.hand, "#1b2552", "center", 800);
    g.strokeStyle = "#4a4030"; g.lineWidth = 4; g.beginPath(); g.moveTo(1000, 1200); g.lineTo(1900, 1200); g.stroke();
    g.strokeStyle = "#3f5f8a"; g.lineWidth = 18; g.strokeRect(9, 9, 2030, 1262);
  });
  id.add(mesh(box(0.16, 0.0016, 0.1), col("#e2d6b4"), T(0, 0.0008, 0)));
  id.add(mesh(flat(0.16, 0.1), printed("idCard", idTex, 0.3), T(0, 0.0017, 0)));
  const inkTex = ptex("idStampInk", 512, 512, (g, r) => {
    g.clearRect(0, 0, 512, 512);
    g.strokeStyle = "rgba(178,24,30,0.9)"; g.lineWidth = 22; g.beginPath(); g.arc(256, 256, 220, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 8; g.beginPath(); g.arc(256, 256, 180, 0, Math.PI * 2); g.stroke();
    text(g, "ADMIRALTY", 256, 220, 76, FONT.stencil, "rgba(178,24,30,0.92)", "center", 330);
    text(g, "1 APR 1943", 256, 310, 50, FONT.stencil, "rgba(178,24,30,0.92)", "center", 300);
    g.globalCompositeOperation = "destination-out";
    for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(0,0,0,${U(r, 0.3, 0.9)})`; g.beginPath(); g.arc(U(r, 0, 512), U(r, 0, 512), U(r, 2, 7), 0, 7); g.fill(); }
  });
  const ink = mesh(flat(0.07, 0.07), new THREE.MeshLambertMaterial({ map: inkTex, transparent: true, depthWrite: false }), T(0.045, 0.0019, 0.012, 0.3), "idStampInk");
  ink.castShadow = false; ink.visible = false; id.add(ink);
  // stamp + ink pad
  const st = grp("stamp"); place("stamp", st, TOPY);
  batchInto(st, (bb) => {
    bb.add(box(0.075, 0.006, 0.05), col("#3b2a2a"), T(0, 0.003, 0));
    bb.add(box(0.08, 0.022, 0.055), WOOD.pine(), T(0, 0.017, 0));
    bb.add(cyl(0.008, 0.012, 0.05, 12), WOOD.pine(), T(0, 0.028, 0));
    bb.add(sph(0.026, 18, 14).scale(1, 0.85, 1), phong("stampKnob", { color: "#7a2a1e", specular: "#ffd0b0", shininess: 70 }), T(0, 0.095, 0));
    bb.add(box(0.06, 0.012, 0.002), brass(), T(0, 0.018, 0.0285));
  });
  const pad = grp("inkPad"); place("inkPad", pad);
  batchInto(pad, (bb) => {
    bb.add(rbox(0.12, 0.016, 0.08, 0.006, 2), metal2(), T(0, 0.008, 0));
    bb.add(box(0.105, 0.002, 0.065), col("#5a1418"), T(0, 0.016, 0));
    bb.add(rbox(0.12, 0.004, 0.08, 0.002, 2), metal2(), T(0, 0.03, -0.045, 0, -1.9));
  });
  // wallet (open) + photo
  const wallet = grp("wallet"); place("wallet", wallet);
  const wl = phong("walletLeather", { color: "#ffffff", map: leatherTex("wallet", "#5c3320"), specular: "#ffd8b0", shininess: 30 });
  const stitch = col("#c9a47a");
  const half = (bb: Batch, dx: number) => {
    bb.add(rbox(0.11, 0.008, 0.09, 0.003, 2), wl, T(dx, 0.004, 0));
    for (const [w, d, ox, oz] of [[0.1, 0.0015, 0, 0.041], [0.1, 0.0015, 0, -0.041], [0.0015, 0.08, 0.05, 0], [0.0015, 0.08, -0.05, 0]] as const) bb.add(box(w, 0.001, d), stitch, T(dx + ox, 0.0085, oz));
  };
  batchInto(wallet, (bb) => { half(bb, 0.057); bb.add(rbox(0.09, 0.003, 0.06, 0.002, 2), phong("walletPocket", { color: "#4a2818", specular: "#ffd8b0", shininess: 30 }), T(0.057, 0.0095, 0.012)); });
  const flap = grp("walletFlap", 0.0, 0, 0); wallet.add(flap);
  batchInto(flap, (bb) => half(bb, -0.057));
  const photo = grp("photo"); place("photo", photo, TOPY + 0.001);
  const pamTex = ptex("pamPlaceholder", 512, 680, (g, r) => {
    const gr = g.createLinearGradient(0, 0, 0, 680); gr.addColorStop(0, "#d8c8a6"); gr.addColorStop(1, "#a8946e"); g.fillStyle = gr; g.fillRect(0, 0, 512, 680);
    g.fillStyle = "#5a4630"; g.beginPath(); g.ellipse(256, 300, 170, 180, 0, 0, Math.PI * 2); g.fill(); // hair
    for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(120 + k * 55, 170 + Math.sin(k) * 10, 40, 0, 7); g.fill(); }
    g.fillStyle = "#f3ece0"; g.strokeStyle = "#2a2020"; g.lineWidth = 8; g.beginPath(); g.ellipse(256, 330, 120, 135, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = "#2a2020"; g.beginPath(); g.arc(215, 315, 11, 0, 7); g.arc(297, 315, 11, 0, 7); g.fill();
    g.lineWidth = 7; g.beginPath(); g.arc(256, 360, 42, 0.25, Math.PI - 0.25); g.stroke();
    g.fillStyle = "#7a3a4a"; g.beginPath(); g.ellipse(256, 680, 200, 190, 0, Math.PI, 0); g.fill();
    text(g, "PAM (placeholder)", 256, 640, 34, FONT.sans, "#3a2a1a", "center", 460, "bold");
    for (let i = 0; i < 8; i++) blotch(g, U(r, 0, 512), U(r, 0, 680), U(r, 40, 140), 1, "90,60,30", 0.08);
  });
  photo.add(mesh(box(0.075, 0.001, 0.1), phong("photoCard", { color: "#f4efe2", specular: "#ffffff", shininess: 60 }), T(0, 0.0005, 0)));
  photo.add(mesh(flat(0.063, 0.083), printed("pamPhoto", pamTex, 0.3), T(0, 0.00105, -0.003), "pamPhoto"));
  // love letters + open note
  const loveEnv = (name: string, addressee: string) => {
    const g = grp(name);
    const tex = ptex("loveEnv" + name, 1024, 700, (c, r) => {
      paperBase(c, 1024, 700, r, "#f6e6e2");
      text(c, addressee, 512, 300, 84, FONT.hand, "#3a2a6a", "center", 900);
      text(c, "c/o Naval & Military Club", 512, 430, 54, FONT.hand, "#3a2a6a", "center", 900);
      text(c, "London", 512, 530, 60, FONT.hand, "#3a2a6a", "center", 900);
      c.fillStyle = "#c53d3d"; c.fillRect(840, 40, 130, 150); c.fillStyle = "#f6e6e2"; c.fillRect(855, 55, 100, 120);
      c.fillStyle = "#c53d3d"; c.beginPath(); c.arc(905, 115, 30, 0, 7); c.fill();
    });
    g.add(mesh(box(0.2, 0.004, 0.13), col("#ecd7d2"), T(0, 0.002, 0)));
    g.add(mesh(flat(0.2, 0.13), printed("loveEnv" + name, tex, 0.3), T(0, 0.0042, 0)));
    // heart wax seal (raised, glossy red) with a wax splash disc
    const seal = mesh(extrude(heartShape(0.016), 0.004, 0.0015).rotateX(-Math.PI / 2), phong("wax", { color: "#c4151f", specular: "#ffb0b0", shininess: 90 }), T(0.055, 0.0045, 0.03));
    g.add(seal);
    g.add(mesh(cyl(0.024, 0.024, 0.0025, 20).scale(1.1, 1, 0.9), phong("wax2", { color: "#a8101a", specular: "#ffb0b0", shininess: 70 }), T(0.055, 0.0042, 0.03)));
    return g;
  };
  place("letter1", loveEnv("letter1", "Major W. Martin"), TOPY + 0.001);
  place("letter2", loveEnv("letter2", "My darling Bill"), TOPY + 0.006);
  const note = grp("loveNote"); place("loveNote", note, TOPY + 0.001);
  const noteTex = ptex("loveNote", 768, 1024, (c, r) => {
    paperBase(c, 768, 1024, r, "#f8ecea");
    text(c, "The Manor House", 520, 70, 34, FONT.hand, "#3a2a6a", "center", 400);
    text(c, "Darling Bill,", 80, 180, 64, FONT.hand, "#3a2a6a", "left", 600);
    textLines(c, r, 80, 290, 600, 9, 62, 40, FONT.hand, "#3a2a6a", ["I", "miss", "you", "so", "terribly", "darling", "and", "the", "ring", "is", "perfect", "please", "come", "home", "soon", "my", "love", "always", "dearest"]);
    text(c, "all my love,", 420, 880, 50, FONT.hand, "#3a2a6a", "left", 330);
    text(c, "Pam  xxx", 450, 950, 64, FONT.hand, "#b8232b", "left", 300);
    c.fillStyle = "#c4151f";
    for (const [x, y, s] of [[640, 160, 28], [690, 210, 18]] as const) { c.beginPath(); c.moveTo(x, y + s); c.bezierCurveTo(x - s * 1.4, y, x - s * 0.8, y - s * 1.1, x, y - s * 0.4); c.bezierCurveTo(x + s * 0.8, y - s * 1.1, x + s * 1.4, y, x, y + s); c.fill(); }
  });
  note.add(mesh(box(0.15, 0.001, 0.2), col("#f3e4e0"), T(0, 0.0005, 0)));
  note.add(mesh(flat(0.15, 0.2), printed("loveNote", noteTex, 0.3), T(0, 0.00105, 0)));
  // ring box + sparkle + receipt
  const rb = grp("ringBox"); place("ringBox", rb);
  const velvet = phong("velvet", { color: "#1f2a6a", specular: "#5a6aba", shininess: 8 });
  batchInto(rb, (bb) => {
    bb.add(rbox(0.07, 0.035, 0.07, 0.01, 3), velvet, T(0, 0.0175, 0));
    bb.add(rbox(0.058, 0.01, 0.058, 0.004, 2), phong("satin", { color: "#f2ede6", specular: "#ffffff", shininess: 30 }), T(0, 0.033, 0));
    bb.add(box(0.004, 0.006, 0.04), col("#c9c0b0"), T(0, 0.038, 0));
    bb.add(box(0.072, 0.004, 0.072), brass(), T(0, 0.034, 0));
  });
  const ring = new THREE.Group(); ring.position.set(0, 0.052, 0); rb.add(ring);
  ring.add(mesh(torus(0.014, 0.0028, 10, 32), phong("goldRing", { color: "#e2b44a", specular: "#fff2c0", shininess: 100 })));
  ring.add(mesh(new THREE.OctahedronGeometry(0.0065, 0).scale(1, 1.2, 1), phong("diamond", { color: "#e8f6ff", specular: "#ffffff", shininess: 120, emissive: "#9ad8ff", emissiveIntensity: 0.4 }), T(0, 0.018, 0)));
  const lid = grp("ringLid", 0, 0.035, -0.035); rb.add(lid);
  batchInto(lid, (bb) => {
    bb.add(rbox(0.07, 0.025, 0.07, 0.01, 3), velvet, T(0, 0.0125, 0.035));
    bb.add(box(0.072, 0.004, 0.072), brass(), T(0, 0.001, 0.035));
    bb.add(rbox(0.058, 0.008, 0.058, 0.004, 2), phong("satin", { color: "#f2ede6", specular: "#ffffff", shininess: 30 }), T(0, 0.003, 0.035));
  });
  const sparkTex = ptex("sparkle", 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    const gr = c.createRadialGradient(128, 128, 0, 128, 128, 40); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = gr; c.fillRect(0, 0, 256, 256);
    c.fillStyle = "#ffffff";
    for (const a of [0, Math.PI / 2]) { c.save(); c.translate(128, 128); c.rotate(a); c.beginPath(); c.moveTo(-124, 0); c.quadraticCurveTo(0, -10, 124, 0); c.quadraticCurveTo(0, 10, -124, 0); c.fill(); c.restore(); }
  });
  const spark = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkTex, color: new THREE.Color(3, 3, 3.2), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
  spark.name = "ringSparkle"; spark.position.set(0.0, 0.08, 0.02); spark.scale.set(0.09, 0.09, 1); noInk(spark); rb.add(spark);
  rb.userData.setLid = (k: number) => { lid.rotation.x = -k * 1.85; ring.visible = k > 0.15; };
  rb.userData.setSparkle = (a: number) => { (spark.material as THREE.SpriteMaterial).opacity = a; spark.material.rotation = a * 0.6; };
  rb.userData.setLid(1);
  const receipt = grp("receipt"); place("receipt", receipt, TOPY + 0.001);
  const recTex = ptex("receipt", 768, 1400, (c, r) => {
    paperBase(c, 768, 1400, r, "#f5f0df");
    text(c, "S. J. PHILLIPS", 384, 90, 76, FONT.serif, "#1c1c28", "center", 700, "bold");
    text(c, "Jewellers  -  New Bond Street, W.1", 384, 165, 34, FONT.serif, "#333", "center", 700, "italic");
    c.fillStyle = "#333"; c.fillRect(60, 210, 648, 4);
    text(c, "19th April 1943", 384, 280, 44, FONT.hand, "#1d2a5a", "center", 600);
    text(c, "Major W. Martin", 384, 360, 52, FONT.hand, "#1d2a5a", "center", 600);
    c.fillStyle = "#333"; c.fillRect(60, 430, 648, 3);
    text(c, "1  DIAMOND", 384, 560, 118, FONT.bold, "#141414", "center", 690);
    text(c, "RING", 384, 700, 130, FONT.bold, "#141414", "center", 690);
    c.fillStyle = "#333"; c.fillRect(60, 800, 648, 3);
    text(c, "£ 53 . 10 . 6", 384, 900, 92, FONT.type, "#141414", "center", 690, "bold");
    text(c, "With thanks", 384, 1060, 52, FONT.hand, "#1d2a5a", "center", 600);
    for (let y = 1180; y < 1380; y += 40) { c.fillStyle = "rgba(60,60,60,0.25)"; c.fillRect(80, y, U(r, 300, 600), 6); }
  });
  receipt.add(mesh(box(0.09, 0.0008, 0.164), col("#ece5d0"), T(0, 0.0004, 0)));
  receipt.add(mesh(flat(0.09, 0.164), printed("receipt", recTex, 0.3), T(0, 0.00085, 0)));
  // bank letter
  const bank = grp("bankLetter"); place("bankLetter", bank, TOPY + 0.002);
  const bankTex = ptex("bankLetter", 1448, 2048, (c, r) => {
    paperBase(c, 1448, 2048, r, "#f4efe2");
    text(c, "LLOYDS BANK LIMITED", 724, 140, 104, FONT.serif, "#14223f", "center", 1300, "bold");
    text(c, "Cox's & King's Branch  -  6 Pall Mall, S.W.1", 724, 240, 46, FONT.serif, "#333", "center", 1300, "italic");
    c.fillStyle = "#14223f"; c.fillRect(100, 300, 1248, 6);
    text(c, "14th April, 1943", 1250, 400, 48, FONT.type, "#222", "right", 600);
    text(c, "Dear Sir,", 120, 520, 64, FONT.type, "#1a1a1a", "left", 900, "bold");
    text(c, "Your account is", 120, 640, 70, FONT.type, "#1a1a1a", "left", 1200, "bold");
    text(c, "overdrawn by £79. 19s. 2d.", 120, 1380, 70, FONT.type, "#1a1a1a", "left", 1200, "bold");
    text(c, "Kindly pay this AT ONCE.", 120, 1500, 70, FONT.type, "#1a1a1a", "left", 1200, "bold");
    textLines(c, r, 120, 1620, 1200, 3, 70, 46, FONT.type, "#333", ["we", "must", "insist", "that", "the", "matter", "receive", "your", "immediate", "attention", "failing", "which", "Sir"]);
    text(c, "Yours faithfully,", 820, 1860, 54, FONT.type, "#222", "left", 600);
    text(c, "E. Whitley-Jones, Manager", 820, 1950, 50, FONT.hand, "#1d2a5a", "left", 600);
    c.save(); c.translate(724, 1000); c.rotate(-0.16);
    c.strokeStyle = "#d0101a"; c.lineWidth = 28; rr(c, -640, -220, 1280, 440, 40); c.stroke();
    c.lineWidth = 10; rr(c, -600, -180, 1200, 360, 30); c.stroke();
    c.restore();
    stampText(c, "OVERDRAWN!", 724, 1000, 250, "#d0101a", -0.16, false, r);
  });
  bank.add(mesh(box(0.21, 0.001, 0.297), col("#eee8d8"), T(0, 0.0005, 0)));
  bank.add(mesh(flat(0.21, 0.297), printed("bankLetter", bankTex, 0.3), T(0, 0.00105, 0)));
  // briefcase lying flat (front up), envelope
  const bc = makeBriefcase({ cuffOpen: 1 });
  bc.rotation.x = -Math.PI / 2; bc.position.y = 0.05;
  const bcG = new THREE.Group(); bcG.add(bc); place("briefcase", bcG);
  bcG.userData.setCuff = bc.userData.setCuff;
  place("envelope", makeEnvelope(), TOPY + 0.0005);

  root.userData.props = props;
  setPracticals(root, [{ name: "deskLamp", pos: [POS.lamp.x + 0.12, TOPY + 0.37, POS.lamp.z + 0.18], color: "#ffd890", power: 1, kind: "desk" }]);
  const m = (n: string, dy = 0): V3 => [POS[n].x, TOPY + dy, POS[n].z];
  const marks: Record<string, V3> = {
    desk: [0, TOPY, 0], typewriter: m("typewriter"), lamp: [POS.lamp.x + 0.12, TOPY + 0.37, POS.lamp.z + 0.18],
    idCard: m("idCard", 0.0068), stamp: m("stamp"), inkPad: m("inkPad"), wallet: m("wallet"), photo: m("photo"),
    photoSlot: [POS.wallet.x - 0.057, TOPY + 0.0095, POS.wallet.z], letter1: m("letter1"), letter2: m("letter2"), loveNote: m("loveNote"),
    ringBox: m("ringBox"), receipt: m("receipt"), bankLetter: m("bankLetter"), briefcase: m("briefcase"), envelope: m("envelope"),
    keyLight: [-1.2, 4.5, 2.4], keyTarget: [0, TOPY, 0],
    cam12Pos: [0, 2.3, 0.02], cam12Look: [0, TOPY, 0], cam12Up: [0, 0, -1],
    cam13Pos: [0.02, 1.08, 0.58], cam13Look: [0.02, TOPY, 0.19],
    cam14Pos: [-0.46, 1.06, 0.66], cam14Look: [-0.46, TOPY, 0.28],
    cam15Pos: [-0.62, 1.12, 0.5], cam15Look: [-0.7, TOPY, 0.03],
    cam16Pos: [0.6, 0.98, 0.56], cam16Look: [0.58, TOPY + 0.02, 0.18],
    cam17Pos: [0.43, 1.32, 0.18], cam17Look: [0.43, TOPY, -0.27],
  };
  // narration-synced prop timing (word frames from words.json; never hard-coded seconds)
  const F_STAMP = wordFrame(92), F_PHOTO0 = wordFrame(94), F_PHOTO1 = wordFrame(98), F_RING = wordFrame(106);
  const cl = (x: number) => Math.min(1, Math.max(0, x));
  const ss = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); };
  root.updateMatrixWorld(true);
  const inkW = id.localToWorld(V(0.045, 0, 0.012)); // ink centre on the card (local of root == world for the set)
  const stampRest = st.position.clone(), photoRest = photo.position.clone(), photoRestRy = photo.rotation.y;
  // lands on the LEFT half (walletFlap), which is centred in the shot-14 framing (the right half sits at the frame edge)
  const slot = V(POS.wallet.x - 0.057 * Math.cos(POS.wallet.ry), TOPY + 0.0095, POS.wallet.z + 0.057 * Math.sin(POS.wallet.ry));
  const update = (f: number, t: number, shot: number) => {
    if (root.userData.manual) return;
    void t;
    // ring lid: open, snaps shut over 4 f landing exactly on "ring." (W106), sparkle right after
    if (shot === 16) {
      rb.userData.setLid(1 - ss((f - (F_RING - 4)) / 4));
      const sp = (f - F_RING - 1) / 16;
      rb.userData.setSparkle(sp > 0 && sp < 1 ? Math.sin(sp * Math.PI) : 0);
    } else { rb.userData.setLid(shot < 16 ? 1 : 0); rb.userData.setSparkle(0); }
    // rubber stamp (shot 13): hovers over the card, winds up, slams down ON the STAMP cue (W92), holds, lifts away
    if (shot === 13) {
      const x = f - F_STAMP;
      let h: number;
      if (x < -9) h = 0.15 + 0.01 * Math.sin(f * 0.5);            // poised, aiming
      else if (x < -3) h = 0.15 + 0.05 * ss((x + 9) / 6);         // wind-up
      else if (x < 0) h = 0.2 * (1 - ((x + 3) / 3) ** 2);          // slam (accelerating)
      else if (x < 5) h = 0;                                       // pressed
      else h = 0.22 * ss((x - 5) / 8);                             // lift off
      const sq = x >= 0 && x < 3 ? 0.85 : 1;                      // squash on impact
      st.position.set(inkW.x, TOPY + 0.0085 + h, inkW.z);
      st.rotation.set(0, 0.3 + POS.idCard.ry, x < 0 ? -0.05 * cl(-x / 10) : 0);
      st.scale.set(1, sq, 1);
    } else { st.position.copy(stampRest); st.rotation.set(0, POS.stamp.ry, 0); st.scale.set(1, 1, 1); }
    ink.visible = shot > 13 || (shot === 13 && f >= F_STAMP);
    // PAM's photo (shot 14): lifts, glides and drops into the wallet between "photo" (W94) and "Pam." (W98)
    const u = shot < 14 ? 0 : shot > 14 ? 1 : ss((f - F_PHOTO0) / (F_PHOTO1 - F_PHOTO0));
    photo.position.lerpVectors(photoRest, slot, u);
    photo.position.y += 0.03 * Math.sin(Math.PI * u);
    photo.rotation.set(0, photoRestRy + (POS.wallet.ry - photoRestRy) * u, 0.12 * Math.sin(Math.PI * u));
  };
  return { root, marks, update, env: { indoor: true, fog: ["#5a4434", 4, 14], sky: ["#9fc2e6", "#e6e2d0"] } };
};

const rng0 = (() => { let s = 7; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; })();
const metal2 = () => phong("tin", { color: "#9aa6b0", specular: "#ffffff", shininess: 60 });

/** chunky 1940s office typewriter, origin on the desk, keys towards +z */
function typewriter() {
  const g = new THREE.Group();
  const enamel = phong("twBlack", { color: "#22232a", specular: "#c8d0ff", shininess: 70 });
  batchInto(g, (b) => {
    b.add(rbox(0.42, 0.09, 0.32, 0.03, 3), enamel, T(0, 0.045, 0));
    b.add(rbox(0.36, 0.08, 0.18, 0.03, 3), enamel, T(0, 0.1, -0.08));
    b.add(box(0.3, 0.006, 0.12), col("#13131a"), T(0, 0.09, 0.07, 0, 0.35));
    // keys: 4 rows, chrome rims, cream tops
    for (let r = 0; r < 4; r++) for (let k = 0; k < 10 - (r === 3 ? 2 : 0); k++) {
      const x = -0.15 + k * 0.033 + r * 0.008, z = 0.13 - r * 0.03, y = 0.085 + r * 0.012;
      b.add(cyl(0.011, 0.011, 0.006, 14), chrome(), T(x, y, z));
      b.add(cyl(0.009, 0.009, 0.0065, 14), col("#efe7d2"), T(x, y + 0.001, z));
      b.add(rod(V(x, y, z), V(x, y - 0.03, z - 0.03), 0.0018, 4), chrome());
    }
    b.add(rbox(0.2, 0.012, 0.022, 0.005, 2), col("#efe7d2"), T(0, 0.075, 0.165)); // space bar
    // carriage
    b.add(rod(V(-0.24, 0.16, -0.12), V(0.24, 0.16, -0.12), 0.026, 20), col("#151515"));
    for (const s of [-1, 1]) b.add(cyl(0.032, 0.032, 0.025, 20).rotateZ(Math.PI / 2), chrome(), T(s * 0.255, 0.16, -0.12));
    b.add(rbox(0.5, 0.025, 0.06, 0.01, 2), enamel, T(0, 0.13, -0.15));
    b.add(rod(V(-0.27, 0.17, -0.1), V(-0.33, 0.21, -0.02), 0.006), chrome());
    b.add(sph(0.012), chrome(), T(-0.33, 0.21, -0.02));
    // ribbon spools
    for (const s of [-1, 1]) { b.add(cyl(0.03, 0.03, 0.012, 20), col("#8a1c1c"), T(s * 0.13, 0.14, -0.06)); b.add(cyl(0.008, 0.008, 0.016, 8), chrome(), T(s * 0.13, 0.14, -0.06)); }
    b.add(plane(0.12, 0.03), printed("twBadge", labelTex("twBadge", ["SECRETARY"], { bg: "#22232a", ink: "#d8b25a", w: 512, h: 128, font: FONT.serif }), 0.3), T(0, 0.06, 0.162, 0, -0.25));
  });
  // paper in the roller, curving up and back
  const pt = ptex("twPaper", 768, 1024, (c, r) => {
    paperBase(c, 768, 1024, r, "#f6f1e3");
    text(c, "MOST SECRET", 384, 120, 64, FONT.type, "#1a1a1a", "center", 700, "bold");
    textLines(c, r, 70, 230, 630, 10, 52, 30, FONT.type, "#222");
  });
  const pg = new THREE.PlaneGeometry(0.21, 0.24, 1, 10);
  const pp = pg.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < pp.count; i++) { const y = pp.getY(i) + 0.12; pp.setY(i, y * 0.95); pp.setZ(i, -0.02 * (y / 0.24) - 0.09 * (y / 0.24) ** 2); }
  pg.computeVertexNormals();
  const paper = mesh(pg, printed("twPaper", pt, 0.3, THREE.DoubleSide), T(0, 0.17, -0.1));
  g.add(paper);
  return g;
}
void glass; void sph; void softTex; void lathe; void noInk; void stampText;
