// MINCEMEAT cast drawn with Canvas2D (adapted from the bridge template's toon.ts, construction v2: characters.md).
// White bean heads (H/W .94, pointed crown, full jaw, chin taper, seeded bulge + tilt), thick-thin plum outline weighted
// away from the light, stick limbs drawn as thin outlined tubes with ink-dot hands, bean torsos with <= 5 clothing
// details, soft lavender crescent on heads, broad gradient on clothes. Costume + hat + prop tell the role.
// Design space 600 x 1000 units (soles at y = 975); the canvas transform scales it.
export const INK = "#241726";
export const WHITE_HEAD = "#fdfaf6";
export const PALE_HEAD = "#e6eef4"; // MARTIN: pale blue-white
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#e86e78";
const GOLD = "#e8c45a";
const BRASS = "#d9b04a";
type C3 = [number, number, number];
const SH_HEAD: C3 = [0.76, 0.75, 0.88]; // white heads: lavender-grey crescent (low + far side)
const SH_CLOTH: C3 = [0.6, 0.62, 0.72];
const SH_FELT: C3 = [0.62, 0.62, 0.7];

export type Build = "adult" | "stout" | "slim" | "woman";
export type Hat = "bowler" | "peaked" | "fedora" | "knit" | "straw" | "pilot" | "brodie" | "helmet" | "beret" | null;
export type Hair = "part" | "slick" | "wave" | "crop" | "fringe" | null;
export type Style = "uniform" | "trench" | "suit" | "turtleneck" | "striped" | "leather" | "blouse" | "overall" | "battledress";
export type Outfit = {
  name: string;
  style: Style; coat: string; pants: string; shoes: string; build?: Build;
  head?: string; hat?: Hat; hatCol?: string; hatBand?: string; badge?: string; braid?: boolean;
  hair?: Hair; hairCol?: string;
  shirt?: string; tie?: string; belt?: string; buttons?: string; medals?: boolean; sash?: [string, string]; epaulettes?: string;
  moustache?: "walrus" | "toothbrush" | "pencil" | "handlebar" | "comma"; mCol?: string;
  glasses?: "round" | "sun"; stubble?: boolean; rolled?: boolean; long?: boolean; lipstick?: boolean; dress?: string;
  /** default brow quirk: facing-side brow sits this many u higher */
  quirk?: number;
};
type P2 = [number, number];

const rad = (d: number) => (d * Math.PI) / 180;
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
export const mul = (c: string, m: C3) => {
  const n = parseInt(c.slice(1), 16);
  const ch = (v: number, k: number) => Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0");
  return `#${ch((n >> 16) & 255, m[0])}${ch((n >> 8) & 255, m[1])}${ch(n & 255, m[2])}`;
};
export const shade = (c: string, k: number) => mul(c, [k, k, k]);
export const mix = (a: string, b: string, t: number) => {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t).toString(16).padStart(2, "0");
  return `#${ch(16)}${ch(8)}${ch(0)}`;
};
/** deterministic per-character random in [0, 1) */
export const rnd = (seed: number, k: number) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const rotPts = (pts: P2[], a: number, cx: number, cy: number): P2[] =>
  pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
const rotAbout = (q: P2, a: number, c: P2): P2 => rotPts([q], a, c[0], c[1])[0];
const lerp2 = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** smooth curve from a through (near) k to b, as a polyline */
const curve = (a: P2, k: P2, b: P2, n = 10): P2[] => {
  const c: P2 = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2], out: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    out.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]);
  }
  return out;
};

export class Pen {
  g: CanvasRenderingContext2D;
  ol = 12;
  /** [angle, cx, cy] rotation about (cx, cy), optional post-translation [.., dx, dy] */
  rot: number[] | null = null;
  constructor(g: CanvasRenderingContext2D) { this.g = g; }
  P(x: number, y: number): P2 {
    if (!this.rot) return [x, y];
    const r = this.rot, a = r[0], cx = r[1], cy = r[2], dx = r.length > 3 ? r[3] : 0, dy = r.length > 4 ? r[4] : 0, c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s + dx, cy + (x - cx) * s + (y - cy) * c + dy];
  }
  path(pts: P2[], close: boolean) {
    const g = this.g;
    g.beginPath();
    pts.forEach((p, i) => { const [x, y] = this.P(p[0], p[1]); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
    if (close) g.closePath();
  }
  /** filled shape with an ink outline; fill=null draws the outline only */
  poly(pts: P2[], fill: string | null, ol?: number, col = INK) {
    const g = this.g, w = ol ?? this.ol;
    this.path(pts, true);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (w) { g.lineWidth = w; g.strokeStyle = col; g.lineJoin = "round"; g.stroke(); }
  }
  ell(cx: number, cy: number, rx: number, ry: number, fill: string | null, ol?: number, a0 = 0, a1 = 360, rot = 0) {
    this.poly(ellPts(cx, cy, rx, ry, a0, a1, rot), fill, ol);
  }
  stroke(pts: P2[], w: number, fill = INK) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  /** outlined tube: ink rim + inner colour (limbs, straps) */
  tube(pts: P2[], w: number, inner: string | null, rim: number) {
    this.stroke(pts, w + 2 * rim, INK);
    if (inner) this.stroke(pts, w, inner);
  }
  arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, w: number, fill = INK) {
    const pts: P2[] = [];
    for (let i = 0; i <= 24; i++) pts.push([cx + rx * Math.cos(rad(a0 + ((a1 - a0) * i) / 24)), cy + ry * Math.sin(rad(a0 + ((a1 - a0) * i) / 24))]);
    this.stroke(pts, w, fill);
  }
  dot(cx: number, cy: number, r: number, fill = INK) {
    const [x, y] = this.P(cx, cy);
    this.g.beginPath(); this.g.arc(x, y, r, 0, Math.PI * 2); this.g.fillStyle = fill; this.g.fill();
  }
  /** draw with a closed shape as clip */
  clip(pts: P2[], fn: () => void) { const g = this.g; g.save(); this.path(pts, true); g.clip(); fn(); g.restore(); }
  /** flat fill + soft crescent on the side away from the light (light = canvas angle the light comes FROM) */
  shadedFill(pts: P2[], base: string, shadow: string, light: number, R: number, shift = 0.45, r0 = 0.95, r1 = 1.3) {
    const g = this.g, n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const [gx, gy] = this.P(cx + Math.cos(light) * shift * R, cy + Math.sin(light) * shift * R);
    const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r1 * R);
    gr.addColorStop(0, base); gr.addColorStop(r0 / r1, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  /** broad gradient across a shape along the light: lit edge = base, far edge = shadow (torsos, coats) */
  gradFill(pts: P2[], base: string, shadow: string, light: number, flat = 0.22) {
    const g = this.g, dx = Math.cos(light), dy = Math.sin(light), n = pts.length;
    let cx = 0, cy = 0, lo = Infinity, hi = -Infinity;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; const d = x * dx + y * dy; lo = Math.min(lo, d); hi = Math.max(hi, d); }
    const dc = cx * dx + cy * dy;
    const [ax, ay] = this.P(cx + dx * (hi - dc), cy + dy * (hi - dc)), [bx, by] = this.P(cx + dx * (lo - dc), cy + dy * (lo - dc));
    const gr = g.createLinearGradient(ax, ay, bx, by);
    gr.addColorStop(0, base); gr.addColorStop(flat, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  /** thick-thin ink ring: w(Î¸) = w0 (1 + k cos(Î¸ âˆ’ thick)), Î¸ from the contour centroid (canvas angles) */
  inkRing(pts: P2[], w0: number, thick: number, k = 0.5, col = INK) {
    const n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const out: P2[] = [], inn: P2[] = [];
    pts.forEach((q, i) => {
      const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
      let nx = b[1] - a[1], ny = a[0] - b[0];
      const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - thick));
      out.push([q[0] + nx * h, q[1] + ny * h]); inn.push([q[0] - nx * h, q[1] - ny * h]);
    });
    const g = this.g;
    const trace = (r: P2[]) => { r.forEach(([x0, y0], i) => { const [x, y] = this.P(x0, y0); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); };
    g.beginPath(); trace(out); trace(inn.reverse());
    g.fillStyle = col; g.fill("evenodd");
  }
  /** flat strap with a thin ink rim */
  band(pts: P2[], fill: string, w: number, rim: number, cap: CanvasLineCap = "butt") {
    const g = this.g; g.lineCap = cap; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * rim; g.stroke();
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
    g.lineCap = "round";
  }
}

export const ellPts = (cx: number, cy: number, rx: number, ry: number, a0 = 0, a1 = 360, rot = 0, n = 48): P2[] => {
  const r = rad(rot), pts: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n), x = rx * Math.cos(a), y = ry * Math.sin(a);
    pts.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]);
  }
  return pts;
};

export const rrect = (x0: number, y0: number, x1: number, y1: number, r: number, n = 8): P2[] => {
  const pts: P2[] = [];
  for (const [cx, cy, a] of [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]])
    for (let i = 0; i <= n; i++) pts.push([cx + r * Math.cos(rad(a + (90 * i) / n)), cy + r * Math.sin(rad(a + (90 * i) / n))]);
  return pts;
};

/** tapered stroke, thick end at a: brows, moustache halves */
const taper = (p: Pen, a: P2, b: P2, wa: number, wb: number, col = INK) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  p.poly([[a[0] + nx * wa / 2, a[1] + ny * wa / 2], [b[0] + nx * wb / 2, b[1] + ny * wb / 2],
    [b[0] - nx * wb / 2, b[1] - ny * wb / 2], [a[0] - nx * wa / 2, a[1] - ny * wa / 2]], col, 0);
  p.dot(a[0], a[1], wa / 2, col); p.dot(b[0], b[1], wb / 2, col);
};

// ---------------- contours ----------------
export type Blob = { a: number; b: number; nTop: number; nBot: number; egg: number; asym: number; rot: number; noise: number; seed: number };

export const blobPts = (cx: number, cy: number, B: Blob, n = 72): P2[] => {
  const ph = [rnd(B.seed, 11), rnd(B.seed, 12), rnd(B.seed, 13)].map((v) => v * Math.PI * 2);
  const pts: P2[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / (s < 0 ? B.nTop : B.nBot);
    let X = Math.sign(c) * Math.abs(c) ** e;
    const Y = Math.sign(s) * Math.abs(s) ** e;
    X *= (1 + B.egg * Y) * (1 + B.asym * Math.sign(X));
    const r = 1 + B.noise * (Math.cos(2 * t + ph[0]) + 0.7 * Math.cos(3 * t + ph[1]) + 0.5 * Math.cos(4 * t + ph[2]));
    const x = B.a * X * r, y = B.b * Y * r;
    pts.push([cx + x * Math.cos(B.rot) - y * Math.sin(B.rot), cy + x * Math.sin(B.rot) + y * Math.cos(B.rot)]);
  }
  return pts;
};

export const headBlob = (seed: number, a = 118, facing = 0): Blob => ({
  a, b: a * (0.92 + 0.06 * (rnd(seed, 1) - 0.5)),
  nTop: 1.8 + 0.3 * (rnd(seed, 2) - 0.5), nBot: 2.25 + 0.3 * (rnd(seed, 3) - 0.5),
  egg: -0.1 + 0.06 * (rnd(seed, 4) - 0.5),
  asym: (0.05 + 0.04 * rnd(seed, 5)) * (facing || (rnd(seed, 6) < 0.5 ? -1 : 1)),
  rot: rad(6 * (rnd(seed, 7) - 0.5)) + rad(5 * facing), noise: 0.008, seed,
});

