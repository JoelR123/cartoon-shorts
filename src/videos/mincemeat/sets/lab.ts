// LAB (shots 26, 27): small British forensic lab, clean white key + warm practicals. Room 5 x 4.6 x 3.2 m
// (x -2.5..2.5, z -2.3..2.3); camera in +z looking towards -z.
//  - long bench on the back wall: brass microscope ("microscope"), anglepoise lamp, glass bottles with labels,
//    test-tube rack, Bunsen burner, flasks, the opened letter on a glass slide; shelves of bottles above; sink,
//    wall chart, window, stool
//  - MACRO MICROSCOPE-VIEW sub-set, far away at x = 60 (mark "micro"): a big sheet of typed letter paper (1.6 x 1.6 m,
//    i.e. a ~1 cm patch magnified) with fibres and a fold that was clearly opened and refolded: two crease lines
//    a few mm apart, slight misalignment, crushed fibres, a real 3D ridge. Seen from above (cam27) through a
//    circular vignette (the story adds the vignette; `microVignette()` below builds one to parent to the camera).
//
// MARKS
//  hero (beside the microscope, shot 26), microscope (eyepiece top), bench (top centre), lamp (practical),
//  micro (centre of the paper sheet), keyLight/keyTarget (lab), microKey (suggested key for the sub-set),
//  cam26Pos / cam26Look, cam27Pos / cam27Look / cam27Up (overhead on the paper), camWPos / camWLook
// ANIMATION: none needed (cam27 macro push is the camera's job).
import * as THREE from "three";
import type { SetBuilder, V3 } from "../contract";
import {
  Batch, T, V, box, boxAt, rbox, plane, flat, cyl, sph, lathe, torus, rod, lam, col, phong, brass, chrome, printed, glass,
  tilesTex, plasterTex, checkerTex, labelTex, ptex, paperBase, text, FONT, room, deskLamp, lightPool, windowUnit, bottle,
  viewTex, docTex, WOOD, setPracticals, mesh, grp, U, blotch, rng, wallClock, clockTex, TAU,
} from "./_interior_kit";

const W = 5, D = 4.6, H = 3.2;
const BENCH_Y = 0.92, BENCH_Z = -1.95;
const MICRO: V3 = [60, 0, 0];

