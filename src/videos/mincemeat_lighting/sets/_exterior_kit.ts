// Shared helpers for the EXTERIOR sets (london, sea, beach, park, greece, sicily, cemetery).
// Every engine import goes through this file, so if the lead copies the bridge engine into src/videos/mincemeat/,
// only the import block below needs repointing (materials must share the SAME shade.ts TONE uniforms the lighting
// agent writes, so all world materials here are two-tone via lam()/twoTone()).
//
// Conventions used by every exterior set:
//  - metres, Y up, ground y = 0 around the action; the set's root is a THREE.Group named "set_<id>".
//  - sky elements (gradient dome, sun/moon disc + halo, clouds) live in a child Group named "sky" (NOINK layer, no fog),
//    so the lighting agent can hide/replace it: root.getObjectByName("sky").visible = false.
//  - self-lit things (lamps, lit windows, sun/moon, glints) use MeshBasic/Sprite with HDR colours > 1 for bloom.
//  - water, rain, glows, decals are on the NOINK layer (no world ink on wave facets / streaks).
//  - animation is a pure function of (f, t, shot): water/rain use film time f / 30, events use shot time t.
import * as THREE from "three";
import { lam, Batch, boxGeo, quad, tri, V, prop } from "../../bridge/build";
import { ctex, rng, rep, jit, cloudHD, stoneHD, cobbleHD, grassHD, roofHD } from "../../bridge/paint";
import { twoTone, untone } from "../../bridge/shade";
import { NOINK } from "../../bridge/ink";
import type { V3 } from "../contract";

export { THREE, lam, Batch, boxGeo, quad, tri, V, prop, ctex, rng, rep, jit, cloudHD, stoneHD, cobbleHD, grassHD, roofHD, twoTone, untone, NOINK };
export type { V3 };

export const FPS = 30;
/** day cloud palette (three painted tones, lavender belly) */
export const CLOUD = { lit: "#fbf8f1", mid: "#e1e5f3", shade: "#c3cbe9" };
export const TAU = Math.PI * 2;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (x: number) => 1 - (1 - clamp01(x)) ** 3;
export const easeIn = (x: number) => clamp01(x) ** 2;
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const lerp3 = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];

/** two-tone Lambert material, cached under an "ext_" key (keys are global in build.ts's cache) */
export const mat = (key: string, p: () => THREE.MeshLambertMaterialParameters) => lam("ext_" + key, p);
/** plain-colour two-tone material */
export const col = (hex: string, extra: THREE.MeshLambertMaterialParameters = {}) => mat("c" + hex + (extra.side === THREE.DoubleSide ? "d" : ""), () => ({ color: hex, ...extra }));
/** two-tone Phong (painted-metal highlight), cached */
const phongs = new Map<string, THREE.MeshPhongMaterial>();
export const metal = (hex: string, spec = "#9aa0aa", shin = 40) => {
  const k = hex + spec + shin;
  let m = phongs.get(k);
  if (!m) { m = twoTone(new THREE.MeshPhongMaterial({ color: hex, specular: spec, shininess: shin }), 0.6); phongs.set(k, m); }
  return m;
};
/** self-lit (bloom when k > 1) */
export const glowMat = (hex: string, k = 1, extra: THREE.MeshBasicMaterialParameters = {}) => {
  const m = new THREE.MeshBasicMaterial({ ...extra });
  m.color.set(hex).multiplyScalar(k);
  return m;
};
/** put an object (and children) on the NOINK layer */
export const noInk = <T extends THREE.Object3D>(o: T) => { o.traverse((c) => c.layers.set(NOINK)); return o; };
export const mesh = (g: THREE.BufferGeometry, m: THREE.Material, pos?: V3, cast = true) => {
  const x = new THREE.Mesh(g, m);
  if (pos) x.position.set(...pos);
  x.castShadow = cast; x.receiveShadow = true;
  return x;
};
/** axis box helper for a Batch: from (x0,y0,z0) to (x1,y1,z1) */
export const bx = (b: Batch, m: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0, mtx?: THREE.Matrix4) => {
  const g = boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile, true);
  b.add(g, m, mtx);
};
export const M4 = (x = 0, y = 0, z = 0, ry = 0, s: number | V3 = 1, rx = 0, rz = 0) => {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, "YXZ"));
  const sc = typeof s === "number" ? V(s, s, s) : V(...s);
  return new THREE.Matrix4().compose(V(x, y, z), q, sc);
};