export const thickAngle = (light: number) => Math.atan2(-Math.sin(light) + 0.8, -Math.cos(light));
export const DEF_LIGHT = rad(-135);

// ---------------- faces ----------------
type EyeK = "dot" | "small" | "big" | "lid" | "heavy" | "slit" | "happy" | "dash" | "squeeze" | "shock" | "stare" | "closed" | "spiral";
type MouthK = "dash" | "flat" | "frown" | "smirk" | "smirkSide" | "smile" | "smileWide" | "grin" | "laugh" | "o" | "O" | "wave"
  | "teeth" | "puff" | "spray" | "chew0" | "chew1" | "talk1" | "talk2" | "side" | "tiny";
type FaceDef = {
  eye: [EyeK, EyeK]; brow: [number, number]; browF?: [number, number]; mouth: MouthK;
  extra?: "sweat" | "q" | "cheeks" | "spray" | "spark" | "steam"; look?: number; tilt?: number; happy?: boolean;
};
/** eyes [back, front]; brows [inner, outer] offsets in u (+ = down), browF overrides the facing-side brow */
export const FACES: Record<string, FaceDef> = {
  neutral: { eye: ["lid", "lid"], brow: [0, -1], mouth: "dash" },
  deadpan: { eye: ["heavy", "heavy"], brow: [2, 2], mouth: "flat" },
  smug: { eye: ["heavy", "heavy"], brow: [2, -2], browF: [-3, -7], mouth: "smirk", tilt: -3 },
  smugAngry: { eye: ["heavy", "heavy"], brow: [6, -3], mouth: "smirkSide", tilt: -3 },
  sly: { eye: ["slit", "slit"], brow: [5, -3], browF: [2, -6], mouth: "smirkSide", look: 0.8 },
  idea: { eye: ["dot", "dot"], brow: [-6, -7], mouth: "grin", extra: "spark", happy: true, tilt: -4 },
  stare: { eye: ["stare", "stare"], brow: [1, 1], mouth: "flat" },
  browRaise: { eye: ["lid", "dot"], brow: [2, 1], browF: [-9, -6], mouth: "side" },
  eager: { eye: ["big", "big"], brow: [-6, -6], mouth: "grin", happy: true, tilt: -2 },
  nervous: { eye: ["small", "small"], brow: [-4, 3], mouth: "wave", extra: "sweat" },
  chew: { eye: ["happy", "happy"], brow: [-1, -2], mouth: "chew0", extra: "cheeks", happy: true },
  spitTake: { eye: ["shock", "shock"], brow: [-7, -6], mouth: "puff", extra: "cheeks" },
  spit: { eye: ["squeeze", "squeeze"], brow: [-5, -5], mouth: "spray", extra: "spray" },
  salute: { eye: ["lid", "lid"], brow: [3, -1], mouth: "flat", tilt: -2 },
  peek: { eye: ["dot", "dot"], brow: [-3, -2], mouth: "tiny", look: 1 },
  frown: { eye: ["lid", "lid"], brow: [5, -2], mouth: "frown" },
  stern: { eye: ["lid", "lid"], brow: [4, -2], mouth: "frown" },
  nod: { eye: ["happy", "happy"], brow: [-2, -2], mouth: "smile", happy: true },
  squint: { eye: ["lid", "slit"], brow: [-3, -5], browF: [5, 2], mouth: "side", look: 0.5 },
  sad: { eye: ["small", "small"], brow: [-5, 3], mouth: "frown" },
  proud: { eye: ["happy", "happy"], brow: [-2, -3], mouth: "smileWide", happy: true, tilt: -5 },
  confused: { eye: ["small", "dot"], brow: [3, 2], browF: [-8, -6], mouth: "wave", extra: "q" },
  dead: { eye: ["closed", "closed"], brow: [-1, 0], mouth: "smile", happy: true },
  grin: { eye: ["happy", "happy"], brow: [-3, -3], mouth: "grin", happy: true },
  laugh: { eye: ["squeeze", "squeeze"], brow: [-4, -4], mouth: "laugh", happy: true },
  shock: { eye: ["shock", "shock"], brow: [-7, -6], mouth: "O" },
  smile: { eye: ["dot", "dot"], brow: [0, -1], mouth: "smirk", happy: true },
  happy: { eye: ["happy", "happy"], brow: [-1, -2], mouth: "smile", happy: true },
  angry: { eye: ["lid", "lid"], brow: [7, -3], mouth: "teeth", extra: "steam" },
  doubt: { eye: ["lid", "slit"], brow: [-3, -5], browF: [5, 2], mouth: "side" },
  forced: { eye: ["happy", "happy"], brow: [-4, 2], mouth: "teeth", extra: "sweat" },
};
const ALIAS: Record<string, string> = { convinced: "nod", "convinced-nod": "nod", "doubtful-squint": "squint", "eyebrow-raise": "browRaise",
  "spit-take": "spitTake", "peaceful-dead": "dead", chewing: "chew", eyebrowRaise: "browRaise", doubtful: "squint" };
export const faceOf = (e?: string): FaceDef => FACES[e ?? "neutral"] ?? FACES[ALIAS[e ?? ""] ?? "neutral"] ?? FACES.neutral;

const halfLid = (k: EyeK): EyeK => (k === "dot" || k === "small" || k === "big" ? "lid" : k === "lid" || k === "heavy" ? "slit" : k === "shock" || k === "stare" ? "lid" : k);
const eyeKind = (k: EyeK, lid: number): EyeK =>
  lid >= 1 && k !== "happy" && k !== "squeeze" && k !== "spiral" && k !== "closed" ? "dash" : lid > 0 && k !== "closed" ? halfLid(k) : k;

const eye = (p: Pen, kind: EyeK, x: number, ey: number, u: number, side: number, look: number, skin: string) => {
  const lx = x + look * 3 * u, lw = 4 * u;
  switch (kind) {
    case "dot": p.ell(lx, ey, 4.2 * u, 6 * u, INK, 0); break;
    case "big": p.ell(lx, ey, 5 * u, 7.2 * u, INK, 0); break;
    case "small": p.ell(lx, ey, 3.2 * u, 4.6 * u, INK, 0); break;
    case "lid": p.ell(lx, ey - u, 7.5 * u, 6.5 * u, INK, 0, 0, 180); p.stroke([[x - 9.5 * u, ey - u], [x + 9.5 * u, ey - u]], lw); break;
    case "heavy": p.ell(lx, ey + 0.5 * u, 7 * u, 4.6 * u, INK, 0, 0, 180); p.stroke([[x - 9.5 * u, ey + 0.5 * u], [x + 9.5 * u, ey + 0.5 * u]], lw); break;
    case "slit": p.ell(lx, ey, 7 * u, 2.6 * u, INK, 0, 0, 180); p.stroke([[x - 9.5 * u, ey], [x + 9.5 * u, ey]], lw); break;
    case "happy": p.arc(x, ey + 3 * u, 8 * u, 6 * u, 200, 340, lw); break;
    case "closed": p.arc(x, ey - 3 * u, 8.5 * u, 5 * u, 20, 160, lw); break;
    case "dash": p.stroke([[x - 9 * u, ey], [x + 9 * u, ey]], lw); break;
    case "squeeze": p.stroke([[x + 6 * u * side, ey - 5 * u], [x - 6 * u * side, ey], [x + 6 * u * side, ey + 5 * u]], lw); break;
    case "shock": p.ell(x, ey, 11.5 * u, 12 * u, WHITE, 2.8 * u); p.dot(lx - side * 1.5 * u, ey + 1.5 * u, 3.2 * u); break;
    case "stare": p.ell(x, ey, 8.5 * u, 8.5 * u, WHITE, 2.6 * u); p.dot(lx, ey, 2.6 * u); break;
    default: {
      const s: P2[] = [];
      for (let t = 1; t < 15; t++) s.push([x + Math.cos(t * 0.9) * t * 0.55 * u, ey + Math.sin(t * 0.9) * t * 0.55 * u]);
      p.stroke(s, 2.4 * u);
    }
  }
  void skin;
};

const dmouth = (p: Pen, mx: number, y: number, rx: number, ry: number, u: number, tongue = false, teeth = true) => {
  p.ell(mx, y, rx, ry, MOUTH, 0, 0, 180);
  if (teeth) p.clip([[mx - rx, y], [mx + rx, y], [mx + rx, y + 3 * u], [mx - rx, y + 3 * u]], () => p.ell(mx, y, rx, ry, WHITE, 0, 0, 180));
  if (tongue) p.ell(mx + 2 * u, y + 0.62 * ry, 0.4 * rx, 0.28 * ry, TONGUE, 0);
  p.ell(mx, y, rx, ry, null, 3 * u, 0, 180);
};

const mouth = (p: Pen, kind: MouthK, mx: number, my: number, u: number, s: number) => {
  const mw = 4.2 * u;
  switch (kind) {
    case "dash": p.stroke([[mx - 6 * u, my], [mx + 6 * u, my - 0.8 * u]], mw); break;
    case "flat": p.stroke([[mx - 6.5 * u, my], [mx + 6.5 * u, my]], mw); break;
    case "tiny": p.ell(mx + 2 * u * s, my, 2.8 * u, 3.2 * u, MOUTH, 2.4 * u); break;
    case "side": p.stroke([[mx - 6 * u, my + 1.5 * u * s], [mx + 6 * u, my - 1.5 * u * s]], mw); break;
    case "frown": p.arc(mx, my + 3.5 * u, 7 * u, 4 * u, 200, 340, mw); break;
    case "smirk": p.arc(mx + u * s, my - 3 * u, 7.5 * u, 4 * u, s > 0 ? 10 : 30, s > 0 ? 150 : 170, mw); break;
    case "smirkSide": p.stroke(curve([mx - 7 * u * s, my + u], [mx + 1 * u * s, my + 1.5 * u], [mx + 8 * u * s, my - 3.5 * u]), mw); break;
    case "smile": p.arc(mx, my - 3 * u, 8 * u, 4.5 * u, 20, 160, mw); break;
    case "smileWide": p.arc(mx, my - 4 * u, 11 * u, 6.5 * u, 15, 165, mw); break;
    case "grin": dmouth(p, mx, my - u, 12 * u, 8.5 * u, u); break;
    case "laugh": dmouth(p, mx, my, 16 * u, 11 * u, u, true); break;
    case "talk1": dmouth(p, mx, my - u, 7.5 * u, 5.5 * u, u, false, false); break;
    case "talk2": p.ell(mx, my + u, 6 * u, 7.5 * u, MOUTH, 3 * u); break;
    case "o": p.ell(mx + 3 * u * s, my, 3.8 * u, 4.4 * u, MOUTH, 2.8 * u); break;
    case "O": p.ell(mx, my + 2 * u, 9 * u, 11 * u, MOUTH, 3.2 * u); break;
    case "wave": { const q: P2[] = []; for (let i = 0; i <= 12; i++) q.push([mx - 9 * u + i * 1.5 * u, my + 1.6 * u * Math.sin(i * 1.3)]); p.stroke(q, 3.2 * u); break; }
    case "teeth":
      p.poly([[mx - 12 * u, my - 4 * u], [mx + 12 * u, my - 4 * u], [mx + 11 * u, my + 4.5 * u], [mx - 11 * u, my + 4.5 * u]], WHITE, 3 * u);
      for (const j of [-1, 0, 1]) p.stroke([[mx + j * 6 * u, my - 4 * u], [mx + j * 6 * u, my + 4.5 * u]], 1.5 * u);
      p.stroke([[mx - 11.5 * u, my + 0.3 * u], [mx + 11.5 * u, my + 0.3 * u]], 1.5 * u);
      break;
    case "puff": p.ell(mx, my + u, 3.2 * u, 3 * u, MOUTH, 2.6 * u); break;
    case "spray": p.ell(mx, my + 2 * u, 8 * u, 7 * u, MOUTH, 3 * u); break;
    case "chew0": { const q: P2[] = []; for (let i = 0; i <= 8; i++) q.push([mx - 6 * u + i * 1.5 * u + 3 * u * s, my + 1.4 * u * Math.sin(i * 1.6)]); p.stroke(q, 3.4 * u); break; }
    case "chew1": p.ell(mx + 3 * u * s, my, 5 * u, 2.6 * u, MOUTH, 2.8 * u); break;
  }
};