export const build: SetBuilder = () => {
  const root = new THREE.Group(); root.name = "set_lab";
  room(root, {
    w: W, d: D, h: H,
    floor: lam("labFloor", { map: checkerTex("lab", "#e8e2d2", "#3f5f6a", 10) }), floorTile: 2.4,
    wall: lam("labWall", { map: plasterTex("lab", "#dfe6dc") }), wallTile: [2.5, 2.5],
    dado: { mat: lam("labTiles", { map: tilesTex("lab", { cols: ["#f2f0e6", "#ebe8dc", "#f6f4ea"], grout: "#b8b4a4", tw: 128, th: 128 }) }), h: 1.5, tile: [0.9, 0.9] },
    ceiling: lam("labCeil", { map: plasterTex("labC", "#f0eee6", 0.5) }), skirting: col("#3f5f6a"), rail: col("#5a7a80"), cornice: col("#eeeae0"),
  });
  const b = new Batch();
  const top = lam("labBench", { color: "#2d3a3a" }), wood = WOOD.oak();
  // bench
  b.add(boxAt(-2.45, BENCH_Y - 0.05, -2.3, 2.45, BENCH_Y, BENCH_Z + 0.4, 0.8), top);
  b.add(boxAt(-2.4, 0, -2.28, 2.4, BENCH_Y - 0.05, BENCH_Z + 0.33, 0.8), wood);
  for (let k = 0; k < 5; k++) { const x = -2.0 + k * 0.95; b.add(boxAt(x - 0.42, 0.12, BENCH_Z + 0.33, x + 0.42, BENCH_Y - 0.08, BENCH_Z + 0.35, 0.8), wood); b.add(sph(0.018), brass(), T(x, BENCH_Y - 0.2, BENCH_Z + 0.37)); }
  // shelves above with bottles
  const r = rng(5);
  for (const y of [1.6, 2.05]) {
    b.add(boxAt(-2.4, y - 0.03, -2.3, 0.6, y, -2.05, 0.8), wood);
    for (let x = -2.25; x < 0.5; x += U(r, 0.13, 0.22)) {
      const h = U(r, 0.14, 0.3), rad = U(r, 0.035, 0.06), c = ["#5a3a1e", "#cbe6e2", "#2f6a8a", "#8aa84a", "#dfe8ea"][Math.floor(r() * 5)];
      bottle(b, T(x, y, -2.18), h, rad, c, lam("labLbl" + Math.floor(r() * 4), { map: labelTex("labLbl" + Math.floor(x * 10), [["NaCl", "ETHER", "IODINE", "H2O"][Math.floor(r() * 4)]], { w: 512, h: 200 }) }), "#b58a5a", r() < 0.3 ? "square" : "round");
    }
  }
  // bench clutter: tube rack, flasks, burner
  const BT = (x: number, z: number, ry = 0) => T(x, BENCH_Y, BENCH_Z + z, ry);
  b.add(boxAt(-0.15, 0, -0.04, 0.15, 0.015, 0.04), wood, BT(-1.3, 0.05));
  b.add(boxAt(-0.15, 0.08, -0.04, 0.15, 0.095, 0.04), wood, BT(-1.3, 0.05));
  for (const s of [-1, 1]) b.add(boxAt(-0.006, 0, -0.04, 0.006, 0.095, 0.04), wood, BT(-1.3 + s * 0.15, 0.05));
  for (let k = 0; k < 6; k++) { const c = ["#d84a3a", "#e9c54a", "#5ab0d0", "#e9e2d0", "#7ac06a", "#d84a3a"][k]; b.add(cyl(0.012, 0.012, 0.16, 12), glass("#dff0f0", 0.45), BT(-1.42 + k * 0.05, 0.05)); b.add(cyl(0.010, 0.010, 0.06, 12), col(c), BT(-1.42 + k * 0.05, 0.05)); }
  bottle(b, BT(-0.95, 0.1), 0.22, 0.07, "#cfe8e6", undefined, "#2a2a2a", "flask");
  bottle(b, BT(-0.75, -0.05), 0.26, 0.06, "#5a3a1e", lam("lblFormalinL", { map: labelTex("formalinL", ["FORMALIN"], { w: 512, h: 160 }) }));
  b.add(cyl(0.04, 0.05, 0.02, 16), chrome(), BT(1.35, 0.05));
  b.add(cyl(0.012, 0.012, 0.14, 10), chrome(), BT(1.35, 0.05));
  b.add(cyl(0.004, 0.004, 0.2, 6).rotateZ(1.1), col("#d84a3a"), BT(1.45, 0.05).multiply(T(0, 0.02, 0)));
  // the opened letter (on the bench next to the microscope)
  b.add(flat(0.21, 0.297), printed("labLetter", docTex("labLetter", { head: "MOST SECRET", sub: "To: Gen. Alexander", lines: 15 }), 0.28), BT(0.6, 0.12, -0.3).multiply(T(0, 0.002, 0)));
  // sink (right end), window, chart, stool
  b.add(rbox(0.6, 0.2, 0.45, 0.04), phong("labSink", { color: "#eeeee6", specular: "#fff", shininess: 70 }), T(2.0, BENCH_Y - 0.08, BENCH_Z + 0.02));
  b.add(rod(V(2.0, BENCH_Y, -2.28), V(2.0, BENCH_Y + 0.35, -2.28), 0.014), chrome());
  b.add(rod(V(2.0, BENCH_Y + 0.35, -2.28), V(2.0, BENCH_Y + 0.3, -2.0), 0.014), chrome());
  windowUnit(b, root, T(2.49, 1.2, 0.2, -Math.PI / 2), 1.1, 1.3, viewTex("yard"), col("#e8e6dc"), { glowK: 1.3 });
  const chart = ptex("labChart", 768, 1024, (g, rr) => {
    paperBase(g, 768, 1024, rr, "#f2eedc");
    text(g, "PAPER FIBRES", 384, 90, 64, FONT.serif, "#1c2a3a", "center", 700, "bold");
    text(g, "x 100", 384, 160, 44, FONT.type, "#7a1a1a", "center", 400, "bold");
    for (let k = 0; k < 4; k++) {
      const cx = 200 + (k % 2) * 370, cy = 360 + Math.floor(k / 2) * 380;
      g.fillStyle = "#e8e0c8"; g.beginPath(); g.arc(cx, cy, 140, 0, TAU); g.fill(); g.strokeStyle = "#333"; g.lineWidth = 5; g.stroke();
      g.strokeStyle = "rgba(120,100,60,0.7)"; g.lineWidth = 3;
      for (let i = 0; i < 26; i++) { const a = U(rr, 0, TAU), l = U(rr, 40, 120); g.beginPath(); g.moveTo(cx + U(rr, -80, 80), cy + U(rr, -80, 80)); g.lineTo(cx + Math.cos(a) * l * 0.6, cy + Math.sin(a) * l * 0.6); g.stroke(); }
      text(g, ["NEW", "FOLDED", "REFOLDED", "WET"][k], cx, cy + 175, 40, FONT.type, "#222", "center", 300, "bold");
    }
  });
  b.add(plane(0.6, 0.8), printed("labChart", chart, 0.3), T(-1.0, 2.35, -2.29).multiply(T(0, 0, 0.0)));
  b.add(cyl(0.2, 0.18, 0.04, 20), lam("stoolSeat", { color: "#3a2a22" }), T(-0.2, 0.62, -1.05));
  for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU; b.add(rod(V(-0.2, 0.62, -1.05), V(-0.2 + Math.cos(a) * 0.22, 0, -1.05 + Math.sin(a) * 0.22), 0.015), chrome()); }
  b.build(root);
  wallClock(root, T(1.0, 2.55, -2.3), 0.18, clockTex("lab", 2, 40, {}), col("#2a2a2a"));
  // ---------------- brass microscope (big, chunky, readable)
  const mic = grp("microscope", 0.05, BENCH_Y, BENCH_Z + 0.12);
  const br = brass(), blk = phong("micBlack", { color: "#1d1d22", specular: "#c8d0ff", shininess: 70 });
  const add = (g: THREE.BufferGeometry, m: THREE.Material, M?: THREE.Matrix4) => mic.add(mesh(g, m, M));
  add(lathe([[0.001, 0], [0.11, 0], [0.12, 0.02], [0.1, 0.035], [0.001, 0.035]], 28).scale(1, 1, 0.8), blk);
  add(rbox(0.06, 0.14, 0.05, 0.015), blk, T(0, 0.1, -0.04));
  add(rbox(0.04, 0.2, 0.04, 0.015), br, T(0, 0.22, -0.05, 0, -0.35));
  add(rbox(0.13, 0.012, 0.11, 0.004), blk, T(0, 0.15, 0.02));
  add(torus(0.035, 0.006, 8, 24).rotateX(Math.PI / 2), chrome(), T(0, 0.08, 0.02, 0, -0.3)); // mirror ring
  add(cyl(0.032, 0.032, 0.004, 20).rotateX(-Math.PI / 2 + 0.3), phong("mirrorM", { color: "#cfe6f0", specular: "#fff", shininess: 100 }), T(0, 0.08, 0.02));
  const tube = new THREE.Group(); tube.position.set(0, 0.2, 0.02); tube.rotation.x = -0.32; mic.add(tube);
  tube.add(mesh(cyl(0.022, 0.022, 0.24, 20), br, T(0, 0.02, 0)));
  tube.add(mesh(cyl(0.028, 0.022, 0.03, 20), br, T(0, 0.26, 0)));
  tube.add(mesh(cyl(0.017, 0.02, 0.04, 16), blk, T(0, 0.29, 0)));
  tube.add(mesh(cyl(0.013, 0.008, 0.05, 16), chrome(), T(0, -0.03, 0)));
  for (const s of [-1, 1]) tube.add(mesh(cyl(0.025, 0.025, 0.012, 20).rotateZ(Math.PI / 2), br, T(s * 0.04, 0.08, -0.03)));
  mic.add(mesh(box(0.07, 0.002, 0.025), glass("#e8f6f8", 0.6), T(0, 0.157, 0.03)));
  root.add(mic);
  const lampG = new THREE.Group(); deskLamp(lampG, T(-0.45, BENCH_Y, BENCH_Z + 0.05, 0.7), "anglepoise"); root.add(lampG);
  lightPool(root, [-0.15, BENCH_Y + 0.004, BENCH_Z + 0.2], 0.4, "#ffe0a0", 0.3);

  // ---------------- MACRO sub-set: the refolded letter under the microscope
  const micro = new THREE.Group(); micro.name = "micro"; micro.position.set(...MICRO); root.add(micro);
  const S = 1.6, N = 160;
  const pg = new THREE.PlaneGeometry(S, S, N, 8).rotateX(-Math.PI / 2);
  const pp = pg.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < pp.count; i++) { // two crease valleys 4 cm apart (opened, refolded off by a hair) + a soft ridge
    const x = pp.getX(i), z = pp.getZ(i), c1 = -0.03 + 0.012 * z, c2 = 0.035 + 0.02 * z;
    const y = 0.035 * Math.exp(-((x - (c1 + c2) / 2) ** 2) / 0.012) - 0.012 * Math.exp(-((x - c1) ** 2) / 0.00015) - 0.009 * Math.exp(-((x - c2) ** 2) / 0.00012);
    pp.setY(i, y);
  }
  pg.computeVertexNormals();
  const ptx = ptex("microPaper", 2048, 2048, (g, rr) => {
    paperBase(g, 2048, 2048, rr, "#d9b98a", false); // warm aged paper (was near-white and clipped under the lab key)
    for (let i = 0; i < 26; i++) blotch(g, U(rr, 0, 2048), U(rr, 0, 2048), U(rr, 100, 400), 1.2, rr() < 0.6 ? "170,130,80" : "240,220,180", 0.14);
    g.lineCap = "round";
    for (let i = 0; i < 4200; i++) { // fibres
      const x = U(rr, 0, 2048), y = U(rr, 0, 2048), a = U(rr, 0, TAU), l = U(rr, 20, 90);
      g.strokeStyle = rr() < 0.7 ? `rgba(120,85,45,${U(rr, 0.2, 0.4)})` : `rgba(250,232,195,${U(rr, 0.25, 0.5)})`; g.lineWidth = U(rr, 1.5, 3.5);
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 0.5) * l / 2, y + Math.sin(a + 0.5) * l / 2, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
    }
    // huge typed letters (a magnified word), ink bleeding into fibres
    g.font = `bold 520px ${FONT.type}`; g.fillStyle = "rgba(30,30,45,0.88)"; g.textBaseline = "middle";
    g.fillText("ret", 40, 560); g.fillText("Gre", 900, 1560);
    // crease lines: u = x / S + 0.5 -> px = (x / S + 0.5) * 2048, v (z) -> py; draw along y
    const crease = (x0: number, slope: number, w: number, dark: number) => {
      for (let py = 0; py < 2048; py += 6) {
        const z = (py / 2048 - 0.5) * S, x = x0 + slope * z, px = (x / S + 0.5) * 2048 + U(rr, -2, 2);
        g.fillStyle = `rgba(70,42,18,${dark})`; g.fillRect(px - w / 2, py, w, 7);
        g.fillStyle = `rgba(110,72,35,${dark * 0.45})`; g.fillRect(px - w * 1.6, py, w * 1.1, 7); // soft shadow side
        g.fillStyle = "rgba(255,240,210,0.7)"; g.fillRect(px + w / 2, py, 8, 7);
        if (rr() < 0.25) { g.strokeStyle = "rgba(110,85,50,0.6)"; g.lineWidth = 2; g.beginPath(); g.moveTo(px, py); g.lineTo(px + U(rr, -30, 30), py + U(rr, -10, 10)); g.stroke(); } // torn fibres
      }
    };
    crease(-0.03, 0.012, 22, 0.9);
    crease(0.035, 0.02, 18, 0.8);
    g.fillStyle = "rgba(255,236,200,0.22)"; g.fillRect(((-0.01) / S + 0.5) * 2048, 0, (0.03 / S) * 2048, 2048); // rubbed ridge between
  });
  const paperM = printed("microPaper", ptx, 0.12, THREE.DoubleSide);
  const sheet = mesh(pg, paperM, undefined, "microPaper"); micro.add(sheet);
  micro.add(mesh(flat(6, 6), lam("microUnder", { color: "#2a2a2a" }), T(0, -0.05, 0)));
  // glass slide edges + clips (seen at the vignette edge)
  for (const s of [-1, 1]) micro.add(mesh(box(0.25, 0.04, 1.2), chrome(), T(s * 0.95, 0.03, 0.2, 0, 0, s * 0.05)));

  root.userData.props = { microscope: mic, micro, microPaper: sheet };
  setPracticals(root, [
    { name: "benchLamp", pos: [-0.42, BENCH_Y + 0.37, BENCH_Z + 0.25], color: "#ffe0a0", power: 1, kind: "desk" },
    { name: "window", pos: [2.45, 1.85, 0.2], color: "#eef4ff", power: 0.8, kind: "window" },
  ]);
  const marks: Record<string, V3> = {
    hero: [0.65, 0, BENCH_Z + 0.75], microscope: [0.05, BENCH_Y + 0.5, BENCH_Z + 0.2], bench: [0, BENCH_Y, BENCH_Z + 0.1],
    lamp: [-0.42, BENCH_Y + 0.37, BENCH_Z + 0.25], micro: [MICRO[0], 0.03, MICRO[2]], keyLight: [1.5, 5.5, 3], keyTarget: [0, 0.9, -1.5],
    microKey: [MICRO[0] - 1.5, 4, MICRO[2] + 1],
    cam26Pos: [-0.15, 1.35, 0.35], cam26Look: [0.25, 1.15, BENCH_Z + 0.2],
    cam27Pos: [MICRO[0] - 0.15, 1.8, MICRO[2] + 0.05], cam27Look: [MICRO[0] - 0.15, 0, MICRO[2]], cam27Up: [0, 0, -1],
    camWPos: [1.4, 1.8, 1.8], camWLook: [-0.2, 1.1, -1.8],
  };
  return { root, marks, env: { indoor: true, fog: ["#c8d0cc", 7, 22] } };
};

/** circular microscope vignette: a black plane with a soft round hole; parent it to the camera at z = -d */
export const microVignette = (d = 0.5, fovDeg = 40, aspect = 9 / 16) => {
  const h = 2 * d * Math.tan((fovDeg * Math.PI) / 360) * 1.02, w = h * aspect * 1.02;
  const tex = ptex("microVignette", 512, 1024, (g) => {
    g.fillStyle = "#000"; g.fillRect(0, 0, 512, 1024);
    g.globalCompositeOperation = "destination-out";
    const gr = g.createRadialGradient(256, 512, 200, 256, 512, 245);
    gr.addColorStop(0, "rgba(0,0,0,1)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 512, 1024);
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false }));
  m.position.z = -d; m.renderOrder = 999; m.name = "microVignette";
  m.layers.set(3);
  return m;
};
void glass; void sph;