// ---------------- painted helper textures ----------------
/** soft round halo: exp falloff (two lobes), white, for additive sprites */
export const haloTex = () => ctex("ext_halo", 256, 256, (g) => {
  const im = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const u = Math.hypot(x - 127.5, y - 127.5) / 128;
    const a = (0.6 * Math.exp(-((u / 0.18) ** 2)) + 0.4 * Math.exp(-((u / 0.5) ** 2))) * (1 - smooth((u - 0.8) / 0.2));
    const i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a));
  }
  g.putImageData(im, 0, 0);
});
/** solid disc with a 3 % soft rim */
export const discTex = () => ctex("ext_disc", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 118, 128, 128, 127);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
/** cartoon moon: pale disc with a few soft craters */
export const moonTex = () => ctex("ext_moon", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 118, 128, 128, 127);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.globalCompositeOperation = "source-atop";
  for (const [x, y, r, a] of [[92, 96, 26, 0.13], [160, 150, 34, 0.1], [118, 178, 16, 0.12], [170, 84, 14, 0.1], [80, 160, 12, 0.09]] as const) {
    g.fillStyle = `rgba(120,140,190,${a})`; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  }
});
/** tileable soft noise in r, g, b (three independent fields), 512 px */
export const noiseTex = () => {
  const t = ctex("ext_noise3", 512, 512, (g) => {
    const S = 512, im = g.createImageData(S, S);
    const field = (seed: number, cells: number) => {
      const r = rng(seed), grid: number[] = [];
      for (let i = 0; i < cells * cells; i++) grid.push(r());
      const out = new Float32Array(S * S);
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const fx = (x / S) * cells, fy = (y / S) * cells, ix = Math.floor(fx), iy = Math.floor(fy), ux = smooth(fx - ix), uy = smooth(fy - iy);
        const at = (a: number, b: number) => grid[((b + cells) % cells) * cells + ((a + cells) % cells)];
        out[y * S + x] = lerp(lerp(at(ix, iy), at(ix + 1, iy), ux), lerp(at(ix, iy + 1), at(ix + 1, iy + 1), ux), uy);
      }
      return out;
    };
    const f = [[11, 8, 23, 0.55], [37, 16, 41, 0.6], [53, 6, 71, 0.5]].map(([s1, c1, s2]) => {
      const a = field(s1, c1), b = field(s2, c1 * 3);
      return a.map((v, i) => 0.65 * v + 0.35 * b[i]);
    });
    for (let i = 0; i < S * S; i++) { im.data[i * 4] = f[0][i] * 255; im.data[i * 4 + 1] = f[1][i] * 255; im.data[i * 4 + 2] = f[2][i] * 255; im.data[i * 4 + 3] = 255; }
    g.putImageData(im, 0, 0);
  });
  t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true;
  return t;
};

// ---------------- sky ----------------
/** gradient dome: stops c[i] (on-screen sRGB targets, tone-map inverted) at elevations e[i] (deg); below the horizon
 *  it keeps c[0]. NOINK, no fog, renderOrder -1. */