const moustache = (p: Pen, kind: Outfit["moustache"], col: string, mx: number, cy: number, u: number, s: number) => {
  switch (kind) {
    case "walrus": {
      // huge bushy droop hiding the mouth: two soft lobes meeting under the nose, drooping past the mouth corners
      for (const k of [1, -1]) {
        const pts: P2[] = [];
        for (let i = 0; i <= 24; i++) {
          const t = i / 24, a = Math.PI * 2 * t;
          // lobe: wide at the top, tip drooping down and out
          const x = mx + k * (15 * u + 15 * u * Math.cos(a)) + k * 4 * u * Math.max(0, Math.sin(a)) * Math.max(0, Math.cos(a));
          const y = cy + 15 * u + 8.5 * u * Math.sin(a) + (Math.cos(a) > 0 ? 9 * u * Math.cos(a) ** 3 * Math.max(0, Math.sin(a) + 0.4) : 0);
          pts.push([x, y]);
        }
        p.gradFill(pts, col, mul(col, [0.82, 0.82, 0.9]), rad(-100), 0.35);
        p.poly(pts, null, 2.6 * u);
        p.stroke(curve([mx + k * 8 * u, cy + 13 * u], [mx + k * 18 * u, cy + 17 * u], [mx + k * 26 * u, cy + 25 * u]), 1.2 * u, mix(col, INK, 0.4));
      }
      break;
    }
    case "toothbrush": p.poly(rrect(mx - 5.5 * u, cy + 8.5 * u, mx + 5.5 * u, cy + 15 * u, 1.8 * u), "#1e1820", 0); break;
    case "pencil": for (const k of [-1, 1]) taper(p, [mx + k * 1.5 * u, cy + 12.5 * u], [mx + k * 13 * u, cy + 11 * u], 2.6 * u, 1 * u, col); break;
    case "handlebar":
      for (const k of [-1, 1]) {
        taper(p, [mx + k * 1.5 * u, cy + 12.5 * u], [mx + k * 16 * u, cy + 12 * u], 6 * u, 3 * u, col);
        taper(p, [mx + k * 16 * u, cy + 12 * u], [mx + k * 22 * u, cy + 6 * u], 3 * u, 1.5 * u, col);
      }
      break;
    case "comma": for (const k of [-1, 1]) taper(p, [mx + k * 1.5 * u, cy + 12.5 * u], [mx + k * 14 * u, cy + 15 * u], 4.5 * u, 1.6 * u, col); break;
  }
  void s;
};

export type FaceOpts = { expr: string; facing: number; look: number; lid: number; brim: boolean; open: number; chew: number; tint: string };
/** front / 3-4 face. u = 1 % of the head path width W. Eyes 26u apart, brows 20u up, mouth 20u down, slid to the facing side */
const face = (p: Pen, o: Outfit, cx: number, cy: number, W: number, fo: FaceOpts) => {
  const u = W / 100, F = faceOf(fo.expr), facing = fo.facing, s = facing || 1, fx = cx + 8 * u * facing;
  const ex = (F.eye[0] === "shock" ? 12.5 : 13) * u, ey = cy;
  const look = clamp(fo.look + (F.look ?? 0) * s, -1.2, 1.2);
  const sun = o.glasses === "sun";
  for (const side of [-1, 1]) {
    const x = fx + side * ex, front = facing ? side === facing : side > 0;
    const kind = eyeKind(F.eye[front ? 1 : 0], fo.lid);
    if (!sun) eye(p, kind, x, ey, u, side, look, fo.tint);
    const [dI, dO] = front && F.browF ? F.browF : F.brow, q = front && o.quirk ? -o.quirk : 0;
    const by = ey - (fo.brim ? 18 : 21) * u - (sun ? 3 * u : 0);
    if (kind === "shock") p.arc(x, by - 6 * u, 9.5 * u, 3.5 * u, 200, 340, 4.6 * u);
    else taper(p, [x - side * 9 * u, by + (dI + q) * u], [x + side * 9 * u, by + (dO + q) * u], 6 * u, 3 * u);
  }
  const mx = cx + 9 * u * facing, my = cy + 21 * u;
  let mk: MouthK = F.mouth;
  if (mk === "chew0" && fo.chew) mk = "chew1";
  if (fo.open > 0 && F.mouth !== "spray" && F.mouth !== "puff") mk = fo.open === 1 ? (F.happy ? "grin" : "talk1") : "talk2";
  if (F.extra === "cheeks") for (const side of [-1, 1]) p.arc(fx + side * 24 * u, cy + 15 * u, 6 * u, 6 * u, side > 0 ? -60 : 120, side > 0 ? 60 : 240, 2.4 * u);
  if (o.stubble) for (let i = 0; i < 9; i++) p.dot(mx - 14 * u + i * 3.5 * u, my + 9 * u + 2.5 * u * Math.sin(i * 2.1), 0.9 * u, mix(fo.tint, INK, 0.5));
  if (o.lipstick && (mk === "smile" || mk === "smirk" || mk === "smileWide")) p.arc(mx, my - 3 * u, 7 * u, 4.5 * u, 25, 155, 4.6 * u, "#c2383f");
  else mouth(p, mk, mx, my, u, s);
  if (o.moustache) moustache(p, o.moustache, o.mCol ?? "#3a2a22", mx - 0.5 * u * facing, cy, u, s);
  if (o.glasses === "round") for (const side of [-1, 1]) {
    const x = fx + side * ex;
    p.ell(x, ey, 10.5 * u, 10 * u, null, 2.4 * u);
    if (side < 0) p.stroke([[x + 10.5 * u, ey - u], [x + 2 * ex - 10.5 * u, ey - u]], 2.2 * u);
  }
  if (sun) {
    p.stroke([[fx - ex + 10 * u, ey - 2 * u], [fx + ex - 10 * u, ey - 2 * u]], 2.6 * u);
    for (const side of [-1, 1]) {
      const x = fx + side * ex;
      p.ell(x, ey, 11 * u, 10 * u, "#1d1a22", 2.4 * u);
      p.stroke([[x - 5 * u, ey - 4 * u], [x - 1 * u, ey - 7 * u]], 2.2 * u, "rgba(255,255,255,0.55)");
    }
  }
  // extras
  if (F.extra === "sweat") p.ell(cx + 42 * u * s, cy - 24 * u, 3.5 * u, 6 * u, "#9fd4ff", 2.2 * u);
  if (F.extra === "q") {
    const qx = cx + 52 * u * s, qy = cy - 70 * u;
    p.arc(qx, qy, 8 * u, 8 * u, 180, 400, 4.5 * u);
    p.stroke([[qx + 4 * u, qy + 7 * u], [qx, qy + 13 * u]], 4.5 * u);
    p.dot(qx, qy + 22 * u, 3 * u);
  }
  if (F.extra === "spark") for (const a of [-60, -30, 0]) {
    const b = rad(a - 90 + 50 * s), r0 = 60 * u, r1 = 74 * u;
    p.stroke([[cx + Math.cos(b) * r0 + 18 * u * s, cy - 20 * u + Math.sin(b) * r0], [cx + Math.cos(b) * r1 + 18 * u * s, cy - 20 * u + Math.sin(b) * r1]], 3.5 * u);
  }
  if (F.extra === "spray") for (let i = 0; i < 9; i++) {
    const a = rad(-30 + i * 9 + 4 * Math.sin(i * 7)), r = (16 + (i % 3) * 9) * u;
    p.ell(mx + Math.cos(a) * r * s + 6 * u * s, my + Math.sin(a) * r * 0.6, (2.2 + (i % 2)) * u, (2.2 + (i % 2)) * u, "#8a5a32", 1.4 * u);
  }
  if (F.extra === "steam") for (const side of [-1, 1]) {
    const x = cx + side * 52 * u, y = cy - 52 * u;
    p.stroke(curve([x, y], [x + side * 5 * u, y - 8 * u], [x, y - 16 * u]), 3 * u, "#f4f4f4");
  }
};

/** back of the head (floating face-down): hair crown or plain */
const headBack = (p: Pen, o: Outfit, hp: P2[], H: Blob, cx: number, hc: number, light: number) => {
  if (!o.hairCol) return;
  const u = H.a / 50;
  // short back-and-sides haircut: hair over the crown and back, white nape and ears below
  const hair = blobPts(cx, hc - 0.42 * H.b, { ...H, a: H.a * 1.02, b: H.b * 0.62, egg: 0.1, seed: H.seed + 2 });
  p.clip(hp, () => {
    p.shadedFill(hair, o.hairCol!, mul(o.hairCol!, SH_FELT), light, H.a, 0.35);
    for (const k of [-1, 0, 1]) p.stroke(curve([cx + k * 14 * u, hc - 0.95 * H.b], [cx + k * 17 * u, hc - 0.5 * H.b], [cx + k * 12 * u, hc - 0.05 * H.b]), 1.4 * u, mix(o.hairCol!, "#ffffff", 0.3));
  });
  p.clip(hp, () => p.poly(hair, null, 3.4 * u));
  for (const k of [-1, 1]) p.ell(cx + k * 0.98 * H.a, hc + 0.12 * H.b, 7 * u, 11 * u, o.head ?? WHITE_HEAD, 3 * u);
};

