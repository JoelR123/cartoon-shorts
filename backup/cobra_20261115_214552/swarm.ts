// Cobra crowds for THE COBRA EFFECT (chars agent). Hundreds of cobras drawn cheaply:
//   * a small sprite atlas painted once from toon.ts's drawCobra (3 kinds x 3 colours, 4-8 animation frames each),
//   * one InstancedMesh per (kind, colour, frame) with a cardShade-lit Lambert material (lit by the scene's real lights,
//     like the cast cards), alpha-tested, on layer NOINK, cylindrically billboarded to the camera every frame,
//   * glowing eye pairs (additive, HDR colour > 1 so the bloom catches them) for the night "eyes" mode.
// Everything is a pure function of (spec, f, t, camera, marks): seeded hashes, no Math.random.
// API (unchanged from the lead's stub):  const s = makeSwarm();  scene.add(s.object);  s.update(specs, f, t, camera, M)
// Modes: scatter | flood | rows | eyes | aftermath (see SwarmSpec in story.ts).
// rows / eyes put one cobra per basket on a grid (rowsLayout below, 0.9 m spacing) centred on the mark; the sets agent
// can import rowsLayout to place baskets on exactly the same spots.
import * as THREE from "three";
import type { SwarmSpec, MarkFn } from "./story";
import type { V3 } from "./contract";
import { Pen, drawCobra, rnd, COBRA_COLS, COBRA_OY } from "./toon";
import { cardShade } from "./cardshade";
import { NOINK, CU } from "./cast";

export type SwarmApi = {
  object: THREE.Object3D;
  update(specs: SwarmSpec[] | undefined, f: number, t: number, camera: THREE.Camera, M: MarkFn): void;
};

/** basket grid spacing (m) for rows / eyes */
export const ROW_SPACING = 0.9;
/** height of a basket top when a rows mark sits on the ground */
export const BASKET_TOP = 0.48;
/** one spot per cobra: a near-square grid (x columns, z rows) centred on the mark; y = basket top */
export const rowsLayout = (n: number, at: V3, spacing = ROW_SPACING): V3[] => {
  const cols = Math.max(1, Math.ceil(Math.sqrt(n))), rows = Math.ceil(n / cols), y = at[1] < 0.2 ? at[1] + BASKET_TOP : at[1];
  const out: V3[] = [];
  for (let i = 0; i < n; i++) {
    const c = i % cols, r = Math.floor(i / cols);
    out.push([at[0] + (c - (cols - 1) / 2) * spacing, y, at[2] + (r - (rows - 1) / 2) * spacing]);
  }
  return out;
};

// ---------------- sprite atlas ----------------
type Kind = "rise" | "slither" | "coil";
type KindDef = { pose: string; S: number; frames: number; box: [number, number, number, number]; px: number };
const CBY = COBRA_OY;
const KINDS: Record<Kind, KindDef> = {
  // design box [x0, y0, x1, y1] in cobra design units; px = cell width in texels
  rise: { pose: "rise", S: 0.72, frames: 8, box: [262, CBY - 336, 538, CBY + 4], px: 168 },
  slither: { pose: "slither", S: 0.8, frames: 8, box: [128, CBY - 120, 808, CBY + 22], px: 340 },
  coil: { pose: "coil", S: 0.75, frames: 4, box: [292, CBY - 250, 524, CBY + 8], px: 140 },
};
const COLS = [COBRA_COLS[1], COBRA_COLS[2], COBRA_COLS[3]];
const CAP = 700;

type Bucket = { mesh: THREE.InstancedMesh; n: number };
type Inst = { kind: Kind; col: number; frame: number; x: number; y: number; z: number; s: number; flip: boolean };