export const skyDome = (c: string[], e: number[], radius = 900) => {
  const cols = c.map((h) => untone(h));
  while (cols.length < 6) cols.push(cols[cols.length - 1].clone());
  const ee = e.slice(); while (ee.length < 6) ee.push(ee[ee.length - 1] + 10);
  const m = new THREE.ShaderMaterial({
    uniforms: { c0: { value: cols[0] }, c1: { value: cols[1] }, c2: { value: cols[2] }, c3: { value: cols[3] }, c4: { value: cols[4] }, c5: { value: cols[5] },
      e0: { value: new THREE.Vector3(...ee.slice(0, 3).map((d) => THREE.MathUtils.degToRad(d))) }, e1: { value: new THREE.Vector3(...ee.slice(3, 6).map((d) => THREE.MathUtils.degToRad(d))) } },
    vertexShader: "varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `uniform vec3 c0, c1, c2, c3, c4, c5; uniform vec3 e0, e1; varying vec3 vP;
      void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
        vec3 c = mix(c0, c1, smoothstep(e0.x, e0.y, el));
        c = mix(c, c2, smoothstep(e0.y, e0.z, el));
        c = mix(c, c3, smoothstep(e0.z, e1.x, el));
        c = mix(c, c4, smoothstep(e1.x, e1.y, el));
        c = mix(c, c5, smoothstep(e1.y, e1.z, el));
        gl_FragColor = vec4(c, 1.0); }`,
    side: THREE.BackSide, depthWrite: false, fog: false,
  });
  const s = new THREE.Mesh(new THREE.SphereGeometry(radius, 48, 24), m);
  s.renderOrder = -2; s.frustumCulled = false; s.name = "skyDome";
  return noInk(s);
};
/** direction from azimuth (deg, 0 = -z, 90 = +x) and elevation (deg) */
export const dirAE = (az: number, el: number): V3 => {
  const a = THREE.MathUtils.degToRad(az), e = THREE.MathUtils.degToRad(el);
  return [Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)];
};
/** sun or moon: disc + additive halo sprites at distance d along dir; angular radius (deg) of disc and halo */
export const skyBody = (dir: V3, discDeg: number, discCol: string, discK: number, haloDeg: number, haloCol: string, haloK: number, moon = false, d = 820) => {
  const g = new THREE.Group(); g.name = "skyBody";
  const p = V(...dir).normalize().multiplyScalar(d);
  const disc = new THREE.Sprite(new THREE.SpriteMaterial({ map: moon ? moonTex() : discTex(), fog: false, depthWrite: false, transparent: true }));
  disc.material.color.set(discCol).multiplyScalar(discK);
  disc.position.copy(p); disc.scale.setScalar(2 * d * Math.tan(THREE.MathUtils.degToRad(discDeg))); disc.renderOrder = -1;
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), fog: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending }));
  halo.material.color.set(haloCol).multiplyScalar(haloK);
  halo.position.copy(p); halo.scale.setScalar(2 * d * Math.tan(THREE.MathUtils.degToRad(haloDeg))); halo.renderOrder = -1;
  g.add(disc, halo);
  return noInk(g);
};
/** painted cloud cards on a ring around the origin, facing the centre. specs: az (deg), el (deg), width (m), seed */
export const cloudRing = (pal: { lit: string; mid: string; shade: string }, specs: [number, number, number, number][], d = 700, k = 1) => {
  const g = new THREE.Group(); g.name = "clouds";
  for (const [az, el, w, seed] of specs) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.5), new THREE.MeshBasicMaterial({ map: cloudHD(seed, pal), transparent: true, depthWrite: false, fog: false }));
    m.material.color.setScalar(k);
    const dir = dirAE(az, el);
    m.position.set(dir[0] * d, dir[1] * d, dir[2] * d); m.scale.set(w, w, 1);
    m.lookAt(0, m.position.y, 0); m.renderOrder = -1;
    g.add(m);
  }
  return noInk(g);
};
export const skyGroup = (...o: THREE.Object3D[]) => { const g = new THREE.Group(); g.name = "sky"; g.add(...o); return noInk(g); };

/** additive glow sprite (lamp halos), NOINK, fog off */
export const glow = (pos: V3, size: number, hex: string, k = 1, depthTest = true) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), transparent: true, depthWrite: false, depthTest, fog: false, blending: THREE.AdditiveBlending }));
  s.material.color.set(hex).multiplyScalar(k);
  s.position.set(...pos); s.scale.setScalar(size); s.renderOrder = 3;
  return noInk(s);
};
/** flat additive decal on the ground (light pools / reflections). tex alpha drives the shape */
export const decal = (tex: THREE.Texture, pos: V3, w: number, h: number, hex: string, k: number, rotY = 0) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: true,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  m.material.color.set(hex).multiplyScalar(k);
  m.rotation.set(-Math.PI / 2, 0, rotY);
  m.position.set(...pos); m.renderOrder = 2;
  return noInk(m);
};
/** vertical reflection streak: bright core, fades along +v (painted, for wet-street reflections) */
export const streakTex = () => ctex("ext_streak", 128, 512, (g) => {
  const im = g.createImageData(128, 512);
  for (let y = 0; y < 512; y++) for (let x = 0; x < 128; x++) {
    const u = Math.abs(x - 63.5) / 64, v = y / 511;
    const wob = 0.5 + 0.5 * Math.sin(v * 40 + Math.sin(v * 13) * 3);
    const a = Math.exp(-((u / (0.22 + 0.25 * v)) ** 2)) * (1 - v) ** 1.3 * (0.6 + 0.4 * wob);
    const i = (y * 128 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a));
  }
  g.putImageData(im, 0, 0);
});
/** soft elliptical pool (light pool / shadow blob) */
export const poolTex = () => ctex("ext_pool", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, "rgba(255,255,255,0.9)"); gr.addColorStop(0.35, "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});

// ---------------- painted sign / text ----------------
/** text panel texture: background, border, centred lines [text, sizePx, colour, font weight] */
export const signTex = (key: string, w: number, h: number, bg: string, lines: [string, number, string, string?][], border?: string, draw?: (g: CanvasRenderingContext2D) => void) =>
  ctex("ext_sign_" + key, w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    if (border) { g.strokeStyle = border; g.lineWidth = Math.max(4, h * 0.05); g.strokeRect(g.lineWidth, g.lineWidth, w - 2 * g.lineWidth, h - 2 * g.lineWidth); }
    if (draw) draw(g);
    const total = lines.reduce((a, l) => a + l[1] * 1.15, 0);
    let y = h / 2 - total / 2;
    for (const [s, px, c, wgt] of lines) {
      g.font = `${wgt ?? "bold"} ${px}px Georgia, 'Times New Roman', serif`;
      g.fillStyle = c; g.textAlign = "center"; g.textBaseline = "middle";
      y += px * 0.575; g.fillText(s, w / 2, y); y += px * 0.575;
    }
  });

// ---------------- vegetation ----------------
const lobe = new THREE.SphereGeometry(1, 18, 12);
/** cartoon cypress: stacked smooth lobes, narrow flame shape, dark green */
export const cypress = (b: Batch, x: number, z: number, h: number, seed = 1, y = 0) => {
  const r = rng(seed * 31 + 7), leaf = mat("cypress", () => ({ color: "#2f6a3c" })), leaf2 = mat("cypress2", () => ({ color: "#3a7a43" }));
  b.add(new THREE.CylinderGeometry(0.08, 0.12, h * 0.2, 8).translate(0, h * 0.1, 0), col("#6b4a32"), M4(x, y, z));
  const n = 7;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), rad = h * (0.13 * Math.sin(Math.PI * (0.15 + 0.85 * (1 - u)) ** 0.9) + 0.02);
    b.add(lobe, i % 2 ? leaf : leaf2, M4(x + (r() - 0.5) * 0.12, y + h * (0.18 + 0.74 * u), z + (r() - 0.5) * 0.12, r() * 6, [rad, h * 0.11, rad]));
  }
  b.add(lobe, leaf2, M4(x, y + h * 0.97, z, 0, [h * 0.03, h * 0.05, h * 0.03]));
};
/** round cartoon tree / bush via the template's vegetation (kinds: tree_oak, tree_fat, tree_default, tree-high-round, plant_bushLarge, hedge, tree_cone) */
export const tree = (b: Batch, kind: string, x: number, z: number, h: number, y = 0, yaw = 0) => prop(b, {}, kind, x, y, z, h, yaw);
/** palm tree: curved segmented trunk, drooping fronds (double sided), coconuts. lean = direction (rad) of the bend */
export const palm = (b: Batch, x: number, z: number, h: number, lean = 0, seed = 3) => {
  const r = rng(seed * 17 + 5), trunkM = mat("palmTrunk", () => ({ map: palmBarkTex() })), frondM = mat("palmFrond", () => ({ map: frondTex(), side: THREE.DoubleSide, alphaTest: 0.5 }));
  const segs = 9, bend = h * 0.22;
  let top = V(x, 0, z);
  const pt = (u: number) => V(x + Math.sin(lean) * bend * u * u, h * u, z + Math.cos(lean) * bend * u * u);
  for (let i = 0; i < segs; i++) {
    const a = pt(i / segs), c = pt((i + 1) / segs), len = a.distanceTo(c), rad = lerp(0.2, 0.13, i / segs);
    const g = new THREE.CylinderGeometry(rad * 0.92, rad * 1.08, len * 1.04, 10, 1).translate(0, len / 2, 0);
    const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), c.clone().sub(a).normalize());
    b.add(g, trunkM, new THREE.Matrix4().compose(a, q, V(1, 1, 1)));
    top = c;
  }
  // fronds: each a bent strip (8 segments) with the frond painting, radiating and drooping
  const nF = 9;
  for (let k = 0; k < nF; k++) {
    const az = (k / nF) * TAU + r() * 0.4, L = h * (0.42 + r() * 0.1), up = 0.35 + r() * 0.35;
    const pos: number[] = [], uv: number[] = [], idx: number[] = [], S = 8, W = L * 0.28;
    const dir = V(Math.cos(az), 0, Math.sin(az)), side = V(-dir.z, 0, dir.x);
    for (let i = 0; i <= S; i++) {
      const u = i / S, along = L * u, y = up * L * u - (0.95 * L) * u * u * 0.9;
      const c = top.clone().addScaledVector(dir, along).add(V(0, y, 0));
      const w = W * Math.sin(Math.PI * Math.min(1, u * 1.15 + 0.08)) * 0.5, droop = -w * 0.35;
      for (const s of [-1, 1]) { const p = c.clone().addScaledVector(side, s * w).add(V(0, droop, 0)); pos.push(p.x, p.y, p.z); uv.push(s < 0 ? 0 : 1, u); }
      if (i < S) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    b.add(g, frondM);
  }
  for (let k = 0; k < 4; k++) b.add(new THREE.SphereGeometry(0.13, 10, 8), col("#6b4a2a"), M4(top.x + Math.cos(k * 1.7) * 0.22, top.y - 0.25, top.z + Math.sin(k * 1.7) * 0.22));
  return top;
};
const palmBarkTex = () => ctex("ext_palmbark", 256, 256, (g) => {
  g.fillStyle = "#a07a52"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    g.fillStyle = "rgba(90,60,35,0.45)"; g.fillRect(0, y + 22, 256, 10);
    g.fillStyle = "rgba(255,235,200,0.18)"; g.fillRect(0, y, 256, 6);
  }
});
const frondTex = () => ctex("ext_frond", 128, 512, (g) => {
  g.clearRect(0, 0, 128, 512);
  g.strokeStyle = "#4f8f3a"; g.lineCap = "round";
  for (let y = 10; y < 500; y += 12) { // leaflets from the rib to both edges, swept forward
    const w = 60 * Math.sin(Math.PI * Math.min(1, y / 520 + 0.05));
    for (const s of [-1, 1]) {
      g.lineWidth = 9; g.strokeStyle = y % 24 ? "#4c9a3a" : "#3f8a34";
      g.beginPath(); g.moveTo(64, y); g.lineTo(64 + s * w, y + 22); g.stroke();
    }
  }
  g.strokeStyle = "#7a8a3a"; g.lineWidth = 7; g.beginPath(); g.moveTo(64, 0); g.lineTo(64, 512); g.stroke();
});
/** flower clusters (bougainvillea / grave flowers): small lobes in a colour on a dark green base */
export const flowers = (b: Batch, x: number, y: number, z: number, rx: number, ry: number, rz: number, cols: string[], n: number, seed: number) => {
  const r = rng(seed);
  b.add(lobe, col("#3f7a35"), M4(x, y, z, 0, [rx * 0.8, ry * 0.8, rz * 0.8]));
  for (let i = 0; i < n; i++) {
    const a = r() * TAU, e = (r() - 0.3) * 1.2, rr = 0.75 + r() * 0.3;
    const s = Math.min(rx, ry, rz) * (0.22 + r() * 0.15);
    b.add(lobe, col(cols[Math.floor(r() * cols.length) % cols.length]), M4(x + Math.cos(a) * Math.cos(e) * rx * rr, y + Math.sin(e) * ry * rr, z + Math.sin(a) * Math.cos(e) * rz * rr, 0, s));
  }
};

// ---------------- stylised ocean ----------------
export type Wave = { dir: number; len: number; amp: number; speed?: number; peak?: number; ph?: number };
export type OceanOpts = {
  size: number; seg: number; y?: number; center?: [number, number]; fade?: [number, number];
  waves: Wave[];
  near: string; mid: string; far: string; crest: string; trough: string; foam: string; glint: string;
  sunDir: V3; glintK: number; shin: number; foamThr: number; foamK: number; foamScale: number;
  shore?: { z: number; width: number }; // foam band where water meets a shore at z (water on the -z side)
  rippleK?: number;
};
const NW = 6;
const OCEAN_VS = `
uniform float uTime; uniform vec4 uW[${NW}]; uniform vec3 uWX[${NW}]; uniform vec2 uCenter; uniform vec2 uFade; uniform float uAmpSum;
varying vec3 vWP; varying vec3 vN; varying float vH;
#include <fog_pars_vertex>
void main(){
  vec4 wp = modelMatrix * vec4(position, 1.0);
  float d = length(wp.xz - uCenter);
  float fade = 1.0 - smoothstep(uFade.x, uFade.y, d);
  float h = 0.0; vec2 grad = vec2(0.0);
  for (int i = 0; i < ${NW}; i++) {
    vec2 dir = uW[i].xy; float k = uW[i].z, a = uW[i].w * fade;
    float ph = k * dot(dir, wp.xz) - uWX[i].x * uTime + uWX[i].y; float p = uWX[i].z;
    float s = sin(ph), u = 0.5 * s + 0.5;
    h += a * (2.0 * pow(u, p) - 1.0);
    grad += a * p * pow(max(u, 1e-4), p - 1.0) * cos(ph) * k * dir;
  }
  vH = h / max(uAmpSum, 1e-3);
  wp.y += h;
  vN = normalize(vec3(-grad.x, 1.0, -grad.y));
  vWP = wp.xyz;
  vec4 mvPosition = viewMatrix * wp;
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`;
const OCEAN_FS = `
uniform vec3 cNear, cMid, cFar, cCrest, cTrough, cFoam, cGlint, uSunDir;
uniform float uGlintK, uShin, uFoamThr, uFoamK, uFoamScale, uTime, uRipple;
uniform vec3 uShore; uniform sampler2D tNoise;
varying vec3 vWP; varying vec3 vN; varying float vH;
#include <fog_pars_fragment>
void main(){
  vec3 V = vWP - cameraPosition; float dist = length(V); V /= dist;
  float dep = asin(clamp(-V.y, 0.0, 1.0));
  float wf = 1.0 - smoothstep(0.0, 0.42, dep);
  vec3 c = mix(mix(cNear, cMid, smoothstep(0.0, 0.55, wf)), cFar, smoothstep(0.55, 1.0, wf));
  vec4 n1 = texture2D(tNoise, vWP.xz / uFoamScale + vec2(0.013, 0.021) * uTime);
  vec4 n2 = texture2D(tNoise, vWP.xz / (uFoamScale * 2.7) + vec2(0.37, -0.008 * uTime));
  vec3 N = normalize(vN + vec3((n1.g - 0.5) * uRipple, 0.0, (n1.b - 0.5) * uRipple));
  float lightSide = dot(normalize(N.xz + 1e-5), normalize(uSunDir.xz + 1e-5)) * length(N.xz) * 4.0;
  c = mix(c, cTrough, clamp(-lightSide, 0.0, 1.0) * 0.55 * (1.0 - wf * 0.6));
  c = mix(c, cCrest, smoothstep(0.35, 0.8, vH) * 0.5);
  float fn = (n1.r - 0.5) * 0.7 + (n2.g - 0.5) * 0.5;
  float foam = smoothstep(uFoamThr, uFoamThr + 0.03, vH + fn) * smoothstep(0.45, 0.6, n2.b + 0.1);
  foam += 0.7 * smoothstep(0.025, 0.0, abs(vH + fn * 0.6 - uFoamThr + 0.3)) * smoothstep(0.5, 0.65, n2.r); // thin foam lines below crests
  foam = clamp(foam, 0.0, 1.0) * (1.0 - 0.6 * smoothstep(60.0, 220.0, dist));
  c = mix(c, cFoam, foam * uFoamK);
  if (uShore.x > 0.5) {
    float dz = uShore.y - vWP.z;
    float band = 1.0 - smoothstep(0.0, uShore.z, dz + (n1.r - 0.5) * uShore.z * 1.2);
    float band2 = smoothstep(0.08, 0.0, abs(dz - uShore.z * (2.2 + 0.6 * sin(uTime * 0.9)) + (n2.r - 0.5) * 1.5)) * 0.7;
    c = mix(c, cFoam, clamp(band + band2, 0.0, 1.0) * 0.92);
  }
  vec3 R = reflect(V, N);
  float g = pow(max(dot(R, uSunDir), 0.0), uShin);
  vec4 n3 = texture2D(tNoise, vWP.xz / 1.7 + vec2(0.05, 0.03) * uTime);
  g = smoothstep(0.25, 0.6, g * (0.3 + 1.4 * n3.r * n3.g)) * (0.35 + 0.65 * g); // broken into sparkles (cartoon glade)
  c += cGlint * g * uGlintK;
  gl_FragColor = vec4(c, 1.0);
  #include <fog_fragment>
}`;
/** dense-in-the-middle grid (power mapping), rotated to the XZ plane */
const oceanGeo = (half: number, n: number, p = 2.2) => {
  const g = new THREE.PlaneGeometry(2, 2, n, n);
  g.rotateX(-Math.PI / 2);
  const a = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i), z = a.getZ(i);
    a.setXYZ(i, Math.sign(x) * Math.abs(x) ** p * half, 0, Math.sign(z) * Math.abs(z) ** p * half);
  }
  g.computeBoundingSphere();
  return g;
};
export class Ocean {
  mesh: THREE.Mesh;
  u: Record<string, THREE.IUniform>;
  waves: { dx: number; dz: number; k: number; amp: number; om: number; ph: number; p: number }[];
  private cx: number; private cz: number; private f0: number; private f1: number; private y0: number;
  constructor(o: OceanOpts) {
    this.waves = o.waves.slice(0, NW).map((w, i) => {
      const k = TAU / w.len, a = THREE.MathUtils.degToRad(w.dir);
      return { dx: Math.sin(a), dz: -Math.cos(a), k, amp: w.amp, om: Math.sqrt(9.8 * k) * (w.speed ?? 1), ph: w.ph ?? i * 1.7, p: w.peak ?? 1.6 };
    });
    while (this.waves.length < NW) this.waves.push({ dx: 1, dz: 0, k: 1, amp: 0, om: 0, ph: 0, p: 1 });
    [this.cx, this.cz] = o.center ?? [0, 0];
    [this.f0, this.f1] = o.fade ?? [60, 160];
    this.y0 = o.y ?? 0;
    const ampSum = this.waves.reduce((s, w) => s + w.amp, 0);
    this.u = {
      uTime: { value: 0 }, uW: { value: this.waves.map((w) => new THREE.Vector4(w.dx, w.dz, w.k, w.amp)) },
      uWX: { value: this.waves.map((w) => new THREE.Vector3(w.om, w.ph, w.p)) },
      uCenter: { value: new THREE.Vector2(this.cx, this.cz) }, uFade: { value: new THREE.Vector2(this.f0, this.f1) }, uAmpSum: { value: ampSum },
      cNear: { value: untone(o.near) }, cMid: { value: untone(o.mid) }, cFar: { value: untone(o.far) }, cCrest: { value: untone(o.crest) },
      cTrough: { value: untone(o.trough) }, cFoam: { value: untone(o.foam) }, cGlint: { value: new THREE.Color(o.glint) },
      uSunDir: { value: V(...o.sunDir).normalize() }, uGlintK: { value: o.glintK }, uShin: { value: o.shin }, uFoamThr: { value: o.foamThr },
      uFoamK: { value: o.foamK }, uFoamScale: { value: o.foamScale }, uRipple: { value: o.rippleK ?? 0.25 },
      uShore: { value: new THREE.Vector3(o.shore ? 1 : 0, o.shore?.z ?? 0, o.shore?.width ?? 1) }, tNoise: { value: noiseTex() },
    };
    const m = new THREE.ShaderMaterial({ uniforms: { ...THREE.UniformsLib.fog, ...this.u }, vertexShader: OCEAN_VS, fragmentShader: OCEAN_FS, fog: true });
    this.mesh = new THREE.Mesh(oceanGeo(o.size / 2, o.seg), m);
    this.mesh.position.set(this.cx, this.y0, this.cz);
    // the grid is centred on (cx, cz): shader uses world xz
    this.mesh.frustumCulled = false; this.mesh.receiveShadow = false; this.mesh.name = "ocean";
    noInk(this.mesh);
  }
  setTime(time: number) { this.u.uTime.value = time; }
  /** CPU copy of the vertex displacement (for floating things): water surface height at world (x, z) */
  height(x: number, z: number, time: number) {
    const d = Math.hypot(x - this.cx, z - this.cz), fade = 1 - smooth((d - this.f0) / (this.f1 - this.f0));
    let h = 0;
    for (const w of this.waves) {
      const ph = w.k * (w.dx * x + w.dz * z) - w.om * time + w.ph, u = 0.5 * Math.sin(ph) + 0.5;
      h += w.amp * fade * (2 * u ** w.p - 1);
    }
    return this.y0 + h;
  }
  /** surface slope (dh/dx, dh/dz) for tilting floating things */
  slope(x: number, z: number, time: number): [number, number] {
    const e = 0.15;
    return [(this.height(x + e, z, time) - this.height(x - e, z, time)) / (2 * e), (this.height(x, z + e, time) - this.height(x, z - e, time)) / (2 * e)];
  }
}

// ---------------- rain ----------------
const RAIN_VS = `
attribute vec4 aOff; // x, y0, z, seed
uniform float uTime, uSpeed, uLen, uWidth; uniform vec3 uMin, uSize, uWind, uLamp; uniform float uLampR;
varying float vA; varying vec2 vUv; varying float vLamp;
void main(){
  float y = mod(aOff.y - uTime * uSpeed * (0.85 + 0.3 * aOff.w), uSize.y);
  vec3 base = vec3(aOff.x, uMin.y + y, aOff.z) + uWind * (y / uSpeed);
  vec3 dirW = normalize(vec3(uWind.x, -uSpeed, uWind.z));
  vec4 mv = viewMatrix * vec4(base, 1.0);
  vec3 dirV = (viewMatrix * vec4(dirW, 0.0)).xyz;
  vec3 side = normalize(cross(dirV, vec3(0.0, 0.0, 1.0)));
  float dist = -mv.z;
  float w = uWidth * max(1.0, dist / 6.0);
  mv.xyz += dirV * uLen * position.y + side * w * (position.x - 0.5);
  vUv = position.xy;
  vA = smoothstep(0.6, 2.0, dist) * (1.0 - smoothstep(18.0, 40.0, dist));
  vLamp = 1.0 - smoothstep(0.0, uLampR, length(base - uLamp));
  gl_Position = projectionMatrix * mv;
}`;
const RAIN_FS = `
uniform vec3 uCol, uLampCol; uniform float uOpacity;
varying float vA; varying vec2 vUv; varying float vLamp;
void main(){
  float a = (1.0 - abs(vUv.x - 0.5) * 2.0) * smoothstep(0.0, 0.3, vUv.y) * smoothstep(1.0, 0.6, vUv.y);
  vec3 c = uCol + uLampCol * vLamp * vLamp;
  gl_FragColor = vec4(c, a * vA * uOpacity * (0.7 + 0.8 * vLamp));
}`;
export class Rain {
  mesh: THREE.Mesh;
  u: Record<string, THREE.IUniform>;
  constructor(o: { min: V3; size: V3; count: number; speed?: number; len?: number; width?: number; wind?: V3; col?: string; opacity?: number; lamp?: V3; lampR?: number; lampCol?: string; lampK?: number; seed?: number }) {
    const r = rng(o.seed ?? 5), n = o.count;
    const pos = new Float32Array(n * 4 * 3), off = new Float32Array(n * 4 * 4), idx: number[] = [];
    for (let i = 0; i < n; i++) {
      const x = o.min[0] + r() * o.size[0], y = r() * o.size[1], z = o.min[2] + r() * o.size[2], s = r();
      [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(([px, py], k) => { pos.set([px, py, 0], (i * 4 + k) * 3); off.set([x, y, z, s], (i * 4 + k) * 4); });
      idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("aOff", new THREE.BufferAttribute(off, 4)); g.setIndex(idx);
    this.u = {
      uTime: { value: 0 }, uSpeed: { value: o.speed ?? 9 }, uLen: { value: o.len ?? 0.55 }, uWidth: { value: o.width ?? 0.012 },
      uMin: { value: V(...o.min) }, uSize: { value: V(...o.size) }, uWind: { value: V(...(o.wind ?? [0.8, 0, 0.3])) },
      uLamp: { value: V(...(o.lamp ?? [0, -100, 0])) }, uLampR: { value: o.lampR ?? 4 },
      uCol: { value: new THREE.Color(o.col ?? "#9fb4e8") }, uLampCol: { value: new THREE.Color(o.lampCol ?? "#ffcf6a").multiplyScalar(o.lampK ?? 1.6) },
      uOpacity: { value: o.opacity ?? 0.45 },
    };
    const m = new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: RAIN_VS, fragmentShader: RAIN_FS, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(g, m);
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 4; this.mesh.name = "rain";
    noInk(this.mesh);
  }
  setTime(time: number) { this.u.uTime.value = time; }
}

// ---------------- dust / spray puffs (camera-facing soft sprites) ----------------
export const puffTex = (key: string, c1: string, c2: string) => ctex("ext_puff_" + key, 256, 256, (g, r) => {
  for (let i = 0; i < 9; i++) {
    const x = 70 + r() * 116, y = 80 + r() * 100, rad = 40 + r() * 40;
    const gr = g.createRadialGradient(x, y - rad * 0.3, 0, x, y, rad);
    gr.addColorStop(0, c1); gr.addColorStop(0.7, c2); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, TAU); g.fill();
  }
});
/** a pool of sprites; set(i, pos, size, opacity) each frame, hide the rest with done(n) */
export class Puffs {
  group = new THREE.Group();
  private s: THREE.Sprite[] = [];
  constructor(private tex: THREE.Texture, n: number, private tint = "#ffffff", private additive = false) {
    for (let i = 0; i < n; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }));
      sp.material.color.set(tint); sp.visible = false; sp.renderOrder = 3;
      this.s.push(sp); this.group.add(sp);
    }
    noInk(this.group);
  }
  set(i: number, p: V3, size: number, op: number, rot = 0) {
    const sp = this.s[i]; if (!sp) return;
    sp.visible = op > 0.004; sp.position.set(...p); sp.scale.setScalar(size); sp.material.opacity = Math.min(1, op); sp.material.rotation = rot;
  }
  done(n: number) { for (let i = n; i < this.s.length; i++) this.s[i].visible = false; }
}

/** count triangles under an object (for the < 400k budget check) */
export const triCount = (o: THREE.Object3D) => {
  let n = 0;
  o.traverse((c) => { const m = c as THREE.Mesh; if (m.isMesh && m.geometry) { const g = m.geometry; n += (g.index ? g.index.count : g.attributes.position.count) / 3; } });
  return Math.round(n);
};