// ---------------- hats + hair ----------------
const hairOn = (p: Pen, o: Outfit, hp: P2[], H: Blob, cx: number, hc: number, light: number, facing: number) => {
  if (!o.hair || !o.hairCol) return;
  const HH = 2 * H.b, u = (2 * H.a) / 100, crown = hc - H.b, col = o.hairCol, ow = 4.2 * u;
  const cutY = crown + (o.hair === "crop" ? 0.24 : o.hair === "wave" ? 0.36 : 0.3) * HH;
  const s = facing || 1;
  const n = hp.length, keep = (x: number, y: number) => y < cutY + (o.hair === "part" || o.hair === "fringe" ? -(x - cx) * 0.06 * s : 0);
  const startIdx = Math.max(0, hp.findIndex(([x, y], i) => keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
  const arc = [...hp.slice(startIdx), ...hp.slice(0, startIdx)].filter(([x, y]) => keep(x, y))
    .map(([x, y]) => [cx + (x - cx) * 1.035, hc + (y - hc) * 1.04] as P2);
  if (arc.length < 3) return;
  const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
  if (o.hair === "fringe" || o.hair === "wave") for (let i = 1; i < 7; i++) arc.push([x0 + ((x1 - x0) * i) / 7, y0 + ((y1 - y0) * i) / 7 + (i % 2 ? 5 * u : 0)]);
  p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
  p.poly(arc, null, ow);
  if (o.hair === "part") p.stroke([[cx + s * 16 * u, crown + 2 * u], [cx + s * 10 * u, cutY - 6 * u]], 1.6 * u);
  if (o.hair === "slick") for (const k of [-1, 0, 1]) p.stroke(curve([cx + k * 14 * u - 8 * u, cutY - 4 * u], [cx + k * 14 * u, crown + 18 * u], [cx + k * 12 * u + 8 * u, crown + 4 * u]), 1.4 * u, mix(col, "#ffffff", 0.35));
  if (o.hair === "wave") for (const k of [-1, 1]) {
    const bx = cx + k * 0.34 * H.a, by = crown + 0.06 * HH;
    const r = blobPts(bx, by, { a: 0.36 * H.a, b: 0.2 * HH, nTop: 2, nBot: 2, egg: 0, asym: 0, rot: rad(k * 10), noise: 0.02, seed: H.seed + 40 + k });
    p.shadedFill(r, col, mul(col, SH_FELT), light, 0.4 * H.a, 0.35);
    p.inkRing(r, ow, thickAngle(light), 0.3);
    p.arc(bx, by, 0.2 * H.a, 0.09 * HH, 200, 330, 1.4 * u, mix(col, "#ffffff", 0.3));
  }
};

const hatOn = (p: Pen, o: Outfit, hp: P2[], H: Blob, cx: number, hc: number, light: number, seed: number, facing: number) => {
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, ow = 4.4 * u;
  const a = H.rot + rad(4 * (rnd(seed, 20) - 0.5));
  const deg = (a * 180) / Math.PI;
  const R = (pts: P2[]) => rotPts(pts, a, cx, hc);
  const s = facing || (rnd(seed, 21) < 0.5 ? -1 : 1);
  const col = o.hatCol ?? "#34303a", sh = mul(col, SH_FELT);
  const sag = (yb: number, wb: number, k = 3): P2[] => {
    const base: P2[] = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12; base.push([cx + wb * (2 * t - 1), yb + k * u * (1 - (2 * t - 1) ** 2)]); }
    return base;
  };
  const dome = (yb: number, wb: number, ht: number, top = 0.55): P2[] => {
    const pts = sag(yb, wb).reverse();
    for (let i = 0; i <= 16; i++) {
      const t = i / 16, ang = Math.PI * (1 - t);
      pts.push([cx + Math.cos(ang) * wb * (1 - 0.06 * Math.sin(ang)), yb - Math.sin(ang) ** top * ht]);
    }
    return pts;
  };
  const brimEll = (y: number, rx: number, ry: number, fill: string, dx = 0) => { const [bx, by] = R([[cx + dx, y]])[0]; p.ell(bx, by, rx, ry, fill, ow, 0, 360, deg); };
  switch (o.hat) {
    case "bowler": {
      const yb = crown + 0.3 * HH;
      brimEll(yb + 1 * u, 56 * u, 0.07 * HH, shade(col, 0.9), 3 * u * s);
      const body = R(dome(yb, 41 * u, 0.5 * HH, 0.7));
      p.shadedFill(body, col, sh, light, 45 * u, 0.4);
      p.clip(body, () => p.band(R([[cx - 50 * u, yb - 0.08 * HH], [cx + 50 * u, yb - 0.08 * HH]]), shade(col, 0.62), 0.09 * HH, 0));
      p.poly(body, null, ow);
      const [hx, hy] = R([[cx - 16 * u * s, yb - 0.36 * HH]])[0];
      p.arc(hx, hy, 9 * u, 6 * u, 200, 290, 2.6 * u, "rgba(255,255,255,0.45)");
      break;
    }
    case "peaked": {
      // tall crown flaring wider than the head, coloured band, black visor toward the facing side, badge
      const yb = crown + 0.3 * HH, ht = 0.34 * HH, wb = 44 * u, wt = 58 * u;
      const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht + 0.06 * HH], [cx - wt + 6 * u, yb - ht], [cx + wt - 6 * u, yb - ht], [cx + wt, yb - ht + 0.06 * HH]]);
      p.shadedFill(body, col, sh, light, wt, 0.4);
      p.clip(body, () => p.band(R([[cx - wt, yb - 0.1 * HH], [cx + wt, yb - 0.1 * HH]]), o.hatBand ?? shade(col, 0.6), 0.14 * HH, 0));
      p.poly(body, null, ow);
      const [tx, ty] = R([[cx, yb - ht]])[0];
      p.ell(tx, ty, wt - 3 * u, 0.06 * HH, mix(col, "#ffffff", 0.12), ow, 180, 360, deg);
      const [vx, vy] = R([[cx + 6 * u * s, yb + 1 * u]])[0];
      p.ell(vx, vy, 40 * u, 0.075 * HH, "#1b1820", ow * 0.8, 0, 180, deg);
      if (o.braid) for (let i = 0; i < 7; i++) { const [gx, gy] = R([[cx + 6 * u * s - 27 * u + i * 9 * u, yb + 6 * u]])[0]; p.ell(gx, gy, 4 * u, 2.2 * u, GOLD, 1 * u, 0, 360, deg + (i % 2 ? 30 : -30)); }
      const [bx, by] = R([[cx + 2 * u * s, yb - 0.15 * HH]])[0];
      p.ell(bx, by, 8 * u, 9 * u, o.badge ?? GOLD, 2 * u, 0, 360, deg);
      p.ell(bx, by, 3.5 * u, 4 * u, null, 1.4 * u, 0, 360, deg);
      if (o.braid) for (const k of [-1, 1]) p.arc(bx + k * 9 * u, by + 2 * u, 7 * u, 8 * u, k > 0 ? -60 : 120, k > 0 ? 70 : 250, 2.2 * u, GOLD);
      break;
    }
    case "fedora": {
      const yb = crown + 0.3 * HH, ht = 0.42 * HH, wb = 42 * u, wt = 36 * u;
      brimEll(yb + 2 * u, 66 * u, 0.085 * HH, shade(col, 0.88), 5 * u * s);
      const top: P2[] = [];
      for (let i = 0; i <= 10; i++) { const t = i / 10; top.push([cx + wt * (2 * t - 1), yb - ht + 0.07 * HH * Math.abs(2 * t - 1) ** 1.5 + (Math.abs(t - 0.5) < 0.15 ? 0.04 * HH : 0)]); }
      const body = R([...sag(yb, wb).reverse(), ...top]);
      p.shadedFill(body, col, sh, light, 45 * u, 0.4);
      p.clip(body, () => p.band(R([[cx - 50 * u, yb - 0.08 * HH], [cx + 50 * u, yb - 0.08 * HH]]), o.hatBand ?? "#24202a", 0.11 * HH, 0));
      p.poly(body, null, ow);
      p.stroke(R([[cx - 2 * u, yb - ht + 0.06 * HH], [cx + 1 * u, yb - 0.25 * HH]]), 2 * u);
      break;
    }
    case "knit": {
      const yb = crown + 0.4 * HH;
      const body = R(dome(yb, 52 * u, 0.48 * HH, 0.9));
      p.shadedFill(body, col, sh, light, 52 * u, 0.4);
      p.clip(body, () => {
        p.band(R([[cx - 60 * u, yb - 0.08 * HH], [cx + 60 * u, yb - 0.08 * HH]]), shade(col, 0.82), 0.16 * HH, 0);
        for (let i = -6; i <= 6; i++) p.stroke(R([[cx + i * 8 * u, yb - 0.15 * HH], [cx + i * 8 * u, yb]]), 1.3 * u, shade(col, 0.6));
      });
      p.poly(body, null, ow);
      break;
    }
    case "straw": {
      const yb = crown + 0.3 * HH, straw = col, ht = 0.34 * HH, wb = 40 * u;
      brimEll(yb + 2 * u, 84 * u, 0.1 * HH, shade(straw, 0.95));
      const [bx0, by0] = R([[cx, yb + 2 * u]])[0];
      p.clip(ellPts(bx0, by0, 84 * u, 0.1 * HH, 0, 360, deg), () => { for (let i = -9; i <= 9; i++) p.stroke([[bx0 + i * 9 * u, by0 - 0.12 * HH], [bx0 + i * 9 * u + 4 * u, by0 + 0.12 * HH]], 1 * u, shade(straw, 0.7)); });
      const body = R([...sag(yb, wb).reverse(), [cx - 36 * u, yb - ht], [cx + 36 * u, yb - ht]]);
      p.shadedFill(body, straw, mul(straw, SH_FELT), light, 45 * u, 0.4);
      p.clip(body, () => {
        p.band(R([[cx - 50 * u, yb - 0.07 * HH], [cx + 50 * u, yb - 0.07 * HH]]), o.hatBand ?? "#c0353a", 0.09 * HH, 0);
        for (let i = 0; i < 4; i++) p.stroke(R([[cx - 40 * u, yb - 0.14 * HH - i * 0.05 * HH], [cx + 40 * u, yb - 0.14 * HH - i * 0.05 * HH]]), 1 * u, shade(straw, 0.72));
      });
      p.poly(body, null, ow);
      const [tx, ty] = R([[cx, yb - ht]])[0];
      p.ell(tx, ty, 36 * u, 0.045 * HH, mix(straw, "#ffffff", 0.2), ow * 0.8, 180, 360, deg);
      break;
    }
    case "pilot": {
      // leather flying helmet: dome to below the ears, ear flaps, goggles pushed up on the forehead
      const yb = crown + 0.5 * HH;
      for (const k of [-1, 1]) {
        const fl = R([[cx + k * 44 * u, hc - 0.05 * HH], [cx + k * 58 * u, hc - 0.02 * HH], [cx + k * 60 * u, hc + 0.22 * HH], [cx + k * 48 * u, hc + 0.28 * HH], [cx + k * 40 * u, hc + 0.12 * HH]]);
        p.shadedFill(fl, col, sh, light, 20 * u, 0.4); p.poly(fl, null, ow * 0.8);
      }
      const body = R(dome(yb, 54 * u, 0.6 * HH, 0.8));
      p.shadedFill(body, col, sh, light, 54 * u, 0.4);
      p.clip(body, () => p.stroke(R([[cx, crown - 4 * u], [cx, yb]]), 1.6 * u, shade(col, 0.6)));
      p.poly(body, null, ow);
      // goggles
      p.band(R([[cx - 56 * u, crown + 0.27 * HH], [cx + 56 * u, crown + 0.27 * HH]]), "#5a3a24", 0.05 * HH, 1.2 * u);
      for (const k of [-1, 1]) {
        const [gx, gy] = R([[cx + k * 15 * u + 4 * u * s, crown + 0.25 * HH]])[0];
        p.ell(gx, gy, 13 * u, 11 * u, "#b8c2c4", 3 * u, 0, 360, deg);
        p.ell(gx, gy, 9 * u, 7.5 * u, "#7fb8c9", 2 * u, 0, 360, deg);
        p.stroke([[gx - 4 * u, gy - 3 * u], [gx, gy - 5 * u]], 1.8 * u, "rgba(255,255,255,0.7)");
      }
      break;
    }
    case "brodie": {
      const yb = crown + 0.3 * HH;
      brimEll(yb, 70 * u, 0.09 * HH, shade(col, 0.9), 2 * u * s);
      const body = R(dome(yb - 0.04 * HH, 42 * u, 0.32 * HH, 0.6));
      p.shadedFill(body, col, sh, light, 45 * u, 0.4);
      p.poly(body, null, ow);
      for (const k of [-1, 1]) p.stroke(R([[cx + k * 40 * u, yb + 4 * u], [cx + k * 34 * u, hc + 0.36 * HH]]), 1.6 * u, "#3a3020");
      break;
    }
    case "helmet": {
      const yb = crown + 0.42 * HH, wb = 56 * u;
      const pts = R([...sag(yb + 2 * u, wb + 6 * u, 2).reverse(), [cx - wb, yb - 0.08 * HH], ...dome(yb - 0.08 * HH, wb - 2 * u, 0.48 * HH, 0.7).slice(13), [cx + wb, yb - 0.08 * HH]]);
      p.shadedFill(pts, col, sh, light, wb, 0.4);
      p.poly(pts, null, ow);
      p.stroke(R([[cx - wb + 2 * u, yb - 0.08 * HH], [cx + wb - 2 * u, yb - 0.08 * HH]]), 1.6 * u, shade(col, 0.6));
      break;
    }
    case "beret": {
      const [bx, by] = R([[cx - 8 * u * s, crown + 0.08 * HH]])[0];
      const pts = ellPts(bx, by, 52 * u, 0.15 * HH, 0, 360, deg - 8 * s);
      p.shadedFill(pts, col, sh, light, 52 * u, 0.4);
      p.poly(pts, null, ow);
      p.band(R([[cx - 44 * u, crown + 0.17 * HH], [cx + 44 * u, crown + 0.17 * HH]]), shade(col, 0.7), 0.05 * HH, 1.2 * u);
      p.ell(bx, by - 0.14 * HH, 3 * u, 4 * u, col, 1.6 * u);
      break;
    }
  }
};