const buildKind = (kind: Kind, col: number): { geo: THREE.BufferGeometry; texs: THREE.Texture[] } => {
  const K = KINDS[kind], [x0, y0, x1, y1] = K.box, k = K.px / (x1 - x0), ch = Math.round((y1 - y0) * k);
  const cv = document.createElement("canvas");
  cv.width = K.px * K.frames; cv.height = ch;
  const g = cv.getContext("2d")!;
  for (let i = 0; i < K.frames; i++) {
    g.setTransform(k, 0, 0, k, i * K.px - x0 * k, -y0 * k);
    const ph = i / K.frames;
    const sway = kind === "slither" ? 0 : Math.sin(2 * Math.PI * ph) * (kind === "rise" ? 1 : 0.7);
    drawCobra(new Pen(g), {
      pose: K.pose, variant: 1, scale: K.S, colour: COLS[col], sway, phase: ph, facing: 1,
      tongue: kind === "slither" ? (i % 4 === 1 ? 1 : 0) : i === 2 || i === 6 ? 1 : 0, lid: 0, light: -Math.PI * 0.75,
    });
  }
  const base = new THREE.CanvasTexture(cv);
  base.colorSpace = THREE.SRGBColorSpace; base.anisotropy = 4;
  const texs: THREE.Texture[] = [];
  for (let i = 0; i < K.frames; i++) {
    const t = base.clone();
    t.repeat.set(1 / K.frames, 1); t.offset.set(i / K.frames, 0); t.needsUpdate = true;
    texs.push(t);
  }
  // plane in metres with the cobra origin row at y = 0 and the design x = 400 at x = 0
  const wm = (x1 - x0) * CU, hm = (y1 - y0) * CU;
  const geo = new THREE.PlaneGeometry(wm, hm).translate(((x0 + x1) / 2 - 400) * CU, (CBY - (y0 + y1) / 2) * CU, 0);
  return { geo, texs };
};