// ---------------- props ----------------
const mug = (p: Pen, x: number, y: number, u: number, steam: boolean) => {
  p.poly(rrect(x - 9 * u, y - 22 * u, x + 9 * u, y, 2.5 * u), "#f4efe6", 2.4 * u);
  p.ell(x, y - 22 * u, 9 * u, 2.6 * u, "#5a3520", 2 * u);
  p.arc(x + 9 * u, y - 12 * u, 5 * u, 6 * u, -80, 80, 2.4 * u);
  p.band([[x - 9 * u, y - 9 * u], [x + 9 * u, y - 9 * u]], "#3b5b9a", 3 * u, 0);
  if (steam) for (const k of [-1, 1]) p.stroke(curve([x + k * 3 * u, y - 27 * u], [x + k * 7 * u, y - 35 * u], [x + k * 2 * u, y - 44 * u]), 2 * u, "rgba(255,255,255,0.8)");
};
const briefcase = (p: Pen, x: number, y: number, u: number, glint = 0) => {
  // handle at (x, y); case hangs below
  p.arc(x, y + 4 * u, 7 * u, 6 * u, 180, 360, 3 * u, "#3a2416");
  p.poly(rrect(x - 26 * u, y + 4 * u, x + 26 * u, y + 40 * u, 4 * u), "#7a4a28", 3 * u);
  p.stroke([[x - 26 * u, y + 13 * u], [x + 26 * u, y + 13 * u]], 1.6 * u, "#4e2e18");
  for (const k of [-1, 1]) p.poly(rrect(x + k * 12 * u - 3 * u, y + 9 * u, x + k * 12 * u + 3 * u, y + 17 * u, 1 * u), BRASS, 1.4 * u);
  if (glint > 0) {
    const gx = x + 16 * u, gy = y + 10 * u, r = 12 * u * glint;
    p.poly([[gx, gy - r], [gx + r * 0.22, gy - r * 0.22], [gx + r, gy], [gx + r * 0.22, gy + r * 0.22], [gx, gy + r], [gx - r * 0.22, gy + r * 0.22], [gx - r, gy], [gx - r * 0.22, gy - r * 0.22]], "#fffbe6", 0);
  }
};
const chain = (p: Pen, a: P2, b: P2, u: number) => {
  const n = Math.max(3, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (6 * u)));
  for (let i = 0; i <= n; i++) {
    const t = i / n, sag = 10 * u * Math.sin(Math.PI * t);
    p.ell(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + sag, 3 * u, 2 * u, null, 1.6 * u, 0, 360, (i % 2) * 90 + 30);
  }
  p.ell(a[0], a[1], 4 * u, 3 * u, "#c9ccd2", 1.6 * u);
};
const paper = (p: Pen, x: number, y: number, u: number, rot = 0, lines = true, w = 22, h = 28) => {
  const pts = rotPts([[x - w * u, y - h * u], [x + w * u, y - h * u], [x + w * u, y + h * u], [x - w * u, y + h * u]], rad(rot), x, y);
  p.poly(pts, "#f6f1e2", 2.2 * u);
  if (lines) for (let i = 0; i < 5; i++) p.stroke(rotPts([[x - (w - 6) * u, y - (h - 10) * u + i * 9 * u], [x + (w - 6 - (i % 2) * 8) * u, y - (h - 10) * u + i * 9 * u]], rad(rot), x, y), 1.6 * u, "#8a8278");
};
const sandwich = (p: Pen, x: number, y: number, u: number, rot = 0) => {
  const R = (pts: P2[]) => rotPts(pts, rad(rot), x, y);
  p.poly(R([[x - 18 * u, y + 6 * u], [x + 18 * u, y + 6 * u], [x + 16 * u, y + 12 * u], [x - 16 * u, y + 12 * u]]), "#e9c58a", 2 * u);
  p.poly(R([[x - 20 * u, y + 2 * u], [x - 6 * u, y + 6 * u], [x + 8 * u, y + 1 * u], [x + 20 * u, y + 5 * u], [x + 18 * u, y + 8 * u], [x - 18 * u, y + 8 * u]]), "#6fbf4a", 1.6 * u);
  p.poly(R([[x - 18 * u, y - 6 * u], [x + 18 * u, y - 6 * u], [x + 19 * u, y + 3 * u], [x - 19 * u, y + 3 * u]]), "#d77a6a", 1.6 * u);
  p.poly(R([[x - 18 * u, y - 14 * u], [x + 18 * u, y - 14 * u], [x + 18 * u, y - 5 * u], [x - 18 * u, y - 5 * u]]), "#f0d29a", 2 * u);
};

// ---------------- bodies ----------------
const BUILD: Record<Build, { a: number; torso: number; legs: number; tw: number }> = {
  adult: { a: 118, torso: 1.1, legs: 1.4, tw: 0.8 },
  stout: { a: 120, torso: 1.12, legs: 1.3, tw: 0.98 },
  slim: { a: 114, torso: 1.1, legs: 1.46, tw: 0.7 },
  woman: { a: 112, torso: 1.0, legs: 1.45, tw: 0.68 },
};

export type FigOpts = {
  expr?: string; arms?: string; facing?: number; phase?: number; walk?: boolean; lid?: number; open?: number; look?: number;
  light?: number; seed?: number; headTilt?: number; tilt?: number; chew?: number; back?: boolean; glint?: number; chain?: boolean; steam?: boolean;
};
type Arm = { pts: [P2, P2, P2]; layer: 0 | 1 | 2; hand?: "dot" | "finger" | "blade" | "none" }; // 0 behind torso, 1 over torso, 2 over face