const eyeTexture = () => {
  const cv = document.createElement("canvas"); cv.width = 128; cv.height = 48;
  const g = cv.getContext("2d")!;
  for (const x of [34, 94]) {
    const gr = g.createRadialGradient(x, 24, 1, x, 24, 22);
    gr.addColorStop(0, "rgba(255,255,220,1)"); gr.addColorStop(0.35, "rgba(240,255,120,0.95)"); gr.addColorStop(0.7, "rgba(160,230,60,0.35)"); gr.addColorStop(1, "rgba(120,200,40,0)");
    g.fillStyle = gr; g.beginPath(); g.ellipse(x, 24, 24, 20, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(0,0,0,1)"; g.beginPath(); g.ellipse(x + 1, 24, 2.6, 11, 0, 0, Math.PI * 2); g.fill();
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

// ---------------- the swarm ----------------
export const makeSwarm = (): SwarmApi => {
  const object = new THREE.Group();
  object.name = "swarm";
  let buckets: Map<string, Bucket> | null = null;
  let eyes: THREE.InstancedMesh | null = null;
  const init = () => {
    buckets = new Map();
    for (const kind of Object.keys(KINDS) as Kind[]) for (let c = 0; c < COLS.length; c++) {
      const { geo, texs } = buildKind(kind, c);
      texs.forEach((tex, i) => {
        const mat = cardShade(new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide }));
        const mesh = new THREE.InstancedMesh(geo, mat, CAP);
        mesh.count = 0; mesh.frustumCulled = false; mesh.layers.set(NOINK); mesh.renderOrder = 1; mesh.visible = false;
        mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        mesh.name = `swarm:${kind}:${c}:${i}`;
        object.add(mesh);
        buckets!.set(`${kind}|${c}|${i}`, { mesh, n: 0 });
      });
    }
    const em = new THREE.MeshBasicMaterial({ map: eyeTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false });
    em.color.setRGB(3.2, 2.9, 1.1); // HDR > 1: the bloom picks the eyes up
    eyes = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.13, 0.05), em, 1200);
    eyes.count = 0; eyes.frustumCulled = false; eyes.layers.set(NOINK); eyes.renderOrder = 2; eyes.visible = false;
    eyes.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    eyes.setColorAt(0, new THREE.Color(1, 1, 1));
    object.add(eyes);
  };

  const m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), pos = new THREE.Vector3(), scl = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const camP = new THREE.Vector3(), camR = new THREE.Vector3(), colr = new THREE.Color();

  const place = (b: Bucket, x: number, y: number, z: number, s: number, flip: boolean) => {
    if (b.n >= CAP) return;
    const yaw = Math.atan2(camP.x - x, camP.z - z) + (flip ? Math.PI : 0); // flip = seen from the back = mirrored, still lit from the front
    qq.setFromAxisAngle(up, yaw); pos.set(x, y, z); scl.set(s, s, s);
    m4.compose(pos, qq, scl);
    b.mesh.setMatrixAt(b.n++, m4);
  };

  /** facing on screen for a world-space motion direction (dx, dz): true = moving to screen left (mirror the right-facing sprite) */
  const leftward = (dx: number, dz: number) => dx * camR.x + dz * camR.z < 0;

  const gen = (sp: SwarmSpec, f: number, t: number, M: MarkFn, out: Inst[], eyeOut: [number, number, number, number, number][]) => {
    const at = M(sp.at), seed = (sp.seed ?? 1) * 1000 + 7, n = Math.max(0, Math.floor(sp.n));
    const R = sp.r ?? 6;
    const h = (i: number, k: number) => rnd(seed + i * 13.37, k);
    const colOf = (i: number) => { const r = h(i, 1); return r < 0.6 ? 0 : r < 0.85 ? 1 : 2; };
    switch (sp.mode) {
      case "rows": {
        const spots = rowsLayout(n, at);
        spots.forEach(([x, y, z], i) => {
          const frame = Math.floor(f / 4 + h(i, 2) * 0.9) % 8;
          out.push({ kind: "rise", col: colOf(i), frame, x: x + (h(i, 3) - 0.5) * 0.08, y, z: z + (h(i, 4) - 0.5) * 0.08, s: 0.88 + 0.24 * h(i, 5), flip: h(i, 6) < 0.5 });
        });
        break;
      }
      case "eyes": {
        const spots = rowsLayout(n, at);
        spots.forEach(([x, y, z], i) => {
          const pairs = h(i, 7) < 0.3 ? 2 : 1;
          for (let k = 0; k < pairs; k++) {
            // seeded blinks: 5 frames shut every 2-4 s
            const per = 60 + Math.floor(60 * h(i * 3 + k, 8)), off = Math.floor(per * h(i * 3 + k, 9));
            const blink = ((f + off) % per) < 5 ? 0.12 : 1;
            eyeOut.push([x + (h(i * 3 + k, 10) - 0.5) * 0.3, y - 0.02 + 0.1 * h(i * 3 + k, 11), z + (h(i * 3 + k, 12) - 0.5) * 0.3, blink, 0.75 + 0.5 * h(i * 3 + k, 13)]);
          }
        });
        break;
      }
      case "scatter": {
        for (let i = 0; i < n; i++) {
          // each cobra loops round its own wandering centre
          const a0 = h(i, 2) * Math.PI * 2, rr = R * Math.sqrt(h(i, 3)) * 0.85;
          const cx = at[0] + Math.cos(a0) * rr, cz = at[2] + Math.sin(a0) * rr;
          const rho = 0.6 + 1.2 * h(i, 4), w = (0.25 + 0.3 * h(i, 5)) * (h(i, 6) < 0.5 ? -1 : 1);
          const th = h(i, 7) * Math.PI * 2 + w * t;
          const x = cx + rho * Math.cos(th), z = cz + rho * Math.sin(th);
          const dx = -Math.sin(th) * w, dz = Math.cos(th) * w;
          const frame = Math.floor(Math.abs(w * t * rho) / 0.07 + h(i, 8) * 8) % 8;
          out.push({ kind: "slither", col: colOf(i), frame, x, y: at[1], z, s: 0.85 + 0.35 * h(i, 9), flip: leftward(dx, dz) });
        }
        break;
      }
      case "flood": {
        const d = sp.dir ?? [-2, 0, 1], sp0 = Math.hypot(d[0], d[2]) || 1, ux = d[0] / sp0, uz = d[2] / sp0, px = -uz, pz = ux;
        for (let i = 0; i < n; i++) {
          const delay = 0.25 + 1.6 * h(i, 2) ** 1.3;
          const s = Math.max(0, t - delay) * sp0 * (0.7 + 0.6 * h(i, 3));
          if (s <= 0) continue;
          const sx = at[0] + (h(i, 4) - 0.5) * 6, sz = at[2] + (h(i, 5) - 0.5) * 5;
          const side = h(i, 6) - 0.5;
          const lat = side * (0.6 + 0.55 * s) + 0.2 * Math.sin(s * 1.7 + h(i, 7) * 6);
          const x = sx + ux * s + px * lat, z = sz + uz * s + pz * lat;
          const frame = Math.floor(s / 0.07 + h(i, 8) * 8) % 8;
          out.push({ kind: "slither", col: colOf(i), frame, x, y: at[1], z, s: 0.85 + 0.35 * h(i, 9), flip: leftward(ux + px * side * 0.55, uz + pz * side * 0.55) });
        }
        break;
      }
      case "aftermath": {
        for (let i = 0; i < n; i++) {
          const a = h(i, 2) * Math.PI * 2, rr = R * Math.sqrt(h(i, 3));
          const x = at[0] + Math.cos(a) * rr, z = at[2] + Math.sin(a) * rr;
          if (h(i, 4) < 0.7) {
            const frame = Math.floor(f / 6 + h(i, 5) * 4) % 4;
            out.push({ kind: "coil", col: colOf(i), frame, x, y: at[1], z, s: 0.8 + 0.4 * h(i, 6), flip: h(i, 7) < 0.5 });
          } else { // a few still slithering lazily
            const w = 0.25 * (h(i, 8) < 0.5 ? -1 : 1), th = a + w * t;
            const frame = Math.floor(Math.abs(w * t) / 0.07 + h(i, 9) * 8) % 8;
            out.push({ kind: "slither", col: colOf(i), frame, x: x + 0.6 * Math.cos(th), y: at[1], z: z + 0.6 * Math.sin(th), s: 0.85 + 0.3 * h(i, 10), flip: leftward(-Math.sin(th) * w, Math.cos(th) * w) });
          }
        }
        break;
      }
    }
  };

  return {
    object,
    update(specs, f, t, camera, M) {
      object.visible = !!specs?.length;
      if (!specs?.length) return;
      if (!buckets) init();
      camera.updateMatrixWorld();
      camera.getWorldPosition(camP);
      camR.setFromMatrixColumn(camera.matrixWorld, 0).normalize();
      for (const b of buckets!.values()) b.n = 0;
      const list: Inst[] = [], eyeList: [number, number, number, number, number][] = [];
      for (const sp of specs) gen(sp, f, t, M, list, eyeList);
      for (const it of list) place(buckets!.get(`${it.kind}|${it.col}|${it.frame}`)!, it.x, it.y, it.z, it.s, it.flip);
      for (const b of buckets!.values()) {
        b.mesh.count = b.n; b.mesh.visible = b.n > 0;
        if (b.n) b.mesh.instanceMatrix.needsUpdate = true;
      }
      // glowing eye pairs
      const e = eyes!;
      let k = 0;
      for (const [x, y, z, blink, gain] of eyeList) {
        if (k >= 1200) break;
        qq.setFromAxisAngle(up, Math.atan2(camP.x - x, camP.z - z)); pos.set(x, y, z); scl.set(1, blink, 1);
        m4.compose(pos, qq, scl); e.setMatrixAt(k, m4);
        e.setColorAt(k, colr.setRGB(gain, gain, gain));
        k++;
      }
      e.count = k; e.visible = k > 0;
      if (k) { e.instanceMatrix.needsUpdate = true; if (e.instanceColor) e.instanceColor.needsUpdate = true; }
    },
  };
};