/** front (or 3/4) figure in the 600 x 1000 design space */
export const drawFigure = (p: Pen, o: Outfit, fo: FigOpts) => {
  const { expr = "neutral", arms = "down", facing = 0, phase = 0, walk = false, lid = 0, open = 0, look = 0, light = DEF_LIGHT, seed = 1,
    headTilt = 0, tilt = 0, chew = 0, back = false, glint = 0 } = fo;
  const Bd = BUILD[o.build ?? "adult"], skin = o.head ?? WHITE_HEAD, two = Math.PI * 2;
  const F = faceOf(expr);
  const H = headBlob(seed, Bd.a, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  if (F.extra === "cheeks") { H.egg = 0.06; H.nBot = 2.6; }
  const tall = (1 + Bd.torso + Bd.legs) * HH, sole = 975, s = facing || 1;
  const bob = walk ? 0.018 * tall * Math.cos(2 * two * phase) : 0;
  const torsoBot = sole - Bd.legs * HH + bob;
  const chin = torsoBot - Bd.torso * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5.2 * u;
  const limbW = 3.4 * u, rim = 1.7 * u;
  const pantsC = o.pants, coatC = o.coat;
  // ---- legs + feet ----
  p.rot = null;
  const L = walk ? 34 : 0;
  for (const [side, ph] of [[-1, 0], [1, 0.5]] as const) {
    const up = Math.max(0, Math.sin(two * (phase + ph))) * L;
    const swing = walk ? Math.sin(two * (phase + ph)) * 6 * u : 0;
    const hx = 300 + side * 15 * u, fx = 300 + side * 22 * u + swing, fy = sole - 4 * u - up;
    const k: P2 = [(hx + fx) / 2 + side * (1.5 * u + up * 0.12), (hipY + fy) / 2 - up * 0.08];
    const leg = curve([hx, hipY], k, [fx, fy]);
    if (o.rolled) {
      const cut = Math.floor(leg.length * 0.62);
      p.tube(leg.slice(0, cut + 1), limbW * 1.25, pantsC, rim);
      p.tube(leg.slice(cut), limbW * 0.9, skin, rim);
      const [cx0, cy0] = leg[cut];
      p.poly(rrect(cx0 - 6 * u, cy0 - 3 * u, cx0 + 6 * u, cy0 + 4 * u, 2 * u), shade(pantsC, 0.85), 1.6 * u);
    } else p.tube(leg, limbW, pantsC, rim);
    p.tube([[fx - side * 2 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 5.2 * u, o.shoes, 1.6 * u);
  }
  // ---- upper body ----
  const sway = walk ? 1.2 * Math.sin(two * phase) : 0;
  const A = tilt + sway;
  p.rot = A ? [rad(A), 300, hipY] : null;
  const bot = o.long ? torsoBot + 0.34 * HH : torsoBot;
  const T: Blob = { a: ((Bd.tw / 2) * W) / 1.06, b: 0.5 * (bot - (chin - 0.25 * HH)), nTop: 2.2, nBot: o.long ? 3.2 : 2.6, egg: o.build === "stout" ? 0.17 : o.long ? 0.2 : 0.12,
    asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 3 * u * facing, tcy = bot - T.b, tp = blobPts(tcx, tcy, T);
  const sh = (side: number): P2 => [tcx + side * 0.82 * T.a, chin + 0.14 * HH];
  const swg = walk ? Math.sin(two * phase) : 0;
  const hang = (side: number, fwd: number): [P2, P2, P2] => {
    const S = sh(side), ex = tcx + side * (1.12 * T.a + 4 * u);
    const hx = ex + side * 3 * u + side * 10 * u * fwd;
    return [S, [ex, S[1] + 0.48 * HH], [hx, chin + 1.02 * HH - Math.abs(fwd) * 8 * u]];
  };
  const mouthPt: P2 = [300 + 9 * u * facing, hc + 21 * u];
  const eyeY = hc;
  const armList: Arm[] = [];
  const props: (() => void)[] = []; // drawn with their layer
  const propsL: Record<number, (() => void)[]> = { 0: [], 1: [], 2: [] };
  const R = s; // the "acting" arm is on the facing side (screen right when front)
  const SR = sh(R), SL = sh(-R);
  const out = (k: number) => tcx + R * (1.12 * T.a + k * u);
  switch (arms) {
    case "fingerUp": {
      armList.push({ pts: hang(-R, -swg), layer: 0 });
      const Hd: P2 = [out(8), eyeY - 0.12 * HH];
      armList.push({ pts: [SR, [out(18), SR[1] + 0.2 * HH], Hd], layer: 1, hand: "finger" });
      break;
    }
    case "holdCup": case "sip": {
      armList.push({ pts: hang(-R, -swg), layer: 0 });
      if (arms === "holdCup") {
        const Hd: P2 = [tcx + R * 0.45 * T.a, SR[1] + 0.42 * HH];
        armList.push({ pts: [SR, [out(4), SR[1] + 0.5 * HH], Hd], layer: 1 });
        propsL[1].push(() => mug(p, Hd[0], Hd[1] - 2 * u, u, fo.steam ?? true));
      } else {
        const Hd: P2 = [mouthPt[0] + 8 * u * R, mouthPt[1] + 12 * u];
        armList.push({ pts: [SR, [out(14), SR[1] + 0.3 * HH], Hd], layer: 2 });
        propsL[2].push(() => mug(p, Hd[0] - 3 * u * R, Hd[1] - 1 * u, u, false));
      }
      break;
    }
    case "salute": {
      armList.push({ pts: hang(-R, 0), layer: 0 });
      const Hd: P2 = [300 + R * 40 * u + 6 * u * facing, eyeY - 26 * u];
      armList.push({ pts: [SR, [out(40), SR[1] - 0.16 * HH], Hd], layer: 2, hand: "blade" });
      break;
    }
    case "point": {
      armList.push({ pts: hang(-R, -swg), layer: 0 });
      const Hd: P2 = [out(70), SR[1] - 0.12 * HH];
      armList.push({ pts: [SR, [out(32), SR[1] - 0.04 * HH], Hd], layer: 1, hand: "finger" });
      break;
    }
    case "pointer": {
      armList.push({ pts: hang(-R, 0), layer: 0 });
      const Hd: P2 = [out(30), SR[1] + 0.3 * HH];
      armList.push({ pts: [SR, [out(16), SR[1] + 0.22 * HH], Hd], layer: 1 });
      propsL[1].push(() => p.band([[Hd[0] - 6 * u * R, Hd[1] + 5 * u], [Hd[0] + 80 * u * R, Hd[1] + 70 * u]], "#8a5a34", 3.2 * u, 1.3 * u, "round"));
      break;
    }
    case "binoculars": {
      const by = eyeY;
      for (const side of [-1, 1]) {
        const Hd: P2 = [300 + 8 * u * facing + side * 22 * u, by + 14 * u];
        armList.push({ pts: [sh(side), [tcx + side * (1.1 * T.a + 10 * u), sh(side)[1] + 0.2 * HH], Hd], layer: 2 });
      }
      propsL[2].push(() => {
        const fx = 300 + 8 * u * facing;
        for (const side of [-1, 1]) {
          p.poly(rrect(fx + side * 13 * u - 10 * u, by - 12 * u, fx + side * 13 * u + 10 * u, by + 16 * u, 4 * u), "#2c2a30", 2.6 * u);
          p.ell(fx + side * 13 * u, by - 12 * u, 10 * u, 4 * u, "#7fb8c9", 2.2 * u);
        }
        p.poly(rrect(fx - 4 * u, by - 4 * u, fx + 4 * u, by + 6 * u, 1.5 * u), "#4a4650", 1.8 * u);
      });
      break;
    }
    case "magnifier": {
      armList.push({ pts: hang(-R, 0), layer: 0 });
      const ex = 300 + 8 * u * facing + R * 13 * u;
      const Hd: P2 = [ex + 12 * u * R, eyeY + 40 * u];
      armList.push({ pts: [SR, [out(20), SR[1] + 0.25 * HH], Hd], layer: 2 });
      propsL[2].push(() => {
        p.band([[Hd[0], Hd[1] + 4 * u], [ex + 6 * u * R, eyeY + 16 * u]], "#6b4226", 4 * u, 1.3 * u, "round");
        p.ell(ex, eyeY, 17 * u, 17 * u, "rgba(220,240,250,0.35)", 3.4 * u);
        p.ell(ex, eyeY, 17 * u, 17 * u, null, 1.6 * u);
        p.clip(ellPts(ex, eyeY, 15.5 * u, 15.5 * u), () => { p.ell(ex, eyeY, 14 * u, 14 * u, "#ffffff", 0); p.dot(ex + 2 * u * R, eyeY + u, 7 * u); });
        p.arc(ex - 5 * u, eyeY - 5 * u, 9 * u, 9 * u, 200, 250, 2.4 * u, "rgba(255,255,255,0.9)");
      });
      break;
    }
    case "tray": {
      const ty = torsoBot - 0.12 * HH;
      for (const side of [-1, 1]) {
        const Hd: P2 = [tcx + side * 0.8 * T.a, ty];
        armList.push({ pts: [sh(side), [tcx + side * (1.15 * T.a + 6 * u), sh(side)[1] + 0.45 * HH], Hd], layer: 1 });
      }
      propsL[1].push(() => {
        p.poly([[tcx - 1.25 * T.a, ty - 4 * u], [tcx + 1.25 * T.a, ty - 4 * u], [tcx + 1.15 * T.a, ty + 10 * u], [tcx - 1.15 * T.a, ty + 10 * u]], "#b9bec4", 2.6 * u);
        for (const [dx, r] of [[-26, 14], [-4, 18], [20, 13], [8, 10]] as const) p.ell(tcx + dx * u, ty - 6 * u - r * 0.25 * u, r * u, r * 0.65 * u, "#9c9a8a", 2 * u, 180, 360);
        p.dot(tcx - 6 * u, ty - 14 * u, 2.4 * u, "#7d7b6c"); p.dot(tcx + 14 * u, ty - 10 * u, 2 * u, "#7d7b6c");
        for (const k of [-1, 1]) p.stroke(curve([tcx + k * 10 * u, ty - 28 * u], [tcx + k * 14 * u, ty - 40 * u], [tcx + k * 8 * u, ty - 50 * u]), 1.8 * u, "#6f7a5a");
      });
      break;
    }
    case "umbrella": {
      armList.push({ pts: hang(-R, -swg), layer: 0 });
      const Hd: P2 = [tcx + R * 0.6 * T.a, chin + 0.25 * HH];
      armList.push({ pts: [SR, [out(6), SR[1] + 0.3 * HH], Hd], layer: 1 });
      propsL[1].push(() => p.band([[Hd[0], Hd[1] + 14 * u], [Hd[0], Hd[1] - 1.05 * HH]], "#2a2630", 2.4 * u, 1 * u, "round"));
      propsL[2].push(() => {
        const cxu = Hd[0], top = hc - H.b - 0.62 * HH, rx = 1.18 * H.a, base = top + 0.5 * HH;
        const pts: P2[] = [];
        for (let i = 0; i <= 20; i++) { const a = Math.PI * (1 + i / 20); pts.push([cxu + Math.cos(a) * rx, base + Math.sin(a) * (base - top)]); }
        for (let i = 0; i <= 5; i++) { const x = cxu + rx - (2 * rx * i) / 5; pts.push([x, base]); if (i < 5) pts.push([x - rx / 5, base - 8 * u]); }
        p.gradFill(pts, "#2e3440", "#171a22", light, 0.3);
        p.poly(pts, null, ow * 0.8);
        for (const k of [-0.6, -0.2, 0.2, 0.6]) p.stroke(curve([cxu, top], [cxu + k * rx * 0.75, top + 0.2 * HH], [cxu + k * rx, base - 4 * u]), 1.4 * u, "#4a5262");
        p.ell(cxu, top - 4 * u, 3 * u, 4 * u, "#2a2630", 1.4 * u);
      });
      break;
    }
    case "sandwich": case "sandwichDrop": {
      armList.push({ pts: hang(-R, 0), layer: 0 });
      if (arms === "sandwich") {
        const Hd: P2 = [mouthPt[0] + 22 * u * R, mouthPt[1] + 8 * u];
        armList.push({ pts: [SR, [out(16), SR[1] + 0.3 * HH], Hd], layer: 2 });
        propsL[2].push(() => sandwich(p, Hd[0] - 4 * u * R, Hd[1] - 8 * u, u, -18 * R));
      } else {
        const Hd: P2 = [out(18), SR[1] + 0.32 * HH];
        armList.push({ pts: [SR, [out(16), SR[1] + 0.25 * HH], Hd], layer: 1 });
        propsL[1].push(() => sandwich(p, Hd[0] + 10 * u * R, torsoBot + 0.55 * HH, u, 140 * R));
      }
      break;
    }
    case "push": {
      for (const side of [-1, 1]) {
        const Hd: P2 = [tcx + R * (1.2 * T.a + 34 * u) + side * 8 * u, SR[1] + 0.32 * HH + side * 6 * u];
        armList.push({ pts: [sh(side), [tcx + R * (0.9 * T.a + 20 * u) + side * 10 * u, sh(side)[1] + 0.24 * HH], Hd], layer: side === R ? 1 : 0 });
      }
      break;
    }
    case "briefcase": {
      armList.push({ pts: hang(-R, -swg), layer: 0 });
      const pts = hang(R, 0.2);
      armList.push({ pts, layer: 1 });
      propsL[1].push(() => {
        briefcase(p, pts[2][0] + 4 * u * R, pts[2][1] - 2 * u, u, glint);
        if (fo.chain) chain(p, [tcx + R * 0.55 * T.a, torsoBot - 0.18 * HH], [pts[2][0] + 4 * u * R, pts[2][1] + 2 * u], u);
      });
      break;
    }
    case "holdCase": case "slide": {
      const slide = arms === "slide";
      const cy = torsoBot - 0.2 * HH, cx = slide ? tcx + R * (1.2 * T.a + 30 * u) : tcx;
      for (const side of [-1, 1]) {
        const Hd: P2 = slide ? [cx + side * 18 * u, cy] : [tcx + side * 0.75 * T.a, cy];
        armList.push({ pts: [sh(side), [slide ? tcx + R * 0.9 * T.a + side * 12 * u : tcx + side * (1.12 * T.a + 6 * u), sh(side)[1] + 0.4 * HH], Hd], layer: 1 });
      }
      propsL[1].push(() => briefcase(p, cx, cy - 20 * u, u, glint));
      break;
    }
    case "paper": case "read": {
      const Hd1: P2 = [tcx - 22 * u, chin + 0.36 * HH], Hd2: P2 = [tcx + 22 * u, chin + 0.36 * HH];
      armList.push({ pts: [sh(-1), [tcx - 1.12 * T.a - 4 * u, sh(-1)[1] + 0.4 * HH], Hd1], layer: 1 });
      armList.push({ pts: [sh(1), [tcx + 1.12 * T.a + 4 * u, sh(1)[1] + 0.4 * HH], Hd2], layer: 1 });
      propsL[1].push(() => paper(p, tcx, chin + 0.28 * HH, u, 0, true, 26, 30));
      break;
    }
    case "pin": {
      armList.push({ pts: hang(-R, 0), layer: 0 });
      const Hd: P2 = [out(52), eyeY - 0.3 * HH];
      armList.push({ pts: [SR, [out(30), SR[1] - 0.1 * HH], Hd], layer: 1 });
      propsL[1].push(() => { paper(p, Hd[0] + 8 * u * R, Hd[1] - 10 * u, u, 6 * R); p.dot(Hd[0] + 8 * u * R, Hd[1] - 32 * u, 3.2 * u, "#c0353a"); });
      break;
    }
    case "toss": {
      armList.push({ pts: hang(-R, 0), layer: 0 });
      const Hd: P2 = [out(46), eyeY - 0.42 * HH];
      armList.push({ pts: [SR, [out(28), SR[1] - 0.15 * HH], Hd], layer: 1 });
      propsL[1].push(() => paper(p, Hd[0] + 30 * u * R, Hd[1] - 30 * u, u, 35 * R));
      break;
    }
    case "hips": case "cross": case "shrug": case "wave": case "float": case "receive": {
      for (const side of [-1, 1]) {
        const S = sh(side), ox = tcx + side * (1.12 * T.a);
        let pts: [P2, P2, P2];
        let layer: 0 | 1 = 0;
        if (arms === "hips") pts = [S, [ox + side * 26 * u, S[1] + 0.3 * HH], [tcx + side * 0.9 * T.a, torsoBot - 0.3 * HH]];
        else if (arms === "cross") { pts = [S, [tcx + side * 0.95 * T.a, S[1] + 0.42 * HH], [tcx - side * 0.5 * T.a, S[1] + 0.3 * HH]]; layer = 1; }
        else if (arms === "shrug") pts = [S, [ox + side * 16 * u, S[1] + 0.32 * HH], [ox + side * 34 * u, S[1] + 0.08 * HH]];
        else if (arms === "float") pts = [S, [ox + side * 26 * u, S[1] + 0.12 * HH], [ox + side * 50 * u, S[1] + 0.2 * HH]];
        else if (arms === "receive") { pts = [S, [ox + side * 8 * u, S[1] + 0.36 * HH], [tcx + side * 0.6 * T.a, S[1] + 0.48 * HH]]; layer = 1; }
        else pts = side === R ? [S, [ox + side * 22 * u, S[1] - 0.18 * HH], [ox + side * 30 * u, S[1] - 0.6 * HH]] : hang(side, 0);
        armList.push({ pts, layer, hand: arms === "hips" ? "none" : "dot" });
      }
      if (arms === "cross") propsL[1].push(() => p.stroke([[tcx - 0.6 * T.a, sh(1)[1] + 0.33 * HH], [tcx + 0.6 * T.a, sh(1)[1] + 0.33 * HH]], 8 * u, mix(coatC, INK, 0.1)));
      break;
    }
    default: for (const side of [-1, 1]) armList.push({ pts: hang(side, side * swg), layer: 0 });
  }
  void props;
  const armCol = mix(coatC, "#000000", 0.08);
  const drawArm = (a: Arm) => {
    // upper arm + forearm with a rounded elbow (a through-curve overshoots on bent poses)
    const [S, E, Hh] = a.pts, e0 = lerp2(S, E, 0.72), e1 = lerp2(E, Hh, 0.28), c: P2[] = [S];
    for (let i = 0; i <= 6; i++) { const t = i / 6, m = 1 - t; c.push([m * m * e0[0] + 2 * m * t * E[0] + t * t * e1[0], m * m * e0[1] + 2 * m * t * E[1] + t * t * e1[1]]); }
    c.push(Hh);
    p.tube(c, limbW * 1.1, armCol, rim);
    const [hx, hy] = a.pts[2];
    if (a.hand === "none") return;
    if (a.hand === "finger") { p.dot(hx, hy, 5.5 * u); p.stroke([[hx, hy], [hx + (a.pts[2][0] - a.pts[1][0]) * 0.18, hy + (a.pts[2][1] - a.pts[1][1]) * 0.18 - 8 * u]], 3 * u); }
    else if (a.hand === "blade") p.stroke([[hx - 9 * u * s, hy + 2 * u], [hx + 7 * u * s, hy - 3 * u]], 6 * u);
    else p.dot(hx, hy, 5.5 * u);
  };
  for (const a of armList) if (a.layer === 0) drawArm(a);
  for (const f of propsL[0]) f();
  // ---- torso ----
  p.gradFill(tp, coatC, mul(coatC, SH_CLOTH), light);
  p.clip(tp, () => clothes(p, o, tcx, tcy, T, chin, bot, torsoBot, HH, u, facing, back, light));
  p.inkRing(tp, ow, thick, 0.45);
  for (const a of armList) if (a.layer === 1) drawArm(a);
  for (const f of propsL[1]) f();
  // ---- head ----
  const tiltH = A + headTilt + (F.tilt ?? 0) * 0.6, [cpx, cpy] = rotAbout([300, chin], rad(A), [300, hipY]);
  p.rot = tiltH ? [rad(tiltH), 300, chin, cpx - 300, cpy - chin] : null;
  if (o.hair === "wave" && o.hairCol && !back) { // 1940s: full wavy hair mass behind the head, down to the jaw
    const hb = blobPts(300, hc + 0.06 * HH, { ...H, a: H.a * 1.24, b: H.b * 1.1, nBot: 3, egg: 0.06, noise: 0.03, seed: seed + 50 });
    p.shadedFill(hb, o.hairCol, mul(o.hairCol, SH_FELT), light, H.a * 1.2, 0.35);
    p.inkRing(hb, ow, thick, 0.4);
    for (const k of [-1, 1]) for (let j = 0; j < 3; j++) p.arc(300 + k * 1.08 * H.a, hc + j * 0.16 * HH - 0.05 * HH, 0.13 * H.a, 0.06 * HH, k > 0 ? -70 : 110, k > 0 ? 70 : 250, 1.6 * u);
  }
  const hp = blobPts(300, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_HEAD), light, H.a, 0.42, 0.62, 1.2);
  p.inkRing(hp, ow, thick, 0.5);
  if (back) headBack(p, o, hp, H, 300, hc, light);
  else hairOn(p, o, hp, H, 300, hc, light, facing);
  if (!back) hatOn(p, o, hp, H, 300, hc, light, seed, facing);
  const brim = !!o.hat && o.hat !== "beret" && o.hat !== "knit";
  if (!back) face(p, o, 300, hc, W, { expr, facing, look, lid, brim, open, chew, tint: skin });
  p.rot = A ? [rad(A), 300, hipY] : null;
  for (const a of armList) if (a.layer === 2) drawArm(a);
  for (const f of propsL[2]) f();
  p.rot = null;
};

/** clothing details clipped to the torso bean (<= 5 elements, inner lines ~.4x outline) */
const clothes = (p: Pen, o: Outfit, tcx: number, tcy: number, T: Blob, chin: number, bot: number, torsoBot: number, HH: number, u: number,
  facing: number, back: boolean, light: number) => {
  const fx = tcx + 2 * u * facing, line = 1.8 * u, dark = mul(o.coat, [0.7, 0.7, 0.78]);
  const btn = (x: number, y: number, c: string) => { p.dot(x, y, 3 * u, INK); p.dot(x, y, 2.2 * u, c); };
  const belt = (y: number, c: string, buckle = BRASS) => {
    p.band([[tcx - 1.3 * T.a, y], [tcx + 1.3 * T.a, y]], c, 0.07 * HH, line * 0.8);
    if (!back) p.poly(rrect(fx - 6 * u, y - 5 * u, fx + 6 * u, y + 5 * u, 1.5 * u), buckle, 1.6 * u);
  };
  void tcy; void light;
  if (back) {
    if (o.belt) belt(torsoBot - 0.3 * HH, o.belt);
    p.stroke([[tcx, chin + 0.1 * HH], [tcx, bot]], line, dark);
    return;
  }
  const vee = (depth: number, fill: string, wide = 16) => p.poly([[fx - wide * u, chin - 0.1 * HH], [fx + wide * u, chin - 0.1 * HH], [fx, chin + depth * HH]], fill, line);
  const tie = (c: string, len = 0.42) => p.poly([[fx - 3.5 * u, chin + 0.04 * HH], [fx + 3.5 * u, chin + 0.04 * HH], [fx + 5 * u, chin + len * HH], [fx, chin + (len + 0.06) * HH], [fx - 5 * u, chin + len * HH]], c, 1.4 * u);
  const lapels = (depth: number, c: string, w = 26) => {
    for (const k of [-1, 1]) p.poly([[fx + k * 3 * u, chin + depth * HH], [fx + k * w * u, chin - 0.1 * HH], [fx + k * (w + 10) * u, chin + 0.02 * HH], [fx + k * (w - 2) * u, chin + 0.12 * HH]], c, line);
  };
  switch (o.style) {
    case "uniform": case "battledress": {
      vee(0.36, o.shirt ?? "#f2efe6");
      if (o.tie) tie(o.tie, 0.3);
      lapels(0.38, mul(o.coat, [0.9, 0.9, 0.95]), 22);
      for (let i = 0; i < 3; i++) btn(fx, chin + 0.46 * HH + i * 0.17 * HH, o.buttons ?? BRASS);
      for (const k of [-1, 1]) p.poly(rrect(fx + k * 30 * u - 12 * u, chin + 0.42 * HH, fx + k * 30 * u + 12 * u, chin + 0.58 * HH, 2 * u), null, line, mix(o.coat, INK, 0.55));
      if (o.belt) belt(torsoBot - 0.24 * HH, o.belt);
      if (o.medals) {
        const mx = fx - 30 * u * (facing || 1);
        const cols = [["#c0353a", "#3b5b9a"], ["#e8c45a", "#2b7a4b"], ["#7b5ac9", "#f2efe6"]];
        cols.forEach(([a, b], i) => { p.poly(rrect(mx - 11 * u + (i % 2) * 2 * u, chin + 0.2 * HH + i * 6 * u, mx + 11 * u, chin + 0.2 * HH + i * 6 * u + 5 * u, 0.5 * u), a, 1 * u); p.stroke([[mx - 2 * u, chin + 0.2 * HH + i * 6 * u + 1 * u], [mx - 2 * u, chin + 0.2 * HH + i * 6 * u + 4 * u]], 2 * u, b); });
        for (const k of [-1, 1]) { p.stroke([[mx + k * 6 * u, chin + 0.3 * HH], [mx + k * 6 * u, chin + 0.36 * HH]], 2.4 * u, "#c0353a"); p.ell(mx + k * 6 * u, chin + 0.4 * HH, 4.5 * u, 4.5 * u, GOLD, 1.4 * u); }
      }
      if (o.epaulettes) for (const k of [-1, 1]) p.poly(rrect(tcx + k * 0.62 * T.a - 12 * u, chin + 0.02 * HH, tcx + k * 0.62 * T.a + 12 * u, chin + 0.1 * HH, 3 * u), o.epaulettes, 1.4 * u);
      if (o.sash) {
        p.band([[tcx - 1.1 * T.a, chin + 0.05 * HH], [tcx + 1.1 * T.a, torsoBot - 0.05 * HH]], o.sash[0], 0.14 * HH, line * 0.7);
        p.band([[tcx - 1.1 * T.a, chin + 0.05 * HH], [tcx + 1.1 * T.a, torsoBot - 0.05 * HH]], o.sash[1], 0.04 * HH, 0);
      }
      break;
    }
    case "trench": {
      vee(0.3, o.shirt ?? "#f2efe6", 14);
      if (o.tie) tie(o.tie, 0.26);
      lapels(0.44, mul(o.coat, [0.92, 0.9, 0.88]), 26);
      for (let i = 0; i < 2; i++) for (const k of [-1, 1]) btn(fx + k * 12 * u, chin + 0.52 * HH + i * 0.16 * HH, "#5a3b24");
      belt(torsoBot - 0.1 * HH, o.belt ?? mul(o.coat, [0.8, 0.76, 0.7]), "#c9a24a");
      p.stroke([[fx, torsoBot], [fx + 2 * u, bot]], line, dark);
      break;
    }
    case "suit": {
      vee(0.42, o.shirt ?? "#f2efe6", 15);
      if (o.tie) tie(o.tie, 0.38);
      lapels(0.48, mul(o.coat, [0.86, 0.86, 0.9]), 22);
      btn(fx + 3 * u, chin + 0.62 * HH, shade(o.coat, 0.6));
      p.stroke([[fx + 3 * u, chin + 0.48 * HH], [fx + 3 * u, bot]], line, dark);
      p.poly([[fx - 34 * u, chin + 0.3 * HH], [fx - 20 * u, chin + 0.3 * HH], [fx - 22 * u, chin + 0.35 * HH], [fx - 32 * u, chin + 0.35 * HH]], "#f2efe6", 1.2 * u);
      if (o.sash) {
        p.band([[tcx - 1.1 * T.a, chin + 0.02 * HH], [tcx + 1.1 * T.a, torsoBot - 0.1 * HH]], o.sash[0], 0.16 * HH, line * 0.7);
        p.band([[tcx - 1.1 * T.a, chin + 0.02 * HH], [tcx + 1.1 * T.a, torsoBot - 0.1 * HH]], o.sash[1], 0.05 * HH, 0);
      }
      break;
    }
    case "turtleneck":
      p.band([[tcx - 40 * u, chin + 0.06 * HH], [tcx + 40 * u, chin + 0.06 * HH]], mul(o.coat, [0.86, 0.86, 0.9]), 0.12 * HH, line * 0.7);
      for (let i = -5; i <= 5; i++) p.stroke([[tcx + i * 7 * u, chin + 0.01 * HH], [tcx + i * 7 * u, chin + 0.11 * HH]], 1.2 * u, dark);
      p.band([[tcx - 1.3 * T.a, bot - 0.07 * HH], [tcx + 1.3 * T.a, bot - 0.07 * HH]], mul(o.coat, [0.86, 0.86, 0.9]), 0.1 * HH, 0);
      break;
    case "striped":
      for (let i = 0; i < 7; i++) p.band([[tcx - 1.3 * T.a, chin + 0.1 * HH + i * 0.15 * HH], [tcx + 1.3 * T.a, chin + 0.1 * HH + i * 0.15 * HH]], o.shirt ?? "#2f4f8a", 0.06 * HH, 0);
      p.poly([[fx - 16 * u, chin - 0.06 * HH], [fx + 16 * u, chin - 0.06 * HH], [fx + 4 * u, chin + 0.16 * HH], [fx - 4 * u, chin + 0.16 * HH]], o.tie ?? "#c0353a", line);
      break;
    case "leather":
      p.stroke([[fx, chin + 0.05 * HH], [fx, bot]], 2 * u, "#3a2416");
      for (const k of [-1, 1]) p.poly(rrect(fx + k * 26 * u - 10 * u, chin + 0.5 * HH, fx + k * 26 * u + 10 * u, chin + 0.64 * HH, 2 * u), null, line, mix(o.coat, INK, 0.5));
      p.band([[tcx - 1.3 * T.a, bot - 0.06 * HH], [tcx + 1.3 * T.a, bot - 0.06 * HH]], mul(o.coat, [0.8, 0.8, 0.8]), 0.08 * HH, line * 0.6);
      for (const k of [-1, 1]) p.poly([[fx, chin + 0.05 * HH], [fx + k * 46 * u, chin - 0.12 * HH], [fx + k * 52 * u, chin + 0.12 * HH], [fx + k * 12 * u, chin + 0.3 * HH]], o.shirt ?? "#efe1c4", line);
      break;
    case "blouse":
      for (const k of [-1, 1]) p.poly([[fx, chin + 0.12 * HH], [fx + k * 22 * u, chin - 0.06 * HH], [fx + k * 26 * u, chin + 0.06 * HH]], o.shirt ?? "#ffffff", line);
      for (let i = 0; i < 3; i++) btn(fx, chin + 0.24 * HH + i * 0.16 * HH, "#ffffff");
      break;
    case "overall":
      p.stroke([[fx, chin + 0.05 * HH], [fx, bot]], 2 * u, dark);
      p.poly(rrect(fx - 22 * u, chin + 0.4 * HH, fx - 4 * u, chin + 0.54 * HH, 2 * u), null, line, mix(o.coat, INK, 0.5));
      if (o.belt) belt(torsoBot - 0.24 * HH, o.belt);
      break;
  }
};

/** PAM's portrait for the framed photo (512 x 640 px canvas, drawn directly in px) */
export const drawPamPhoto = (g: CanvasRenderingContext2D) => {
  const W = 512, Hh = 640;
  g.fillStyle = "#f3ead6"; g.fillRect(0, 0, W, Hh);
  // photo area with a soft studio gradient
  const x0 = 34, y0 = 34, x1 = W - 34, y1 = Hh - 130;
  const bg = g.createRadialGradient(W / 2, 220, 40, W / 2, 260, 330);
  bg.addColorStop(0, "#cdb79a"); bg.addColorStop(1, "#7d6550");
  g.fillStyle = bg; g.fillRect(x0, y0, x1 - x0, y1 - y0);
  g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip();
  const pen = new Pen(g);
  g.save(); g.translate(W / 2 - 300 * 1.25, -40); g.scale(1.25, 1.25);
  drawFigure(pen, PAM, { expr: "happy", arms: "down", facing: 0, light: rad(-135), seed: 31 });
  g.restore();
  // sepia tone + vignette
  g.globalCompositeOperation = "color"; g.fillStyle = "#a07a50"; g.globalAlpha = 0.55; g.fillRect(x0, y0, x1 - x0, y1 - y0);
  g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
  const vg = g.createRadialGradient(W / 2, 260, 150, W / 2, 260, 340);
  vg.addColorStop(0, "rgba(40,24,10,0)"); vg.addColorStop(1, "rgba(40,24,10,0.45)");
  g.fillStyle = vg; g.fillRect(x0, y0, x1 - x0, y1 - y0);
  g.restore();
  g.strokeStyle = "#6b5a44"; g.lineWidth = 3; g.strokeRect(x0, y0, x1 - x0, y1 - y0);
  g.fillStyle = "#3a2a5a"; g.font = "italic 600 54px Georgia, 'Times New Roman', serif"; g.textAlign = "center";
  g.fillText("Love, Pam", W / 2, Hh - 52);
  g.strokeStyle = "#c2b59a"; g.lineWidth = 6; g.strokeRect(3, 3, W - 6, Hh - 6);
};

// ---------------- the cast ----------------
const NAVY = "#2d3f6e";
export const HERO: Outfit = { name: "hero", style: "trench", coat: "#c9a46a", pants: "#4a4440", shoes: "#3a2a22", hat: "bowler", hatCol: "#36313c",
  tie: "#7a2f3a", belt: "#a9844e", quirk: 3, long: true };
export const ASSISTANT: Outfit = { name: "assistant", style: "uniform", coat: NAVY, pants: "#26314f", shoes: "#1e1a22", build: "slim", hair: "part", hairCol: "#8a5a34",
  glasses: "round", tie: "#1e1a22", buttons: GOLD };
export const BOSS: Outfit = { name: "boss", style: "uniform", coat: "#283a66", pants: "#202a46", shoes: "#1e1a22", build: "stout", hat: "peaked", hatCol: "#2a3560",
  hatBand: "#1e1a22", braid: true, moustache: "walrus", mCol: "#f6f3ec", tie: "#1e1a22", medals: true, buttons: GOLD, epaulettes: GOLD };
export const MARTIN: Outfit = { name: "martin", style: "battledress", coat: "#9c8a5c", pants: "#857650", shoes: "#3a2a22", head: PALE_HEAD, hair: "part", hairCol: "#4a3a2c",
  tie: "#5a4a30", shirt: "#d9cfa8", belt: "#6b4a2a", buttons: BRASS };
export const crew = (v = 0): Outfit => ({ name: `crew${v % 2}`, style: "turtleneck", coat: v % 2 ? "#3a3550" : "#2b3552", pants: "#2a2f40", shoes: "#1e1a22",
  hat: "knit", hatCol: v % 2 ? "#7a3434" : "#3b4a6e", stubble: v % 2 === 0, moustache: v % 2 ? "comma" : undefined, mCol: "#3a2a22" });
export const GENERAL: Outfit = { name: "general", style: "uniform", coat: "#7d8288", pants: "#5d6268", shoes: "#1e1a22", build: "stout", hat: "peaked", hatCol: "#6f747b",
  hatBand: "#3a3a40", badge: "#c9ccd2", moustache: "toothbrush", tie: "#2a2a30", belt: "#2a2630", buttons: "#c9ccd2", hair: null };
export const SPY: Outfit = { name: "spy", style: "suit", coat: "#7d818a", pants: "#5f636c", shoes: "#1e1a22", build: "slim", hat: "fedora", hatCol: "#585c66",
  glasses: "sun", tie: "#24202a" };
export const FISHERMAN: Outfit = { name: "fisherman", style: "striped", coat: "#f2efe6", shirt: "#2f4f8a", pants: "#4f6f8f", shoes: "#6b4226", hat: "straw",
  hatCol: "#e3c27a", rolled: true, stubble: true, tie: "#c0353a" };
export const OFFICIAL: Outfit = { name: "official", style: "suit", coat: "#f1ede2", pants: "#e4dfd0", shoes: "#3a2a22", hair: "slick", hairCol: "#26201e",
  moustache: "pencil", mCol: "#26201e", tie: "#24202a", sash: ["#c0353a", "#f1c232"] };
export const PAM: Outfit = { name: "pam", style: "blouse", coat: "#c95a6a", shirt: "#ffffff", pants: "#3b3f52", shoes: "#7a2f3a", build: "woman", hair: "wave",
  hairCol: "#6b4428", lipstick: true };
export const STRANGER: Outfit = { name: "stranger", style: "leather", coat: "#7a4a2a", shirt: "#efe1c4", pants: "#5a5446", shoes: "#3a2a22", hat: "pilot", hatCol: "#6b4226" };
export const GUARD: Outfit = { name: "guard", style: "uniform", coat: "#7d8288", pants: "#5d6268", shoes: "#1e1a22", hat: "helmet", hatCol: "#6c7076", belt: "#2a2630",
  buttons: "#c9ccd2", tie: "#4a4e55" };
export const TANKMAN: Outfit = { name: "tankman", style: "overall", coat: "#555a62", pants: "#4a4e55", shoes: "#1e1a22", hat: "beret", hatCol: "#22202a", belt: "#2a2630" };
export const honorGuard = (v = 0): Outfit => ({ name: `hg${v % 3}`, style: "uniform", coat: "#7a7448", pants: "#6a6440", shoes: "#1e1a22", hat: "peaked", hatCol: "#6e6842",
  hatBand: "#b8322e", badge: GOLD, buttons: GOLD, belt: "#3a2a1e", tie: "#4a4430", moustache: (["handlebar", undefined, "comma"] as const)[v % 3], mCol: "#2a201a" });
export const ally = (v = 0): Outfit => ({ name: `ally${v % 6}`, style: "battledress", coat: "#6f6c40", pants: "#5f5c38", shoes: "#2a2018", hat: "brodie",
  hatCol: (["#5f6640", "#666a44", "#5a6040"] as const)[v % 3], belt: "#c9c0a0", buttons: "#8a7a50", shirt: "#c9c0a0", tie: "#5a5430",
  moustache: v % 3 === 1 ? "comma" : undefined, mCol: "#3a2a22", stubble: v % 4 === 3 });
