// MINCEMEAT cast drawn with Canvas2D (adapted from the bridge template's toon.ts, construction v2: characters.md).
// White bean heads (H/W .94, pointed crown, full jaw, chin taper, seeded bulge + tilt), thick-thin plum outline weighted
// away from the light, stick limbs drawn as thin outlined tubes with ink-dot hands, bean torsos with <= 5 clothing
// details, soft lavender crescent on heads, broad gradient on clothes. Costume + hat + prop tell the role.
// Design space 600 x 1000 units (soles at y = 975); the canvas transform scales it.
export const INK = "#2b1a12"; // bold dark-brown character outline (study 2.1)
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

export type Build = "adult" | "stout" | "slim" | "woman" | "kid" | "short" | "belly" | "brute";
export type Hat = "bowler" | "peaked" | "fedora" | "knit" | "straw" | "pilot" | "brodie" | "helmet" | "beret"
  | "plume" | "visor" | "toque" | "scarf" | "cap" | "capBack" | "top" | "slouch" | "pith" | "bonnet" | "m1" | "campaign" | "garrison"
  | "mich" | "patrol" | "wideBrim" | "lady" | null;
export type Hair = "part" | "slick" | "wave" | "crop" | "fringe" | "mane" | null;
export type Style = "uniform" | "trench" | "suit" | "turtleneck" | "striped" | "leather" | "blouse" | "overall" | "battledress"
  | "vest" | "tunic" | "shirt" | "cardigan" | "tee" | "dress" | "coat" | "bare" | "fatigues" | "dcu" | "hide" | "flannel"
  | "duster" | "waistcoat" | "bodice";
export type Pattern = "plaid" | "check" | "weave" | "stripe" | "dots" | "knit";
export type Outfit = {
  name: string;
  style: Style; coat: string; pants: string; shoes: string; build?: Build;
  head?: string; hat?: Hat; hatCol?: string; hatBand?: string; badge?: string; braid?: boolean;
  hair?: Hair; hairCol?: string;
  shirt?: string; tie?: string; belt?: string; buttons?: string; medals?: boolean; sash?: [string, string]; epaulettes?: string;
  moustache?: "walrus" | "toothbrush" | "pencil" | "handlebar" | "comma" | "curl"; mCol?: string;
  glasses?: "round" | "sun" | "monocle" | "wrap" | "rect"; stubble?: boolean; rolled?: boolean; long?: boolean; lipstick?: boolean; dress?: string;
  /** default brow quirk: facing-side brow sits this many u higher */
  quirk?: number;
  // ---- cobra-effect costume texture ----
  /** fabric pattern over the torso base colour (patA = band / dot colour, patB = thin line colour) */
  pattern?: Pattern; patA?: string; patB?: string;
  /** stitched patches on the torso */
  patches?: boolean;
  /** sleeves rolled to the elbow (bare forearms); sleeve colour override; sleeve garters; coat cuffs */
  rollSleeve?: boolean; sleeve?: string; garters?: string; cuffs?: string;
  /** apron over the costume (+ food stains) */
  apron?: string; stains?: boolean;
  /** waistcoat / vest panels colour, hem trim, bow tie, chest badge, neckerchief */
  vestCol?: string; trim?: string; bow?: string; chestBadge?: string; kerchief?: string;
  /** beard colour, gap tooth, freckles, frayed straw brim, plume colours [main, tip] */
  beard?: string; gap?: boolean; freckles?: boolean; fray?: boolean; plume?: [string, string];
  // ---- the medic who refused a gun ----
  /** text painted on a white band round the M1 helmet ("MEDIC") */
  helmetText?: string;
  /** sergeant's chevrons (colour) on both upper sleeves; general's stars on each shoulder (count) */
  chevrons?: string; stars?: number;
  /** medic satchel (colour): strap across the chest, pouch on the hip */
  satchel?: string;
  /** gauze bandage round the head / on the acting forearm */
  headWrap?: boolean; armWrap?: boolean;
  /** square jaw: widens and flattens the bottom of the head */
  jaw?: number;
  // ---- 2002 / 2016 / giant additions (all optional; older outfits never set them) ----
  /** DCU three-colour desert camouflage on coat, sleeves, pants and the helmet cover (seed = camo layout) */
  camo?: boolean; camoSeed?: number;
  /** modern kit: rifles draw as an M4 carbine, desert boots */
  modern?: boolean;
  /** tan plate carrier / load-bearing vest colour (chest rig with pouches) */
  carrier?: string;
  /** desert boot colour (boots drawn up the shin) */
  boots?: string;
  /** helmet cover is DCU camo (else plain hatCol) and goggles strapped to the helmet (lens colour) */
  coverCamo?: boolean; goggles?: string;
  /** shemagh scarf round the neck (colour) */
  shemagh?: string;
  /** rank patch on the chest: "bars" (captain), "bar" (lieutenant), "leaf" (major / colonel) */
  rank?: "bar" | "bars" | "leaf";
  /** goatee colour; tired eye bags; thick brow ridge (brow colour) */
  goatee?: string; bags?: boolean; heavyBrow?: string;
  /** big over-ear studio headphones (colour) */
  headphones?: string;
  /** bare arms (skin), arm / leg thickness multipliers, bare legs and feet, SIX fingers on each hand */
  bareArms?: boolean; armK?: number; legK?: number; bareLegs?: boolean; sixFingers?: boolean;
  // ---- Black Bart (California 1875-83) ----
  /** flour-sack hood over the whole head with two eye holes (sackCol = cloth, sackStamp = faint mill stamp text) */
  sack?: boolean; sackCol?: string; sackStamp?: string;
  /** blanket roll slung across the chest (colour) */
  roll?: string;
  /** rifle arms draw a double-barrel shotgun */
  shotgun?: boolean;
  /** gold watch chain + fob on the waistcoat, diamond stickpin in the cravat, pocket square (colour) */
  watch?: boolean; pin?: boolean; pocketSq?: string;
  /** gauntlet gloves (leather colour): flared cuffs + coloured hands */
  gauntlets?: string;
  /** huge bushy beard (with `beard`) */
  bushy?: boolean;
  /** 1880s bustle skirt (colour), hem trim colour, bustle bow colour */
  skirt?: string; skirtTrim?: string; bustleBow?: string;
  /** flushed red-faced anger tint on the cheeks */
  flush?: boolean;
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
type EyeK = "dot" | "small" | "big" | "lid" | "heavy" | "slit" | "happy" | "dash" | "squeeze" | "shock" | "stare" | "closed" | "spiral"
  | "glow" | "huge" | "wink" | "glare";
type MouthK = "dash" | "flat" | "frown" | "smirk" | "smirkSide" | "smile" | "smileWide" | "grin" | "laugh" | "o" | "O" | "wave"
  | "teeth" | "puff" | "spray" | "chew0" | "chew1" | "talk1" | "talk2" | "side" | "tiny" | "scream" | "roar";
type FaceDef = {
  eye: [EyeK, EyeK]; brow: [number, number]; browF?: [number, number]; mouth: MouthK;
  extra?: "sweat" | "q" | "cheeks" | "spray" | "spark" | "steam" | "sweat3" | "blush" | "vein" | "fury"; look?: number; tilt?: number; happy?: boolean;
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
  angry: { eye: ["lid", "lid"], brow: [9, -3], mouth: "teeth", extra: "vein" },
  doubt: { eye: ["lid", "slit"], brow: [-3, -5], browF: [5, 2], mouth: "side" },
  forced: { eye: ["happy", "happy"], brow: [-4, 2], mouth: "teeth", extra: "sweat" },
  // ---- cobra-effect acting ----
  furious: { eye: ["glow", "glow"], brow: [12, -4], mouth: "teeth", extra: "fury", tilt: 3 },
  terror: { eye: ["huge", "huge"], brow: [-10, -8], mouth: "wave", extra: "sweat3" },
  scream: { eye: ["shock", "shock"], brow: [-9, -6], mouth: "scream", extra: "sweat" },
  worried: { eye: ["small", "small"], brow: [-7, 4], mouth: "wave", extra: "sweat" },
  sweat: { eye: ["stare", "stare"], brow: [-7, 4], mouth: "teeth", extra: "sweat3" },
  sneaky: { eye: ["heavy", "heavy"], brow: [7, -2], mouth: "smirkSide", look: 1 },
  bliss: { eye: ["closed", "closed"], brow: [-4, -5], mouth: "smileWide", extra: "blush", happy: true, tilt: -6 },
  wink: { eye: ["dot", "wink"], brow: [-3, -4], browF: [5, 3], mouth: "grin", happy: true, tilt: -5 },
  // ---- clever-hans acting ----
  tense: { eye: ["lid", "lid"], brow: [9, 0], mouth: "flat", extra: "sweat", tilt: 2 },
  relief: { eye: ["closed", "closed"], brow: [-9, -5], mouth: "smile", happy: true, tilt: -3 },
  skeptic: { eye: ["lid", "slit"], brow: [2, 1], browF: [-10, -7], mouth: "side" },
  eyesShut: { eye: ["closed", "closed"], brow: [-4, -5], mouth: "grin", happy: true, tilt: -4 },
  showman: { eye: ["dot", "dot"], brow: [-8, -9], mouth: "smileWide", happy: true, tilt: -5 },
  shrug: { eye: ["heavy", "heavy"], brow: [-7, 3], mouth: "wave" },
  amazed: { eye: ["big", "big"], brow: [-9, -8], mouth: "O" },
  cheer: { eye: ["squeeze", "squeeze"], brow: [-6, -6], mouth: "laugh", happy: true, tilt: -4 },
  blindfold: { eye: ["dash", "dash"], brow: [-4, -4], mouth: "grin", happy: true },
  // ---- the medic who refused a gun ----
  calm: { eye: ["dot", "dot"], brow: [-1, -2], mouth: "smile", happy: true },
  earnest: { eye: ["big", "big"], brow: [-6, 0], mouth: "smirk" },
  firm: { eye: ["lid", "lid"], brow: [5, -1], mouth: "flat" },
  determined: { eye: ["lid", "lid"], brow: [8, -2], mouth: "flat", tilt: 2 },
  focused: { eye: ["small", "small"], brow: [4, 0], mouth: "tiny", look: 0.4 },
  strain: { eye: ["squeeze", "squeeze"], brow: [7, -3], mouth: "teeth", extra: "sweat", tilt: 3 },
  exhausted: { eye: ["heavy", "heavy"], brow: [-5, 4], mouth: "wave", extra: "sweat" },
  praying: { eye: ["closed", "closed"], brow: [-3, -1], mouth: "flat", tilt: 4 },
  humble: { eye: ["happy", "happy"], brow: [-4, 2], mouth: "smile", happy: true, tilt: 5 },
  shout: { eye: ["lid", "lid"], brow: [10, -3], mouth: "scream", extra: "vein" },
  grateful: { eye: ["happy", "happy"], brow: [-6, 2], mouth: "smileWide", happy: true, tilt: -3 },
  scared: { eye: ["big", "big"], brow: [-8, 3], mouth: "wave", extra: "sweat" },
  tearful: { eye: ["happy", "happy"], brow: [-7, 3], mouth: "smile", happy: true },
  hurt: { eye: ["squeeze", "squeeze"], brow: [-6, 4], mouth: "frown", extra: "sweat" },
  awe: { eye: ["big", "big"], brow: [-9, -8], mouth: "o" },
  sneer: { eye: ["heavy", "heavy"], brow: [6, -3], mouth: "smirkSide", tilt: -3 },
  // ---- the Kandahar giant / 2016 radio host ----
  menace: { eye: ["glare", "glare"], brow: [13, -2], mouth: "roar", tilt: 2 },
  intrigued: { eye: ["lid", "big"], brow: [1, 0], browF: [-9, -7], mouth: "smirkSide", look: 0.4 },
  excited: { eye: ["big", "big"], brow: [-8, -7], mouth: "grin", happy: true, tilt: -3 },
  // ---- Black Bart ----
  innocent: { eye: ["big", "big"], brow: [-7, 2], mouth: "smile", tilt: -3 },
  polite: { eye: ["happy", "happy"], brow: [-3, -2], mouth: "smile", happy: true, tilt: -4 },
  cocky: { eye: ["heavy", "heavy"], brow: [-2, -5], mouth: "grin", happy: true, tilt: -4 },
  suspicious: { eye: ["slit", "slit"], brow: [6, -1], browF: [4, -3], mouth: "flat", look: 0.6 },
  sheepish: { eye: ["small", "small"], brow: [-5, 3], mouth: "wave", extra: "sweat", tilt: 4 },
};
/** flour-sack eye holes: [openness of the eyeball, pupil radius (u), hole scale] */
const SACK_EYE: Record<string, [number, number, number]> = {
  dot: [0.78, 4.6, 1], small: [0.62, 3.4, 0.95], big: [1, 5.4, 1.05], lid: [0.55, 4.6, 1], heavy: [0.42, 4.4, 1], slit: [0.24, 3.6, 1],
  stare: [1, 2.6, 1.08], shock: [1, 2.4, 1.2], huge: [1, 1.9, 1.28], glow: [0.7, 4.4, 1.08], glare: [0.55, 3.2, 1.05], spiral: [0.7, 3, 1],
  happy: [0.18, 0, 1], closed: [0.12, 0, 1], squeeze: [0.2, 0, 1], dash: [0.1, 0, 1], wink: [0.1, 0, 1],
};
/** an eye seen through a ragged hole cut in the sack: dark hole, pale eyeball, pupil, glint; closed kinds show a pale lid line */
const sackEye = (p: Pen, kind: EyeK, x: number, ey: number, u: number, side: number, look: number) => {
  const [op, pr, hs] = SACK_EYE[kind] ?? SACK_EYE.dot, rx = 11.8 * u * hs, ry = 9.8 * u * hs;
  const hole: P2[] = [];
  for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2, r = 1 + 0.06 * (i % 2 ? 1 : -1) + 0.03 * Math.sin(i * 2.7 + side); hole.push([x + Math.cos(a) * rx * r, ey + Math.sin(a) * ry * r]); }
  for (let i = 0; i < 20; i += 3) { const a = (i / 20) * Math.PI * 2; p.stroke([[x + Math.cos(a) * rx * 1.04, ey + Math.sin(a) * ry * 1.04], [x + Math.cos(a) * rx * 1.3, ey + Math.sin(a) * ry * 1.3 + 1.2 * u]], 1.2 * u, "#c9bb98"); }
  p.poly(hole, "#1c120d", 3 * u);
  if (op > 0.15) {
    const cy2 = ey + (1 - op) * 3 * u, sry = ry * 0.84 * op, wh = kind === "glow" ? "#ff9a6a" : kind === "glare" ? "#f4e28a" : "#f7f2e6";
    const sc = ellPts(x, cy2, rx * 0.82, sry);
    p.poly(sc, wh, 0);
    const px = x + look * 3.2 * u, py = cy2 + 0.4 * u;
    p.clip(sc, () => p.dot(px, py, Math.min(pr * u, sry * 0.95 + 1 * u), "#1a0f0a"));
    p.dot(px - 1.6 * u, py - 1.8 * u, 1.25 * u, "#ffffff");
    if (op < 0.9) p.stroke([[x - rx * 0.86, cy2 - sry * 0.55], [x + rx * 0.86, cy2 - sry * 0.55 - 0.4 * u]], 2.6 * u, "#1c120d");
  } else if (kind === "happy") p.arc(x, ey + 3.5 * u, 8 * u, 5.5 * u, 200, 340, 2.4 * u, "#efe5cc");
  else if (kind === "closed") p.arc(x, ey - 2.5 * u, 8 * u, 4.5 * u, 20, 160, 2.4 * u, "#efe5cc");
  else if (kind === "squeeze") p.stroke([[x + 6 * u * side, ey - 5 * u], [x - 6 * u * side, ey], [x + 6 * u * side, ey + 5 * u]], 2.4 * u, "#efe5cc");
  else p.stroke([[x - 8 * u, ey], [x + 8 * u, ey]], 2.4 * u, "#efe5cc");
};
/** mouth under the sack: only a soft crease or a dark dent in the cloth */
const sackMouth = (p: Pen, kind: MouthK, mx: number, my: number, u: number, s: number) => {
  const cr = "rgba(70,48,32,0.75)", dent = (rx: number, ry: number) => { p.ell(mx, my + 2 * u, rx * u, ry * u, "rgba(60,38,26,0.5)", 0); p.arc(mx, my + 2 * u, rx * u, ry * u, 0, 360, 1.6 * u, "rgba(60,38,26,0.8)"); };
  switch (kind) {
    case "grin": dent(8, 5.5); break;
    case "laugh": dent(11, 8); break;
    case "talk1": dent(6, 4); break;
    case "talk2": dent(5, 6.5); break;
    case "O": dent(7, 9); break;
    case "o": dent(4, 5); break;
    case "scream": dent(8, 11); break;
    case "roar": dent(11, 12); break;
    case "puff": case "tiny": dent(3, 3.4); break;
    case "spray": dent(6, 6); break;
    case "chew1": dent(5, 3); break;
    case "teeth": p.stroke([[mx - 9 * u, my + 2 * u], [mx - 5 * u, my - 1 * u], [mx - 1 * u, my + 3 * u], [mx + 3 * u, my - 1 * u], [mx + 7 * u, my + 3 * u], [mx + 10 * u, my]], 1.8 * u, cr); break;
    case "smile": p.arc(mx, my - 2 * u, 9 * u, 5 * u, 20, 160, 1.9 * u, cr); break;
    case "smileWide": p.arc(mx, my - 3 * u, 12 * u, 6.5 * u, 15, 165, 1.9 * u, cr); break;
    case "smirk": p.arc(mx + u * s, my - 2.5 * u, 8 * u, 4 * u, s > 0 ? 10 : 30, s > 0 ? 150 : 170, 1.9 * u, cr); break;
    case "smirkSide": p.stroke(curve([mx - 7 * u * s, my + u], [mx + 1 * u * s, my + 1.5 * u], [mx + 8 * u * s, my - 3.5 * u]), 1.9 * u, cr); break;
    case "frown": p.arc(mx, my + 4 * u, 8 * u, 4 * u, 200, 340, 1.9 * u, cr); break;
    case "wave": { const q: P2[] = []; for (let i = 0; i <= 12; i++) q.push([mx - 9 * u + i * 1.5 * u, my + 1.6 * u * Math.sin(i * 1.3)]); p.stroke(q, 1.8 * u, cr); break; }
    default: p.stroke([[mx - 6.5 * u, my], [mx + 6.5 * u, my - 0.8 * u]], 1.9 * u, cr);
  }
};
const ALIAS: Record<string, string> = { convinced: "nod", "convinced-nod": "nod", "doubtful-squint": "squint", "eyebrow-raise": "browRaise",
  "spit-take": "spitTake", "peaceful-dead": "dead", chewing: "chew", eyebrowRaise: "browRaise", doubtful: "squint" };
export const faceOf = (e?: string): FaceDef => FACES[e ?? "neutral"] ?? FACES[ALIAS[e ?? ""] ?? "neutral"] ?? FACES.neutral;

const halfLid = (k: EyeK): EyeK => (k === "dot" || k === "small" || k === "big" ? "lid" : k === "lid" || k === "heavy" ? "slit" : k === "shock" || k === "stare" ? "lid" : k);
const NOBLINK: EyeK[] = ["happy", "squeeze", "spiral", "closed", "glow", "wink"];
const eyeKind = (k: EyeK, lid: number): EyeK =>
  NOBLINK.includes(k) ? k : lid >= 1 ? "dash" : lid > 0 ? halfLid(k) : k;
/** teardrop (sweat): bulb centre (x, y), size sz u */
const drop = (p: Pen, x: number, y: number, u: number, sz = 1) => {
  const pts: P2[] = [[x, y - 11 * sz * u]];
  for (let i = 0; i <= 16; i++) { const a = rad(-30 + (240 * i) / 16); pts.push([x + 5.5 * sz * u * Math.cos(a), y + 6 * sz * u * Math.sin(a)]); }
  p.poly(pts, "#8fd3ff", 2.2 * u);
  p.stroke([[x - 2 * sz * u, y - 1 * sz * u], [x - 2.6 * sz * u, y + 2.4 * sz * u]], 1.8 * sz * u, "rgba(255,255,255,0.9)");
};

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
    case "huge": // terror: huge white eyes, tiny pupils
      p.ell(x, ey, 15.5 * u, 17 * u, WHITE, 3 * u);
      p.dot(x + look * 4 * u, ey + 1.5 * u, 2.3 * u);
      break;
    case "wink":
      p.stroke(curve([x - 9.5 * u, ey + 2 * u], [x, ey - 5 * u], [x + 9.5 * u, ey + 2 * u]), 4.8 * u);
      p.stroke([[x + side * 9 * u, ey + 1.5 * u], [x + side * 14 * u, ey - 2.5 * u]], 3 * u);
      break;
    case "glow": { // furious: red glowing eyes with a hot core and an angry lid slash
      const g = p.g, [px, py] = p.P(x, ey);
      const gr = g.createRadialGradient(px, py, 3 * u, px, py, 27 * u);
      gr.addColorStop(0, "rgba(255,80,30,0.9)"); gr.addColorStop(0.45, "rgba(255,50,20,0.35)"); gr.addColorStop(1, "rgba(255,40,20,0)");
      g.fillStyle = gr; g.beginPath(); g.arc(px, py, 27 * u, 0, Math.PI * 2); g.fill();
      p.ell(x, ey, 10.5 * u, 9 * u, "#ff2a12", 2.8 * u);
      p.ell(x + look * 2 * u, ey + 1 * u, 5.5 * u, 4.5 * u, "#ffe9a0", 0);
      p.poly([[x + side * 14 * u, ey - 14 * u], [x - side * 14 * u, ey - 14 * u], [x - side * 14 * u, ey + 1.5 * u], [x + side * 14 * u, ey - 6.5 * u]], skin, 0);
      p.stroke([[x - side * 12.5 * u, ey + 1 * u], [x + side * 12.5 * u, ey - 6 * u]], 4.2 * u);
      break;
    }
    case "glare": { // menace: pale yellow eyes, tiny pupils, a heavy lid slashing down toward the nose
      p.ell(x, ey + 1 * u, 9.5 * u, 7.5 * u, "#f4eccb", 2.6 * u);
      p.dot(lx - side * 1 * u, ey + 3 * u, 3 * u);
      p.poly([[x + side * 15 * u, ey - 12 * u], [x - side * 15 * u, ey - 12 * u], [x - side * 15 * u, ey + 2 * u], [x + side * 15 * u, ey - 6 * u]], skin, 0);
      p.stroke([[x - side * 12.5 * u, ey + 1.5 * u], [x + side * 12.5 * u, ey - 5.5 * u]], 4.2 * u);
      break;
    }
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
    case "scream": {
      const sp = ellPts(mx, my + 6 * u, 13 * u, 17 * u);
      p.poly(sp, MOUTH, 0);
      p.clip(sp, () => { p.ell(mx, my - 10 * u, 14 * u, 6.5 * u, WHITE, 1.4 * u); p.ell(mx + 2 * u, my + 20 * u, 9 * u, 6.5 * u, TONGUE, 0); });
      p.poly(sp, null, 3.4 * u);
      break;
    }
    case "roar": { // wide open roar: dark cavity, a row of big square teeth top and bottom, two fangs, a tongue
      const cav = ellPts(mx, my + 7 * u, 21 * u, 16 * u, 0, 360, 0, 40);
      p.poly(cav, MOUTH, 0);
      p.clip(cav, () => {
        p.ell(mx + 2 * u, my + 22 * u, 13 * u, 8 * u, TONGUE, 1.6 * u);
        for (let i = -3; i <= 3; i++) { // upper teeth, the outer pair longer (fangs)
          const x = mx + i * 5.6 * u, l = Math.abs(i) === 2 ? 11 : 7.5;
          p.poly([[x - 2.9 * u, my - 12 * u], [x + 2.9 * u, my - 12 * u], [x + 2.4 * u, my - 12 * u + l * u], [x, my - 12 * u + (l + 2) * u], [x - 2.4 * u, my - 12 * u + l * u]], WHITE, 1.2 * u);
        }
        for (let i = -2; i <= 2; i++) { // lower teeth
          const x = mx + i * 6.4 * u;
          p.poly([[x - 3 * u, my + 26 * u], [x + 3 * u, my + 26 * u], [x + 2.4 * u, my + 18.5 * u], [x - 2.4 * u, my + 18.5 * u]], WHITE, 1.2 * u);
        }
      });
      p.poly(cav, null, 3.6 * u);
      break;
    }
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
    case "curl": {
      // huge waxed moustache: fat bar under the nose, each tip rolled up into a spiral curl
      for (const k of [-1, 1]) {
        const bar: P2[] = [];
        for (let i = 0; i <= 12; i++) { const t = i / 12; bar.push([mx + k * (1 + 22 * t) * u, cy + (12 + 3 * Math.sin(Math.PI * t) - 2 * t) * u]); }
        const cc: P2 = [mx + k * 29 * u, cy + 4 * u], sp: P2[] = [];
        for (let i = 0; i <= 22; i++) { const t = i / 22, a = rad(135 - 330 * t), r = (9.5 - 6.5 * t) * u; sp.push([cc[0] + k * r * Math.cos(a), cc[1] + r * Math.sin(a)]); }
        const all = [...bar, ...sp];
        for (let i = 0; i < all.length - 1; i++) { const w = (11 - 8.5 * (i / all.length)) * u; p.stroke([all[i], all[i + 1]], w + 4.4 * u); }
        for (let i = 0; i < all.length - 1; i++) { const w = (11 - 8.5 * (i / all.length)) * u; p.stroke([all[i], all[i + 1]], w, col); }
        p.stroke(bar.slice(2, 10).map(([x, y]) => [x, y - 2.4 * u] as P2), 1.6 * u, mix(col, "#ffffff", 0.35));
      }
      break;
    }
  }
  void s;
};

export type FaceOpts = { expr: string; facing: number; look: number; lid: number; brim: boolean; open: number; chew: number; tint: string; bandage?: boolean };
/** front / 3-4 face. u = 1 % of the head path width W. Eyes 26u apart, brows 20u up, mouth 20u down, slid to the facing side */
const face = (p: Pen, o: Outfit, cx: number, cy: number, W: number, fo: FaceOpts) => {
  const u = W / 100, F = faceOf(fo.expr), facing = fo.facing, s = facing || 1, fx = cx + 8 * u * facing;
  const ex = (F.eye[0] === "huge" ? 17 : F.eye[0] === "glow" ? 14 : F.eye[0] === "shock" ? 12.5 : 13) * u, ey = cy;
  if (o.freckles) for (const side of [-1, 1]) for (let i = 0; i < 4; i++) p.dot(fx + side * (20 + (i % 2) * 5 + i * 1.5) * u, cy + (9 + (i > 1 ? 4 : 0)) * u, 1.3 * u, "#d58a5a");
  if (F.extra === "blush") for (const side of [-1, 1]) {
    p.ell(fx + side * 25 * u, cy + 13 * u, 8.5 * u, 4.8 * u, "rgba(255,120,140,0.55)", 0);
    for (let i = -1; i <= 1; i++) p.stroke([[fx + side * 25 * u + i * 4 * u + 1.2 * u, cy + 10.5 * u], [fx + side * 25 * u + i * 4 * u - 1.2 * u, cy + 15 * u]], 1.1 * u, "#e0607a");
  }
  if (o.flush) for (const side of [-1, 1]) p.ell(fx + side * 26 * u, cy + 11 * u, 13 * u, 8.5 * u, "rgba(214,48,40,0.38)", 0);
  const look = clamp(fo.look + (F.look ?? 0) * s, -1.2, 1.2);
  const sun = o.glasses === "sun" || o.glasses === "wrap";
  for (const side of [-1, 1]) {
    const x = fx + side * ex, front = facing ? side === facing : side > 0;
    const kind = eyeKind(F.eye[front ? 1 : 0], fo.lid);
    if (o.sack) sackEye(p, kind, x, ey, u, side, look);
    else if (!sun) eye(p, kind, x, ey, u, side, look, fo.tint);
    const [dI, dO] = front && F.browF ? F.browF : F.brow, q = front && o.quirk ? -o.quirk : 0;
    const by = ey - (fo.brim ? 18 : 21) * u - (sun ? 3 * u : 0);
    if (kind === "shock") p.arc(x, by - 6 * u, 9.5 * u, 3.5 * u, 200, 340, 4.6 * u);
    else if (kind === "huge") p.arc(x, by - 12 * u, 11 * u, 5 * u, 200, 340, 4.8 * u);
    else if (kind === "glow") taper(p, [x - side * 13 * u, by + (dI + q) * u], [x + side * 11 * u, by + (dO + q) * u], 8.5 * u, 4 * u);
    else if (o.heavyBrow) taper(p, [x - side * 12 * u, by + (dI + q) * u], [x + side * 12 * u, by + (dO + q) * u], 9.5 * u, 5 * u, o.heavyBrow);
    else taper(p, [x - side * 9 * u, by + (dI + q) * u], [x + side * 9 * u, by + (dO + q) * u], 6 * u, 3 * u);
    if (o.bags && !sun) { p.arc(x, ey + 14.5 * u, 9 * u, 3.6 * u, 20, 160, 2 * u, mix(fo.tint, "#6a3a3a", 0.5)); p.arc(x, ey + 18 * u, 6 * u, 2.2 * u, 30, 150, 1.4 * u, mix(fo.tint, "#6a3a3a", 0.3)); }
  }
  const mx = cx + 9 * u * facing, my = cy + 21 * u;
  let mk: MouthK = F.mouth;
  if (mk === "chew0" && fo.chew) mk = "chew1";
  if (fo.open > 0 && F.mouth !== "spray" && F.mouth !== "puff" && F.mouth !== "roar") mk = fo.open === 1 ? (F.happy ? "grin" : "talk1") : "talk2";
  if (F.extra === "cheeks") for (const side of [-1, 1]) p.arc(fx + side * 24 * u, cy + 15 * u, 6 * u, 6 * u, side > 0 ? -60 : 120, side > 0 ? 60 : 240, 2.4 * u);
  if (o.goatee) { // chin tuft under the lip (drawn before the mouth so an open mouth stays on top)
    const gc = o.goatee, gx = mx, top = my - 2 * u;
    const gp: P2[] = [[gx - 12 * u, top], [gx - 15 * u, top + 12 * u], [gx - 9 * u, top + 22 * u], [gx, top + 26 * u], [gx + 9 * u, top + 22 * u], [gx + 15 * u, top + 12 * u], [gx + 12 * u, top]];
    p.shadedFill(gp, gc, mul(gc, SH_FELT), DEF_LIGHT, 20 * u, 0.3);
    p.poly(gp, null, 2.8 * u);
    p.stroke([[gx - 6 * u, top + 12 * u], [gx - 5 * u, top + 20 * u]], 1.1 * u, mix(gc, "#ffffff", 0.3));
    p.stroke([[gx + 4 * u, top + 12 * u], [gx + 5 * u, top + 20 * u]], 1.1 * u, mix(gc, "#ffffff", 0.3));
  }
  if (o.stubble) for (let i = 0; i < 16; i++) p.dot(mx - 17 * u + (i % 8) * 4.8 * u + (i > 7 ? 2.4 * u : 0), my + (7 + (i > 7 ? 4.5 : 0)) * u + 1.6 * u * Math.sin(i * 2.1), 0.95 * u, mix(fo.tint, INK, 0.45));
  if (o.beard && mk !== "roar") p.ell(mx, my - 0.5 * u, 11 * u, 6 * u, fo.tint, 0); // trimmed clear patch round the lips
  if (o.lipstick && (mk === "smile" || mk === "smirk" || mk === "smileWide")) p.arc(mx, my - 3 * u, 7 * u, 4.5 * u, 25, 155, 4.6 * u, "#c2383f");
  else if (o.sack) sackMouth(p, mk, mx, my, u, s);
  else mouth(p, mk, mx, my, u, s);
  if (o.gap &&(mk === "grin" || mk === "laugh")) {
    const ty = mk === "grin" ? my - u : my;
    p.poly(rrect(mx - 2.2 * u, ty - 0.2 * u, mx + 2.2 * u, ty + 3.4 * u, 0.6 * u), MOUTH, 0);
  }
  if (fo.bandage) { // sticking plaster on the nose, crossed
    const nx = fx + 2 * u * facing, ny = cy + 9 * u;
    for (const a of [-28, 28]) {
      const pl = rotPts(rrect(nx - 13 * u, ny - 4.2 * u, nx + 13 * u, ny + 4.2 * u, 2 * u), rad(a), nx, ny);
      p.poly(pl, "#f2c493", 1.8 * u);
      for (const d of [-7, 7]) { const [qx, qy] = rotPts([[nx + d * u, ny]], rad(a), nx, ny)[0]; p.dot(qx, qy, 0.9 * u, "#b98250"); }
    }
    p.poly(rrect(nx - 4 * u, ny - 3.4 * u, nx + 4 * u, ny + 3.4 * u, 1 * u), "#fbe6cc", 1.2 * u);
  }
  if (o.goatee) for (const k of [-1, 1]) taper(p, [mx + k * 1.5 * u, my - 6 * u], [mx + k * 16 * u, my - 3.5 * u], 4 * u, 1.6 * u, o.goatee);
  if (o.moustache) moustache(p, o.moustache, o.mCol ?? "#3a2a22", mx - 0.5 * u * facing, cy, u, s);
  if (o.glasses === "wrap") { // wraparound sports shades: one dark curved lens band, ear arms, a glint
    const gx0 = fx - ex - 14 * u, gx1 = fx + ex + 14 * u, gy = ey - 1 * u;
    const lens: P2[] = [[gx0, gy - 6 * u], [fx - 4 * u, gy - 9 * u], [fx, gy - 6.5 * u], [fx + 4 * u, gy - 9 * u], [gx1, gy - 6 * u], [gx1 - 3 * u, gy + 6 * u], [fx + ex + 2 * u, gy + 11 * u],
      [fx + 6 * u, gy + 8 * u], [fx, gy + 4 * u], [fx - 6 * u, gy + 8 * u], [fx - ex - 2 * u, gy + 11 * u], [gx0 + 3 * u, gy + 6 * u]];
    for (const k of [-1, 1]) p.stroke([[fx + k * (ex + 12 * u), gy - 3 * u], [fx + k * (ex + 27 * u), gy - 1 * u]], 2.4 * u);
    p.poly(lens, "#1b1c22", 2.6 * u);
    p.stroke([[fx - ex + 2 * u, gy - 4 * u], [fx - ex + 9 * u, gy - 6 * u]], 2 * u, "rgba(255,255,255,0.6)");
    p.stroke([[fx + 6 * u, gy - 4 * u], [fx + 11 * u, gy - 6 * u]], 2 * u, "rgba(255,255,255,0.45)");
  }
  if (o.glasses === "rect") for (const side of [-1, 1]) { // thick rectangular frames, pale lenses
    const x = fx + side * ex;
    p.poly(rrect(x - 12.5 * u, ey - 9.5 * u, x + 12.5 * u, ey + 9 * u, 4 * u), "rgba(200,225,240,0.28)", 3.2 * u);
    p.stroke([[x - 8 * u, ey - 5 * u], [x - 3 * u, ey - 7 * u]], 1.6 * u, "rgba(255,255,255,0.7)");
    if (side < 0) p.stroke([[x + 12.5 * u, ey - 3 * u], [x + 2 * ex - 12.5 * u, ey - 3 * u]], 2.6 * u);
    p.stroke([[x + side * 12.5 * u, ey - 4 * u], [x + side * 22 * u, ey - 2 * u]], 2.2 * u);
  }
  if (o.glasses === "monocle") {
    const x = fx + s * ex;
    p.ell(x, ey, 13 * u, 13 * u, "rgba(220,240,255,0.22)", 4.6 * u);
    p.arc(x, ey, 13 * u, 13 * u, 0, 360, 2.2 * u, GOLD);
    p.arc(x - 4 * u, ey - 4 * u, 7 * u, 7 * u, 200, 250, 2 * u, "rgba(255,255,255,0.85)");
    p.stroke(curve([x + s * 9 * u, ey + 10 * u], [x + s * 22 * u, ey + 40 * u], [x + s * 12 * u, ey + 72 * u]), 1.6 * u, GOLD);
  }
  if (o.glasses === "round") for (const side of [-1, 1]) {
    const x = fx + side * ex;
    p.ell(x, ey, 10.5 * u, 10 * u, null, 2.4 * u);
    if (side < 0) p.stroke([[x + 10.5 * u, ey - u], [x + 2 * ex - 10.5 * u, ey - u]], 2.2 * u);
  }
  if (o.glasses === "sun") {
    p.stroke([[fx - ex + 10 * u, ey - 2 * u], [fx + ex - 10 * u, ey - 2 * u]], 2.6 * u);
    for (const side of [-1, 1]) {
      const x = fx + side * ex;
      p.ell(x, ey, 11 * u, 10 * u, "#1d1a22", 2.4 * u);
      p.stroke([[x - 5 * u, ey - 4 * u], [x - 1 * u, ey - 7 * u]], 2.2 * u, "rgba(255,255,255,0.55)");
    }
  }
  // extras
  if (F.extra === "sweat") drop(p, cx + 44 * u * s, cy - 22 * u, u, 1.25);
  if (F.extra === "sweat3") { drop(p, cx + 46 * u * s, cy - 26 * u, u, 1.35); drop(p, cx - 48 * u * s, cy - 8 * u, u, 1.05); drop(p, cx + 52 * u * s, cy + 8 * u, u, 0.85); }
  if (F.extra === "vein" || F.extra === "fury") { // cross-popping vein mark
    const vx = cx + 34 * u * s, vy = cy - 40 * u;
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) p.arc(vx + a * 6 * u, vy + b * 6 * u, 4.5 * u, 4.5 * u, a > 0 ? (b > 0 ? 180 : 90) : (b > 0 ? 270 : 0), a > 0 ? (b > 0 ? 270 : 180) : (b > 0 ? 360 : 90), 3.2 * u, "#d8262a");
  }
  if (F.extra === "fury") for (const side of [-1, 1]) {
    const x = cx + side * 56 * u, y = cy - 50 * u;
    p.stroke(curve([x, y], [x + side * 7 * u, y - 10 * u], [x, y - 20 * u]), 4 * u, "#f4f4f4");
    p.stroke(curve([x + side * 10 * u, y + 6 * u], [x + side * 17 * u, y - 4 * u], [x + side * 10 * u, y - 14 * u]), 3 * u, "#f4f4f4");
  }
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

// ---------------- 2002 desert camouflage (US DCU, "coffee stain"): tan base, chocolate-brown + khaki-green blotches ----------------
export const DCU = { sand: "#d8c694", brown: "#6a4528", khaki: "#97965f", dark: "#4a3320" };
const blotch = (cx: number, cy: number, rx: number, ry: number, rot: number, ph: number): P2[] => {
  const pts: P2[] = [];
  for (let i = 0; i < 14; i++) {
    const t = (i / 14) * Math.PI * 2, r = 1 + 0.28 * Math.sin(3 * t + ph) + 0.16 * Math.sin(5 * t + 2 * ph);
    const x = rx * r * Math.cos(t), y = ry * r * Math.sin(t);
    pts.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]);
  }
  return pts;
};
/** DCU camo over the rectangle (call inside a clip). k scales the blotch size (1 = body size, ~0.55 on a helmet). */
export const dcuIn = (p: Pen, x0: number, y0: number, x1: number, y1: number, u: number, seed = 1, k = 1) => {
  p.poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], DCU.sand, 0);
  const cell = 15 * u * k, nx = Math.ceil((x1 - x0) / cell) + 1, ny = Math.ceil((y1 - y0) / cell) + 1;
  for (const [col, pass] of [[DCU.khaki, 0], [DCU.brown, 1]] as const) {
    for (let iy = -1; iy < ny; iy++) for (let ix = -1; ix < nx; ix++) {
      const h = seed * 17 + iy * 53 + ix * 11 + pass * 101;
      if (rnd(h, 1) < (pass ? 0.5 : 0.62)) continue;
      const cx = x0 + (ix + 0.5 + 0.9 * (rnd(h, 2) - 0.5) + pass * 0.45) * cell, cy = y0 + (iy + 0.5 + 0.9 * (rnd(h, 3) - 0.5) + pass * 0.3) * cell;
      const rx = (4.5 + 5.5 * rnd(h, 4)) * u * k, ry = (3 + 3.6 * rnd(h, 5)) * u * k, rot = rnd(h, 6) * Math.PI;
      p.poly(blotch(cx, cy, rx, ry, rot, rnd(h, 7) * 6), col, 0);
      if (rnd(h, 8) < 0.55) p.poly(blotch(cx + (rnd(h, 9) - 0.5) * 9 * u * k, cy + (rnd(h, 10) - 0.4) * 7 * u * k, rx * 0.55, ry * 0.8, rot + 1, rnd(h, 11) * 6), col, 0);
    }
  }
  for (let i = 0; i < Math.round(((x1 - x0) * (y1 - y0)) / (150 * u * u * k * k)); i++) // small dark "chips"
    p.poly(blotch(x0 + rnd(seed + i, 21) * (x1 - x0), y0 + rnd(seed + i, 22) * (y1 - y0), 1.7 * u * k, 1.1 * u * k, rnd(seed + i, 23) * 3, 1), DCU.dark, 0);
};
/** polyline resampled to an even step */
const resample = (pts: P2[], step: number): P2[] => {
  const out: P2[] = [pts[0]];
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    let [ax, ay] = pts[i - 1];
    const [bx, by] = pts[i];
    let d = Math.hypot(bx - ax, by - ay);
    while (d > 1e-6 && acc + d >= step) { const t = (step - acc) / d; ax += (bx - ax) * t; ay += (by - ay) * t; out.push([ax, ay]); d = Math.hypot(bx - ax, by - ay); acc = 0; }
    acc += d;
  }
  out.push(pts[pts.length - 1]);
  return out;
};
/** outlined limb tube painted in DCU: tan tube with brown / khaki blotches running along it */
const camoTube = (p: Pen, pts: P2[], w: number, rim: number, seed: number, u: number) => {
  p.stroke(pts, w + 2 * rim, INK);
  p.stroke(pts, w, DCU.sand);
  const r = resample(pts, 1.4 * u);
  let i = 0, n = 0;
  while (i < r.length - 1) {
    const len = 2 + Math.floor(4.5 * rnd(seed, n * 5 + 1)), pick = rnd(seed, n * 5 + 2);
    const wc = w * (0.55 + 0.45 * rnd(seed, n * 5 + 3)), off = ((w - wc) / 2) * (2 * rnd(seed, n * 5 + 4) - 1);
    if (pick > 0.34) {
      const seg = r.slice(i, Math.min(r.length, i + len + 1)).map(([x, y], j, a): P2 => {
        const b = a[Math.min(a.length - 1, j + 1)], c = a[Math.max(0, j - 1)], dx = b[0] - c[0], dy = b[1] - c[1], l = Math.hypot(dx, dy) || 1;
        return [x - (dy / l) * off, y + (dx / l) * off];
      });
      if (seg.length > 1) p.stroke(seg, wc, pick > 0.7 ? DCU.khaki : DCU.brown);
    }
    i += len; n++;
  }
};

// ---------------- hats + hair ----------------
const hairOn =(p: Pen, o: Outfit, hp: P2[], H: Blob, cx: number, hc: number, light: number, facing: number) => {
  if (!o.hair || !o.hairCol) return;
  const HH = 2 * H.b, u = (2 * H.a) / 100, crown = hc - H.b, col = o.hairCol, ow = 4.2 * u;
  const cutY = crown + (o.hair === "crop" ? 0.24 : o.hair === "wave" ? 0.36 : o.hair === "mane" ? 0.3 : 0.3) * HH;
  const s = facing || 1;
  const n = hp.length, keep = (x: number, y: number) => y < cutY + (o.hair === "part" || o.hair === "fringe" ? -(x - cx) * 0.06 * s : 0);
  const startIdx = Math.max(0, hp.findIndex(([x, y], i) => keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
  const arc = [...hp.slice(startIdx), ...hp.slice(0, startIdx)].filter(([x, y]) => keep(x, y))
    .map(([x, y]) => [cx + (x - cx) * 1.035, hc + (y - hc) * 1.04] as P2);
  if (arc.length < 3) return;
  const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
  if (o.hair === "fringe" || o.hair === "wave") for (let i = 1; i < 7; i++) arc.push([x0 + ((x1 - x0) * i) / 7, y0 + ((y1 - y0) * i) / 7 + (i % 2 ? 5 * u : 0)]);
  if (o.hair === "mane") for (let i = 1; i < 12; i++) arc.push([x0 + ((x1 - x0) * i) / 12, y0 + ((y1 - y0) * i) / 12 + (i % 2 ? 15 * u : -2 * u) + 4 * u * Math.sin(i * 2.3)]);
  p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
  p.poly(arc, null, ow);
  if (o.hair === "mane") for (let i = 0; i < 6; i++) p.stroke(curve([cx - 40 * u + i * 16 * u, crown + 0.05 * HH], [cx - 42 * u + i * 16 * u, crown + 0.15 * HH], [cx - 36 * u + i * 16 * u, cutY - 3 * u]), 1.5 * u, mix(col, "#ffd9a0", 0.35));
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

/** BART: a flour sack pulled over the whole head: gathered + roped at the neck, seamed, creased, faint mill stamp (eye holes are cut in face()) */
const sackOn = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, light: number, facing: number) => {
  const HH = 2 * H.b, u = (2 * H.a) / 100, sc = o.sackCol ?? "#e9dfc6", s = facing || 1, chin = hc + H.b;
  const dk = mix(sc, "#6a5a40", 0.5), ow = 4.2 * u, rope = "#a88a50";
  // ruffle of spare cloth hanging below the cinch
  const ruf: P2[] = [[cx - 0.66 * H.a, chin - 10 * u]];
  for (let i = 0; i <= 10; i++) ruf.push([cx - 0.74 * H.a + 1.48 * H.a * (i / 10), chin + 7 * u + (i % 2 ? 6 : 0) * u + 3 * u * Math.sin(i * 1.7)]);
  ruf.push([cx + 0.66 * H.a, chin - 10 * u]);
  p.shadedFill(ruf, sc, mul(sc, [0.7, 0.68, 0.8]), light, H.a, 0.3);
  p.clip(ruf, () => { for (let i = -5; i <= 5; i++) p.stroke([[cx + i * 0.13 * H.a, chin - 8 * u], [cx + i * 0.15 * H.a, chin + 16 * u]], 1.3 * u, dk); });
  p.poly(ruf, null, ow * 0.75);
  // the sack itself, a touch bigger than the head, a little slumped
  const big = blobPts(cx, hc + 0.035 * HH, { ...H, a: H.a * 1.1, b: H.b * 1.1, nTop: 1.95, nBot: 2.4, egg: 0, noise: 0.032, seed: H.seed + 9 });
  p.shadedFill(big, sc, mul(sc, [0.78, 0.76, 0.86]), light, H.a, 0.42, 0.62, 1.2);
  p.clip(big, () => {
    patternIn(p, "weave", dk, undefined, cx - 1.3 * H.a, hc - 1.3 * H.b, cx + 1.3 * H.a, hc + 1.3 * H.b, u);
    // vertical side seam with running stitches
    const seam = curve([cx - s * 0.72 * H.a, hc - 1.05 * H.b], [cx - s * 0.84 * H.a, hc], [cx - s * 0.66 * H.a, hc + 1.1 * H.b]);
    p.stroke(seam, 1.6 * u, dk);
    for (let i = 0; i < seam.length - 1; i += 2) p.stroke([seam[i], [(seam[i][0] + seam[i + 1][0]) / 2 + 3 * u, (seam[i][1] + seam[i + 1][1]) / 2]], 1.6 * u, mix(sc, "#ffffff", 0.5));
    // soft folds running up from the cinch
    for (let i = -3; i <= 3; i++) p.stroke(curve([cx + i * 0.26 * H.a, chin - 12 * u], [cx + i * 0.32 * H.a, hc + 0.45 * H.b], [cx + i * 0.4 * H.a, hc + 0.1 * H.b]), 1.5 * u, mix(sc, "#8a7a5a", 0.42));
    // faded mill stamp low on the back-side cheek
    const sx = cx - s * 0.74 * H.a, sy = hc + 0.34 * H.b;
    p.g.globalAlpha = 0.55;
    p.poly(ellPts(sx, sy, 11 * u, 11 * u), null, 1.8 * u, "#5a6ea8");
    p.poly(ellPts(sx, sy, 8.4 * u, 8.4 * u), null, 0.9 * u, "#5a6ea8");
    textIn(p, [o.sackStamp ?? "XXX"], sx, sy - 1 * u, 17 * u, 8 * u, "#5a6ea8");
    p.g.globalAlpha = 1;
  });
  p.inkRing(big, ow, thickAngle(light), 0.5);
  // cinch rope round the neck: knot at the facing side, two frayed tails
  const rp = curve([cx - 0.8 * H.a, chin - 12 * u], [cx, chin - 4 * u], [cx + 0.8 * H.a, chin - 12 * u]);
  p.band(rp, rope, 5.4 * u, 1.5 * u, "round");
  for (let i = 1; i < rp.length - 1; i += 2) p.stroke([[rp[i][0] - 1.5 * u, rp[i][1] - 3 * u], [rp[i][0] + 1.5 * u, rp[i][1] + 3 * u]], 1.1 * u, mix(rope, INK, 0.5));
  const kx = cx + s * 0.22 * H.a, ky = chin - 4 * u;
  for (const [dx, dy] of [[-8, 20], [9, 17]] as const) p.tube([[kx, ky], [kx + dx * u, ky + dy * u]], 3 * u, rope, 1.3 * u);
  p.ell(kx, ky, 6.5 * u, 5.5 * u, rope, 2 * u);
  p.arc(kx - 1.5 * u, ky - 1.5 * u, 3 * u, 2.4 * u, 190, 300, 1.2 * u, "rgba(255,244,210,0.8)");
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
    case "top": { // tall silk top hat
      const yb = crown + 0.3 * HH, ht = 0.78 * HH, wb = 38 * u, wt = 40 * u;
      brimEll(yb + 1 * u, 60 * u, 0.07 * HH, shade(col, 0.85), 3 * u * s);
      const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
      p.shadedFill(body, col, sh, light, 45 * u, 0.4);
      p.clip(body, () => p.band(R([[cx - 60 * u, yb - 0.1 * HH], [cx + 60 * u, yb - 0.1 * HH]]), o.hatBand ?? shade(col, 0.55), 0.13 * HH, 0));
      p.poly(body, null, ow);
      const [tx, ty] = R([[cx, yb - ht]])[0];
      p.ell(tx, ty, wt, 0.05 * HH, mix(col, "#ffffff", 0.12), ow, 0, 360, deg);
      const [hx, hy] = R([[cx - 22 * u * s, yb - 0.5 * HH]])[0];
      p.stroke([[hx, hy - 0.15 * HH], [hx, hy + 0.12 * HH]], 3 * u, "rgba(255,255,255,0.35)");
      break;
    }
    case "slouch": { // wide floppy black slouch hat
      const yb = crown + 0.32 * HH;
      brimEll(yb + 3 * u, 70 * u, 0.1 * HH, shade(col, 0.92), 3 * u * s);
      const [b1x, b1y] = R([[cx - 63 * u, yb + 0.05 * HH]])[0], [b2x, b2y] = R([[cx + 63 * u, yb + 0.06 * HH]])[0];
      p.ell(b1x, b1y, 14 * u, 0.06 * HH, shade(col, 0.92), 0, 0, 360, deg - 20);
      p.ell(b2x, b2y, 14 * u, 0.06 * HH, shade(col, 0.92), 0, 0, 360, deg + 20);
      const body = R(dome(yb, 44 * u, 0.4 * HH, 0.9));
      p.shadedFill(body, col, sh, light, 45 * u, 0.4);
      p.clip(body, () => p.band(R([[cx - 50 * u, yb - 0.07 * HH], [cx + 50 * u, yb - 0.07 * HH]]), o.hatBand ?? shade(col, 1.4), 0.1 * HH, 0));
      p.poly(body, null, ow);
      p.stroke(R([[cx + 4 * u, yb - 0.38 * HH], [cx - 2 * u, yb - 0.22 * HH]]), 2 * u);
      break;
    }
    case "pith": { // pith helmet
      const yb = crown + 0.32 * HH;
      brimEll(yb + 2 * u, 64 * u, 0.09 * HH, shade(col, 0.88), 2 * u * s);
      const body = R(dome(yb, 50 * u, 0.58 * HH, 0.55));
      p.shadedFill(body, col, sh, light, 50 * u, 0.4);
      p.clip(body, () => p.band(R([[cx - 60 * u, yb - 0.06 * HH], [cx + 60 * u, yb - 0.06 * HH]]), o.hatBand ?? shade(col, 0.6), 0.08 * HH, 0));
      p.poly(body, null, ow);
      for (const k of [-0.5, 0, 0.5]) p.stroke(R([[cx + k * 46 * u, yb - 0.1 * HH], [cx + k * 22 * u, yb - 0.52 * HH]]), 1.4 * u, shade(col, 0.7));
      const [tx, ty] = R([[cx, yb - 0.58 * HH]])[0];
      p.ell(tx, ty, 7 * u, 4 * u, shade(col, 0.8), 2 * u, 0, 360, deg);
      break;
    }
    case "bonnet": { // Edwardian bonnet with a ribbon bow under the chin and a little flower
      const yb = crown + 0.36 * HH;
      for (const k of [-1, 1]) p.band(R([[cx + k * 56 * u, yb], [cx + k * 44 * u, hc + 0.8 * H.b], [cx + k * 8 * u, hc + 1.02 * H.b]]), o.hatBand ?? "#c0353a", 5 * u, 1.4 * u, "round");
      const [kx, ky] = R([[cx, hc + 1.04 * H.b]])[0];
      for (const k of [-1, 1]) p.ell(kx + k * 9 * u, ky, 9 * u, 5 * u, o.hatBand ?? "#c0353a", 1.8 * u, 0, 360, deg + k * 20);
      const body = R(dome(yb, 62 * u, 0.5 * HH, 0.8));
      p.shadedFill(body, col, sh, light, 60 * u, 0.4);
      p.clip(body, () => {
        p.band(R([[cx - 70 * u, yb - 0.02 * HH], [cx + 70 * u, yb - 0.02 * HH]]), mix(col, "#ffffff", 0.35), 0.07 * HH, 0);
        p.band(R([[cx - 70 * u, yb - 0.2 * HH], [cx + 70 * u, yb - 0.2 * HH]]), o.hatBand ?? "#c0353a", 0.06 * HH, 0);
      });
      p.poly(body, null, ow);
      const [fx, fy] = R([[cx + 34 * u * s, yb - 0.26 * HH]])[0];
      for (let i = 0; i < 5; i++) { const a = rad(i * 72); p.ell(fx + Math.cos(a) * 5 * u, fy + Math.sin(a) * 5 * u, 4.5 * u, 4.5 * u, "#f4a0b8", 1.2 * u); }
      p.dot(fx, fy, 3 * u, GOLD);
      break;
    }
    case "wideBrim": { // stage driver's wide-brim felt: broad brim with turned-up sides, creased crown, buckled band, sweat stain, stitched edge
      const yb = crown + 0.15 * HH;
      brimEll(yb + 5 * u, 86 * u, 0.115 * HH, shade(col, 0.88), 2 * u * s);
      for (const k of [-1, 1]) { const [bx, by] = R([[cx + k * 80 * u, yb - 0.005 * HH]])[0]; p.ell(bx, by, 14 * u, 0.065 * HH, shade(col, 0.82), ow * 0.8, 0, 360, deg + k * 24); }
      const [sx, sy] = R([[cx, yb + 5 * u]])[0];
      p.ell(sx, sy, 76 * u, 0.088 * HH, null, 1.3 * u, 0, 360, deg);
      const body = R(dome(yb, 45 * u, 0.5 * HH, 0.85));
      p.shadedFill(body, col, sh, light, 48 * u, 0.4);
      p.clip(body, () => {
        p.band(R([[cx - 60 * u, yb - 0.07 * HH], [cx + 60 * u, yb - 0.07 * HH]]), o.hatBand ?? shade(col, 0.5), 0.085 * HH, 0);
        p.ell(cx - 20 * u, yb - 0.26 * HH, 18 * u, 0.1 * HH, mix(col, "#2a1a10", 0.25), 0);
      });
      p.poly(body, null, ow);
      p.stroke(R(curve([cx - 26 * u, yb - 0.45 * HH], [cx, yb - 0.4 * HH], [cx + 26 * u, yb - 0.45 * HH])), 2.2 * u, shade(col, 0.55));
      p.stroke(R([[cx, yb - 0.47 * HH], [cx, yb - 0.33 * HH]]), 2 * u, shade(col, 0.55));
      const [bx2, by2] = R([[cx + 6 * u * s, yb - 0.07 * HH]])[0];
      p.poly(rrect(bx2 - 7 * u, by2 - 6 * u, bx2 + 7 * u, by2 + 6 * u, 1.5 * u), "#d8b04a", 1.6 * u);
      p.poly(rrect(bx2 - 3 * u, by2 - 3 * u, bx2 + 3 * u, by2 + 3 * u, 1 * u), null, 1.1 * u);
      break;
    }
    case "lady": { // 1880s lady's hat: small tilted straw-and-felt with a ribbon, a flower cluster and a tall curling feather
      const yb = crown + 0.26 * HH;
      const [fx0, fy0] = R([[cx - 30 * u * s, yb - 0.1 * HH]])[0];
      const fe = curve([fx0, fy0], [fx0 - s * 34 * u, fy0 - 0.26 * HH], [fx0 - s * 6 * u, fy0 - 0.4 * HH], 14);
      p.stroke(fe, 9 * u, INK); p.stroke(fe, 5.6 * u, o.plume?.[0] ?? "#d8a0b8");
      p.stroke(fe.slice(1, 13), 1.4 * u, o.plume?.[1] ?? "#f6e2ea");
      for (let i = 2; i < 13; i += 2) { const [qx, qy] = fe[i]; p.stroke([[qx, qy], [qx + s * 8 * u, qy - 3 * u]], 1.2 * u, shade(o.plume?.[0] ?? "#d8a0b8", 0.7)); }
      brimEll(yb + 2 * u, 54 * u, 0.075 * HH, shade(col, 0.88), 5 * u * s);
      const body = R(dome(yb, 37 * u, 0.3 * HH, 0.8));
      p.shadedFill(body, col, sh, light, 40 * u, 0.4);
      p.clip(body, () => p.band(R([[cx - 50 * u, yb - 0.065 * HH], [cx + 50 * u, yb - 0.065 * HH]]), o.hatBand ?? "#d8a0b8", 0.075 * HH, 0));
      p.poly(body, null, ow);
      const [rx, ry] = R([[cx + 30 * u * s, yb - 0.08 * HH]])[0];
      for (const k of [-1, 1]) p.ell(rx + k * 9 * u, ry + 2 * u, 9 * u, 5 * u, o.hatBand ?? "#d8a0b8", 1.8 * u, 0, 360, deg + k * 24);
      p.dot(rx, ry, 4.5 * u, "#e8c45a");
      for (let i = 0; i < 4; i++) { const a = rad(i * 90 + 20); p.ell(rx - s * 14 * u + Math.cos(a) * 5 * u, ry - 6 * u + Math.sin(a) * 5 * u, 4.2 * u, 4.2 * u, "#f2f0e8", 1.1 * u); }
      p.dot(rx - s * 14 * u, ry - 6 * u, 2.4 * u, "#e8c45a");
      break;
    }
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
    case "m1": { // US M1 steel helmet: deep dome, rolled rim, loose chin straps; optional white band with text
      const yb = crown + 0.42 * HH, wb = 56 * u, top = yb - 0.08 * HH;
      for (const k of [-1, 1]) p.stroke(R([[cx + k * (wb - 8 * u), yb], [cx + k * (wb - 12 * u), yb + 0.2 * HH]]), 2.2 * u, "#4a4630");
      const pts = R([...sag(yb + 2 * u, wb + 6 * u, 2).reverse(), [cx - wb, top], ...dome(top, wb - 2 * u, 0.5 * HH, 0.7).slice(13), [cx + wb, top]]);
      p.shadedFill(pts, col, sh, light, wb, 0.4);
      if (o.helmetText) {
        const by = top - 0.17 * HH, bh = 0.13 * HH;
        p.clip(pts, () => p.band(R([[cx - wb - 10 * u, by], [cx + wb + 10 * u, by]]), "#f4f1e8", bh, 1.4 * u));
        const q0 = R([[cx + 6 * u * facing, by]])[0], [tx, ty] = p.P(q0[0], q0[1]), g = p.g;
        g.save(); g.translate(tx, ty); g.rotate(a + (p.rot ? p.rot[0] : 0));
        g.font = `900 ${Math.round(bh * 0.82)}px "Arial Black", Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
        const tw = g.measureText(o.helmetText).width, fit = Math.min(1, (1.5 * wb) / (tw || 1));
        g.scale(fit, 1); g.fillStyle = INK; g.fillText(o.helmetText, 0, bh * 0.05);
        g.restore();
      } else for (let i = 0; i < 9; i++) { const [nx0, ny0] = R([[cx - 0.7 * wb + i * 0.175 * wb, top - 0.12 * HH - (i % 2) * 0.08 * HH]])[0]; p.dot(nx0, ny0, 1.6 * u, shade(col, 0.7)); }
      p.poly(pts, null, ow);
      p.stroke(R([[cx - wb + 2 * u, top], [cx + wb - 2 * u, top]]), 1.6 * u, shade(col, 0.6));
      const [hx, hy] = R([[cx - 26 * u * s, top - 0.32 * HH]])[0];
      p.arc(hx, hy, 12 * u, 7 * u, 200, 260, 2.6 * u, "rgba(255,255,255,0.35)");
      break;
    }
    case "mich": { // 2002 US MICH / PASGT kevlar: tan, rounded, ear-guard sides, camo or tan cover, chin strap, NVG mount, optional goggles
      const yb = crown + 0.22 * HH, wb = 56 * u, top = yb - 0.05 * HH, fx0 = 6 * u * facing;
      for (const k of [-1, 1]) p.stroke(R(curve([cx + k * (wb - 5 * u), yb + 0.13 * HH], [cx + k * 46 * u, hc + 0.5 * H.b], [cx + k * 30 * u, hc + 0.96 * H.b])), 2.2 * u, "#8a7650");
      const pts = R([[cx + wb, yb + 0.14 * HH], [cx + wb - 5 * u, yb + 0.15 * HH], ...sag(yb + 2 * u, wb - 8 * u, 3).reverse(), [cx - wb + 5 * u, yb + 0.15 * HH], [cx - wb, yb + 0.14 * HH],
        [cx - wb, top], ...dome(top, wb - 2 * u, 0.44 * HH, 0.66).slice(13), [cx + wb, top]]);
      p.shadedFill(pts, col, sh, light, wb, 0.4);
      p.clip(pts, () => {
        if (o.coverCamo) dcuIn(p, cx - wb - 6 * u, yb - 0.6 * HH, cx + wb + 6 * u, yb + 0.2 * HH, u, 7 + Math.round(seed % 5), 0.85);
        else patternIn(p, "weave", mix(col, "#000000", 0.4), undefined, cx - wb - 6 * u, yb - 0.6 * HH, cx + wb + 6 * u, yb + 0.2 * HH, u);
        p.gradFill(pts, "rgba(40,30,70,0)", "rgba(40,30,70,0.3)", light, 0.35);
        p.band(R([[cx - wb - 6 * u, top - 0.13 * HH], [cx + wb + 6 * u, top - 0.13 * HH]]), "#4a4332", 4 * u, 0);
        for (let i = -3; i <= 3; i++) p.stroke(R([[cx + i * 14 * u, top - 0.13 * HH - 3 * u], [cx + i * 14 * u, top - 0.13 * HH + 3 * u]]), 1.2 * u, "#4a4332");
      });
      p.poly(pts, null, ow);
      const [nx0, ny0] = R([[cx + fx0, yb - 0.01 * HH]])[0];
      p.poly(R(rrect(cx + fx0 - 10 * u, yb - 0.045 * HH, cx + fx0 + 10 * u, yb + 0.0 * HH, 1.5 * u)), "#2a2a2e", 1.6 * u);
      void nx0; void ny0;
      if (o.goggles) { // goggles strapped on the front of the helmet: black elastic round the cover, amber lens, vents
        const gy = yb - 0.15 * HH, gx = cx + fx0;
        p.clip(pts, () => p.band(R([[cx - wb - 8 * u, gy], [cx + wb + 8 * u, gy]]), "#26262a", 0.06 * HH, 1.2 * u));
        p.poly(R(rrect(gx - 27 * u, gy - 12 * u, gx + 27 * u, gy + 12 * u, 8 * u)), "#2a2a2e", 2.4 * u);
        p.poly(R(rrect(gx - 22 * u, gy - 8 * u, gx + 22 * u, gy + 8 * u, 6 * u)), o.goggles, 1.6 * u);
        const [lx, ly] = R([[gx - 10 * u, gy - 3 * u]])[0], [lx2, ly2] = R([[gx - 2 * u, gy - 6 * u]])[0];
        p.stroke([[lx, ly], [lx2, ly2]], 2.2 * u, "rgba(255,255,255,0.7)");
        for (const k of [-1, 1]) { const [vx, vy] = R([[gx + k * 25 * u, gy]])[0]; p.dot(vx, vy, 1.3 * u, "#6a6a72"); }
      }
      const [hx, hy] = R([[cx - 26 * u * s, top - 0.28 * HH]])[0];
      p.arc(hx, hy, 12 * u, 7 * u, 200, 260, 2.6 * u, "rgba(255,255,255,0.3)");
      break;
    }
    case "patrol": { // 2002 officer's patrol cap: soft flat-topped DCU cap, short stiff peak, small black rank patch
      const yb = crown + 0.24 * HH, wb = 51 * u;
      const [px, py] = R([[cx + 10 * u * s, yb + 2 * u]])[0];
      p.ell(px, py, 38 * u, 0.05 * HH, shade(col, 0.8), ow * 0.8, 0, 180, deg);
      const top: P2[] = [];
      for (let i = 0; i <= 16; i++) { // soft rounded crown, a little puffed past the head
        const ang = Math.PI * (1 - i / 16), c = Math.cos(ang), sn = Math.sin(ang);
        top.push([cx + (wb + 1 * u) * Math.sign(c) * Math.abs(c) ** 0.6, yb - 0.04 * HH - 0.3 * HH * sn ** 0.6]);
      }
      const body = R([...sag(yb, wb, 3).reverse(), ...top]);
      p.shadedFill(body, col, sh, light, wb, 0.4);
      p.clip(body, () => {
        dcuIn(p, cx - wb - 6 * u, yb - 0.4 * HH, cx + wb + 6 * u, yb + 0.1 * HH, u, 3 + Math.round(seed % 5), 0.75);
        p.gradFill(body, "rgba(40,30,70,0)", "rgba(40,30,70,0.3)", light, 0.35);
      });
      p.poly(body, null, ow);
      p.arc(...R([[cx, yb - 0.08 * HH]])[0], wb - 2 * u, 0.2 * HH, 200, 340, 1.5 * u, shade(col, 0.5)); // crown seam
      const [bx, by] = R([[cx + 4 * u * s, yb - 0.07 * HH]])[0];
      p.poly(rotPts(rrect(bx - 8 * u, by - 7 * u, bx + 8 * u, by + 7 * u, 2 * u), a, bx, by), "#1d1d22", 1.6 * u);
      p.stroke(rotPts([[bx - 4 * u, by - 2.5 * u], [bx + 4 * u, by - 2.5 * u]], a, bx, by), 1.6 * u, "#cfcfd6");
      p.stroke(rotPts([[bx - 4 * u, by + 2.5 * u], [bx + 4 * u, by + 2.5 * u]], a, bx, by), 1.6 * u, "#cfcfd6");
      break;
    }
    case "campaign": { // drill sergeant's campaign hat: broad flat brim, tall crown with the four-dent Montana pinch
      const yb = crown + 0.3 * HH, wb = 40 * u, ht = 0.44 * HH;
      brimEll(yb, 78 * u, 0.085 * HH, shade(col, 0.92), 2 * u * s);
      const body = R([...sag(yb, wb).reverse(), [cx - wb * 0.86, yb - ht * 0.78], [cx - wb * 0.42, yb - ht], [cx, yb - ht * 0.84], [cx + wb * 0.42, yb - ht], [cx + wb * 0.86, yb - ht * 0.78]]);
      p.shadedFill(body, col, sh, light, wb, 0.4);
      p.clip(body, () => p.band(R([[cx - wb - 4 * u, yb - 0.05 * HH], [cx + wb + 4 * u, yb - 0.05 * HH]]), o.hatBand ?? shade(col, 0.55), 0.07 * HH, 0));
      p.poly(body, null, ow);
      for (const k of [-1, 1]) p.stroke(R([[cx + k * wb * 0.42, yb - ht + 2 * u], [cx + k * wb * 0.3, yb - ht * 0.5]]), 1.6 * u, shade(col, 0.6));
      p.stroke(R([[cx, yb - ht * 0.84], [cx, yb - ht * 0.5]]), 1.6 * u, shade(col, 0.6));
      for (const k of [-1, 1]) p.dot(...R([[cx + k * 10 * u, yb - 0.05 * HH]])[0], 2.4 * u, GOLD);
      break;
    }
    case "garrison": { // folded side cap worn tilted on top of the head
      const yb = crown + 0.17 * HH;
      const body = R([[cx - 50 * u, yb + 4 * u], [cx + 50 * u, yb - 2 * u], [cx + 44 * u, yb - 0.17 * HH], [cx + 8 * u, yb - 0.11 * HH], [cx - 44 * u, yb - 0.15 * HH]]);
      p.shadedFill(body, col, sh, light, 50 * u, 0.4);
      p.clip(body, () => patternIn(p, "weave", mix(col, "#000000", 0.35), undefined, cx - 60 * u, yb - 0.3 * HH, cx + 60 * u, yb + 6 * u, u));
      p.poly(body, null, ow);
      p.stroke(R([[cx - 47 * u, yb - 0.03 * HH], [cx + 47 * u, yb - 0.075 * HH]]), 1.8 * u, shade(col, 0.6));
      const [bx, by] = R([[cx - 30 * u * s, yb - 0.08 * HH]])[0];
      p.ell(bx, by, 4 * u, 4 * u, BRASS, 1.4 * u);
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
    case "plume": {
      // GOVERNOR: tall white parade helmet, gold band + crest, a huge curling plume toward the back
      const yb = crown + 0.3 * HH, ht = 0.62 * HH, wb = 47 * u;
      const pl = o.plume ?? ["#d8343a", "#f6f3ec"];
      // plume first (it curls behind the helmet top)
      const tip: P2 = [cx - s * 4 * u, yb - ht + 2 * u];
      // lobes along an arc that rises from the crown and curls over toward the back (-s)
      const RR = 34 * u;
      for (let i = 10; i >= 0; i--) {
        const t = i / 10, ph = -rad(215 * t), r = RR * (1 + 0.25 * t);
        const q: P2 = [tip[0] - s * RR + s * r * Math.cos(ph), tip[1] - 8 * u + r * Math.sin(ph)];
        const [qx, qy] = R([q])[0];
        const sz = (19 - 9 * t) * u;
        p.ell(qx, qy, sz, sz * 0.7, i % 2 ? pl[1] : pl[0], 2.8 * u, 0, 360, deg + s * (90 - 215 * t));
      }
      const body = R([...sag(yb, wb).reverse(), ...dome(yb, wb, ht, 0.95).slice(13)]);
      p.shadedFill(body, col, mul(col, SH_FELT), light, wb, 0.4);
      p.clip(body, () => {
        for (let i = -4; i <= 4; i++) p.stroke(R([[cx + i * 11 * u, yb - ht], [cx + i * 12 * u, yb]]), 1.1 * u, "rgba(150,150,170,0.35)");
        p.band(R([[cx - 60 * u, yb - 0.07 * HH], [cx + 60 * u, yb - 0.07 * HH]]), GOLD, 0.11 * HH, 0);
        p.stroke(R([[cx - 60 * u, yb - 0.12 * HH], [cx + 60 * u, yb - 0.12 * HH]]), 1.4 * u, "#b8902a");
      });
      p.poly(body, null, ow);
      const [vx, vy] = R([[cx + 6 * u * s, yb + 1 * u]])[0];
      p.ell(vx, vy, 44 * u, 0.06 * HH, "#1b1820", ow * 0.75, 0, 180, deg);
      // crest: gold disc with a red gem and rays
      const [kx, ky] = R([[cx + 3 * u * s, yb - 0.3 * HH]])[0];
      for (let i = 0; i < 8; i++) { const a = rad(i * 45 + 22); p.stroke([[kx, ky], [kx + Math.cos(a) * 17 * u, ky + Math.sin(a) * 17 * u]], 3.4 * u, "#b8902a"); }
      p.ell(kx, ky, 12 * u, 12 * u, GOLD, 2.4 * u);
      p.ell(kx, ky, 5 * u, 5 * u, "#c0283a", 1.6 * u);
      p.dot(kx - 1.5 * u, ky - 1.5 * u, 1.4 * u, "#ffffff");
      const [fx0, fy0] = R([[cx - 4 * u * s, yb - ht - 2 * u]])[0];
      p.ell(fx0, fy0, 7 * u, 6 * u, GOLD, 2 * u);
      p.arc(cx - 20 * u * s, yb - 0.45 * HH, 12 * u, 16 * u, 200, 260, 3 * u, "rgba(255,255,255,0.8)");
      break;
    }
    case "visor": {
      // CLERK: green celluloid eyeshade on a headband
      const yb = crown + 0.3 * HH;
      p.band(R(curve([cx - 52 * u, yb - 1 * u], [cx, yb - 7 * u], [cx + 52 * u, yb - 1 * u])), shade(col, 0.6), 0.05 * HH, 1.4 * u);
      const vis = R([[cx - 50 * u + 4 * u * s, yb - 2 * u], [cx + 50 * u + 4 * u * s, yb - 2 * u], [cx + 60 * u + 8 * u * s, yb + 0.13 * HH], [cx - 60 * u + 8 * u * s, yb + 0.13 * HH]]);
      p.g.globalAlpha = 0.82; p.gradFill(vis, col, mul(col, [0.7, 0.8, 0.7]), rad(-90), 0.2); p.g.globalAlpha = 1;
      p.poly(vis, null, ow * 0.8);
      p.stroke(R([[cx - 44 * u, yb + 3 * u], [cx + 40 * u, yb + 3 * u]]), 2 * u, "rgba(255,255,255,0.5)");
      break;
    }
    case "toque": {
      // COOK: tall puffy chef's toque
      const yb = crown + 0.3 * HH;
      const puffs: [number, number, number][] = [[-28, -0.5, 26], [28, -0.5, 26], [-14, -0.66, 25], [16, -0.68, 25], [0, -0.8, 27]];
      for (const [dx, dy, r] of puffs) {
        const [px, py] = R([[cx + dx * u, yb + dy * HH]])[0];
        p.shadedFill(ellPts(px, py, r * u, r * 0.92 * u), col, mul(col, SH_FELT), light, r * u, 0.45, 0.7, 1.3);
        p.ell(px, py, r * u, r * 0.92 * u, null, ow * 0.85);
      }
      const band = R(rrect(cx - 44 * u, yb - 0.28 * HH, cx + 44 * u, yb + 2 * u, 3 * u));
      p.shadedFill(band, col, mul(col, SH_FELT), light, 44 * u, 0.4);
      p.clip(band, () => { for (let i = -5; i <= 5; i++) p.stroke(R([[cx + i * 8 * u, yb - 0.3 * HH], [cx + i * 8 * u + 2 * u, yb + 4 * u]]), 1.2 * u, "rgba(140,140,160,0.45)"); });
      p.poly(band, null, ow);
      break;
    }
    case "scarf": {
      // headscarf wrapped over the crown and tied under the chin; the face shows through an oval window
      const big = blobPts(cx, hc + 0.02 * HH, { ...H, a: H.a * 1.1, b: H.b * 1.1, noise: 0.02, seed: H.seed + 3 });
      p.shadedFill(big, col, mul(col, SH_FELT), light, H.a, 0.4);
      p.clip(big, () => patternIn(p, "dots", o.patB ?? "#fff3d6", undefined, cx - 70 * u, crown - 20 * u, cx + 70 * u, hc + H.b + 30 * u, u));
      p.inkRing(big, ow, thickAngle(light), 0.4);
      const win = ellPts(cx + 6 * u * facing, hc + 0.12 * HH, 0.76 * H.a, 0.74 * H.b);
      p.shadedFill(win, o.head ?? WHITE_HEAD, mul(o.head ?? WHITE_HEAD, SH_HEAD), light, 0.8 * H.a, 0.42, 0.62, 1.2);
      p.poly(win, null, 3.2 * u);
      // knot + tails at the chin, toward the back side
      const kx = cx - s * 34 * u, ky = hc + 1.02 * H.b;
      for (const a of [-40, 25]) p.poly(rotPts([[kx, ky], [kx - s * 14 * u, ky + 22 * u], [kx - s * 2 * u, ky + 26 * u]], rad(a * s), kx, ky), col, 2.4 * u);
      p.ell(kx, ky, 8 * u, 7 * u, col, 2.6 * u);
      break;
    }
    case "cap": {
      // flat cap: low crown with a tweed weave, short peak toward the facing side
      const yb = crown + 0.3 * HH;
      const [bx, by] = R([[cx + 10 * u * s, yb + 2 * u]])[0];
      p.ell(bx, by, 46 * u, 0.06 * HH, shade(col, 0.75), ow * 0.8, 0, 180, deg);
      const body = R(dome(yb, 50 * u, 0.24 * HH, 0.75).map(([x, y]) => [x + 4 * u * s * (yb - y) / (0.24 * HH), y] as P2));
      p.shadedFill(body, col, sh, light, 50 * u, 0.4);
      p.clip(body, () => patternIn(p, "check", mix(col, "#ffffff", 0.25), mix(col, INK, 0.45), cx - 60 * u, yb - 0.3 * HH, cx + 60 * u, yb + 4 * u, u));
      p.poly(body, null, ow);
      const [tx, ty] = R([[cx + 3 * u * s, yb - 0.24 * HH]])[0];
      p.ell(tx, ty, 4 * u, 3 * u, shade(col, 0.8), 1.6 * u);
      break;
    }
    case "capBack": {
      // KID: baseball cap on backwards: the peak sticks out behind, the strap gap shows at the front
      const yb = crown + 0.32 * HH;
      const [px, py] = R([[cx - s * 44 * u, yb - 0.17 * HH]])[0];
      p.ell(px, py, 34 * u, 8 * u, shade(col, 0.8), ow * 0.8, 0, 360, deg - s * 22);
      const body = R(dome(yb, 49 * u, 0.33 * HH, 0.7));
      p.shadedFill(body, col, sh, light, 49 * u, 0.4);
      p.clip(body, () => { for (const k of [-0.5, 0, 0.5]) p.stroke(R(curve([cx + k * 30 * u, yb - 0.33 * HH], [cx + k * 44 * u, yb - 0.18 * HH], [cx + k * 52 * u, yb])), 1.4 * u, shade(col, 0.7)); });
      p.poly(body, null, ow);
      const [gx, gy] = R([[cx + 3 * u * s, yb - 1 * u]])[0];
      p.ell(gx, gy, 12 * u, 9 * u, o.hairCol ?? WHITE_HEAD, 2.4 * u, 180, 360, deg);
      p.band(R([[cx - 9 * u + 3 * u * s, yb - 2 * u], [cx + 9 * u + 3 * u * s, yb - 2 * u]]), "#f2efe6", 2.4 * u, 1 * u);
      const [tx, ty] = R([[cx, yb - 0.33 * HH]])[0];
      p.ell(tx, ty, 4 * u, 3 * u, col, 1.6 * u);
      break;
    }
  }
  if (o.hat === "straw" && o.fray) {
    // frayed straw brim: loose strands all round the edge and a torn notch
    const yb = crown + 0.3 * HH + 2 * u;
    for (let i = 0; i < 26; i++) {
      const a = rad(i * (360 / 26) + 5 * rnd(seed, 40 + i)), L = (5 + 9 * rnd(seed, 70 + i)) * u;
      const ex = cx + 84 * u * Math.cos(a), ey = yb + 0.1 * HH * Math.sin(a);
      const [ax, ay] = R([[ex, ey]])[0], [bx, by] = R([[ex + Math.cos(a) * L, ey + Math.sin(a) * L * 0.6 + 2 * u]])[0];
      p.stroke([[ax, ay], [bx, by]], 1.6 * u, i % 3 ? shade(col, 0.75) : INK);
    }
    const [nx, ny] = R([[cx + s * 58 * u, yb + 0.08 * HH]])[0];
    p.poly([[nx - 6 * u, ny - 2 * u], [nx + 6 * u, ny - 2 * u], [nx, ny + 7 * u]], shade(col, 0.6), 1.4 * u);
    const [hx, hy] = R([[cx - s * 14 * u, yb - 0.2 * HH]])[0];
    p.ell(hx, hy, 6 * u, 4 * u, shade(col, 0.55), 1.4 * u);
  }
};

/** fabric pattern over the rectangle (call inside a clip). u = design unit */
export const patternIn = (p: Pen, kind: Pattern, a: string, b: string | undefined, x0: number, y0: number, x1: number, y1: number, u: number) => {
  const g = p.g;
  switch (kind) {
    case "plaid": case "check": {
      const st = (kind === "plaid" ? 17 : 10) * u;
      g.globalAlpha = 0.42;
      for (let x = x0; x < x1; x += st) p.stroke([[x, y0], [x, y1]], st * 0.42, a);
      for (let y = y0; y < y1; y += st) p.stroke([[x0, y], [x1, y]], st * 0.42, a);
      g.globalAlpha = 0.8;
      if (b) {
        for (let x = x0 + st * 0.5; x < x1; x += st) p.stroke([[x, y0], [x, y1]], 1.1 * u, b);
        for (let y = y0 + st * 0.5; y < y1; y += st) p.stroke([[x0, y], [x1, y]], 1.1 * u, b);
      }
      g.globalAlpha = 1;
      break;
    }
    case "weave": {
      const h = y1 - y0;
      g.globalAlpha = 0.17;
      for (let x = x0 - h; x < x1; x += 4.5 * u) { p.stroke([[x, y1], [x + h, y0]], 1 * u, a); p.stroke([[x, y0], [x + h, y1]], 1 * u, a); }
      g.globalAlpha = 1;
      break;
    }
    case "knit": {
      g.globalAlpha = 0.3;
      for (let x = x0; x < x1; x += 6 * u) for (let y = y0; y < y1; y += 6 * u) { p.stroke([[x, y], [x + 2.5 * u, y + 4 * u], [x + 5 * u, y]], 1.1 * u, a); }
      g.globalAlpha = 1;
      break;
    }
    case "stripe": {
      g.globalAlpha = 0.8;
      for (let x = x0; x < x1; x += 9 * u) p.stroke([[x, y0], [x, y1]], 2.4 * u, a);
      g.globalAlpha = 1;
      break;
    }
    case "dots": {
      let r = 0;
      for (let y = y0; y < y1; y += 12 * u, r++) for (let x = x0 + (r % 2) * 6 * u; x < x1; x += 12 * u) p.dot(x, y, 2.6 * u, a);
      break;
    }
  }
};

/** stitched patch: cloth rectangle with a dashed running stitch inside the edge and cross stitches at the corners */
const patch = (p: Pen, x: number, y: number, w: number, h: number, col: string, rot: number, u: number) => {
  const pts = rotPts(rrect(x - w / 2, y - h / 2, x + w / 2, y + h / 2, 2 * u), rad(rot), x, y);
  p.poly(pts, col, 1.6 * u);
  p.clip(pts, () => patternIn(p, "weave", mix(col, "#000000", 0.6), undefined, x - w, y - h, x + w, y + h, u));
  const inner = rotPts(rrect(x - w / 2 + 3 * u, y - h / 2 + 3 * u, x + w / 2 - 3 * u, y + h / 2 - 3 * u, 1.5 * u), rad(rot), x, y);
  const g = p.g;
  g.setLineDash([2.8 * u, 2.2 * u]); p.path(inner, true); g.strokeStyle = "#fff1cf"; g.lineWidth = 1.3 * u; g.lineCap = "butt"; g.stroke(); g.setLineDash([]); g.lineCap = "round";
  for (const [cxs, cys] of rotPts([[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]], rad(rot), x, y)) {
    p.stroke([[cxs - 2 * u, cys - 2 * u], [cxs + 2 * u, cys + 2 * u]], 1.2 * u, "#fff1cf");
    p.stroke([[cxs + 2 * u, cys - 2 * u], [cxs - 2 * u, cys + 2 * u]], 1.2 * u, "#fff1cf");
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
/** folded field map (centre x, y; 80u x 52u): fold shading, contour lines, a river, a dashed red route with an X */
const mapSheet = (p: Pen, x: number, y: number, u: number) => {
  const pts = rrect(x - 40 * u, y - 26 * u, x + 40 * u, y + 26 * u, 2 * u);
  p.poly(pts, "#e9ddb6", 0);
  p.clip(pts, () => {
    for (const [a, b, c] of [[-40, -13, "rgba(0,0,0,0.0)"], [-13, 13, "rgba(120,90,40,0.12)"], [13, 40, "rgba(0,0,0,0.0)"]] as const) p.poly([[x + a * u, y - 26 * u], [x + b * u, y - 26 * u], [x + b * u, y + 26 * u], [x + a * u, y + 26 * u]], c, 0);
    for (let i = 0; i < 4; i++) p.arc(x - 18 * u + i * 4 * u, y + 6 * u, (10 + 8 * i) * u, (7 + 5 * i) * u, 190, 330, 1 * u, "#a8794a");
    for (let i = 0; i < 3; i++) p.arc(x + 20 * u, y - 8 * u, (6 + 6 * i) * u, (4 + 4 * i) * u, 0, 360, 1 * u, "#a8794a");
    p.stroke(curve([x - 42 * u, y - 14 * u], [x - 6 * u, y - 4 * u], [x + 42 * u, y + 20 * u]), 3 * u, "#6fa8d6");
    p.poly([[x + 4 * u, y - 24 * u], [x + 16 * u, y - 22 * u], [x + 12 * u, y - 14 * u], [x + 2 * u, y - 15 * u]], "#9cc08a", 0);
    for (let i = 1; i < 4; i++) { p.stroke([[x - 40 * u + i * 20 * u, y - 26 * u], [x - 40 * u + i * 20 * u, y + 26 * u]], 0.7 * u, "rgba(90,70,40,0.35)"); }
    for (let i = 1; i < 3; i++) p.stroke([[x - 40 * u, y - 26 * u + i * 17 * u], [x + 40 * u, y - 26 * u + i * 17 * u]], 0.7 * u, "rgba(90,70,40,0.35)");
    const g = p.g; g.setLineDash([3 * u, 2.4 * u]);
    p.stroke(curve([x - 30 * u, y + 16 * u], [x - 4 * u, y + 2 * u], [x + 24 * u, y - 14 * u]), 1.8 * u, "#c0352e"); g.setLineDash([]);
    p.stroke([[x + 21 * u, y - 18 * u], [x + 29 * u, y - 10 * u]], 2.2 * u, "#c0352e"); p.stroke([[x + 29 * u, y - 18 * u], [x + 21 * u, y - 10 * u]], 2.2 * u, "#c0352e");
  });
  p.poly(pts, null, 2.4 * u);
  for (const k of [-13, 13]) p.stroke([[x + k * u, y - 26 * u], [x + k * u, y + 26 * u]], 0.9 * u, "rgba(70,50,20,0.5)");
};
const sandwich = (p: Pen, x: number, y: number, u: number, rot = 0) => {
  const R = (pts: P2[]) => rotPts(pts, rad(rot), x, y);
  p.poly(R([[x - 18 * u, y + 6 * u], [x + 18 * u, y + 6 * u], [x + 16 * u, y + 12 * u], [x - 16 * u, y + 12 * u]]), "#e9c58a", 2 * u);
  p.poly(R([[x - 20 * u, y + 2 * u], [x - 6 * u, y + 6 * u], [x + 8 * u, y + 1 * u], [x + 20 * u, y + 5 * u], [x + 18 * u, y + 8 * u], [x - 18 * u, y + 8 * u]]), "#6fbf4a", 1.6 * u);
  p.poly(R([[x - 18 * u, y - 6 * u], [x + 18 * u, y - 6 * u], [x + 19 * u, y + 3 * u], [x - 19 * u, y + 3 * u]]), "#d77a6a", 1.6 * u);
  p.poly(R([[x - 18 * u, y - 14 * u], [x + 18 * u, y - 14 * u], [x + 18 * u, y - 5 * u], [x - 18 * u, y - 5 * u]]), "#f0d29a", 2 * u);
};

// ---- cobra-effect props (all drawn in design units around the holding hand) ----
const GREEN = "#4cb83e";
const milkBottle = (p: Pen, x: number, y: number, u: number, ang: number) => {
  const R = (pts: P2[]) => rotPts(pts, rad(ang), x, y);
  const body = R(rrect(x - 8 * u, y - 10 * u, x + 30 * u, y + 10 * u, 6 * u));
  p.poly(body, "#fbfaf4", 2.6 * u);
  p.clip(body, () => { p.poly(R([[x - 10 * u, y - 12 * u], [x + 4 * u, y - 12 * u], [x + 4 * u, y + 12 * u], [x - 10 * u, y + 12 * u]]), "#e9eef2", 0); });
  for (let i = 0; i < 3; i++) p.stroke(R([[x + (6 + 7 * i) * u, y + 10 * u], [x + (6 + 7 * i) * u, y + 5 * u]]), 1.4 * u, "#8aa6c4");
  p.stroke(R([[x - 2 * u, y - 5 * u], [x + 22 * u, y - 5 * u]]), 2.2 * u, "rgba(255,255,255,0.95)");
  p.poly(R(rrect(x + 28 * u, y - 8 * u, x + 35 * u, y + 8 * u, 1.5 * u)), "#5fa8e0", 2 * u);
  p.poly(R([[x + 35 * u, y - 5 * u], [x + 44 * u, y - 4 * u], [x + 49 * u, y], [x + 44 * u, y + 4 * u], [x + 35 * u, y + 5 * u]]), "#f0a050", 2.2 * u);
  const [dx, dy] = R([[x + 54 * u, y + 3 * u]])[0];
  p.ell(dx, dy, 2.4 * u, 3.2 * u, "#ffffff", 1.2 * u);
};
const coin = (p: Pen, x: number, y: number, u: number, r = 10) => {
  p.ell(x, y, r * u, r * u, GOLD, 2.6 * u);
  p.arc(x, y, (r - 3.5) * u, (r - 3.5) * u, 0, 360, 1.5 * u, "#b8902a");
  p.arc(x - 1.5 * u, y - 1.5 * u, (r - 3) * u, (r - 3) * u, 200, 260, 2 * u, "#fff6c8");
  for (const [a, l] of [[-40, 8], [-90, 7], [-140, 8]]) { const q = rad(a); p.stroke([[x + Math.cos(q) * (r + 3) * u, y + Math.sin(q) * (r + 3) * u], [x + Math.cos(q) * (r + 3 + l) * u, y + Math.sin(q) * (r + 3 + l) * u]], 2 * u, "#fff3a0"); }
};
/** little limp cobra draped over a rim: from (x0, y0) inside, over (xk, yk), hanging down to the head */
const limpBit = (p: Pen, x0: number, y0: number, xk: number, yk: number, x1: number, y1: number, u: number, col = GREEN) => {
  const c = curve([x0, y0], [xk, yk], [x1, y1], 12);
  p.tube(c, 7 * u, col, 1.6 * u);
  p.stroke(c.slice(3).map(([x, y]) => [x + 1.2 * u, y] as P2), 2.2 * u, "#f4e6b0");
  p.ell(x1, y1 + 3 * u, 7 * u, 6 * u, col, 1.8 * u);
  for (const k of [-1, 1]) { const ex = x1 + k * 3 * u, ey = y1 + 2.5 * u; p.stroke([[ex - 1.6 * u, ey - 1.6 * u], [ex + 1.6 * u, ey + 1.6 * u]], 1.1 * u); p.stroke([[ex + 1.6 * u, ey - 1.6 * u], [ex - 1.6 * u, ey + 1.6 * u]], 1.1 * u); }
  p.stroke([[x1, y1 + 8 * u], [x1 + 1 * u, y1 + 13 * u]], 1.6 * u, "#d8343a");
};
const bucket = (p: Pen, x: number, y: number, u: number) => {
  // handle grip at (x, y); pail below with limp cobras draped over the rim
  const rim = y + 16 * u, bot = y + 52 * u;
  p.arc(x, rim, 23 * u, 16 * u, 180, 360, 2.4 * u, "#5d646a");
  limpBit(p, x + 6 * u, rim + 4 * u, x + 4 * u, rim - 18 * u, x - 2 * u, rim - 10 * u, u, "#5cbf44");
  const body: P2[] = [[x - 24 * u, rim], [x + 24 * u, rim], [x + 18 * u, bot], [x - 18 * u, bot]];
  p.gradFill(body, "#b9c2c8", "#7d868e", rad(-135), 0.3);
  for (const t of [0.3, 0.75]) p.stroke([[x - 24 * u + 6 * u * t, rim + (bot - rim) * t], [x + 24 * u - 6 * u * t, rim + (bot - rim) * t]], 2 * u, "#8a939a");
  p.poly(body, null, 2.6 * u);
  p.ell(x, rim, 24 * u, 5 * u, "#4d5458", 2.4 * u);
  limpBit(p, x - 8 * u, rim + 2 * u, x - 22 * u, rim - 10 * u, x - 30 * u, rim + 18 * u, u);
  limpBit(p, x + 10 * u, rim + 2 * u, x + 26 * u, rim - 8 * u, x + 30 * u, rim + 22 * u, u, "#8fbf3a");
  p.dot(x, y, 5.5 * u);
};
const hammer = (p: Pen, x: number, y: number, u: number, ang: number, pow = false) => {
  const R = (pts: P2[]) => rotPts(pts, rad(ang), x, y);
  p.poly(R(rrect(x - 8 * u, y - 3.4 * u, x + 48 * u, y + 3.4 * u, 2 * u)), "#b07a40", 2.2 * u);
  p.stroke(R([[x, y - 1 * u], [x + 40 * u, y - 1 * u]]), 1 * u, "#d9a060");
  const hd = R(rrect(x + 40 * u, y - 16 * u, x + 56 * u, y + 16 * u, 3 * u));
  p.gradFill(hd, "#a8b0b8", "#5d646c", rad(-120), 0.3); p.poly(hd, null, 2.6 * u);
  p.stroke(R([[x + 44 * u, y - 12 * u], [x + 44 * u, y + 10 * u]]), 1.8 * u, "#e6ecf0");
  p.dot(x, y, 6 * u);
  if (pow) for (let i = 0; i < 5; i++) {
    const a = rad(ang - 60 + i * 30), [hx, hy] = R([[x + 60 * u, y]])[0];
    p.stroke([[hx + Math.cos(a) * 10 * u, hy + Math.sin(a) * 10 * u], [hx + Math.cos(a) * 24 * u, hy + Math.sin(a) * 24 * u]], 3 * u, "#fff3a0");
  }
};
/** hanging oil lantern: handle ring at (x, y) */
export const LANTERN_DROP = 30; // lantern centre this many u below the hand
const lantern = (p: Pen, x: number, y: number, u: number) => {
  const cy = y + LANTERN_DROP * u, g = p.g, [gx, gy] = p.P(x, cy);
  const gr = g.createRadialGradient(gx, gy, 4 * u, gx, gy, 70 * u);
  gr.addColorStop(0, "rgba(255,214,120,0.75)"); gr.addColorStop(0.4, "rgba(255,180,80,0.28)"); gr.addColorStop(1, "rgba(255,160,60,0)");
  g.fillStyle = gr; g.beginPath(); g.arc(gx, gy, 70 * u, 0, Math.PI * 2); g.fill();
  p.arc(x, y + 6 * u, 7 * u, 7 * u, 180, 360, 2.6 * u);
  p.poly([[x - 8 * u, y + 8 * u], [x + 8 * u, y + 8 * u], [x + 15 * u, y + 15 * u], [x - 15 * u, y + 15 * u]], BRASS, 2.2 * u);
  const glass = rrect(x - 13 * u, y + 15 * u, x + 13 * u, y + 45 * u, 4 * u);
  p.poly(glass, "#ffe39a", 2.4 * u);
  p.poly([[x, cy - 9 * u], [x + 5 * u, cy + 2 * u], [x, cy + 7 * u], [x - 5 * u, cy + 2 * u]], "#fffbe6", 1.2 * u, "#ff9a30");
  for (const k of [-1, 1]) p.stroke([[x + k * 7 * u, y + 16 * u], [x + k * 7 * u, y + 44 * u]], 1.8 * u, "#6b4a22");
  p.poly(rrect(x - 15 * u, y + 44 * u, x + 15 * u, y + 50 * u, 2 * u), BRASS, 2.2 * u);
};
/** woven basket: rim centre (x, y), top width w, height h */
const basket = (p: Pen, x: number, y: number, u: number, w: number, h: number) => {
  const body: P2[] = [[x - w / 2, y], [x + w / 2, y], [x + w * 0.4, y + h], [x - w * 0.4, y + h]];
  p.gradFill(body, "#d6a85c", "#9c7038", rad(-135), 0.3);
  p.clip(body, () => {
    let r = 0;
    for (let yy = y + 5 * u; yy < y + h; yy += 7 * u, r++) for (let xx = x - w / 2 + (r % 2) * 5 * u; xx < x + w / 2; xx += 10 * u) p.ell(xx, yy, 4.6 * u, 3 * u, r % 2 ? "#c38f48" : "#e2b66a", 0.9 * u);
    for (let xx = x - w / 2; xx < x + w / 2; xx += 10 * u) p.stroke([[xx, y], [x + (xx - x) * 0.8, y + h]], 1 * u, "rgba(90,58,24,0.6)");
  });
  p.poly(body, null, 2.6 * u);
  p.band([[x - w / 2 - 2 * u, y + 2 * u], [x + w / 2 + 2 * u, y + 2 * u]], "#b07a3e", 5 * u, 1.2 * u, "round");
};
const lidDisc = (p: Pen, x: number, y: number, u: number, rot: number) => {
  p.ell(x, y, 34 * u, 11 * u, "#d6a85c", 2.6 * u, 0, 360, rot);
  for (const k of [0.72, 0.45]) p.ell(x, y, 34 * k * u, 11 * k * u, null, 1 * u, 0, 360, rot);
  p.ell(x, y - 4 * u, 6 * u, 4 * u, "#9c7038", 1.8 * u, 0, 360, rot);
};
const dollar = (p: Pen, x: number, y: number, u: number, rot: number) => {
  const R = (pts: P2[]) => rotPts(pts, rad(rot), x, y);
  p.poly(R(rrect(x - 22 * u, y - 11 * u, x + 22 * u, y + 11 * u, 1.5 * u)), "#a9d68e", 2.2 * u);
  p.poly(R(rrect(x - 18 * u, y - 7.5 * u, x + 18 * u, y + 7.5 * u, 1 * u)), null, 1 * u, "#4f8a3a");
  const [cx, cy] = R([[x, y]])[0];
  p.ell(cx, cy, 7 * u, 6.5 * u, "#d6ecc4", 1.2 * u, 0, 360, rot);
  const g = p.g, [tx, ty] = p.P(cx, cy);
  g.fillStyle = "#2f6a2a"; g.font = `900 ${10 * u}px Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("$", tx, ty + 0.5 * u);
  for (const k of [-1, 1]) { const [qx, qy] = R([[x + k * 14 * u, y]])[0]; g.font = `900 ${7 * u}px Arial, sans-serif`; const [ux, uy] = p.P(qx, qy); g.fillText("1", ux, uy); }
};
const bug = (p: Pen, x: number, y: number, u: number, a: number) => {
  for (const k of [-1, 1]) p.stroke([[x, y], [x + Math.cos(a + k * 1.2) * 5 * u, y + Math.sin(a + k * 1.2) * 5 * u]], 1 * u);
  p.ell(x, y, 3.4 * u, 2.4 * u, "#3a2a20", 0.8 * u, 0, 360, (a * 180) / Math.PI);
  p.ell(x - Math.sin(a) * 2 * u, y + Math.cos(a) * 2 * u, 3 * u, 1.6 * u, "rgba(220,240,255,0.7)", 0, 0, 360, (a * 180) / Math.PI + 60);
};
const jar = (p: Pen, x: number, y: number, u: number, open: boolean, seed: number) => {
  // jar bottom centre (x, y)
  const body = rrect(x - 16 * u, y - 40 * u, x + 16 * u, y, 6 * u);
  p.poly(body, "rgba(205,232,250,0.55)", 2.4 * u);
  for (let i = 0; i < 5; i++) bug(p, x - 9 * u + 18 * u * rnd(seed, 80 + i), y - 8 * u - 26 * u * rnd(seed, 90 + i), u, 6 * rnd(seed, 100 + i));
  p.stroke([[x - 10 * u, y - 34 * u], [x - 10 * u, y - 8 * u]], 2 * u, "rgba(255,255,255,0.8)");
  if (!open) p.poly(rrect(x - 17 * u, y - 47 * u, x + 17 * u, y - 39 * u, 2 * u), "#c0453a", 2.2 * u);
  else for (let i = 0; i < 9; i++) {
    const t = i / 8, a = -Math.PI / 2 + 1.6 * Math.sin(i * 2.3 + seed);
    const bx = x + (22 * Math.sin(i * 1.9 + seed)) * u * (0.4 + t), by = y - 50 * u - 70 * u * t;
    bug(p, bx, by, u, a);
    p.stroke([[bx - Math.cos(a) * 6 * u, by - Math.sin(a) * 6 * u + 4 * u], [bx - Math.cos(a) * 12 * u, by + 9 * u]], 1 * u, "rgba(60,40,30,0.5)");
  }
};
const ladle = (p: Pen, x: number, y: number, u: number, s: number) => {
  p.band([[x - s * 18 * u, y - 40 * u], [x + s * 30 * u, y + 34 * u]], "#9aa2a8", 3.4 * u, 1.3 * u, "round");
  p.ell(x + s * 34 * u, y + 40 * u, 12 * u, 8 * u, "#b9c2c8", 2.4 * u, 0, 180);
  p.ell(x + s * 34 * u, y + 40 * u, 10 * u, 3 * u, "#d98a3a", 1 * u);
  p.dot(x, y, 6 * u);
};
const scrap = (p: Pen, x: number, y: number, u: number, rot: number, sz = 1) => {
  const pts: P2[] = [[-14, -10], [-4, -12], [3, -8], [12, -11], [14, 2], [9, 11], [0, 8], [-10, 12], [-13, 0]].map(([a, b]) => [x + a * sz * u, y + b * sz * u]);
  p.poly(rotPts(pts, rad(rot), x, y), "#f6f1e2", 1.8 * u);
  p.stroke(rotPts([[x - 8 * sz * u, y - 2 * sz * u], [x + 6 * sz * u, y - 2 * sz * u]], rad(rot), x, y), 1.4 * u, "#c0453a");
};

// ---------------- bodies ----------------
const BUILD: Record<Build, { a: number; torso: number; legs: number; tw: number }> = {
  adult: { a: 118, torso: 1.1, legs: 1.4, tw: 0.8 },
  stout: { a: 120, torso: 1.12, legs: 1.3, tw: 0.98 },
  slim: { a: 114, torso: 1.1, legs: 1.46, tw: 0.7 },
  woman: { a: 112, torso: 1.0, legs: 1.45, tw: 0.68 },
  kid: { a: 112, torso: 0.78, legs: 0.82, tw: 0.62 },
  short: { a: 116, torso: 1.0, legs: 1.06, tw: 0.86 },
  belly: { a: 120, torso: 1.18, legs: 1.2, tw: 1.12 },
  brute: { a: 124, torso: 1.2, legs: 1.13, tw: 1.42 },
};
/** design-space point of the held lantern centre for arms "lantern" (cast.ts hangs a warm point light there) */
export const lanternAt = (o: Outfit, facing: number): P2 => {
  const Bd = BUILD[o.build ?? "adult"], W = 2 * Bd.a, HH = 2 * Bd.a * 0.92, u = W / 100, s = facing || 1;
  const chin = 975 - Bd.legs * HH - Bd.torso * HH, Ta = ((Bd.tw / 2) * W) / 1.06;
  return [300 + 3 * u * facing + s * (1.12 * Ta + 30 * u), chin + 0.64 * HH + LANTERN_DROP * u];
};
/** design y of a fence top (1.25 m above the soles) for arms "fence", and of the bath water line for arms "bath" */
export const FENCE_Y = 432, BATH_Y = 598;

// ---------------- the medic who refused a gun: props ----------------
/** n-point star outline */
const starPts = (cx: number, cy: number, r1: number, r2: number, n = 5): P2[] => {
  const pts: P2[] = [];
  for (let i = 0; i < 2 * n; i++) { const a = -Math.PI / 2 + (i * Math.PI) / n, r = i % 2 ? r2 : r1; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
  return pts;
};
/** M1 rifle from butt b to muzzle m (walnut stock, steel barrel, canvas sling) */
const rifle = (p: Pen, b: P2, m: P2, u: number) => {
  const dx = m[0] - b[0], dy = m[1] - b[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const at = (t: number, n = 0): P2 => [b[0] + ux * L * t + nx * n * u, b[1] + uy * L * t + ny * n * u];
  p.stroke(curve(at(0.1, 6), at(0.42, 14), at(0.76, 4)), 1.8 * u, "#7a6a44");
  p.band([at(0.5), at(1)], "#3c3c44", 3.4 * u, 1.2 * u, "round");
  p.poly([at(0, -7), at(0, 6), at(0.3, 3.5), at(0.42, 4), at(0.8, 3), at(0.8, -2.6), at(0.42, -3), at(0.3, -3.6)], "#8a5a32", 1.8 * u);
  p.stroke([at(0.06, -1), at(0.26, -1)], 1.1 * u, "#a8743e");
  p.poly([at(0.36, -4.2), at(0.36, 3.4), at(0.5, 3.4), at(0.5, -4.2)], "#4a4a52", 1.6 * u);
  p.stroke(curve(at(0.34, 3.5), at(0.375, 9), at(0.41, 3.5)), 1.4 * u);
  p.stroke([at(0.005, -7), at(0.005, 6)], 2.2 * u, "#3c3c44");
  p.dot(at(0.995)[0], at(0.995)[1], 1.6 * u, "#3c3c44");
};
/** M4 carbine from butt b to muzzle m: black, short, collapsible stock, carry-handle rail sight, curved magazine, flash hider.
 *  The magazine + pistol grip hang on the n > 0 side (the "down" side of the weapon). */
const m4 = (p: Pen, b: P2, m: P2, u: number) => {
  const dx = m[0] - b[0], dy = m[1] - b[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const fl = ux < -0.01 || (Math.abs(ux) <= 0.01 && uy > 0) ? -1 : 1; // keep the magazine on the lower side of the weapon
  const nx = -uy * fl, ny = ux * fl;
  const at = (t: number, n = 0): P2 => [b[0] + ux * L * t + nx * n * u, b[1] + uy * L * t + ny * n * u];
  const BLK = "#2a2a30", GR = "#3e3e46", HI = "#6a6a74";
  p.poly([at(0, -3), at(0.2, -4.4), at(0.2, 2.2), at(0, 4)], GR, 1.8 * u); // collapsible buttstock
  p.stroke([at(0.04, -1), at(0.18, -2)], 1.1 * u, HI);
  p.poly([at(-0.02, -6.5), at(0.01, -6.5), at(0.01, 6.5), at(-0.02, 6.5)], BLK, 1.6 * u); // buttpad
  p.poly([at(0.19, 3.4), at(0.2, 8), at(0.28, 12), at(0.33, 12), at(0.3, 6), at(0.3, 2)], BLK, 1.5 * u); // pistol grip
  p.poly([at(0.2, -3.8), at(0.57, -3.8), at(0.57, 4.2), at(0.2, 4.2)], BLK, 2 * u); // receiver
  p.poly([at(0.2, -3.8), at(0.57, -3.8), at(0.57, -1), at(0.2, -1)], GR, 0); // upper receiver
  p.poly([at(0.37, 4), at(0.375, 14), at(0.425, 21.5), at(0.46, 20.5), at(0.43, 12.5), at(0.43, 4)], GR, 1.7 * u); // curved STANAG magazine
  p.stroke([at(0.395, 8), at(0.425, 16)], 1.1 * u, HI);
  p.poly([at(0.26, -4.2), at(0.52, -4.2), at(0.52, -8.2), at(0.45, -9.5), at(0.3, -9.5), at(0.26, -8.2)], BLK, 1.8 * u); // carry handle / rail sight
  p.stroke([at(0.29, -8), at(0.49, -8)], 1.1 * u, HI);
  p.poly([at(0.27, -9.4), at(0.29, -9.4), at(0.29, -12.4), at(0.27, -12.4)], BLK, 1.1 * u); // rear sight
  p.poly([at(0.37, 0.4), at(0.45, 0.4), at(0.45, 2.4), at(0.37, 2.4)], "#55555e", 0); // ejection port
  p.poly([at(0.57, -3.4), at(0.84, -3.4), at(0.84, 3.4), at(0.57, 3.4)], GR, 1.8 * u); // handguard
  for (let i = 0; i < 4; i++) p.stroke([at(0.6 + i * 0.065, -2.8), at(0.6 + i * 0.065, 2.8)], 0.8 * u, BLK);
  p.band([at(0.84, 0), at(0.96, 0)], BLK, 3 * u, 1.1 * u, "round"); // barrel
  p.poly([at(0.94, -2.6), at(1, -2.6), at(1, 2.6), at(0.94, 2.6)], BLK, 1.4 * u); // flash hider
  p.poly([at(0.9, -3), at(0.915, -3), at(0.915, -7.4), at(0.9, -7.4)], BLK, 1.1 * u); // front sight post
};
/** double-barrel coach gun from butt b to muzzle m: walnut stock + fore-end, side-by-side blued barrels with a rib, exposed hammers, brass bead.
 *  The trigger guard + stock heel hang on the n > 0 side (the "down" side). */
const shotgun = (p: Pen, b: P2, m: P2, u: number) => {
  const dx = m[0] - b[0], dy = m[1] - b[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const fl = ux < -0.01 || (Math.abs(ux) <= 0.01 && uy > 0) ? -1 : 1;
  const nx = -uy * fl, ny = ux * fl;
  const at = (t: number, n = 0): P2 => [b[0] + ux * L * t + nx * n * u, b[1] + uy * L * t + ny * n * u];
  const WAL = "#8a5230", WAL2 = "#a86a3a", STEEL = "#4a4c58", HI = "#8a8c9a";
  p.poly([at(0, -7), at(0.01, 11), at(0.2, 6.5), at(0.32, 3.6), at(0.32, -3.6), at(0.12, -6)], WAL, 2 * u); // stock with a dropped heel
  p.stroke([at(0.04, -4), at(0.18, -3.2), at(0.3, -1.4)], 1.1 * u, WAL2);
  p.stroke([at(0.05, 2), at(0.2, 2.6), at(0.3, 1.2)], 1 * u, "#5a3418");
  p.poly([at(-0.005, -7.2), at(0.012, -7.2), at(0.02, 11.2), at(-0.005, 11.2)], "#2a2a30", 1.4 * u); // butt plate
  for (const k of [-1, 1]) p.band([at(0.42, k * 2.5), at(1, k * 2.5)], STEEL, 4.2 * u, 1.3 * u, "round"); // the two barrels
  p.stroke([at(0.44, 0), at(0.98, 0)], 1.5 * u, HI);
  p.poly([at(0.3, -4.4), at(0.46, -4.4), at(0.46, 4.4), at(0.3, 4.4)], "#6a6c7a", 1.8 * u); // breech
  p.stroke([at(0.33, -2.4), at(0.38, 0), at(0.33, 2.4)], 1 * u, HI);
  p.stroke([at(0.33, -4.4), at(0.3, -8.2), at(0.275, -9.4)], 2.8 * u); p.dot(at(0.272, -9.6)[0], at(0.272, -9.6)[1], 2.1 * u, INK); // cocked hammer
  p.stroke(curve(at(0.35, 4.2), at(0.385, 11), at(0.43, 4.2)), 1.7 * u); // trigger guard
  p.stroke([at(0.385, 4.4), at(0.39, 7.4)], 1.5 * u);
  p.poly([at(0.5, 2.4), at(0.5, -2.4), at(0.7, -2.4), at(0.7, 2.4), at(0.72, 6), at(0.5, 6.4)], WAL, 1.8 * u); // fore-end
  p.stroke([at(0.54, 3), at(0.68, 3.4)], 1 * u, WAL2);
  p.dot(at(0.995, -2.5)[0], at(0.995, -2.5)[1], 2.1 * u, "#14141a"); p.dot(at(0.995, 2.5)[0], at(0.995, 2.5)[1], 2.1 * u, "#14141a");
  p.dot(at(0.97, -5.2)[0], at(0.97, -5.2)[1], 1.5 * u, BRASS);
};
/** open ledger book: dark cover, two ruled pages with columns + scribbled figures, ribbon; centred (x, y) */
const ledgerBook = (p: Pen, x: number, y: number, u: number) => {
  p.poly(rrect(x - 46 * u, y - 33 * u, x + 46 * u, y + 33 * u, 3 * u), "#6a2a26", 2.6 * u);
  for (const k of [-1, 1]) {
    p.poly(rrect(x + k * 1 * u - (k > 0 ? 0 : 41 * u), y - 29 * u, x + k * 1 * u + (k > 0 ? 41 * u : 0), y + 28 * u, 1.5 * u), "#f8f4e6", 1.6 * u);
    for (let i = 0; i < 6; i++) p.stroke([[x + k * 6 * u, y - 22 * u + i * 8.4 * u], [x + k * 37 * u, y - 22 * u + i * 8.4 * u]], 0.9 * u, "#9aaec4");
    for (const d of [18, 28]) p.stroke([[x + k * d * u, y - 28 * u], [x + k * d * u, y + 26 * u]], 0.9 * u, "#c0605a");
    for (let i = 0; i < 5; i++) p.stroke([[x + k * 8 * u, y - 18 * u + i * 8.4 * u - 1.5 * u], [x + k * (14 + 4 * ((i * 7) % 5)) * u, y - 18 * u + i * 8.4 * u - 2 * u]], 1.3 * u, "#2b3a5a");
  }
  p.stroke([[x, y - 31 * u], [x, y + 31 * u]], 2 * u);
  p.band([[x + 12 * u, y - 29 * u], [x + 12 * u, y + 40 * u]], "#c0353a", 3 * u, 1 * u);
};
/** 1880s carpetbag: floral tapestry body in two colours, leather trim, brass clasp, two handles; centred (x, y) */
const carpetBag = (p: Pen, x: number, y: number, u: number, col: string) => {
  p.stroke(curve([x - 22 * u, y - 18 * u], [x, y - 46 * u], [x + 22 * u, y - 18 * u]), 5.4 * u);
  p.stroke(curve([x - 22 * u, y - 18 * u], [x, y - 46 * u], [x + 22 * u, y - 18 * u]), 3 * u, "#7a4a2a");
  const body: P2[] = [[x - 38 * u, y - 20 * u], [x + 38 * u, y - 20 * u], [x + 44 * u, y + 28 * u], [x - 44 * u, y + 28 * u]];
  p.gradFill(body, col, mul(col, [0.72, 0.68, 0.78]), rad(-120), 0.3);
  p.clip(body, () => {
    patternIn(p, "check", mix(col, "#ffffff", 0.4), mix(col, "#000000", 0.5), x - 50 * u, y - 22 * u, x + 50 * u, y + 30 * u, u);
    for (const [dx, dy] of [[-22, 0], [0, 10], [22, 0], [-10, 20], [12, 22]] as const) { p.ell(x + dx * u, y + dy * u, 6 * u, 6 * u, "#e8b8c0", 1.2 * u); p.dot(x + dx * u, y + dy * u, 1.8 * u, "#e8c45a"); }
  });
  p.poly(body, null, 2.6 * u);
  p.band([[x - 39 * u, y - 16 * u], [x + 39 * u, y - 16 * u]], "#6a3e22", 6 * u, 1.3 * u);
  p.poly(rrect(x - 5 * u, y - 21 * u, x + 5 * u, y - 10 * u, 1.5 * u), "#d8b04a", 1.6 * u);
};
/** a hat held upside down in the hand at (x, y): brim ellipse above, crown below */
const heldHat = (p: Pen, o: Outfit, x: number, y: number, u: number) => {
  const c = o.hatCol ?? "#34303a", tall = o.hat === "top";
  p.poly(ellPts(x, y + 4 * u, 22 * u, tall ? 34 * u : 26 * u, 0, 180), c, 2.8 * u);
  p.ell(x, y + 2 * u, 36 * u, 7.5 * u, shade(c, 0.78), 2.8 * u);
  p.band([[x - 20 * u, y + 11 * u], [x + 20 * u, y + 11 * u]], shade(c, 0.55), 3.4 * u, 0);
};
/** medic kit bag hanging from its handle; (x, y) = the grip */
const medBag = (p: Pen, x: number, y: number, u: number) => {
  p.stroke(curve([x - 11 * u, y + 8 * u], [x, y - 3 * u], [x + 11 * u, y + 8 * u]), 4.6 * u);
  p.stroke(curve([x - 11 * u, y + 8 * u], [x, y - 3 * u], [x + 11 * u, y + 8 * u]), 2.2 * u, "#8a8456");
  p.poly(rrect(x - 23 * u, y + 6 * u, x + 23 * u, y + 37 * u, 5 * u), "#6a6a3e", 2.4 * u);
  p.poly(rrect(x - 23 * u, y + 6 * u, x + 23 * u, y + 16 * u, 4 * u), "#585832", 1.6 * u);
  p.poly(rrect(x - 8 * u, y + 19 * u, x + 8 * u, y + 32 * u, 2 * u), "#f4f1e8", 1.4 * u);
  for (const k of [-1, 1]) p.dot(x + k * 15 * u, y + 12 * u, 1.8 * u, BRASS);
};
/** a GI boot, held at the top of the shaft (x, y), rotated deg */
const boot = (p: Pen, x: number, y: number, u: number, deg: number, s = 1) => {
  const T = (pts: P2[]) => rotPts(pts.map(([px, py]) => [x + s * px * u, y + py * u] as P2), rad(deg), x, y);
  p.poly(T([[-7, 0], [7, 0], [8, 26], [23, 28], [26, 36], [-8, 36]]), "#6a4428", 2.2 * u);
  p.band(T([[-9, 37], [27, 37]]), "#2a1a12", 3 * u, 0.8 * u);
  for (let i = 0; i < 3; i++) p.stroke(T([[-4, 6 + i * 7], [4, 8 + i * 7]]), 1.2 * u, "#d8c48a");
};
/** a length of rope (ink rim + hemp) along a polyline */
const ropeLine = (p: Pen, pts: P2[], u: number) => { p.stroke(pts, 6.6 * u); p.stroke(pts, 4 * u, "#cdb27a"); };

export type FigOpts = {
  expr?: string; arms?: string; facing?: number; phase?: number; walk?: boolean; lid?: number; open?: number; look?: number;
  light?: number; seed?: number; headTilt?: number; tilt?: number; chew?: number; back?: boolean; glint?: number; chain?: boolean; steam?: boolean;
  /** plaster on the nose */
  bandage?: boolean;
  /** text chalked on the held board (arms "board") */
  board?: string;
  /** Medal of Honor on its blue ribbon at the neck */
  medal?: boolean;
};
type Arm = { pts: [P2, P2, P2]; layer: 0 | 1 | 2; hand?: "dot" | "finger" | "blade" | "none" | "palm" | "fist"; wrap?: boolean }; // 0 behind torso, 1 over torso, 2 over face

/** front (or 3/4) figure in the 600 x 1000 design space */
export const drawFigure = (p: Pen, o0: Outfit, fo: FigOpts) => {
  const { expr = "neutral", arms: armsIn = "down", facing = 0, phase = 0, walk = false, lid = 0, open = 0, look = 0, light = DEF_LIGHT, seed = 1,
    headTilt = 0, tilt = 0, chew = 0, back = false, glint = 0 } = fo;
  const arms = armsIn === "crossed" ? "cross" : armsIn;
  const fence = arms === "fence", bath = arms === "bath";
  const kneel = arms === "pray" || arms === "tie", brace = arms === "rope";
  // in the bath: bare-chested (the hat, moustache and monocle stay on)
  const o1: Outfit = bath ? { ...o0, style: "bare", coat: o0.head ?? WHITE_HEAD, sleeve: o0.head ?? WHITE_HEAD, rollSleeve: false, garters: undefined, cuffs: undefined,
    medals: false, epaulettes: undefined, sash: undefined, apron: undefined, pattern: undefined, patches: false, belt: undefined } : o0;
  // hat raised in the hand: off the head (a bonnet stays on; she waves a hanky instead)
  const o: Outfit = (arms === "hatUp" || arms === "bow") && o1.hat && o1.hat !== "bonnet" ?{ ...o1, hat: null, hair: o1.hair ?? "crop", hairCol: o1.hairCol ?? "#5a3a24" } : o1;
  const Bd = BUILD[o.build ?? "adult"], skin = o.head ?? WHITE_HEAD, two = Math.PI * 2;
  const F = faceOf(expr);
  const H = headBlob(seed, Bd.a, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  if (F.extra === "cheeks") { H.egg = 0.06; H.nBot = 2.6; }
  if (o.jaw) { H.egg = o.jaw; H.nBot = 2.9; }
  const tall = (1 + Bd.torso + Bd.legs) * HH, sole = 975, s = facing || 1;
  const bob = walk ? 0.018 * tall * Math.cos(2 * two * phase) : 0;
  const torsoBot = sole - (kneel ? 0.5 : 1) * Bd.legs * HH + bob;
  const chin = torsoBot - Bd.torso * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5.2 * u;
  const limbW = 3.4 * u, rim = 1.7 * u;
  const pantsC = o.pants, coatC = o.coat;
  // ---- legs + feet ----
  p.rot = null;
  const L = walk ? 34 : 0;
  if (bath) { p.g.save(); p.g.beginPath(); p.g.rect(-200, -300, 1000, BATH_Y + 300); p.g.clip(); }
  if (!fence && !bath) for (const [side, ph] of [[-1, 0], [1, 0.5]] as const) {
    if (kneel) { // knees on the ground, shins folded away under the body: just the boot toes peek out behind the knees
      const hx = 300 + side * 15 * u, K: P2 = [300 + side * 25 * u, sole - 8 * u];
      p.tube([[K[0] + side * 4 * u, sole - 3 * u], [K[0] + side * 19 * u, sole - 1 * u]], 5.2 * u, o.shoes, 1.6 * u);
      p.tube(curve([hx, hipY], [(hx + K[0]) / 2 + side * 3 * u, (hipY + K[1]) / 2], K), limbW * 1.2, pantsC, rim);
      continue;
    }
    // climbing / crawling cycles (phase from the pose's cyc): the knees alternate with the hands
    const cyc = Math.sin(two * phase);
    const up = arms === "climb" ? 70 * (0.5 - 0.5 * side * cyc) : arms === "crawl" ? 34 * (0.5 + 0.5 * side * cyc) : Math.max(0, Math.sin(two * (phase + ph))) * L;
    const swing = walk ? Math.sin(two * (phase + ph)) * 6 * u : 0;
    const hx = 300 + side * 15 * u, fx = 300 + side * (brace ? 36 : 22) * u + swing, fy = sole - 4 * u - up;
    const k: P2 = [(hx + fx) / 2 + side * (1.5 * u + up * 0.12), (hipY + fy) / 2 - up * 0.08];
    const leg = curve([hx, hipY], k, [fx, fy]);
    if (o.bareLegs) { // giant: thick bare legs, bare feet with toes
      const lw = limbW * (o.legK ?? 1);
      p.tube(leg, lw, skin, rim);
      p.tube([[fx - side * 3 * u, fy], [fx + side * 14 * u, fy + 0.5 * u]], 6.5 * u * (o.legK ?? 1) / 1.4, skin, 1.7 * u);
      for (let i = 0; i < 4; i++) p.dot(fx + side * (13 + 3.2 * i) * u * 1.0, fy + (0.5 - 0.5 * i) * u + 1.8 * u, 2.5 * u - 0.2 * i * u, skin);
      for (let i = 0; i < 4; i++) p.arc(fx + side * (13.5 + 3.2 * i) * u, fy + (2.3 - 0.5 * i) * u, 2.1 * u, 2.1 * u, 0, 360, 0.9 * u);
      continue;
    }
    if (o.camo) {
      const lw = limbW * (o.legK ?? 1);
      camoTube(p, leg, lw, rim, seed * 3 + side + 7, u);
      if (o.boots) p.tube(leg.slice(Math.floor(leg.length * 0.76)), lw * 1.14, o.boots, rim);
      p.tube([[fx - side * 3 * u, fy], [fx + side * 14 * u, fy + 0.5 * u]], 6.4 * u, o.boots ?? o.shoes, 1.7 * u);
      continue;
    }
    if (o.rolled) {
      const cut = Math.floor(leg.length * 0.62);
      p.tube(leg.slice(0, cut + 1), limbW * 1.25, pantsC, rim);
      p.tube(leg.slice(cut), limbW * 0.9, skin, rim);
      const [cx0, cy0] = leg[cut];
      p.poly(rrect(cx0 - 6 * u, cy0 - 3 * u, cx0 + 6 * u, cy0 + 4 * u, 2 * u), shade(pantsC, 0.85), 1.6 * u);
    } else p.tube(leg, limbW, pantsC, rim);
    p.tube([[fx - side * 2 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 5.2 * u, o.shoes, 1.6 * u);
  }
  // ---- 1880s bustle skirt: drawn over the legs, under the bodice (hem lifts to show shoe toes) ----
  if (o.skirt && !fence && !bath && !kneel) {
    const sk = o.skirt,tr = o.skirtTrim ?? mix(sk, "#ffffff", 0.55), Tw = ((Bd.tw / 2) * W) / 1.06, top = torsoBot - 0.3 * HH, hem = sole - 12 * u - (walk ? 6 * u * Math.abs(Math.sin(two * phase)) : 0);
    const bx = 300 - s * 1.5 * Tw, by = torsoBot + 0.18 * HH;
    const bust = ellPts(bx, by, 0.56 * Tw, 0.3 * HH, 0, 360, -s * 18);
    p.gradFill(bust, sk, mul(sk, [0.7, 0.68, 0.78]), light, 0.3);
    p.poly(bust, null, ow * 0.8);
    const Lf: P2[] = [[300 - 0.78 * Tw, top]], Rg: P2[] = [];
    for (let i = 0; i <= 8; i++) { const t = i / 8; Lf.push([300 - (0.78 + 0.95 * t ** 0.8) * Tw, top + (hem - top) * t]); Rg.push([300 + (0.78 + 0.95 * t ** 0.8) * Tw, top + (hem - top) * t]); }
    const hemPts: P2[] = [];
    for (let i = 0; i <= 16; i++) { const x = 300 - 1.73 * Tw + 3.46 * Tw * (i / 16); hemPts.push([x, hem + 5 * u * Math.sin(i * 2.2) + 4 * u * (i % 2)]); }
    const skirt: P2[] = [[300 + 0.78 * Tw, top], ...Rg, ...hemPts.reverse(), ...Lf.slice(1).reverse(), [300 - 0.78 * Tw, top]];
    p.gradFill(skirt, sk, mul(sk, [0.68, 0.66, 0.78]), light, 0.25);
    p.clip(skirt, () => {
      for (const k of [-1, 1]) p.stroke(curve([300 + k * 0.4 * Tw, top + 0.15 * HH], [300 + k * 0.7 * Tw, top + 0.5 * HH], [300 + k * 1.2 * Tw, hem - 8 * u]), 1.8 * u, mul(sk, [0.62, 0.6, 0.72]));
      // draped overskirt swag, caught up at the back-side hip in a ribbon bow
      const swag: P2[] = [[300 - s * 1.3 * Tw, top + 0.05 * HH], [300 + s * 1.1 * Tw, top + 0.05 * HH], [300 + s * 1.3 * Tw, top + 0.5 * HH], ...curve([300 + s * 1.3 * Tw, top + 0.5 * HH], [300, top + 0.34 * HH], [300 - s * 1.5 * Tw, top + 0.56 * HH], 14)];
      p.gradFill(swag, mix(sk, "#ffffff", 0.16), mul(sk, [0.74, 0.72, 0.82]), light, 0.25);
      p.poly(swag, null, 1.8 * u);
      for (let i = 0; i < 6; i++) p.stroke(curve([300 - s * 1.2 * Tw + i * 0.4 * Tw * s * 1.3, top + 0.1 * HH], [300 - s * 1.1 * Tw + i * 0.4 * Tw * s * 1.3, top + 0.3 * HH], [300 - s * 1.0 * Tw + i * 0.4 * Tw * s * 1.2, top + 0.45 * HH]), 1.1 * u, mul(sk, [0.66, 0.64, 0.76]));
      for (const [y0, hh] of [[hem - 26 * u, 10 * u], [hem - 52 * u, 8 * u]] as const) { p.band([[300 - 2 * Tw, y0], [300 + 2 * Tw, y0]], tr, hh, 1.2 * u); for (let x = 300 - 1.7 * Tw; x < 300 + 1.7 * Tw; x += 9 * u) p.dot(x, y0, 1.1 * u, mix(tr, INK, 0.5)); }
      p.band([[300 - 2 * Tw, hem - 4 * u], [300 + 2 * Tw, hem - 4 * u]], tr, 9 * u, 0);
    });
    p.poly(skirt, null, ow * 0.85);
    const bwx = 300 - s * 1.12 * Tw, bwy = top + 0.28 * HH, bc = o.bustleBow ?? tr;
    for (const k of [-1, 1]) p.tube([[bwx, bwy], [bwx + k * 10 * u, bwy + 0.26 * HH]], 6 * u, bc, 1.6 * u);
    for (const k of [-1, 1]) p.ell(bwx + k * 16 * u, bwy - 2 * u, 17 * u, 10 * u, bc, 2 * u, 0, 360, k * 22);
    p.ell(bwx, bwy, 6.5 * u, 6.5 * u, bc, 2 * u);
  }
  // ---- upper body ----
  const sway = walk ? 1.2 * Math.sin(two * phase) : 0;
  const A = tilt + sway;
  p.rot = A ? [rad(A), 300, hipY] : null;
  const bot = o.long ? torsoBot + 0.34 * HH : torsoBot;
  const T: Blob = { a: ((Bd.tw / 2) * W) / 1.06, b: 0.5 * (bot - (chin - 0.25 * HH)), nTop: 2.2, nBot: o.long ? 3.2 : 2.6,
    egg: o.build === "belly" ? 0.26 : o.build === "stout" ? 0.17 : o.long ? 0.2 : 0.12,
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
    case "magnifier": case "magnify": {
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
    case "map": { // both hands hold a folded field map open at the chest
      const Hd1: P2 = [tcx - 40 * u, chin + 0.5 * HH], Hd2: P2 = [tcx + 40 * u, chin + 0.5 * HH];
      armList.push({ pts: [sh(-1), [tcx - 1.12 * T.a - 4 * u, sh(-1)[1] + 0.42 * HH], Hd1], layer: 1, hand: "none" });
      armList.push({ pts: [sh(1), [tcx + 1.12 * T.a + 4 * u, sh(1)[1] + 0.42 * HH], Hd2], layer: 1, hand: "none" });
      propsL[1].push(() => { mapSheet(p, tcx, chin + 0.36 * HH, u); p.dot(Hd1[0], Hd1[1], 6 * u); p.dot(Hd2[0], Hd2[1], 6 * u); });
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
      const Hd: P2 = [out(48), chin + 0.1 * HH];
      armList.push({ pts: [SR, [out(22), SR[1] + 0.16 * HH], Hd], layer: 1, hand: "none" });
      // the general reaches out at neck height, the Medal of Honor dangling from his fingers on its blue ribbon
      propsL[1].push(() => {
        p.band([[Hd[0], Hd[1]], [Hd[0], Hd[1] + 13 * u]], "#4a86c8", 5 * u, 1.2 * u);
        p.poly(starPts(Hd[0], Hd[1] + 23 * u, 11 * u, 4.8 * u), GOLD, 1.8 * u);
        p.dot(Hd[0], Hd[1] + 23 * u, 2.6 * u, "#3f8a4a");
        p.dot(Hd[0], Hd[1], 6 * u);
      });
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
    // ---------------- cobra-effect poses ----------------
    case "feed": { // reach down toward a basket with a milk bottle tipped to feed
      armList.push({ pts: hang(-R, 0), layer: 0 });
      const Hd: P2 = [out(44), torsoBot - 0.02 * HH];
      armList.push({ pts: [SR, [out(16), SR[1] + 0.34 * HH], Hd], layer: 1, hand: "none" });
      propsL[1].push(() => { milkBottle(p, Hd[0] - 4 * u * R, Hd[1], u, R > 0 ? 38 : 142); p.dot(Hd[0], Hd[1], 6 * u); });
      break;
    }
    case "armsOut": case "up": {
      for (const side of [-1, 1]) {
        const S = sh(side), ox = tcx + side * 1.12 * T.a;
        const jit = 5 * u * Math.sin(seed * 3 + side);
        const pts: [P2, P2, P2] = arms === "armsOut" ? [S, [ox + side * 30 * u, S[1] - 0.02 * HH], [ox + side * 62 * u, S[1] - 0.3 * HH]]
          : [S, [ox + side * 18 * u, S[1] - 0.28 * HH], [ox + side * 28 * u + jit, S[1] - 0.74 * HH]];
        armList.push({ pts, layer: 0, hand: "palm" });
      }
      break;
    }
    case "pay": { // hand forward at desk height with a gold coin
      armList.push({ pts: hang(-R, 0), layer: 0 });
      const Hd: P2 = [tcx + R * 0.95 * T.a, torsoBot - 0.16 * HH];
      armList.push({ pts: [SR, [out(14), SR[1] + 0.42 * HH], Hd], layer: 1, hand: "fist" });
      propsL[1].push(() => coin(p, Hd[0] + 5 * u * R, Hd[1] - 11 * u, u, 11));
      break;
    }
    case "holdUp": { // fist out to SCREEN RIGHT at chin height; a COBRA card (expr "limp") hangs from (452, chin)
      armList.push({ pts: [sh(-1), [tcx - 1.12 * T.a - 22 * u, sh(-1)[1] + 0.3 * HH], [tcx - 0.85 * T.a, torsoBot - 0.3 * HH]], layer: 0, hand: "none" });
      const S = sh(1);
      armList.push({ pts: [S, [S[0] + 30 * u, S[1] + 0.3 * HH], [452, chin + 4 * u]], layer: 1, hand: "fist" });
      break;
    }
    case "ladle": {
      armList.push({ pts: hang(-R, 0), layer: 0 });
      const Hd: P2 = [out(18), SR[1] + 0.4 * HH];
      armList.push({ pts: [SR, [out(8), SR[1] + 0.3 * HH], Hd], layer: 1, hand: "none" });
      propsL[1].push(() => ladle(p, Hd[0], Hd[1], u, R));
      break;
    }
    case "hammerUp": case "hammerDown": {
      const up = arms === "hammerUp";
      armList.push({ pts: [SL, [tcx - R * (1.12 * T.a + 22 * u), SL[1] + 0.3 * HH], [tcx - R * 0.85 * T.a, torsoBot - 0.3 * HH]], layer: 0, hand: "none" });
      const Hd: P2 = up ? [out(12), hc - 0.48 * HH] : [out(50), SR[1] + 0.12 * HH];
      armList.push({ pts: up ? [SR, [out(32), SR[1] - 0.18 * HH], Hd] : [SR, [out(24), SR[1] + 0.02 * HH], Hd], layer: up ? 2 : 1, hand: "none" });
      propsL[up ? 2 : 1].push(() => hammer(p, Hd[0], Hd[1], u, up ? (R > 0 ? -118 : -62) : (R > 0 ? 28 : 152), !up));
      break;
    }
    case "dust": { // clapping the dust off his hands
      const y = SR[1] + 0.36 * HH;
      for (const side of [-1, 1]) armList.push({ pts: [sh(side), [tcx + side * (1.12 * T.a + 8 * u), sh(side)[1] + 0.36 * HH], [tcx + side * 6 * u, y - side * 3 * u]], layer: 1, hand: "palm" });
      propsL[1].push(() => {
        for (const [dx, dy, r] of [[-26, -10, 6], [-12, -24, 8], [6, -16, 6], [22, -28, 7], [30, -8, 5], [-34, -26, 5], [2, -36, 5]] as const)
          p.ell(tcx + dx * u, y + dy * u, r * u, r * u, "#ece0c6", 1.2 * u);
      });
      break;
    }
    case "chin": { // thinking: fist under the chin, other arm across the belly
      armList.push({ pts: [SL, [tcx - R * 0.95 * T.a, SL[1] + 0.42 * HH], [tcx + R * 0.45 * T.a, SL[1] + 0.4 * HH]], layer: 1, hand: "none" });
      const Hd: P2 = [300 + 14 * u * R + 8 * u * facing, hc + H.b + 3 * u];
      armList.push({ pts: [SR, [tcx + R * 0.55 * T.a, SR[1] + 0.4 * HH], Hd], layer: 2, hand: "fist" });
      break;
    }
    case "cheeks": // hands slapped to the cheeks
      for (const side of [-1, 1]) {
        const Hd: P2 = [300 + side * 0.93 * H.a + 8 * u * facing, hc + 0.22 * H.b];
        armList.push({ pts: [sh(side), [tcx + side * (1.12 * T.a + 24 * u), sh(side)[1] + 0.22 * HH], Hd], layer: 2, hand: "palm" });
      }
      break;
    case "slap": { // flat palm slapped forward at head height
      armList.push({ pts: hang(-R, 0), layer: 0 });
      const Hd: P2 = [out(46), hc + 0.02 * HH];
      armList.push({ pts: [SR, [out(30), SR[1] - 0.0 * HH], Hd], layer: 1, hand: "palm" });
      propsL[1].push(() => { for (let i = 0; i < 5; i++) { const a = rad(-70 + i * 35) * R + (R < 0 ? Math.PI : 0); p.stroke([[Hd[0] + Math.cos(a) * 18 * u, Hd[1] + Math.sin(a) * 18 * u], [Hd[0] + Math.cos(a) * 30 * u, Hd[1] + Math.sin(a) * 30 * u]], 3 * u, "#fff3a0"); } });
      break;
    }
    case "grab": // both fists reaching up toward the facing side
      armList.push({ pts: [SL, [tcx + R * 0.15 * T.a, SL[1] + 0.26 * HH], [out(16), hc + 0.16 * HH]], layer: 1, hand: "fist" });
      armList.push({ pts: [SR, [out(30), SR[1] + 0.04 * HH], [out(34), hc - 0.14 * HH]], layer: 1, hand: "fist" });
      break;
    case "rip": { // one arm flung up-back with a torn scrap, the other forward with the rest; scraps flying
      const Hd1: P2 = [tcx - R * (1.12 * T.a + 40 * u), hc - 0.18 * HH], Hd2: P2 = [out(40), SR[1] + 0.2 * HH];
      armList.push({ pts: [SL, [tcx - R * (1.12 * T.a + 28 * u), SL[1] - 0.02 * HH], Hd1], layer: 0, hand: "fist" });
      armList.push({ pts: [SR, [out(20), SR[1] + 0.25 * HH], Hd2], layer: 1, hand: "fist" });
      propsL[1].push(() => {
        scrap(p, Hd1[0], Hd1[1] - 12 * u, u, -25, 1.4); scrap(p, Hd2[0] + 10 * u * R, Hd2[1] - 8 * u, u, 30, 1.4);
        for (let i = 0; i < 4; i++) scrap(p, 300 + R * (70 + 30 * i) * u * 0.9, hc - (40 - 25 * i) * u, u, 50 * i - 30, 0.7);
      });
      break;
    }
    case "lid": { // basket lid raised high
      armList.push({ pts: hang(-R, 0), layer: 0 });
      const Hd: P2 = [out(24), hc - 0.32 * HH];
      armList.push({ pts: [SR, [out(30), SR[1] - 0.1 * HH], Hd], layer: 2, hand: "none" });
      propsL[2].push(() => { lidDisc(p, Hd[0] + 10 * u * R, Hd[1] - 4 * u, u, -18 * R); p.dot(Hd[0], Hd[1], 6 * u); });
      break;
    }
    case "basket": { // a stack of two baskets carried in front
      const y = torsoBot - 0.02 * HH;
      for (const side of [-1, 1]) armList.push({ pts: [sh(side), [tcx + side * (1.12 * T.a + 10 * u), sh(side)[1] + 0.4 * HH], [tcx + side * 0.98 * T.a, y]], layer: 1, hand: "none" });
      propsL[1].push(() => {
        basket(p, tcx, y - 0.3 * HH, u, 1.8 * T.a, 0.28 * HH);
        basket(p, tcx, y - 0.02 * HH, u, 2.05 * T.a, 0.3 * HH);
        for (const side of [-1, 1]) p.dot(tcx + side * 0.98 * T.a, y, 6 * u);
      });
      break;
    }
    case "lantern": {
      armList.push({ pts: hang(-R, -swg), layer: 0 });
      const Hd: P2 = [out(30), SR[1] + 0.5 * HH];
      armList.push({ pts: [SR, [out(14), SR[1] + 0.3 * HH], Hd], layer: 1, hand: "none" });
      propsL[1].push(() => { lantern(p, Hd[0], Hd[1], u); p.dot(Hd[0], Hd[1], 6 * u); });
      break;
    }
    case "climb": // both fists up high on the fence top, one knee raised
      for (const side of [-1, 1]) { // hand over hand: one fist reaches high while the other pulls down to the shoulder
        const dy = 0.34 * HH * (0.5 + 0.5 * side * Math.sin(Math.PI * 2 * phase));
        armList.push({ pts: [sh(side), [tcx + side * (1.12 * T.a + 20 * u), sh(side)[1] - 0.22 * HH + 0.5 * dy], [300 + side * (H.a + 12 * u), hc - H.b - 0.06 * HH + dy]], layer: 2, hand: "fist" });
      }
      break;
    case "dollar": {
      armList.push({ pts: hang(-R, 0), layer: 0 });
      const Hd: P2 = [out(40), SR[1] + 0.3 * HH];
      armList.push({ pts: [SR, [out(16), SR[1] + 0.34 * HH], Hd], layer: 1, hand: "none" });
      propsL[1].push(() => { dollar(p, Hd[0] + 18 * u * R, Hd[1] - 6 * u, u, -10 * R); p.dot(Hd[0], Hd[1], 6 * u); });
      break;
    }
    case "jar": {
      const y = SR[1] + 0.56 * HH;
      for (const side of [-1, 1]) armList.push({ pts: [sh(side), [tcx + side * (1.12 * T.a + 8 * u), sh(side)[1] + 0.36 * HH], [tcx + side * 17 * u, y - 14 * u]], layer: 1, hand: "none" });
      propsL[1].push(() => { jar(p, tcx, y, u, false, seed); for (const side of [-1, 1]) p.dot(tcx + side * 17 * u, y - 14 * u, 6 * u); });
      break;
    }
    case "jarOpen": {
      const Hj: P2 = [tcx - R * 0.35 * T.a, SR[1] + 0.48 * HH], Hl: P2 = [out(30), hc + 0.08 * HH];
      armList.push({ pts: [SL, [tcx - R * (1.12 * T.a + 8 * u), SL[1] + 0.36 * HH], Hj], layer: 1, hand: "none" });
      armList.push({ pts: [SR, [out(26), SR[1] + 0.05 * HH], Hl], layer: 1, hand: "none" });
      propsL[1].push(() => {
        jar(p, Hj[0], Hj[1] + 18 * u, u, true, seed); p.dot(Hj[0], Hj[1], 6 * u);
        p.poly(rotPts(rrect(Hl[0] - 17 * u, Hl[1] - 12 * u, Hl[0] + 17 * u, Hl[1] - 4 * u, 2 * u), rad(-20 * R), Hl[0], Hl[1]), "#c0453a", 2.2 * u); p.dot(Hl[0], Hl[1], 6 * u);
      });
      break;
    }
    case "bucket": { // a pail of limp cobras held out on the facing side
      armList.push({ pts: hang(-R, -swg), layer: 0 });
      const Hd: P2 = [out(26), torsoBot - 0.06 * HH];
      armList.push({ pts: [SR, [out(12), SR[1] + 0.32 * HH], Hd], layer: 1, hand: "none" });
      propsL[1].push(() => bucket(p, Hd[0], Hd[1], u));
      break;
    }
    // ---------------- clever-hans poses ----------------
    case "board": { // a small chalkboard held up in front of the chest, the pose text chalked big
      const bx = tcx + R * 8 * u, by = chin + 0.42 * HH, bw = 74 * u, bh = 50 * u;
      for (const side of [-1, 1]) armList.push({ pts: [sh(side), [tcx + side * (1.12 * T.a + 6 * u), sh(side)[1] + 0.34 * HH], [bx + side * (bw - 4 * u), by + 4 * u]], layer: 1, hand: "none" });
      propsL[1].push(() => { chalkboard(p, bx, by, bw, bh, u, fo.board ?? ""); for (const side of [-1, 1]) p.dot(bx + side * (bw - 4 * u), by + 4 * u, 6.5 * u); });
      break;
    }
    case "present": // showman's sweep: open palm out toward the facing side
      armList.push({ pts: hang(-R, 0), layer: 0 });
      armList.push({ pts: [SR, [out(26), SR[1] + 0.22 * HH], [out(58), SR[1] + 0.12 * HH]], layer: 1, hand: "palm" });
      break;
    case "lean": // hands clasped behind the back (cast.ts adds the forward lean)
      for (const side of [-1, 1]) armList.push({ pts: [sh(side), [tcx + side * 1.12 * T.a, sh(side)[1] + 0.42 * HH], [tcx + side * 0.35 * T.a, torsoBot - 0.08 * HH]], layer: 0, hand: "fist" });
      break;
    case "notebook": {
      const nx = tcx - R * 14 * u, ny = chin + 0.44 * HH, Hl: P2 = [nx - R * 16 * u, ny + 10 * u], Hd: P2 = [nx + R * 14 * u, ny - 2 * u];
      armList.push({ pts: [SL, [tcx - R * (1.12 * T.a + 6 * u), SL[1] + 0.36 * HH], Hl], layer: 1, hand: "none" });
      armList.push({ pts: [SR, [out(10), SR[1] + 0.4 * HH], Hd], layer: 1, hand: "none" });
      propsL[1].push(() => {
        notebook(p, nx, ny, u, -8 * R);
        p.band([[Hd[0], Hd[1]], [Hd[0] - R * 4 * u, Hd[1] - 22 * u]], "#e8b83a", 2.6 * u, 1 * u, "round");
        p.dot(Hl[0], Hl[1], 6 * u); p.dot(Hd[0], Hd[1], 6 * u);
      });
      break;
    }
    case "hat": { // an upturned top hat full of cards, held in front
      const hx = tcx + R * 4 * u, hy = torsoBot - 0.36 * HH;
      for (const side of [-1, 1]) armList.push({ pts: [sh(side), [tcx + side * (1.12 * T.a + 8 * u), sh(side)[1] + 0.38 * HH], [hx + side * 23 * u, hy + 14 * u]], layer: 1, hand: "none" });
      propsL[1].push(() => { hatOfCards(p, hx, hy, u); for (const side of [-1, 1]) p.dot(hx + side * 23 * u, hy + 14 * u, 6 * u); });
      break;
    }
    case "drawCard": { // one card drawn up out of the hat (back toward camera), the hat low in the other hand
      const hx = tcx - R * (1.12 * T.a + 8 * u), hy = torsoBot - 0.2 * HH;
      armList.push({ pts: [SL, [tcx - R * (1.12 * T.a + 6 * u), SL[1] + 0.4 * HH], [hx, hy + 8 * u]], layer: 1, hand: "none" });
      const Hd: P2 = [out(22), hc - 0.06 * HH];
      armList.push({ pts: [SR, [out(28), SR[1] + 0.1 * HH], Hd], layer: 2, hand: "none" });
      propsL[1].push(() => { hatOfCards(p, hx, hy, u * 0.8); p.dot(hx, hy + 8 * u, 6 * u); });
      propsL[2].push(() => { cardBack(p, Hd[0] + 2 * u * R, Hd[1] - 16 * u, u, 10 * R); p.dot(Hd[0], Hd[1], 6 * u); });
      break;
    }
    case "cardChest": { // a card pressed face-in to the chest
      const cx2 = tcx + 2 * u * facing, cy2 = chin + 0.32 * HH;
      for (const side of [-1, 1]) armList.push({ pts: [sh(side), [tcx + side * (1.12 * T.a + 4 * u), sh(side)[1] + 0.4 * HH], [cx2 + side * 10 * u, cy2 + 10 * u]], layer: 1, hand: "none" });
      propsL[1].push(() => { cardBack(p, cx2, cy2, u, -4, 1.3); for (const side of [-1, 1]) p.dot(cx2 + side * 10 * u, cy2 + 10 * u, 6 * u); });
      break;
    }
    case "chalk": { // arm up to the wall board with a stick of chalk
      armList.push({ pts: hang(-R, 0), layer: 0 });
      const Hd: P2 = [out(30), hc - 0.24 * HH];
      armList.push({ pts: [SR, [out(30), SR[1] + 0.02 * HH], Hd], layer: 2, hand: "fist" });
      propsL[2].push(() => p.band([[Hd[0] + R * 2 * u, Hd[1] - 2 * u], [Hd[0] + R * 12 * u, Hd[1] - 9 * u]], "#fbfaf4", 3.6 * u, 1 * u, "round"));
      break;
    }
    case "stethoscope": {
      armList.push({ pts: hang(-R, 0), layer: 0 });
      const Hd: P2 = [out(44), SR[1] + 0.2 * HH], tube = "#2a2a32", nk = chin + 0.42 * HH;
      armList.push({ pts: [SR, [out(22), SR[1] + 0.3 * HH], Hd], layer: 1, hand: "none" });
      propsL[1].push(() => {
        for (const k of [-1, 1]) p.stroke(curve([tcx + k * 0.55 * T.a, chin + 0.02 * HH], [tcx + k * 0.3 * T.a, chin + 0.3 * HH], [tcx - 0.1 * T.a, nk]), 3 * u, tube);
        p.stroke(curve([tcx - 0.1 * T.a, nk], [tcx + R * 0.6 * T.a, chin + 0.62 * HH], [Hd[0] + R * 6 * u, Hd[1]]), 3 * u, tube);
        p.ell(Hd[0] + R * 10 * u, Hd[1] - 2 * u, 7 * u, 7 * u, "#c9ccd2", 2 * u);
        p.dot(Hd[0], Hd[1], 6 * u);
      });
      break;
    }
    case "whip": { // ringmaster's whip cracking over his head
      armList.push({ pts: hang(-R, 0), layer: 0 });
      const Hd: P2 = [out(30), hc - 0.18 * HH];
      armList.push({ pts: [SR, [out(30), SR[1] + 0.02 * HH], Hd], layer: 2, hand: "none" });
      propsL[2].push(() => {
        const top: P2 = [Hd[0] + R * 3 * u, Hd[1] - 22 * u], tip: P2 = [top[0] - R * 40 * u, top[1] - 40 * u];
        p.band([[Hd[0] - R * 4 * u, Hd[1] + 12 * u], top], "#5a3420", 4 * u, 1.2 * u, "round");
        p.stroke(curve(top, [top[0] + R * 30 * u, top[1] - 50 * u], tip, 16), 2.2 * u);
        for (let i = 0; i < 5; i++) { const a = rad(i * 72 + 10); p.stroke([[tip[0] + Math.cos(a) * 5 * u, tip[1] + Math.sin(a) * 5 * u], [tip[0] + Math.cos(a) * 12 * u, tip[1] + Math.sin(a) * 12 * u]], 2 * u, "#f2b630"); }
        p.dot(Hd[0], Hd[1], 6 * u);
      });
      break;
    }
    case "poke": { // prodding with a cane
      armList.push({ pts: hang(-R, 0), layer: 0 });
      const Hd: P2 = [out(30), SR[1] + 0.24 * HH];
      armList.push({ pts: [SR, [out(14), SR[1] + 0.3 * HH], Hd], layer: 1, hand: "none" });
      propsL[1].push(() => { p.band([[Hd[0] - R * 14 * u, Hd[1] + 8 * u], [Hd[0] + R * 44 * u, Hd[1] - 14 * u]], "#8a5a34", 3 * u, 1.2 * u, "round"); p.dot(Hd[0], Hd[1], 6 * u); });
      break;
    }
    case "measure": { // a tape measure stretched between both hands
      const y = SR[1] + 0.22 * HH, x0 = tcx - (1.12 * T.a + 30 * u), x1 = tcx + (1.12 * T.a + 30 * u);
      armList.push({ pts: [sh(-1), [tcx - (1.12 * T.a + 14 * u), sh(-1)[1] + 0.3 * HH], [x0, y]], layer: 1, hand: "none" });
      armList.push({ pts: [sh(1), [tcx + (1.12 * T.a + 14 * u), sh(1)[1] + 0.3 * HH], [x1, y]], layer: 1, hand: "none" });
      propsL[1].push(() => {
        p.band([[x0, y], [x1, y]], "#f2c84a", 6 * u, 1.2 * u);
        for (let x = x0 + 6 * u; x < x1 - 4 * u; x += 6 * u) p.stroke([[x, y - 3 * u], [x, y]], 0.9 * u);
        p.dot(x0, y, 6.5 * u); p.dot(x1, y, 6.5 * u);
      });
      break;
    }
    case "report": { // the commission's verdict held up: NO TRICK FOUND
      const ry = chin + 0.36 * HH;
      for (const side of [-1, 1]) armList.push({ pts: [sh(side), [tcx + side * (1.12 * T.a + 6 * u), sh(side)[1] + 0.36 * HH], [tcx + side * 36 * u, ry + 18 * u]], layer: 1, hand: "none" });
      propsL[1].push(() => {
        p.poly(rrect(tcx - 42 * u, ry - 30 * u, tcx + 42 * u, ry + 30 * u, 2 * u), "#fbf8ee", 2.4 * u);
        textIn(p, ["NO TRICK", "FOUND"], tcx, ry - 5 * u, 72 * u, 36 * u, INK);
        for (let i = 0; i < 2; i++) p.stroke([[tcx - 30 * u, ry + (18 + 5 * i) * u], [tcx + 30 * u, ry + (18 + 5 * i) * u]], 1 * u, "#9aa4b8");
        for (const side of [-1, 1]) p.dot(tcx + side * 36 * u, ry + 18 * u, 6 * u);
      });
      break;
    }
    case "clap": case "clapOut": {
      const y = chin + 0.26 * HH, gap = arms === "clap" ? 4 * u : 34 * u;
      for (const side of [-1, 1]) armList.push({ pts: [sh(side), [tcx + side * (1.12 * T.a + 6 * u), sh(side)[1] + 0.34 * HH], [tcx + side * gap, y]], layer: 1, hand: "palm" });
      if (arms === "clap") propsL[1].push(() => { for (const k of [-1, 1]) for (let i = 0; i < 3; i++) { const a = rad(-60 + i * 30); p.stroke([[tcx + k * Math.cos(a) * 18 * u, y + Math.sin(a) * 18 * u], [tcx + k * Math.cos(a) * 27 * u, y + Math.sin(a) * 27 * u]], 2.2 * u); } });
      break;
    }
    case "hatUp": { // hat (or a hanky) waved high
      armList.push({ pts: hang(-R, 0), layer: 0 });
      const Hd: P2 = [out(22), hc - 0.44 * HH];
      armList.push({ pts: [SR, [out(30), SR[1] - 0.1 * HH], Hd], layer: 2, hand: "none" });
      propsL[2].push(() => {
        if (o0.hat === "bonnet" || !o0.hat) p.poly(rotPts(rrect(Hd[0] - 4 * u, Hd[1] - 30 * u, Hd[0] + 18 * u, Hd[1] - 2 * u, 2 * u), rad(-14 * R), Hd[0], Hd[1]), "#fbf8f0", 2 * u);
        else {
          const c = o0.hatCol ?? "#34303a", y = Hd[1] - 10 * u;
          p.ell(Hd[0], y + 6 * u, 34 * u, 7 * u, shade(c, 0.9), 2.8 * u, 0, 360, -12 * R);
          p.poly(rotPts(ellPts(Hd[0], y + 4 * u, 24 * u, o0.hat === "top" ? 36 * u : 24 * u, 180, 360), rad(-12 * R), Hd[0], y), c, 2.8 * u);
        }
        p.dot(Hd[0], Hd[1], 6 * u);
      });
      break;
    }
    case "grope": // blindfolded: both arms out in front, feeling the air
      for (const side of [-1, 1]) armList.push({ pts: [sh(side), [tcx + side * (1.12 * T.a + 22 * u), sh(side)[1] + 0.12 * HH], [tcx + side * (1.12 * T.a + 40 * u), sh(side)[1] - 0.04 * HH + side * 4 * u]], layer: 1, hand: "palm" });
      break;
    // ---------------- the medic who refused a gun ----------------
    case "medkit": { // kit bag carried by its handle at the facing side
      armList.push({ pts: hang(-R, -swg), layer: 0 });
      const pts = hang(R, 0.15);
      armList.push({ pts, layer: 1, hand: "none" });
      propsL[1].push(() => { medBag(p, pts[2][0] + 3 * u * R, pts[2][1], u); p.dot(pts[2][0], pts[2][1], 6 * u); });
      break;
    }
    case "medkitUp": { // kit bag held up at the chest in both hands
      const bx = tcx + R * 4 * u, by = chin + 0.26 * HH;
      for (const side of [-1, 1]) armList.push({ pts: [sh(side), [tcx + side * (1.12 * T.a + 8 * u), sh(side)[1] + 0.36 * HH], [bx + side * 21 * u, by + 16 * u]], layer: 1, hand: "none" });
      propsL[1].push(() => { medBag(p, bx, by, u); for (const side of [-1, 1]) p.dot(bx + side * 21 * u, by + 16 * u, 6 * u); });
      break;
    }
    case "refuse": { // both open palms out: "no rifle"
      for (const side of [-1, 1]) {
        if (!facing) {
          armList.push({ pts: [sh(side), [tcx + side * (1.12 * T.a + 14 * u), sh(side)[1] + 0.3 * HH], [tcx + side * (1.12 * T.a + 24 * u), sh(side)[1] - 0.02 * HH]], layer: 1, hand: "palm" });
          continue;
        }
        const near = side === R;
        const Hd: P2 = [tcx + R * (1.12 * T.a + (near ? 34 : 22) * u), SR[1] + (near ? -0.02 : 0.1) * HH];
        armList.push({ pts: [sh(side), [tcx + R * (0.7 * T.a + (near ? 22 : 6) * u), sh(side)[1] + 0.34 * HH], Hd], layer: near ? 1 : 0, hand: "palm" });
      }
      break;
    }
    case "pray": { // kneeling, palms pressed together under the chin
      const Hp: P2 = [tcx + 4 * u * facing, chin + 0.3 * HH];
      for (const side of [-1, 1]) armList.push({ pts: [sh(side), [tcx + side * (0.95 * T.a + 6 * u), sh(side)[1] + 0.44 * HH], [Hp[0] + side * 4 * u, Hp[1] + 10 * u]], layer: 1, hand: "none" });
      propsL[1].push(() => {
        p.poly([[Hp[0], Hp[1] - 22 * u], [Hp[0] + 6 * u, Hp[1] - 8 * u], [Hp[0] + 7 * u, Hp[1] + 8 * u], [Hp[0] + 4 * u, Hp[1] + 14 * u], [Hp[0] - 4 * u, Hp[1] + 14 * u],
          [Hp[0] - 7 * u, Hp[1] + 8 * u], [Hp[0] - 6 * u, Hp[1] - 8 * u]], INK, 0);
        p.stroke([[Hp[0], Hp[1] - 16 * u], [Hp[0], Hp[1] + 10 * u]], 1 * u, "#7a5a44");
      });
      break;
    }
    case "tie": { // kneeling, knotting a rope in front of him; both ends run off along the ground
      const Hl: P2 = [tcx - 12 * u, torsoBot - 0.04 * HH], Hr: P2 = [tcx + 12 * u, torsoBot - 0.08 * HH];
      for (const [side, Hd] of [[-1, Hl], [1, Hr]] as const) armList.push({ pts: [sh(side), [tcx + side * (1.12 * T.a + 6 * u), sh(side)[1] + 0.42 * HH], Hd], layer: 1, hand: "none" });
      propsL[1].push(() => {
        ropeLine(p, curve([tcx - 1.9 * T.a, sole - 5 * u], [tcx - 1.0 * T.a, torsoBot + 0.1 * HH], Hl), u);
        ropeLine(p, curve(Hr, [tcx + 1.1 * T.a, torsoBot + 0.18 * HH], [tcx + 1.9 * T.a, sole - 3 * u]), u);
        ropeLine(p, curve(Hl, [tcx, torsoBot - 0.2 * HH], Hr), u);
        p.poly(ellPts(tcx, torsoBot - 0.02 * HH, 9 * u, 7 * u), null, 6.6 * u); p.poly(ellPts(tcx, torsoBot - 0.02 * HH, 9 * u, 7 * u), null, 4 * u, "#cdb27a");
        p.dot(Hl[0], Hl[1], 6.5 * u); p.dot(Hr[0], Hr[1], 6.5 * u);
      });
      break;
    }
    case "rope": { // braced and leaning back (cast.ts adds the lean), rope over the far shoulder, paid out through both fists
      const rc = Math.sin(Math.PI * 2 * phase); // hand over hand: the front fist reaches along the rope while the back fist hauls in
      const Hf: P2 = [out(20 + 12 * rc), SR[1] + (0.3 - 0.06 * rc) * HH], Hb: P2 = [tcx + R * (0.35 - 0.3 * rc) * T.a, SR[1] + (0.4 + 0.05 * rc) * HH];
      armList.push({ pts: [SL, [tcx - R * 0.45 * T.a, SL[1] + 0.42 * HH], Hb], layer: 1, hand: "none" });
      armList.push({ pts: [SR, [out(8), SR[1] + 0.3 * HH], Hf], layer: 1, hand: "none" });
      propsL[1].push(() => {
        ropeLine(p, curve([tcx - R * 0.95 * T.a, chin - 0.03 * HH], [tcx - R * 0.15 * T.a, chin + 0.22 * HH], Hb), u);
        ropeLine(p, [Hb, Hf], u);
        const w = p.P(Hf[0], Hf[1]), saved = p.rot, gy = sole - 7 * u, cx0 = w[0] + R * 22 * u;
        p.rot = null; // the slack runs down to a coil on the ground (unrotated by the lean)
        ropeLine(p, curve(w, [w[0] + R * 20 * u, (w[1] + gy) / 2], [cx0 + R * 14 * u, gy - 3 * u]), u);
        for (let i = 0; i < 3; i++) { const e = ellPts(cx0, gy - i * 3 * u, (22 - i * 3) * u, (7 - i) * u); p.poly(e, null, 6.6 * u); p.poly(e, null, 4 * u, "#cdb27a"); }
        p.rot = saved;
        p.dot(Hb[0], Hb[1], 6.5 * u); p.dot(Hf[0], Hf[1], 6.5 * u);
      });
      break;
    }
    case "drag": // walking backwards, both fists low gripping a wounded man's shoulder straps
      for (const side of [-1, 1]) armList.push({ pts: [sh(side), [tcx + side * (1.12 * T.a + 14 * u), sh(side)[1] + 0.42 * HH], [tcx + side * (0.9 * T.a + 6 * u), torsoBot + 0.26 * HH]], layer: 1, hand: "fist" });
      break;
    case "crawl": // prone (drawn lying): one arm reaching ahead past the head, the other elbow out
    { // the arms alternate: one reaches ahead while the other drags the body forward
      const kc = 0.5 + 0.5 * Math.sin(Math.PI * 2 * phase);
      armList.push({ pts: [SR, [out(14), SR[1] - (0.3 - 0.2 * kc) * HH], [out(8), hc - (0.62 - 0.45 * kc) * HH]], layer: 0, hand: "fist" });
      armList.push({ pts: [SL, [tcx - R * (1.12 * T.a + 30 * u), SL[1] - (0.02 + 0.22 * kc) * HH], [tcx - R * (1.12 * T.a + 18 * u), hc + (0.12 - 0.55 * kc) * HH]], layer: 0, hand: "fist" });
      break;
    }
    case "rifle": { // port arms: rifle diagonal across the chest, muzzle up past the far shoulder
      const B: P2 = [tcx + R * 0.55 * T.a, torsoBot + 0.12 * HH], M0: P2 = [300 - R * (H.a + 16 * u), chin - 0.32 * HH];
      if (o.shotgun) { // coach gun carried at port arms, muzzles up past the far shoulder
        const M = lerp2(B, M0, 0.86), Hl = lerp2(B, M, 0.36), Hu = lerp2(B, M, 0.66);
        armList.push({ pts: [SR, [out(4), SR[1] + 0.4 * HH], Hl], layer: 1, hand: "none" });
        armList.push({ pts: [SL, [tcx - R * (1.12 * T.a + 10 * u), SL[1] + 0.3 * HH], Hu], layer: 1, hand: "none" });
        propsL[1].push(() => { shotgun(p, B, M, u); p.dot(Hl[0], Hl[1], 6.5 * u, "#2a2a30"); p.dot(Hu[0], Hu[1], 6.5 * u, "#2a2a30"); });
        break;
      }
      if (o.modern) { // M4 carbine, short: held across the chest at the grip + handguard, muzzle up
        const M = lerp2(B, M0, 0.8), Hl = lerp2(B, M, 0.34), Hu = lerp2(B, M, 0.68);
        armList.push({ pts: [SR, [out(4), SR[1] + 0.4 * HH], Hl], layer: 1, hand: "none" });
        armList.push({ pts: [SL, [tcx - R * (1.12 * T.a + 10 * u), SL[1] + 0.3 * HH], Hu], layer: 1, hand: "none" });
        propsL[1].push(() => { m4(p, B, M, u); p.dot(Hl[0], Hl[1], 6.5 * u, "#2a2a30"); p.dot(Hu[0], Hu[1], 6.5 * u, "#2a2a30"); });
        break;
      }
      const M = M0, Hl = lerp2(B, M, 0.3), Hu = lerp2(B, M, 0.66);
      armList.push({ pts: [SR, [out(4), SR[1] + 0.4 * HH], Hl], layer: 1, hand: "none" });
      armList.push({ pts: [SL, [tcx - R * (1.12 * T.a + 10 * u), SL[1] + 0.3 * HH], Hu], layer: 1, hand: "none" });
      propsL[1].push(() => { rifle(p, B, M, u); p.dot(Hl[0], Hl[1], 6.5 * u); p.dot(Hu[0], Hu[1], 6.5 * u); });
      break;
    }
    case "offerRifle": { // the sergeant holds a rifle out upright, offering it
      const B: P2 = [out(30), torsoBot + 0.2 * HH], M1: P2 = [out(48), hc - 0.34 * HH], M = o.modern ? lerp2(B, M1, 0.8) : M1;
      const Hl = lerp2(B, M, 0.3), Hu = lerp2(B, M, 0.6);
      armList.push({ pts: [SL, [tcx + R * 0.3 * T.a, SL[1] + 0.45 * HH], Hl], layer: 1, hand: "none" });
      armList.push({ pts: [SR, [out(30), SR[1] + 0.12 * HH], Hu], layer: 1, hand: "none" });
      propsL[1].push(() => { if (o.shotgun) shotgun(p, B, M, u); else if (o.modern) m4(p, B, M, u); else rifle(p, B, M, u); p.dot(Hl[0], Hl[1], 6.5 * u); p.dot(Hu[0], Hu[1], 6.5 * u); });
      break;
    }
    case "belly": // laughing, both hands on the belly
      for (const side of [-1, 1]) armList.push({ pts: [sh(side), [tcx + side * (1.12 * T.a + 16 * u), sh(side)[1] + 0.38 * HH], [tcx + side * 0.4 * T.a, torsoBot - 0.2 * HH]], layer: 1, hand: "dot" });
      break;
    case "throwBoot": { // mid-throw: a boot cocked high, the other arm out for balance
      const Hd: P2 = [out(16), hc - 0.42 * HH];
      armList.push({ pts: [SL, [tcx - R * (1.12 * T.a + 24 * u), SL[1] + 0.12 * HH], [tcx - R * (1.12 * T.a + 42 * u), SL[1] + 0.04 * HH]], layer: 0, hand: "fist" });
      armList.push({ pts: [SR, [out(34), SR[1] - 0.12 * HH], Hd], layer: 2, hand: "none" });
      propsL[2].push(() => {
        boot(p, Hd[0], Hd[1], u, 180 - 25 * R, -R);
        for (let i = 0; i < 3; i++) p.stroke(curve([Hd[0] - R * (14 + i * 9) * u, Hd[1] - (34 - i * 4) * u], [Hd[0] - R * (6 + i * 9) * u, Hd[1] - (44 - i * 4) * u], [Hd[0] + R * (6 - i * 6) * u, Hd[1] - (48 - i * 6) * u]), 1.6 * u, "#ffffff");
        p.dot(Hd[0], Hd[1], 6.5 * u);
      });
      break;
    }
    case "catch": // both arms up, palms open, ready to catch the man coming down
      for (const side of [-1, 1]) {
        const S = sh(side), ox = tcx + side * 1.12 * T.a;
        armList.push({ pts: [S, [ox + side * 20 * u, S[1] - 0.18 * HH], [ox + side * 24 * u, S[1] - 0.56 * HH]], layer: 0, hand: "palm" });
      }
      break;
    case "attention": // stiff, arms straight down the seams
      for (const side of [-1, 1]) armList.push({ pts: [sh(side), [tcx + side * (1.04 * T.a + 3 * u), sh(side)[1] + 0.48 * HH], [tcx + side * (1.0 * T.a + 3 * u), chin + 1.04 * HH]], layer: 0, hand: "fist" });
      break;
    case "bandaged": { // forearm in a white sling across the belly, the other arm hanging
      armList.push({ pts: hang(-R, 0), layer: 0 });
      const E: P2 = [out(0), SR[1] + 0.44 * HH], Hd: P2 = [tcx - R * 0.3 * T.a, chin + 0.6 * HH];
      armList.push({ pts: [SR, E, Hd], layer: 1, hand: "dot" });
      propsL[1].push(() => {
        p.band([[tcx - R * 0.35 * T.a, chin + 0.03 * HH], Hd], "#f6f3ea", 6 * u, 1.2 * u, "round");
        p.band([[tcx + R * 0.35 * T.a, chin + 0.03 * HH], E], "#f6f3ea", 6 * u, 1.2 * u, "round");
        p.band([lerp2(E, Hd, 0.05), lerp2(E, Hd, 0.92)], "#f6f3ea", 13 * u, 1.4 * u, "round");
        for (const t of [0.3, 0.55, 0.8]) { const q0 = lerp2(E, Hd, t); p.stroke([[q0[0], q0[1] - 5 * u], [q0[0] + R * 2 * u, q0[1] + 5 * u]], 1 * u, "#c9c4b4"); }
      });
      break;
    }
    // ---------------- Black Bart ----------------
    case "tipHat": { // polite gentleman: two fingers touch the hat brim, little "tip" lines
      armList.push({ pts: hang(-R, -swg), layer: 0 });
      const Hd: P2 = [300 + R * 52 * u + 3 * u * facing, eyeY - 19 * u];
      armList.push({ pts: [SR, [out(36), SR[1] - 0.05 * HH], Hd], layer: 2, hand: "none" });
      propsL[2].push(() => {
        p.stroke([[Hd[0] - 9 * u * R, Hd[1] + 3 * u], [Hd[0] + 4 * u * R, Hd[1] - 2 * u]], 7 * u);
        for (let i = 0; i < 3; i++) p.stroke([[Hd[0] + R * (15 + i * 3) * u, Hd[1] - (4 + i * 8) * u], [Hd[0] + R * (23 + i * 3) * u, Hd[1] - (7 + i * 9) * u]], 2 * u, "#ffffff");
      });
      break;
    }
    case "bow": { // a courtly bow: hat swept low in one hand, the other at the waist (cast.ts leans the whole body forward)
      const Hd: P2 = [out(66), SR[1] + 0.52 * HH];
      armList.push({ pts: [SR, [out(38), SR[1] + 0.3 * HH], Hd], layer: 1, hand: "none" });
      armList.push({ pts: [SL, [tcx - R * (1.04 * T.a + 6 * u), SL[1] + 0.4 * HH], [tcx - R * 0.25 * T.a, torsoBot - 0.2 * HH]], layer: 1, hand: "dot" });
      propsL[1].push(() => { if (o0.hat) heldHat(p, o0, Hd[0] - R * 22 * u, Hd[1] - 5 * u, u); p.dot(Hd[0], Hd[1], 6.5 * u); });
      break;
    }
    case "aim": { // levels the shotgun at the facing side: stock at the chest, front hand out on the fore-end
      const B: P2 = [tcx - R * 0.15 * T.a, chin + 0.42 * HH], M: P2 = [out(64), chin + 0.3 * HH];
      const Hl = lerp2(B, M, 0.2), Hu = lerp2(B, M, 0.6);
      armList.push({ pts: [SL, [tcx - R * (1.0 * T.a), SL[1] + 0.34 * HH], Hl], layer: 1, hand: "none" });
      armList.push({ pts: [SR, [out(26), SR[1] + 0.25 * HH], Hu], layer: 1, hand: "none" });
      propsL[1].push(() => { shotgun(p, B, M, u); p.dot(Hl[0], Hl[1], 6.5 * u, "#2a2a30"); p.dot(Hu[0], Hu[1], 6.5 * u, "#2a2a30"); });
      break;
    }
    case "cane": { // hand on the silver knob of a cane planted in front
      armList.push({ pts: hang(-R, -swg), layer: 0 });
      const Hd: P2 = [out(30), SR[1] + 0.34 * HH];
      armList.push({ pts: [SR, [out(18), SR[1] + 0.3 * HH], Hd], layer: 1, hand: "none" });
      propsL[1].push(() => {
        const top: P2 = [Hd[0], Hd[1] - 4 * u], bot: P2 = [Hd[0] + R * 5 * u, sole - 2 * u];
        p.band([top, bot], "#33241c", 4 * u, 1.3 * u, "round");
        p.band([[bot[0] - R * 0.6 * u, bot[1] - 12 * u], bot], "#c9ccd4", 4.4 * u, 1.2 * u);
        p.band([[top[0], top[1] + 8 * u], [top[0], top[1] + 13 * u]], GOLD, 5 * u, 1.2 * u);
        p.ell(top[0], top[1] - 3 * u, 8.5 * u, 7.5 * u, "#d8dce6", 2 * u);
        p.arc(top[0] - 2.5 * u, top[1] - 5 * u, 5 * u, 4 * u, 190, 280, 1.6 * u, "#ffffff");
        p.dot(Hd[0], Hd[1] + 2 * u, 6 * u);
      });
      break;
    }
    case "inspect": { // detective leaning in, magnifier out in front, other hand on the hip
      armList.push({ pts: [SL, [tcx - R * (1.04 * T.a + 20 * u), SL[1] + 0.3 * HH], [tcx - R * 0.9 * T.a, torsoBot - 0.3 * HH]], layer: 0, hand: "none" });
      const Hd: P2 = [out(20), chin + 0.58 * HH];
      armList.push({ pts: [SR, [out(14), SR[1] + 0.3 * HH], Hd], layer: 1, hand: "none" });
      propsL[1].push(() => {
        const Lc: P2 = [Hd[0] + R * 26 * u, Hd[1] - 30 * u], r = 21 * u, d = Math.atan2(Hd[1] - Lc[1], Hd[0] - Lc[0]);
        p.band([[Hd[0], Hd[1] + 3 * u], [Lc[0] + Math.cos(d) * r, Lc[1] + Math.sin(d) * r]], "#6b4226", 5 * u, 1.4 * u, "round");
        p.ell(Lc[0], Lc[1], r, r, "rgba(214,238,250,0.45)", 4.4 * u);
        p.clip(ellPts(Lc[0], Lc[1], r * 0.94, r * 0.94), () => {
          p.ell(Lc[0] + 4 * u, Lc[1] + 3 * u, 17 * u, 10 * u, "#efe6d0", 1.8 * u, 0, 360, -20);
          for (let i = 0; i < 4; i++) p.stroke([[Lc[0] - 8 * u + i * 6 * u, Lc[1] - 4 * u], [Lc[0] - 5 * u + i * 6 * u, Lc[1] + 10 * u]], 1.2 * u, "#b8a888");
        });
        p.arc(Lc[0], Lc[1], r, r, 0, 360, 2 * u, "#c9a24a");
        p.arc(Lc[0] - 7 * u, Lc[1] - 7 * u, 13 * u, 13 * u, 200, 250, 2.6 * u, "rgba(255,255,255,0.9)");
        p.dot(Hd[0], Hd[1], 6.5 * u);
      });
      break;
    }
    case "reins": { // both fists forward gripping long leather reins
      const y = chin + 0.52 * HH, H1: P2 = [out(40), y], H2: P2 = [tcx + R * 0.45 * T.a, y + 12 * u];
      armList.push({ pts: [SR, [out(22), SR[1] + 0.32 * HH], H1], layer: 1, hand: "none" });
      armList.push({ pts: [SL, [tcx - R * (1.04 * T.a + 6 * u), SL[1] + 0.4 * HH], H2], layer: 1, hand: "none" });
      propsL[1].push(() => {
        for (const [a, dy] of [[H1, -4], [H2, 6]] as const) p.band(curve([a[0], a[1] + dy * u], [a[0] + R * 40 * u, a[1] + (dy + 34) * u], [a[0] + R * 82 * u, a[1] + (dy + 6) * u]), "#4a2c18", 3.2 * u, 1.1 * u, "round");
        for (const a of [H1, H2]) p.dot(a[0], a[1], 7 * u);
      });
      break;
    }
    case "whipCrack": { // coach driver's long lash flung up over his head, the cracker snapping
      armList.push({ pts: hang(-R, 0), layer: 0 });
      const Hd: P2 = [out(24), hc - 0.1 * HH];
      armList.push({ pts: [SR, [out(36), SR[1] - 0.08 * HH], Hd], layer: 2, hand: "none" });
      propsL[2].push(() => {
        const top: P2 = [Hd[0] + R * 5 * u, Hd[1] - 22 * u];
        p.band([[Hd[0] - R * 4 * u, Hd[1] + 14 * u], top], "#4a2c18", 5.4 * u, 1.3 * u, "round");
        for (let i = 0; i < 4; i++) p.stroke([[Hd[0] - R * 4 * u + R * 2 * u, Hd[1] + 12 * u - i * 8 * u], [Hd[0] - R * 4 * u + R * 6 * u, Hd[1] + 8 * u - i * 8 * u]], 1.1 * u, "#a8743e");
        const lash = [...curve(top, [top[0] - R * 4 * u, top[1] - 70 * u], [top[0] - R * 74 * u, top[1] - 62 * u], 12), ...curve([top[0] - R * 74 * u, top[1] - 62 * u], [top[0] - R * 112 * u, top[1] - 14 * u], [top[0] - R * 142 * u, top[1] - 44 * u], 12).slice(1)];
        p.stroke(lash, 5 * u, INK); p.stroke(lash, 2.8 * u, "#6a4426");
        const tip = lash[lash.length - 1];
        for (let i = 0; i < 6; i++) { const a = rad(i * 60 + 14); p.stroke([[tip[0] + Math.cos(a) * 7 * u, tip[1] + Math.sin(a) * 7 * u], [tip[0] + Math.cos(a) * 17 * u, tip[1] + Math.sin(a) * 17 * u]], 2.4 * u, "#ffffff"); }
        p.dot(Hd[0], Hd[1], 6.5 * u);
      });
      break;
    }
    case "ledger": { // an open ledger held up at the chest in both hands
      const bx = tcx + R * 3 * u, by = chin + 0.46 * HH;
      for (const side of [-1, 1]) armList.push({ pts: [sh(side), [tcx + side * (1.12 * T.a + 8 * u), sh(side)[1] + 0.34 * HH], [bx + side * 42 * u, by + 22 * u]], layer: 1, hand: "none" });
      propsL[1].push(() => { ledgerBook(p, bx, by, u); for (const side of [-1, 1]) p.dot(bx + side * 42 * u, by + 22 * u, 6 * u); });
      break;
    }
    case "folded": { // a neatly folded shirt tied up with string, carried in both hands
      const bx = tcx, by = chin + 0.72 * HH;
      for (const side of [-1, 1]) armList.push({ pts: [sh(side), [tcx + side * (1.12 * T.a + 6 * u), sh(side)[1] + 0.42 * HH], [bx + side * 40 * u, by + 12 * u]], layer: 1, hand: "none" });
      propsL[1].push(() => {
        p.poly(rrect(bx - 48 * u, by - 26 * u, bx + 48 * u, by + 16 * u, 4 * u), "#f9f7f0", 2.6 * u);
        for (let i = 0; i < 3; i++) p.stroke([[bx - 42 * u, by - 14 * u + i * 11 * u], [bx + 42 * u, by - 14 * u + i * 11 * u]], 1 * u, "#c8cad6");
        for (const k of [-1, 1]) p.poly([[bx + k * 4 * u, by - 26 * u], [bx + k * 18 * u, by - 34 * u], [bx + k * 20 * u, by - 20 * u]], "#ffffff", 1.8 * u);
        for (const dx of [-14, 14]) p.stroke([[bx + dx * u, by - 26 * u], [bx + dx * u, by + 16 * u]], 2.2 * u, "#a88a50");
        p.poly(rrect(bx + 24 * u, by - 4 * u, bx + 42 * u, by + 10 * u, 1.5 * u), "#e8d8a8", 1.4 * u);
        p.stroke([[bx + 27 * u, by + 3 * u], [bx + 39 * u, by + 3 * u]], 1.2 * u, "#8a6a3a");
        for (const side of [-1, 1]) p.dot(bx + side * 40 * u, by + 12 * u, 6 * u);
      });
      break;
    }
    case "shakeFist": { // furious: one fist shaken in the air, the other on the hip
      armList.push({ pts: [SL, [tcx - R * (1.04 * T.a + 22 * u), SL[1] + 0.3 * HH], [tcx - R * 0.9 * T.a, torsoBot - 0.3 * HH]], layer: 0, hand: "none" });
      const Hd: P2 = [out(30), eyeY - 0.12 * HH];
      armList.push({ pts: [SR, [out(44), SR[1] - 0.04 * HH], Hd], layer: 2, hand: "fist" });
      propsL[2].push(() => { for (let i = 0; i < 3; i++) p.stroke(curve([Hd[0] + R * 14 * u, Hd[1] - (8 - i * 9) * u], [Hd[0] + R * 20 * u, Hd[1] - (10 - i * 9) * u], [Hd[0] + R * 14 * u, Hd[1] - (14 - i * 9) * u]), 2.4 * u, "#ffffff"); });
      break;
    }
    case "handsUp": // hold-up: both palms raised beside the head
      for (const side of [-1, 1]) armList.push({ pts: [sh(side), [tcx + side * (1.12 * T.a + 30 * u), sh(side)[1] - 0.06 * HH], [tcx + side * (1.12 * T.a + 38 * u), hc - 0.14 * HH]], layer: 0, hand: "palm" });
      break;
    case "clutch": { // hugging a carpetbag to the chest with both arms
      const bx = tcx, by = chin + 0.62 * HH;
      for (const side of [-1, 1]) armList.push({ pts: [sh(side), [tcx + side * (1.12 * T.a + 4 * u), sh(side)[1] + 0.42 * HH], [bx + side * 34 * u, by + 14 * u]], layer: 1, hand: "none" });
      propsL[1].push(() => { carpetBag(p, bx, by, u, o.satchel ?? "#8a4a5a"); for (const side of [-1, 1]) p.dot(bx + side * 34 * u, by + 14 * u, 6 * u); });
      break;
    }
    case "fan": { // a lady's folding fan raised beside the cheek
      armList.push({ pts: hang(-R, -swg), layer: 0 });
      const Hd: P2 = [300 + R * 62 * u, hc + 0.3 * HH];
      armList.push({ pts: [SR, [out(30), SR[1] + 0.1 * HH], Hd], layer: 2, hand: "none" });
      propsL[2].push(() => {
        const col = o.skirtTrim ?? "#f2e6c8", rr = 44 * u;
        const at = (a: number, k = 1): P2 => [Hd[0] + R * Math.cos(rad(a)) * rr * k, Hd[1] + Math.sin(rad(a)) * rr * k];
        const fan: P2[] = [Hd, ...Array.from({ length: 13 }, (_, i) => at(-140 + 100 * (i / 12)))];
        p.gradFill(fan, col, mul(col, [0.8, 0.78, 0.86]), rad(-100), 0.3);
        for (let i = 0; i <= 6; i++) p.stroke([Hd, at(-140 + 100 * (i / 6))], 1.3 * u, "#8a6a4a");
        p.poly(fan, null, 2.6 * u);
        p.stroke(Array.from({ length: 13 }, (_, i) => at(-140 + 100 * (i / 12), 0.8)), 2 * u, "#c0605a");
        p.dot(Hd[0], Hd[1], 6.5 * u);
      });
      break;
    }
    case "fence": case "bath": break; // drawn specially below
    default: for (const side of [-1, 1]) armList.push({ pts: hang(side, side * swg), layer: 0 });
  }
  void props;
  if (o.armWrap && armList.length) armList[armList.length - 1].wrap = true;
  const armCol = o.sleeve ?? mix(coatC, "#000000", 0.08);
  const drawArm = (a: Arm) => {
    // upper arm + forearm with a rounded elbow (a through-curve overshoots on bent poses)
    const [S, E, Hh] = a.pts, e0 = lerp2(S, E, 0.72), e1 = lerp2(E, Hh, 0.28), c: P2[] = [S];
    for (let i = 0; i <= 6; i++) { const t = i / 6, m = 1 - t; c.push([m * m * e0[0] + 2 * m * t * E[0] + t * t * e1[0], m * m * e0[1] + 2 * m * t * E[1] + t * t * e1[1]]); }
    c.push(Hh);
    if (o.rollSleeve) {
      // shirt sleeve rolled above the elbow: fat cloth upper arm, bare forearm, a rolled cuff band
      p.tube(c.slice(0, 4), limbW * 1.5, armCol, rim);
      p.tube(c.slice(3), limbW * 0.95, skin, rim);
      p.tube(c.slice(2, 4), limbW * 2.1, mix(armCol, "#ffffff", 0.18), rim);
    } else if (o.bareArms) p.tube(c, limbW * 1.1 * (o.armK ?? 1), skin, rim);
    else if (o.camo) camoTube(p, c, limbW * 1.1 * (o.armK ?? 1), rim, seed * 5 + Math.round(S[0]) % 7 + 3, u);
    else p.tube(c, limbW * 1.1 * (o.armK ?? 1), armCol, rim);
    if (o.chevrons) { // three stripes on the upper sleeve, pointing up to the shoulder
      const [S0, E0] = a.pts, l = Math.hypot(E0[0] - S0[0], E0[1] - S0[1]) || 1, dx = (E0[0] - S0[0]) / l, dy = (E0[1] - S0[1]) / l, nx = -dy, ny = dx;
      for (let i = 0; i < 3; i++) {
        const m = lerp2(S0, E0, 0.26), cx = m[0] + dx * i * 3.4 * u, cy = m[1] + dy * i * 3.4 * u;
        p.stroke([[cx + nx * 3.6 * u + dx * 2.4 * u, cy + ny * 3.6 * u + dy * 2.4 * u], [cx, cy], [cx - nx * 3.6 * u + dx * 2.4 * u, cy - ny * 3.6 * u + dy * 2.4 * u]], 1.3 * u, o.chevrons);
      }
    }
    if (a.wrap) { p.tube(c.slice(5, 8), limbW * 1.55, "#f6f3ea", rim * 0.8); const q0 = c[6]; p.stroke([[q0[0] - 3 * u, q0[1] - 2 * u], [q0[0] + 3 * u, q0[1] + 2 * u]], 0.9 * u, "#c9c4b4"); }
    if (o.garters) p.tube(c.slice(1, 3), limbW * 1.7, o.garters, rim * 0.8);
    if (o.cuffs) p.tube(c.slice(-3, -1), limbW * 1.7 * (o.armK ?? 1) * 0.85, o.cuffs, rim * 0.8);
    if (o.gauntlets) { // flared leather gauntlet cuffs with a stitched seam
      const gc = o.gauntlets, n = c.length;
      p.tube(c.slice(n - 5, n - 3), limbW * 1.9, gc, rim * 0.9);
      p.tube(c.slice(n - 4, n - 1), limbW * 2.5, gc, rim * 0.9);
      p.stroke(c.slice(n - 4, n - 1), 1 * u, mix(gc, "#ffffff", 0.35));
      const [q0, q1] = [c[n - 3], c[n - 2]];
      p.stroke([[q0[0] - 4 * u, q0[1] - 1 * u], [q1[0] + 4 * u, q1[1] + 1 * u]], 1.2 * u, mix(gc, INK, 0.55));
    }
    const [hx, hy] = a.pts[2];
    if (a.hand === "none") return;
    if (o.sixFingers) { // the giant's hands: a big palm with SIX fingers fanned out along the forearm
      const d = Math.atan2(hy - a.pts[1][1], hx - a.pts[1][0]);
      const lens = [11, 14, 16, 16, 14, 11];
      for (let i = 0; i < 6; i++) {
        const an = d + (i - 2.5) * 0.37, L = lens[i] * u, w0 = 3.7 * u;
        const bx = hx + Math.cos(d) * 2 * u, by = hy + Math.sin(d) * 2 * u;
        const tip: P2 = [bx + Math.cos(an) * (L + 7 * u), by + Math.sin(an) * (L + 7 * u)];
        p.tube([[bx + Math.cos(an) * 4 * u, by + Math.sin(an) * 4 * u], tip], w0, skin, 1.3 * u);
        p.dot(tip[0], tip[1], w0 / 2 + 0.2 * u, skin);
        p.stroke([[tip[0] - Math.cos(an) * 1.3 * u + Math.cos(an + 1.57) * 0.2 * u, tip[1] - Math.sin(an) * 1.3 * u], [tip[0] - Math.cos(an) * 0.3 * u, tip[1] - Math.sin(an) * 0.3 * u]], 1.1 * u, mix(skin, INK, 0.55));
      }
      p.ell(hx + Math.cos(d) * 1.5 * u, hy + Math.sin(d) * 1.5 * u, 10.5 * u, 9 * u, skin, 2.2 * u, 0, 360, (d * 180) / Math.PI);
      return;
    }
    if (a.hand === "finger") { p.dot(hx, hy, 5.5 * u); p.stroke([[hx, hy], [hx + (a.pts[2][0] - a.pts[1][0]) * 0.18, hy + (a.pts[2][1] - a.pts[1][1]) * 0.18 - 8 * u]], 3 * u); }
    else if (a.hand === "blade") p.stroke([[hx - 9 * u * s, hy + 2 * u], [hx + 7 * u * s, hy - 3 * u]], 6 * u);
    else if (a.hand === "palm") {
      const d = Math.atan2(hy - a.pts[1][1], hx - a.pts[1][0]);
      p.ell(hx, hy, 7 * u, 6.5 * u, INK, 0);
      for (const k of [-0.55, -0.18, 0.18, 0.55]) p.stroke([[hx, hy], [hx + Math.cos(d + k) * 11 * u, hy + Math.sin(d + k) * 11 * u]], 3.4 * u);
      p.stroke([[hx, hy], [hx + Math.cos(d - 1.4) * 9 * u, hy + Math.sin(d - 1.4) * 9 * u]], 3.4 * u);
    } else if (o.gauntlets && (a.hand === "fist" || a.hand === "dot" || !a.hand)) {
      const big = a.hand === "fist" ? 1 : 0.88;
      p.dot(hx, hy, 7.4 * u * big); p.dot(hx, hy, 5.6 * u * big, mix(o.gauntlets, "#ffffff", 0.12));
      p.stroke([[hx - 3 * u, hy - 1 * u], [hx + 3 * u, hy - 1 * u]], 1 * u, mix(o.gauntlets, INK, 0.5));
    } else if (a.hand === "fist") p.dot(hx, hy, 6.5 * u);
    else p.dot(hx, hy, 5.5 * u);
  };
  if (o.style === "hide" && !fence && !bath) { // ragged hide kilt: jagged hem falling below the belt, over the thighs
    const y0 = torsoBot - 0.3 * HH, wk = 1.08 * T.a, pts: P2[] = [[tcx - wk, y0], [tcx + wk, y0]];
    const nT = 11;
    for (let i = 0; i <= nT; i++) { // right -> left along the hem
      const t = i / nT, x = tcx + wk * (1.1 - 2.2 * t), y = torsoBot + (0.2 + 0.1 * Math.sin(i * 2.9)) * HH * (0.8 + 0.2 * Math.cos(t * Math.PI * 2)) + 0.05 * HH;
      pts.push([x, y], [x - 0.09 * wk, y + (i % 2 ? 0.1 : -0.02) * HH * 0.8 + 14 * u * (i % 3 === 0 ? 1 : 0)]);
    }
    p.gradFill(pts, coatC, mul(coatC, SH_CLOTH), light);
    p.clip(pts, () => {
      patternIn(p, "weave", mix(coatC, "#000000", 0.5), undefined, tcx - 1.5 * T.a, y0 - 10 * u, tcx + 1.5 * T.a, torsoBot + 0.5 * HH, u);
      for (let i = 0; i < 9; i++) p.ell(tcx - wk + (2 * wk * (i + 0.5)) / 9 + 6 * u * Math.sin(i * 2.1), torsoBot + 0.04 * HH + 0.09 * HH * rnd(seed, 300 + i), (5 + 4 * rnd(seed, 310 + i)) * u, (4 + 3 * rnd(seed, 320 + i)) * u, mix(coatC, "#1a120c", 0.55), 0);
    });
    p.poly(pts, null, ow * 0.8);
  }
  for (const a of armList) if (a.layer === 0) drawArm(a);
  for (const f of propsL[0]) f();
  // ---- torso ----
  if (!fence) {
    p.gradFill(tp, coatC, mul(coatC, SH_CLOTH), light);
    p.clip(tp, () => clothes(p, o, tcx, tcy, T, chin, bot, torsoBot, HH, u, facing, back, light));
    p.inkRing(tp, ow, thick, 0.45);
    if (o.style === "hide" && !back) { // thick twisted rope belt, a big knot, two frayed tails hanging over the kilt
      const by = torsoBot - 0.17 * HH, bx0 = tcx - 1.0 * T.a, bx1 = tcx + 1.0 * T.a, rc = "#cdb27a", kx = tcx + 3 * u * facing + 16 * u;
      p.stroke([[bx0, by], [bx1, by]], 14 * u, INK);
      p.stroke([[bx0, by], [bx1, by]], 10.5 * u, rc);
      for (let x = bx0 + 3 * u; x < bx1; x += 5.2 * u) p.stroke([[x, by - 5 * u], [x + 3 * u, by + 5 * u]], 1.5 * u, "#8a6f40");
      p.stroke([[bx0, by - 3 * u], [bx1, by - 3 * u]], 1.4 * u, "rgba(255,246,214,0.55)");
      for (const [dx, len, sw] of [[-4, 0.34, -4], [7, 0.27, 5]] as const) {
        const tail = curve([kx + dx * u, by + 4 * u], [kx + (dx + sw * 0.4) * u, by + len * 0.5 * HH], [kx + (dx + sw) * u, by + len * HH]);
        p.tube(tail, 5.4 * u, rc, 1.5 * u);
        for (let j = 0; j < 3; j++) { const e = tail[tail.length - 1]; p.stroke([[e[0], e[1]], [e[0] + (j - 1) * 3.4 * u, e[1] + 7 * u]], 1.6 * u, "#8a6f40"); }
      }
      p.ell(kx, by, 9 * u, 8 * u, rc, 2.4 * u);
      p.stroke([[kx - 5 * u, by - 3 * u], [kx + 4 * u, by + 4 * u]], 1.6 * u, "#8a6f40");
      p.stroke([[kx - 4 * u, by + 4 * u], [kx + 5 * u, by - 3 * u]], 1.6 * u, "#8a6f40");
    }
    if (o.epaulettes && o.style === "coat") for (const k of [-1, 1]) {
      const ex = tcx + k * 0.8 * T.a, ey = chin + 0.07 * HH;
      for (let i = 0; i < 7; i++) p.stroke([[ex - 16 * u + i * 5.3 * u, ey + 4 * u], [ex - 16 * u + i * 5.3 * u + k * 1.5 * u, ey + 17 * u]], 2.8 * u, "#c9a03a");
      p.ell(ex, ey, 22 * u, 9 * u, o.epaulettes, 2.6 * u, 0, 360, -k * 8);
      p.arc(ex - 4 * u, ey - 2 * u, 12 * u, 4 * u, 200, 300, 1.8 * u, "rgba(255,255,255,0.7)");
    }
  }
  if (bath) {
    // arms resting on the tub rim, out to the sides
    for (const side of [-1, 1]) {
      const S = sh(side), ox = tcx + side * 1.12 * T.a;
      armList.push({ pts: [S, [ox + side * 26 * u, S[1] + 0.32 * HH], [ox + side * 72 * u, BATH_Y - 26 * u]], layer: 1, hand: "dot" });
    }
  }
  if (!fence && !back && o.satchel) { // medic satchel: webbing strap from the acting shoulder across to a pouch on the far hip
    const px = tcx - R * 0.98 * T.a, py = torsoBot - 0.04 * HH;
    p.band([[tcx + R * 0.62 * T.a, chin + 0.02 * HH], [px + R * 6 * u, py - 8 * u]], "#9a9464", 5.5 * u, 1.2 * u);
    p.poly(rrect(px - 17 * u, py - 12 * u, px + 17 * u, py + 18 * u, 4 * u), o.satchel, 2.2 * u);
    p.poly(rrect(px - 17 * u, py - 12 * u, px + 17 * u, py - 1 * u, 3 * u), shade(o.satchel, 0.82), 1.6 * u);
    p.poly(rrect(px - 6 * u, py + 3 * u, px + 6 * u, py + 13 * u, 1.5 * u), "#f4f1e8", 1.2 * u);
    p.dot(px, py - 4 * u, 1.8 * u, BRASS);
  }
  if (!fence && !back && o.roll) { // blanket roll slung from the far shoulder across the chest to the near hip: wool, stripes, rope ties
    const rc = o.roll, a0: P2 = [tcx - R * 0.66 * T.a, chin + 0.0 * HH], a1: P2 = [tcx + R * 0.9 * T.a, torsoBot - 0.14 * HH], dxr = a1[0] - a0[0], dyr = a1[1] - a0[1], lr = Math.hypot(dxr, dyr), nxr = -dyr / lr, nyr = dxr / lr;
    const pt = (t: number, n = 0): P2 => [a0[0] + dxr * t + nxr * n * u, a0[1] + dyr * t + nyr * n * u];
    p.band([a0, a1], rc, 14 * u, 1.9 * u, "round");
    p.clip([pt(-0.05, -10), pt(1.05, -10), pt(1.05, 10), pt(-0.05, 10)], () => {
      for (const t of [0.1, 0.18, 0.84, 0.92]) p.stroke([pt(t, -11), pt(t, 11)], 2.6 * u, t < 0.5 ? "#b8362e" : "#e8d8a8");
      for (let i = 0; i < 10; i++) p.stroke([pt(0.04 + i * 0.1, -9), pt(0.06 + i * 0.1, 9)], 0.9 * u, mix(rc, "#000000", 0.35));
      p.stroke([pt(0, -6), pt(1, -6)], 1.4 * u, mix(rc, "#ffffff", 0.3));
    });
    for (const t of [0.3, 0.52, 0.72]) { p.stroke([pt(t, -10), pt(t + 0.015, 10)], 4.4 * u, INK); p.stroke([pt(t, -10), pt(t + 0.015, 10)], 2.6 * u, "#c2a468"); }
    const ke = pt(0.52, 10); p.tube([ke, [ke[0] + 4 * u, ke[1] + 14 * u]], 2.6 * u, "#c2a468", 1.1 * u);
    for (const t of [0, 1]) p.ell(pt(t)[0], pt(t)[1], 8 * u, 9.5 * u, mix(rc, "#ffffff", 0.08), 2 * u, 0, 360, (Math.atan2(dyr, dxr) * 180) / Math.PI);
    p.ell(pt(1)[0], pt(1)[1], 4 * u, 5 * u, null, 1.3 * u, 0, 360, (Math.atan2(dyr, dxr) * 180) / Math.PI);
  }
  if (!fence && !back && o.stars) for (const k of [-1, 1]) for (let i = 0; i < o.stars; i++) // general's stars on each shoulder
    p.poly(starPts(tcx + k * (0.5 + 0.2 * i) * T.a, chin + 0.08 * HH, 6 * u, 2.6 * u), "#eef0f4", 1.2 * u);
  for (const a of armList) if (a.layer === 1) drawArm(a);
  for (const f of propsL[1]) f();
  if (fo.medal && !back) { // Medal of Honor: blue ribbon round the neck, star pendant at the collar
    const mx = tcx + 3 * u * facing, my = chin + 0.3 * HH;
    for (const k of [-1, 1]) p.band([[tcx + k * 0.42 * T.a, chin - 0.02 * HH], [mx + k * 3 * u, my - 0.11 * HH]], "#4a86c8", 6 * u, 1.2 * u, "round");
    p.poly(rrect(mx - 10 * u, my - 0.13 * HH, mx + 10 * u, my - 0.06 * HH, 1.5 * u), "#6aa6e0", 1.4 * u);
    for (const d of [-5, 0, 5]) p.dot(mx + d * u, my - 0.095 * HH, 1.2 * u, "#ffffff");
    p.band([[mx, my - 0.06 * HH], [mx, my - 0.01 * HH]], GOLD, 2.4 * u, 1 * u);
    p.poly(starPts(mx, my + 10 * u, 14 * u, 6 * u), GOLD, 2 * u);
    p.dot(mx, my + 10 * u, 3.6 * u, "#3f8a4a");
    p.dot(mx - 4 * u, my + 4 * u, 1.6 * u, "#fff6c8");
  }
  if (bath) {
    p.g.restore();
    // foam collar along the water line hides the cut
    for (let i = 0; i < 15; i++) {
      const x = tcx - 1.5 * T.a + (3 * T.a * i) / 14, r = (8 + 6 * rnd(seed, 200 + i)) * u;
      p.ell(x, BATH_Y - 2 * u + 4 * u * Math.sin(i * 1.7), r, r * 0.85, "#ffffff", 1.6 * u);
      p.arc(x - r * 0.3, BATH_Y - 2 * u - r * 0.3, r * 0.5, r * 0.4, 200, 280, 1.4 * u, "#b8dcf0");
    }
  }
  // ---- head ----
  const tiltH = A + headTilt + (F.tilt ?? 0) * 0.6, [cpx, cpy] = rotAbout([300, chin], rad(A), [300, hipY]);
  p.rot = tiltH ? [rad(tiltH), 300, chin, cpx - 300, cpy - chin] : null;
  if (o.hair === "wave" && o.hairCol && !back) { // 1940s: full wavy hair mass behind the head, down to the jaw
    const hb = blobPts(300, hc + 0.06 * HH, { ...H, a: H.a * 1.24, b: H.b * 1.1, nBot: 3, egg: 0.06, noise: 0.03, seed: seed + 50 });
    p.shadedFill(hb, o.hairCol, mul(o.hairCol, SH_FELT), light, H.a * 1.2, 0.35);
    p.inkRing(hb, ow, thick, 0.4);
    for (const k of [-1, 1]) for (let j = 0; j < 3; j++) p.arc(300 + k * 1.08 * H.a, hc + j * 0.16 * HH - 0.05 * HH, 0.13 * H.a, 0.06 * HH, k > 0 ? -70 : 110, k > 0 ? 70 : 250, 1.6 * u);
  }
  if (o.hair === "mane" && o.hairCol && !back) { // huge wild spiky mane: two layers of flame-like spikes standing out round the head and down onto the shoulders
    const mane = (rx: number, ry: number, ext: number, n: number, a0: number, a1: number, sd: number, col: string, ow2: number) => {
      const pts: P2[] = [], step = (a1 - a0) / n;
      for (let i = 0; i <= n; i++) {
        const th = rad(a0 + step * i), up = Math.max(0, -Math.sin(th)), ln = (0.5 + 0.75 * rnd(sd, i)) * (0.5 + 0.7 * up) * ext;
        pts.push([300 + rx * Math.cos(th), hc + 0.04 * HH + ry * Math.sin(th)]);
        if (i < n) {
          const tt = th + rad(step) * (0.5 + 0.45 * (Math.cos(th) > 0 ? 1 : -1) * 0.5);
          pts.push([300 + rx * (1 + ln) * Math.cos(tt), hc + 0.04 * HH + ry * (1 + ln) * Math.sin(tt)]);
        }
      }
      pts.push([300, hc]);
      p.shadedFill(pts, col, mul(col, SH_FELT), light, rx, 0.3);
      p.poly(pts, null, ow2);
      return pts;
    };
    mane(1.14 * H.a, 1.1 * H.b, 0.62, 15, -236, 56, seed + 61, mul(o.hairCol, [0.66, 0.6, 0.62]), ow * 0.62);
    mane(1.06 * H.a, 1.06 * H.b, 0.5, 15, -228, 48, seed + 62, o.hairCol, ow * 0.62);
  }
  const hp = blobPts(300, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_HEAD), light, H.a, 0.42, 0.62, 1.2);
  p.inkRing(hp, ow, thick, 0.5);
  if (back) headBack(p, o, hp, H, 300, hc, light);
  else if (o.sack) sackOn(p, o, H, 300, hc, light, facing);
  else hairOn(p, o, hp, H, 300, hc, light, facing);
  if (!back && o.beard && o.bushy) {
    // coach driver's huge bushy beard: bulges well past the jaw in ragged tufts, sideburns up to the ears, hair strands
    const bc = o.beard, cy0 = hc + 0.1 * H.b, pts: P2[] = [];
    const N = 26;
    for (let i = 0; i <= N; i++) {
      const th = rad(172 - 164 * (i / N)), tuft = (i % 2 ? 0.11 : -0.02) + 0.1 * Math.max(0, Math.sin(th) ** 6) * (i % 4 === 1 ? 1 : 0.2);
      pts.push([300 + 1.1 * H.a * Math.cos(th) * (1 + tuft * 0.5), cy0 + 1.3 * H.b * Math.sin(th) * (1 + tuft)]);
    }
    for (const [fx2, fy2] of [[0.95, 0.04], [0.8, 0.3], [0.52, 0.42], [0.22, 0.4], [0, 0.46], [-0.22, 0.4], [-0.52, 0.42], [-0.8, 0.3], [-0.95, 0.04]] as const)
      pts.push([300 + fx2 * H.a * 1.04 + 4 * u * facing, hc + fy2 * H.b * 0.9]);
    p.shadedFill(pts, bc, mul(bc, SH_FELT), light, H.a, 0.35);
    p.clip(pts, () => {
      for (let i = 0; i < 16; i++) p.stroke(curve([300 - 1.0 * H.a + i * 0.13 * H.a, hc + 0.4 * H.b], [300 - 1.05 * H.a + i * 0.135 * H.a, hc + 0.9 * H.b], [300 - 1.1 * H.a + i * 0.14 * H.a, hc + 1.5 * H.b]), 1.5 * u, i % 3 ? mix(bc, "#ffffff", 0.22) : mix(bc, INK, 0.35));
    });
    p.poly(pts, null, ow * 0.85);
  } else if (!back && o.beard) {
    // full beard hugging the jaw (clipped to a slightly grown head outline so it bulges past the jawline)
    const big = blobPts(300, hc + 0.03 * HH, { ...H, a: H.a * 1.06, b: H.b * 1.1, seed: H.seed + 5, noise: 0.03 });
    const bp = ellPts(300 + 6 * u * facing, hc + 0.66 * H.b, 0.98 * H.a, 0.62 * H.b);
    p.clip(big, () => {
      p.shadedFill(bp, o.beard!, mul(o.beard!, SH_FELT), light, H.a, 0.35);
      for (let i = 0; i < 9; i++) p.stroke(curve([300 - 50 * u + i * 12 * u, hc + 0.45 * H.b], [300 - 48 * u + i * 12 * u, hc + 0.75 * H.b], [300 - 52 * u + i * 12 * u, hc + 1.05 * H.b]), 1.3 * u, mix(o.beard!, "#ffffff", 0.25));
      p.poly(bp, null, 3.6 * u);
    });
    p.clip(bp, () => p.poly(big, null, ow));
  }
  if (!back) hatOn(p, o, hp, H, 300, hc - (o.sack ? 0.15 * HH : 0), light, seed, facing);
  if (!back && o.headphones) { // big over-ear studio cans: padded band over the crown, two fat ear cups with an accent ring
    const hcol = o.headphones, band = ellPts(300, hc - 0.02 * H.b, 1.07 * H.a, 1.2 * H.b, 198, 342, 0, 24);
    p.tube(band, 8.5 * u, hcol, 2.4 * u);
    p.stroke(band.slice(5, 19).map(([x, y]) => [x, y - 2.2 * u] as P2), 1.5 * u, mix(hcol, "#ffffff", 0.3));
    for (const k of [-1, 1]) {
      const cx2 = 300 + k * (H.a + 4 * u), cy2 = hc + 0.02 * H.b;
      p.ell(cx2, cy2, 15.5 * u, 24 * u, hcol, ow * 0.85);
      p.ell(cx2 + k * 1.5 * u, cy2, 11 * u, 18.5 * u, mix(hcol, "#ffffff", 0.08), 2 * u);
      p.ell(cx2 + k * 1.5 * u, cy2, 6 * u, 12 * u, "#e0562a", 1.8 * u);
      p.arc(cx2 - k * 3 * u, cy2 - 8 * u, 9 * u, 14 * u, 195, 250, 2 * u, "rgba(255,255,255,0.4)");
    }
  }
  const brim = !!o.hat && o.hat !== "beret" && o.hat !== "knit" && o.hat !== "scarf" && o.hat !== "capBack";
  if (!back) face(p, o, 300, hc, W, { expr, facing, look, lid, brim, open, chew, tint: skin, bandage: fo.bandage });
  if (!back && o.headWrap) { // gauze wound round the forehead, a tail tied off at the side
    const y0 = hc - 0.66 * H.b;
    p.clip(blobPts(300, hc, { ...H, a: H.a * 1.05, b: H.b * 1.05 }), () => {
      p.band([[300 - 1.2 * H.a, y0 + 5 * u], [300 + 1.2 * H.a, y0 - 4 * u]], "#f6f3ea", 16 * u, 1.4 * u);
      for (const d of [-0.5, 0.1, 0.6]) p.stroke([[300 + d * H.a - 4 * u, y0 - 6 * u], [300 + d * H.a + 4 * u, y0 + 6 * u]], 1 * u, "#c9c4b4");
    });
    const kx = 300 - s * 0.98 * H.a;
    p.band([[kx, y0 + 4 * u], [kx - s * 14 * u, y0 + 16 * u]], "#f6f3ea", 5 * u, 1.2 * u, "round");
    p.band([[kx, y0 + 4 * u], [kx - s * 16 * u, y0 + 2 * u]], "#f6f3ea", 5 * u, 1.2 * u, "round");
  }
  if (!back && expr === "tearful") for (const side of [-1, 1]) drop(p, 300 + 8 * u * facing + side * 15 * u, hc + 14 * u, u, 0.55);
  if (!back && expr === "blindfold") { // red scarf tied over the eyes, knot tails at the side
    const by = hc - 1 * u, bc = "#c0353a";
    p.band([[300 - 1.04 * H.a, by + 2 * u], [300 + 1.04 * H.a, by - 2 * u]], bc, 15 * u, 1.8 * u);
    p.band([[300 - 1.0 * H.a, by], [300 - 1.25 * H.a, by + 16 * u]], bc, 6 * u, 1.4 * u, "round");
    p.band([[300 - 1.0 * H.a, by], [300 - 1.24 * H.a, by - 8 * u]], bc, 6 * u, 1.4 * u, "round");
  }
  p.rot = A ? [rad(A), 300, hipY] : null;
  for (const a of armList) if (a.layer === 2) drawArm(a);
  for (const f of propsL[2]) f();
  p.rot = null;
  if (fence) for (const side of [-1, 1]) {
    // two fists gripping the fence top, fingers curled over it
    const x = 300 + side * 0.72 * H.a + 6 * u * facing, y = FENCE_Y + 2 * u;
    p.poly(rrect(x - 13 * u, y - 7 * u, x + 13 * u, y + 9 * u, 6 * u), INK, 0);
    for (let i = -1; i <= 1; i++) p.stroke([[x + i * 7 * u, y - 4 * u], [x + i * 7 * u, y + 6 * u]], 1.4 * u, "#6a4a36");
  }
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
  void tcy;
  const pat = (k: Pattern, a: string, b?: string) => patternIn(p, k, a, b, tcx - 1.5 * T.a, chin - 0.2 * HH, tcx + 1.5 * T.a, bot + 10 * u, u);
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
    case "fatigues": { // WWII herringbone-twill fatigues: open collar over a T-shirt, flapped chest pockets, web belt with pouches
      pat("weave", mix(o.coat, "#000000", 0.3), undefined);
      vee(0.2, o.shirt ?? "#d8d2b8", 14);
      for (const k of [-1, 1]) p.poly([[fx + k * 4 * u, chin + 0.2 * HH], [fx + k * 24 * u, chin - 0.08 * HH], [fx + k * 31 * u, chin + 0.1 * HH]], mul(o.coat, [0.9, 0.9, 0.95]), line);
      p.stroke([[fx, chin + 0.2 * HH], [fx, bot]], line, dark);
      for (let i = 0; i < 3; i++) btn(fx + 3 * u, chin + 0.36 * HH + i * 0.17 * HH, "#3a3a2a");
      for (const k of [-1, 1]) {
        const x = fx + k * 27 * u;
        p.poly(rrect(x - 12 * u, chin + 0.3 * HH, x + 12 * u, chin + 0.52 * HH, 2 * u), mul(o.coat, [0.95, 0.95, 0.98]), line);
        p.poly(rrect(x - 13 * u, chin + 0.29 * HH, x + 13 * u, chin + 0.36 * HH, 2 * u), shade(o.coat, 0.86), line);
        btn(x, chin + 0.34 * HH, "#3a3a2a");
      }
      if (o.belt) {
        const y = torsoBot - 0.12 * HH;
        p.band([[tcx - 1.3 * T.a, y], [tcx + 1.3 * T.a, y]], o.belt, 0.08 * HH, line * 0.8);
        for (let x = tcx - 1.2 * T.a; x < tcx + 1.2 * T.a; x += 5 * u) p.dot(x, y - 0.02 * HH, 0.6 * u, mix(o.belt, INK, 0.4));
        if (!back) p.poly(rrect(fx - 7 * u, y - 6 * u, fx + 7 * u, y + 6 * u, 1.5 * u), "#b8a868", 1.6 * u);
        for (const k of [-1, 1]) p.poly(rrect(fx + k * 26 * u - 9 * u, y - 4 * u, fx + k * 26 * u + 9 * u, y + 0.1 * HH, 2 * u), shade(o.belt, 0.9), line);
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
    // ---------------- cobra-effect costumes ----------------
    case "vest": { // patterned shirt (torso base) under an open, patched, stitched vest
      if (o.pattern) pat(o.pattern, o.patA ?? "#f2d27a", o.patB);
      for (const k of [-1, 1]) p.poly([[fx, chin + 0.1 * HH], [fx + k * 22 * u, chin - 0.1 * HH], [fx + k * 27 * u, chin + 0.07 * HH]], mix(o.coat, "#ffffff", 0.1), line);
      const vc = o.vestCol ?? "#8a5a34";
      for (const k of [-1, 1]) {
        const pts: P2[] = [[fx + k * 7 * u, chin + 0.52 * HH], [fx + k * 24 * u, chin - 0.12 * HH], [tcx + k * 1.5 * T.a, chin - 0.12 * HH], [tcx + k * 1.5 * T.a, bot + 8 * u],
          [fx + k * 16 * u, bot + 8 * u], [fx + k * 5 * u, bot - 0.1 * HH]];
        p.gradFill(pts, vc, mul(vc, SH_CLOTH), light);
        p.clip(pts, () => patternIn(p, "weave", mix(vc, "#000000", 0.55), undefined, tcx - 1.5 * T.a, chin - 0.2 * HH, tcx + 1.5 * T.a, bot + 10 * u, u));
        p.poly(pts, null, line);
      }
      for (let i = 0; i < 3; i++) btn(fx + 9 * u, chin + 0.6 * HH + i * 0.15 * HH, "#d9b04a");
      if (o.patches) {
        patch(p, fx - 30 * u, chin + 0.74 * HH, 24 * u, 19 * u, "#c9673a", -9, u);
        patch(p, fx + 32 * u, chin + 0.34 * HH, 18 * u, 17 * u, "#6f9a4a", 11, u);
      }
      p.poly(rrect(fx + 20 * u, chin + 0.8 * HH, fx + 40 * u, chin + 0.94 * HH, 2 * u), null, line, mix(vc, INK, 0.5));
      break;
    }
    // ---------------- 2002 desert DCU / 2016 flannel / the giant's hide ----------------
    case "dcu": { // US desert camo blouse (mandarin collar, button placket); with a tan plate carrier (pouches) or chest pockets + name tape
      dcuIn(p, tcx - 1.5 * T.a, chin - 0.2 * HH, tcx + 1.5 * T.a, bot + 10 * u, u, o.camoSeed ?? 1, 1.7);
      p.gradFill(blobPts(tcx, tcy, T), "rgba(40,30,70,0)", "rgba(40,30,70,0.3)", light, 0.3);
      vee(0.16, o.shirt ?? "#c9b68a", 13);
      for (const k of [-1, 1]) p.poly([[fx + k * 3 * u, chin + 0.16 * HH], [fx + k * 22 * u, chin - 0.1 * HH], [fx + k * 28 * u, chin + 0.07 * HH]], "#b39e6e", line);
      const Ta = T.a, dk = "#5e4a2c";
      if (o.carrier) { // tan plate carrier: two shoulder straps, front panel, PALS webbing, three mag pouches, two chest pouches
        const cc = o.carrier, pc = mix(cc, "#5a4426", 0.28), wb = mix(cc, "#000000", 0.35);
        for (const k of [-1, 1]) p.band([[fx + k * 0.42 * Ta, chin - 0.1 * HH], [fx + k * 0.6 * Ta, chin + 0.2 * HH]], cc, 0.2 * Ta, line * 0.9);
        const panel = rrect(fx - 0.76 * Ta, chin + 0.17 * HH, fx + 0.76 * Ta, chin + 0.8 * HH, 7 * u);
        p.gradFill(panel, cc, mul(cc, SH_CLOTH), light, 0.3);
        p.poly(panel, null, line * 1.2);
        for (const yy of [0.27, 0.42, 0.56, 0.7]) p.stroke([[fx - 0.74 * Ta, chin + yy * HH], [fx + 0.74 * Ta, chin + yy * HH]], 1.1 * u, wb);
        for (const k of [-1, 0, 1]) { // mag pouches
          const x = fx + k * 0.5 * Ta, w = 0.21 * Ta;
          const pp = rrect(x - w, chin + 0.47 * HH, x + w, chin + 0.78 * HH, 3 * u);
          p.gradFill(pp, pc, mul(pc, SH_CLOTH), light, 0.3);
          p.poly(pp, null, line);
          p.poly(rrect(x - w, chin + 0.47 * HH, x + w, chin + 0.56 * HH, 2.5 * u), shade(pc, 0.86), line);
          p.poly(rrect(x - 3 * u, chin + 0.53 * HH, x + 3 * u, chin + 0.61 * HH, 1 * u), "#2a2a2e", 1.2 * u);
        }
        const up = rrect(fx - 0.7 * Ta, chin + 0.25 * HH, fx - 0.28 * Ta, chin + 0.4 * HH, 3 * u); // admin pouch (left)
        p.poly(up, pc, line); p.stroke([[fx - 0.66 * Ta, chin + 0.3 * HH], [fx - 0.32 * Ta, chin + 0.3 * HH]], 1.3 * u, wb);
        p.poly(rrect(fx + 0.28 * Ta, chin + 0.24 * HH, fx + 0.7 * Ta, chin + 0.41 * HH, 3 * u), pc, line); // radio / utility pouch (right)
        p.poly(rrect(fx + 0.28 * Ta, chin + 0.24 * HH, fx + 0.7 * Ta, chin + 0.3 * HH, 2 * u), shade(pc, 0.86), line);
        p.dot(fx + 0.49 * Ta, chin + 0.35 * HH, 2 * u, "#2a2a2e");
        p.poly(rrect(fx - 0.14 * Ta, chin + 0.2 * HH, fx + 0.14 * Ta, chin + 0.29 * HH, 2 * u), "#e6e1d0", 1.2 * u); // velcro name panel / IR patch
        p.band([[tcx - 1.3 * Ta, chin + 0.84 * HH], [tcx + 1.3 * Ta, chin + 0.84 * HH]], mix(cc, "#000000", 0.18), 0.07 * HH, line * 0.8);
      } else {
        p.stroke([[fx, chin + 0.16 * HH], [fx, bot]], line, dk);
        for (let i = 0; i < 4; i++) btn(fx + 3 * u, chin + 0.32 * HH + i * 0.2 * HH, "#6a5836");
        for (const k of [-1, 1]) {
          const x = fx + k * 0.58 * Ta;
          p.poly(rrect(x - 0.27 * Ta, chin + 0.34 * HH, x + 0.27 * Ta, chin + 0.58 * HH, 2 * u), "rgba(70,50,24,0.22)", line);
          p.poly(rrect(x - 0.28 * Ta, chin + 0.32 * HH, x + 0.28 * Ta, chin + 0.4 * HH, 2 * u), "rgba(70,50,24,0.38)", line);
          btn(x, chin + 0.36 * HH, "#6a5836");
        }
        const nx = fx - 0.58 * Ta * (facing || 1) * 0 - 0.58 * Ta; // name tape over the left pocket
        p.poly(rrect(nx - 0.24 * Ta, chin + 0.17 * HH, nx + 0.24 * Ta, chin + 0.25 * HH, 1.5 * u), "#cdb98a", 1.2 * u);
        for (let i = 0; i < 4; i++) p.stroke([[nx - 0.18 * Ta + i * 0.12 * Ta, chin + 0.21 * HH], [nx - 0.12 * Ta + i * 0.12 * Ta, chin + 0.21 * HH]], 1.4 * u, "#5e4a2c");
        const ux = fx + 0.58 * Ta; // "U.S. ARMY" tape over the right pocket
        p.poly(rrect(ux - 0.24 * Ta, chin + 0.17 * HH, ux + 0.24 * Ta, chin + 0.25 * HH, 1.5 * u), "#cdb98a", 1.2 * u);
        for (let i = 0; i < 4; i++) p.stroke([[ux - 0.18 * Ta + i * 0.12 * Ta, chin + 0.21 * HH], [ux - 0.1 * Ta + i * 0.12 * Ta, chin + 0.21 * HH]], 1.4 * u, "#5e4a2c");
        if (o.belt) {
          const y = torsoBot - 0.1 * HH;
          p.band([[tcx - 1.3 * Ta, y], [tcx + 1.3 * Ta, y]], o.belt, 0.075 * HH, line * 0.8);
          p.poly(rrect(fx - 6 * u, y - 5 * u, fx + 6 * u, y + 5 * u, 1.5 * u), "#2a2a2e", 1.4 * u);
        }
      }
      if (o.rank) { // rank patch on the front of the collar line
        const rx = fx, ry = chin + (o.carrier ? 0.13 : 0.2) * HH;
        if (!o.carrier) {
          p.poly(rrect(rx - 9 * u, ry - 5.5 * u, rx + 9 * u, ry + 5.5 * u, 1.5 * u), "#26262c", 1.2 * u);
          if (o.rank === "leaf") { p.ell(rx, ry, 4.4 * u, 3 * u, "#c9c4b0", 0.8 * u, 0, 360, -25); p.stroke([[rx - 2.5 * u, ry + 2 * u], [rx + 3 * u, ry - 2 * u]], 1 * u, "#26262c"); }
          else for (let i = 0; i < (o.rank === "bars" ? 2 : 1); i++) p.poly(rrect(rx - 5.5 * u + i * 7 * u, ry - 3.2 * u, rx - 2.5 * u + i * 7 * u, ry + 3.2 * u, 0.6 * u), "#cfcfd6", 0.7 * u);
        }
      }
      break;
    }
    case "hide": { // the giant: ragged mottled animal-hide tunic over one shoulder, bare skin at the other, fur trim, a fang necklace
      const skinC = o.head ?? WHITE_HEAD, Ta = T.a;
      pat("weave", mix(o.coat, "#000000", 0.35), undefined);
      for (let i = 0; i < 16; i++) p.poly(blotch(tcx + (rnd(i, 3) - 0.5) * 2.6 * Ta, chin + (rnd(i, 4) * 1.2 - 0.05) * HH, (7 + 8 * rnd(i, 5)) * u, (5 + 6 * rnd(i, 6)) * u, rnd(i, 7) * 3, rnd(i, 8) * 6), mix(o.coat, "#1b120b", 0.5), 0);
      for (let i = 0; i < 12; i++) p.poly(blotch(tcx + (rnd(i, 13) - 0.5) * 2.6 * Ta, chin + (rnd(i, 14) * 1.2 - 0.05) * HH, (3.5 + 4 * rnd(i, 15)) * u, (2.8 + 3 * rnd(i, 16)) * u, rnd(i, 17) * 3, rnd(i, 18) * 6), mix(o.coat, "#f0dcae", 0.5), 0);
      const edge: P2[] = [];
      for (let i = 0; i <= 8; i++) { const t = i / 8; edge.push([fx - 6 * u - t * (0.92 * Ta - 6 * u) - (i % 2 ? 6 * u : 0), chin + 0.02 * HH + t * 0.56 * HH + (i % 2 ? 6 * u : -2 * u)]); }
      const bare: P2[] = [[tcx - 1.6 * Ta, chin - 0.35 * HH], [fx - 6 * u, chin - 0.35 * HH], ...edge, [tcx - 1.6 * Ta, chin + 0.7 * HH]];
      p.gradFill(bare, skinC, mul(skinC, SH_HEAD), light, 0.3);
      p.poly(bare, null, line * 1.2);
      p.arc(fx - 0.5 * Ta, chin + 0.3 * HH, 0.32 * Ta, 0.1 * HH, 10, 170, 1.6 * u, mix(skinC, INK, 0.45)); // pec line
      p.arc(fx - 0.4 * Ta, chin + 0.05 * HH, 0.4 * Ta, 0.05 * HH, 190, 330, 1.4 * u, mix(skinC, INK, 0.4)); // collarbone
      for (let i = 0; i < 9; i++) { // fur tufts along the neckline
        const x = fx + 4 * u + i * 5.6 * u, y = chin + 0.01 * HH + 3 * u * Math.sin(i * 1.3);
        p.poly([[x - 4 * u, y - 6 * u], [x + 4 * u, y - 6 * u], [x + 1 * u, y + (9 + 3 * (i % 3)) * u]], mix(o.coat, "#f0dcae", 0.35), 1.3 * u);
      }
      patch(p, fx + 0.5 * Ta, chin + 0.62 * HH, 22 * u, 18 * u, mix(o.coat, "#f0dcae", 0.28), -8, u);
      p.stroke(curve([fx - 0.5 * Ta, chin + 0.04 * HH], [fx, chin + 0.3 * HH], [fx + 0.5 * Ta, chin + 0.04 * HH]), 2 * u, "#3a2616"); // necklace cord
      for (let i = 0; i < 5; i++) { const t = (i + 0.5) / 5, x = fx + (t - 0.5) * 1.0 * Ta, y = chin + 0.04 * HH + 0.26 * HH * Math.sin(Math.PI * t) ** 1.2; p.poly([[x - 3.2 * u, y], [x + 3.2 * u, y], [x, y + 12 * u]], "#f4efe0", 1.3 * u); }
      break;
    }
    case "flannel": { // 2016: open plaid flannel over a dark graphic tee, collar up, breast pocket, rolled cuffs implied by sleeve colour
      const Ta = T.a;
      pat(o.pattern ?? "plaid", o.patA ?? "#1e1c20", o.patB ?? "#e8c4a0");
      const tee = [[fx - 0.46 * Ta, chin - 0.2 * HH], [fx + 0.46 * Ta, chin - 0.2 * HH], [fx + 0.4 * Ta, bot + 12 * u], [fx - 0.4 * Ta, bot + 12 * u]] as P2[];
      p.poly(tee, o.shirt ?? "#262932", line * 1.1);
      p.arc(fx, chin - 0.06 * HH, 0.26 * Ta, 0.09 * HH, 15, 165, line * 1.4, mix(o.shirt ?? "#262932", "#000000", 0.4));
      for (let i = 0; i < 3; i++) p.arc(fx, chin + 0.5 * HH, (9 + 7 * i) * u, (9 + 7 * i) * u, 215, 325, 2.2 * u, i === 0 ? "#e0562a" : mix("#e0562a", o.shirt ?? "#262932", 0.4 * i)); // radio-wave logo
      p.dot(fx, chin + 0.5 * HH + 2 * u, 3.4 * u, "#e0562a");
      for (const k of [-1, 1]) {
        p.stroke([[fx + k * 0.46 * Ta, chin - 0.12 * HH], [fx + k * 0.42 * Ta, bot + 12 * u]], line * 1.4, mix(o.coat, "#000000", 0.55));
        p.poly([[fx + k * 0.46 * Ta, chin - 0.14 * HH], [fx + k * 0.75 * Ta, chin - 0.18 * HH], [fx + k * 0.66 * Ta, chin + 0.1 * HH], [fx + k * 0.5 * Ta, chin + 0.06 * HH]], mix(o.coat, "#000000", 0.2), line);
      }
      p.poly(rrect(fx + 0.55 * Ta, chin + 0.3 * HH, fx + 0.9 * Ta, chin + 0.52 * HH, 2 * u), "rgba(30,20,20,0.18)", line);
      btn(fx + 0.72 * Ta, chin + 0.36 * HH, "#e8e0d0");
      break;
    }
    case "tunic": {
      pat(o.pattern ?? "weave", o.patA ?? mix(o.coat, "#000000", 0.45), o.patB);
      p.arc(fx, chin - 0.04 * HH, 18 * u, 0.09 * HH, 10, 170, line * 1.4, dark);
      p.stroke([[fx, chin + 0.05 * HH], [fx, chin + 0.24 * HH]], line, dark);
      for (const k of [-1, 1]) p.dot(fx + k * 3 * u, chin + 0.12 * HH, 1.5 * u, dark);
      if (o.trim) p.band([[tcx - 1.4 * T.a, bot - 0.06 * HH], [tcx + 1.4 * T.a, bot - 0.06 * HH]], o.trim, 0.06 * HH, line * 0.6);
      const by = torsoBot - 0.2 * HH, bc = o.belt ?? "#c9a46a";
      p.band([[tcx - 1.4 * T.a, by], [tcx + 1.4 * T.a, by]], bc, 0.045 * HH, line * 0.6);
      p.ell(fx + 16 * u, by, 4.5 * u, 3.5 * u, bc, 1.2 * u);
      for (const d of [-3, 3]) p.tube([[fx + 16 * u, by + 2 * u], [fx + 16 * u + d * u, by + 0.18 * HH]], 2 * u, bc, 1 * u);
      if (o.patches) patch(p, fx - 26 * u, chin + 0.6 * HH, 20 * u, 16 * u, mix(o.coat, "#ffffff", 0.3), 8, u);
      break;
    }
    case "shirt": { // CLERK: pinstriped shirt, waistcoat, bow tie, tin badge, watch chain
      pat(o.pattern ?? "stripe", o.patA ?? "#c9d4e4", o.patB);
      for (const k of [-1, 1]) p.poly([[fx, chin + 0.06 * HH], [fx + k * 20 * u, chin - 0.08 * HH], [fx + k * 22 * u, chin + 0.08 * HH]], "#ffffff", line);
      const vc = o.vestCol ?? "#5e5048";
      for (const k of [-1, 1]) {
        const pts: P2[] = [[fx, chin + 0.36 * HH], [fx + k * 17 * u, chin + 0.04 * HH], [tcx + k * 1.5 * T.a, chin + 0.04 * HH], [tcx + k * 1.5 * T.a, bot + 8 * u], [fx + k * 12 * u, bot + 8 * u], [fx, bot - 0.06 * HH]];
        p.gradFill(pts, vc, mul(vc, SH_CLOTH), light);
        p.clip(pts, () => patternIn(p, "weave", mix(vc, "#ffffff", 0.5), undefined, tcx - 1.5 * T.a, chin, tcx + 1.5 * T.a, bot + 10 * u, u));
        p.poly(pts, null, line);
      }
      for (let i = 0; i < 4; i++) btn(fx + 2 * u, chin + 0.46 * HH + i * 0.13 * HH, "#d8d2c4");
      if (o.bow) { for (const k of [-1, 1]) p.poly([[fx, chin + 0.05 * HH], [fx + k * 13 * u, chin - 0.02 * HH], [fx + k * 13 * u, chin + 0.13 * HH]], o.bow, 1.4 * u); p.ell(fx, chin + 0.05 * HH, 3.5 * u, 3.5 * u, o.bow, 1.2 * u); }
      p.stroke(curve([fx + 3 * u, chin + 0.72 * HH], [fx + 20 * u, chin + 0.82 * HH], [fx + 34 * u, chin + 0.7 * HH]), 1.6 * u, GOLD);
      break;
    }
    case "cardigan": {
      pat("knit", mix(o.coat, "#000000", 0.4), undefined);
      vee(0.5, o.shirt ?? "#eef2f6", 18);
      for (const k of [-1, 1]) p.poly([[fx, chin + 0.06 * HH], [fx + k * 17 * u, chin - 0.08 * HH], [fx + k * 19 * u, chin + 0.07 * HH]], o.shirt ?? "#eef2f6", line);
      if (o.tie) tie(o.tie, 0.42);
      for (const k of [-1, 1]) p.band([[fx + k * 4 * u, chin + 0.5 * HH], [fx + k * 4 * u, bot + 6 * u]], mul(o.coat, [0.86, 0.86, 0.9]), 4.5 * u, line * 0.5);
      for (const k of [-1, 1]) p.band([[fx + k * 18 * u, chin - 0.1 * HH], [fx + k * 4 * u, chin + 0.5 * HH]], mul(o.coat, [0.86, 0.86, 0.9]), 4.5 * u, line * 0.5);
      for (let i = 0; i < 3; i++) btn(fx - 4 * u, chin + 0.6 * HH + i * 0.15 * HH, "#7a5434");
      for (const k of [-1, 1]) { p.poly(rrect(fx + k * 30 * u - 12 * u, chin + 0.72 * HH, fx + k * 30 * u + 12 * u, chin + 0.88 * HH, 2 * u), mul(o.coat, [0.94, 0.94, 0.96]), line); }
      p.band([[tcx - 1.4 * T.a, bot - 0.06 * HH], [tcx + 1.4 * T.a, bot - 0.06 * HH]], mul(o.coat, [0.86, 0.86, 0.9]), 0.08 * HH, line * 0.6);
      break;
    }
    case "tee": { // KID: striped tee with a pocket patch
      for (let i = 0; i < 3; i++) p.band([[tcx - 1.4 * T.a, chin + (0.35 + 0.16 * i) * HH], [tcx + 1.4 * T.a, chin + (0.35 + 0.16 * i) * HH]], o.patA ?? "#ffffff", 0.06 * HH, 0);
      p.arc(fx, chin - 0.04 * HH, 16 * u, 0.08 * HH, 10, 170, 4 * u, mul(o.coat, [0.8, 0.8, 0.85]));
      patch(p, fx + 22 * u, chin + 0.2 * HH, 18 * u, 16 * u, o.patB ?? "#3b7ad0", 6, u);
      break;
    }
    case "dress": {
      if (o.pattern) pat(o.pattern, o.patA ?? "#ffffff", o.patB);
      for (const k of [-1, 1]) p.ell(fx + k * 11 * u, chin + 0.02 * HH, 13 * u, 0.06 * HH, "#fbf6ea", line, 0, 360, k * 15);
      break;
    }
    case "coat": { // GOVERNOR: red double-breasted coat, gold piping, medals, sash
      pat("weave", mix(o.coat, "#000000", 0.5), undefined);
      p.stroke([[fx, chin], [fx, bot]], 2.6 * u, GOLD);
      for (let i = 0; i < 4; i++) for (const k of [-1, 1]) btn(fx + k * 15 * u, chin + 0.4 * HH + i * 0.17 * HH, GOLD);
      p.band([[fx - 32 * u, chin + 0.01 * HH], [fx + 32 * u, chin + 0.01 * HH]], GOLD, 0.07 * HH, line * 0.6);
      if (o.sash) {
        p.band([[tcx + 1.1 * T.a, chin - 0.05 * HH], [tcx - 1.1 * T.a, torsoBot + 0.05 * HH]], o.sash[0], 0.16 * HH, line * 0.7);
        for (const d of [-1, 1]) p.stroke([[tcx + 1.1 * T.a, chin - 0.05 * HH + d * 0.075 * HH], [tcx - 1.1 * T.a, torsoBot + 0.05 * HH + d * 0.075 * HH]], 1.8 * u, o.sash[1]);
        p.ell(tcx - 0.55 * T.a, torsoBot - 0.18 * HH, 9 * u, 9 * u, o.sash[1], 1.8 * u);
        p.ell(tcx - 0.55 * T.a, torsoBot - 0.18 * HH, 4 * u, 4 * u, o.sash[0], 1.2 * u);
      }
      if (o.medals) {
        const mx = fx - 34 * u * (facing || 1);
        const cols = [["#c0353a", "#3b5b9a"], ["#e8c45a", "#2b7a4b"], ["#7b5ac9", "#f2efe6"]];
        cols.forEach(([a, b], i) => { p.poly(rrect(mx - 12 * u, chin + 0.18 * HH + i * 6.5 * u, mx + 12 * u, chin + 0.18 * HH + i * 6.5 * u + 5.5 * u, 0.5 * u), a, 1 * u); p.stroke([[mx - 2 * u, chin + 0.18 * HH + i * 6.5 * u + 1 * u], [mx - 2 * u, chin + 0.18 * HH + i * 6.5 * u + 4.5 * u]], 2.2 * u, b); });
        for (const k of [-1, 0, 1]) { p.stroke([[mx + k * 9 * u, chin + 0.3 * HH], [mx + k * 9 * u, chin + 0.37 * HH]], 3 * u, k ? "#c0353a" : "#2f5fa8"); p.ell(mx + k * 9 * u, chin + 0.42 * HH, 5 * u, 5 * u, GOLD, 1.4 * u); p.dot(mx + k * 9 * u - 1.2 * u, chin + 0.41 * HH, 1.2 * u, "#fff6c8"); }
      }
      if (o.belt) belt(torsoBot - 0.12 * HH, o.belt, GOLD);
      break;
    }
    // ---------------- Black Bart costumes ----------------
    case "duster": { // long linen duster: big turned collar, horn-button placket, flapped pockets, creases, dusty hem
      const lc = mix(o.coat, "#ffffff", 0.14), dk = mix(o.coat, "#5a4a30", 0.5);
      pat("weave", dk, undefined);
      vee(0.2, o.shirt ?? "#f2efe6", 12);
      if (o.tie) tie(o.tie, 0.2);
      for (const k of [-1, 1]) p.poly([[fx + k * 3 * u, chin + 0.2 * HH], [fx + k * 31 * u, chin - 0.09 * HH], [fx + k * 40 * u, chin + 0.1 * HH], [fx + k * 15 * u, chin + 0.36 * HH]], lc, line);
      for (const k of [-1, 1]) p.stroke([[fx + k * 7 * u, chin + 0.24 * HH], [fx + k * 33 * u, chin + 0.0 * HH]], 1 * u, dk);
      p.stroke([[fx, chin + 0.36 * HH], [fx + 2 * u, bot]], line * 1.2, dark);
      for (let i = 0; i < 6; i++) btn(fx + 0.5 * u, chin + 0.42 * HH + i * 0.19 * HH, "#7a5a38");
      for (const k of [-1, 1]) {
        const x = fx + k * 0.78 * T.a, y = chin + 0.86 * HH;
        p.poly(rrect(x - 13 * u, y, x + 13 * u, y + 0.13 * HH, 2 * u), lc, line);
        for (let i = 0; i < 5; i++) p.stroke([[x - 10 * u + i * 5 * u, y + 0.1 * HH], [x - 8 * u + i * 5 * u, y + 0.1 * HH]], 1.1 * u, dk);
        p.stroke([[x - 13 * u, y + 0.035 * HH], [x + 13 * u, y + 0.035 * HH]], 0.9 * u, dk);
        p.stroke(curve([x + k * 4 * u, chin + 0.46 * HH], [x + k * 9 * u, chin + 0.66 * HH], [x + k * 2 * u, y - 4 * u]), 1.3 * u, dk);
      }
      for (const k of [-1, 1]) p.stroke(curve([fx + k * 10 * u, chin + 0.5 * HH], [fx + k * 16 * u, chin + 0.78 * HH], [fx + k * 8 * u, chin + 1.1 * HH]), 1.3 * u, dk);
      p.band([[tcx - 1.5 * T.a, bot - 0.07 * HH], [tcx + 1.5 * T.a, bot - 0.07 * HH]], mix(o.coat, dk, 0.35), 0.05 * HH, 0);
      for (let x = tcx - 1.3 * T.a; x < tcx + 1.3 * T.a; x += 5 * u) p.stroke([[x, bot - 0.08 * HH], [x + 2.4 * u, bot - 0.08 * HH]], 0.9 * u, mix(o.coat, "#ffffff", 0.45));
      for (let i = 0; i < 26; i++) { p.g.globalAlpha = 0.55; p.dot(tcx - 1.3 * T.a + 2.6 * T.a * rnd(i, 5), bot - 0.02 * HH - 0.5 * HH * rnd(i, 6) ** 2, (1.2 + 1.6 * rnd(i, 7)) * u, "#a8905a"); p.g.globalAlpha = 1; }
      p.stroke([[tcx - 0.3 * T.a, bot - 0.2 * HH], [tcx - 0.3 * T.a, bot + 6 * u]], 1.3 * u, dk);
      break;
    }
    case "waistcoat": { // three-piece suit: notched lapels, waistcoat with buttons, cravat + pin, watch chain, pocket square, hip flaps
      const vc = o.vestCol ?? "#7a4a3a", wv = 0.7 * T.a;
      if (o.pattern) pat(o.pattern, o.patA ?? mix(o.coat, "#ffffff", 0.2), o.patB); else pat("weave", dark, undefined);
      vee(0.4, o.shirt ?? "#f6f3ea", 15);
      const vp: P2[] = [[fx, chin + 0.36 * HH], [fx + 14 * u, chin + 0.1 * HH], [fx + wv, chin + 0.56 * HH], [fx + wv * 1.04, bot - 0.02 * HH], [fx - wv * 1.04, bot - 0.02 * HH], [fx - wv, chin + 0.56 * HH], [fx - 14 * u, chin + 0.1 * HH]];
      p.gradFill(vp, vc, mul(vc, SH_CLOTH), light);
      p.clip(vp, () => patternIn(p, "weave", mix(vc, "#ffffff", 0.5), undefined, tcx - 1.5 * T.a, chin, tcx + 1.5 * T.a, bot + 10 * u, u));
      p.poly(vp, null, line);
      lapels(0.54, mul(o.coat, [0.86, 0.86, 0.9]), 22);
      for (const k of [-1, 1]) p.stroke([[fx + k * wv * 1.0, chin + 0.54 * HH], [fx + k * wv * 1.12, bot]], line, dark);
      for (let i = 0; i < 4; i++) btn(fx, chin + 0.5 * HH + i * 0.14 * HH, "#d8c890");
      if (o.tie) { p.poly([[fx - 8 * u, chin - 0.02 * HH], [fx + 8 * u, chin - 0.02 * HH], [fx + 12 * u, chin + 0.16 * HH], [fx, chin + 0.24 * HH], [fx - 12 * u, chin + 0.16 * HH]], o.tie, line);
        p.stroke([[fx - 5 * u, chin + 0.05 * HH], [fx + 4 * u, chin + 0.2 * HH]], 1 * u, mix(o.tie, "#ffffff", 0.4)); }
      if (o.pin) { const px = fx, py = chin + 0.1 * HH;
        for (const [a, b] of [[0, -9], [0, 9], [-9, 0], [9, 0]] as const) p.stroke([[px + a * 0.5 * u, py + b * 0.5 * u], [px + a * u, py + b * u]], 1.3 * u, "#d8f2ff");
        p.poly([[px, py - 4.4 * u], [px + 4 * u, py], [px, py + 4.4 * u], [px - 4 * u, py]], "#f2fbff", 1.5 * u); p.stroke([[px - 1.5 * u, py - 1 * u], [px, py - 2.6 * u]], 1.1 * u, "#9ad8f4"); }
      if (o.watch) { const a: P2 = [fx - 11 * u, chin + 0.56 * HH], b: P2 = [fx + wv * 0.85, chin + 0.64 * HH], ch = curve(a, [fx + 4 * u, chin + 0.76 * HH], b);
        p.stroke(ch, 3.6 * u); p.stroke(ch, 1.8 * u, GOLD);
        for (let i = 1; i < ch.length - 1; i += 2) p.dot(ch[i][0], ch[i][1], 1.3 * u, "#fff0a8");
        p.ell(ch[5][0], ch[5][1] + 5 * u, 3.6 * u, 4.4 * u, GOLD, 1.5 * u); p.ell(b[0], b[1], 4.4 * u, 4.4 * u, GOLD, 1.6 * u); p.dot(a[0], a[1], 2 * u, GOLD); }
      if (o.pocketSq) { const x = fx - 0.8 * T.a;
        p.poly([[x - 8 * u, chin + 0.38 * HH], [x - 6 * u, chin + 0.28 * HH], [x - 1 * u, chin + 0.33 * HH], [x + 3 * u, chin + 0.26 * HH], [x + 8 * u, chin + 0.38 * HH]], o.pocketSq, 1.3 * u); }
      for (const k of [-1, 1]) { const x = fx + k * 0.78 * T.a; p.poly(rrect(x - 11 * u, chin + 0.86 * HH, x + 11 * u, chin + 0.96 * HH, 1.5 * u), shade(o.coat, 0.88), line); }
      break;
    }
    case "bodice": { // 1880s fitted bodice: lace collar, button front, ruched diagonal trim, pointed waist, cameo brooch
      const lace = o.shirt ?? "#f6f0e2", tc = o.skirtTrim ?? mix(o.coat, "#ffffff", 0.5), dk = mix(o.coat, "#000000", 0.3);
      if (o.pattern) pat(o.pattern, o.patA ?? tc, o.patB);
      for (const k of [-1, 1]) p.band(curve([fx + k * 27 * u, chin + 0.1 * HH], [fx + k * 14 * u, chin + 0.42 * HH], [fx + k * 10 * u, chin + 0.84 * HH]), tc, 4.6 * u, line * 0.5);
      for (let i = 0; i < 6; i++) btn(fx, chin + 0.24 * HH + i * 0.13 * HH, "#2a2230");
      p.band([[fx - 21 * u, chin + 0.0 * HH], [fx + 21 * u, chin + 0.0 * HH]], lace, 0.085 * HH, line * 0.7);
      for (let i = 0; i < 8; i++) p.ell(fx - 19.6 * u + i * 5.6 * u, chin + 0.05 * HH, 3.2 * u, 3.2 * u, lace, 1.1 * u);
      p.band([[tcx - 1.3 * T.a, torsoBot - 0.07 * HH], [tcx + 1.3 * T.a, torsoBot - 0.07 * HH]], dk, 0.07 * HH, line * 0.6);
      p.poly([[fx - 10 * u, chin + 0.2 * HH], [fx + 10 * u, chin + 0.2 * HH], [fx, chin + 0.3 * HH]], lace, 1.4 * u);
      p.ell(fx, chin + 0.14 * HH, 6 * u, 7.4 * u, GOLD, 2 * u); p.ell(fx, chin + 0.14 * HH, 3.8 * u, 5 * u, "#f2dcc8", 1 * u);
      p.dot(fx + 0.5 * u, chin + 0.125 * HH, 1.6 * u, mix("#f2dcc8", INK, 0.45));
      break;
    }
    case "bare": { // in the bath: bare chest, a few chest hairs, belly button
      for (const k of [-1, 1]) p.arc(fx + k * 18 * u, chin + 0.3 * HH, 14 * u, 8 * u, 20, 160, 1.8 * u, "#a89aa8");
      for (let i = 0; i < 5; i++) p.arc(fx - 10 * u + i * 5 * u, chin + 0.42 * HH + (i % 2) * 3 * u, 2.5 * u, 2.5 * u, 180, 450, 1.3 * u, "#5a4a3a");
      p.arc(fx, torsoBot - 0.25 * HH, 3 * u, 2 * u, 0, 180, 1.8 * u, "#a89aa8");
      break;
    }
  }
  if (o.shemagh) { // shemagh scarf wrapped round the neck: draped V, checks, a fringed tail
    const sc = o.shemagh, dk2 = mix(sc, "#1a1610", 0.6), Ta = T.a;
    const sp: P2[] = [[fx - 0.7 * Ta, chin - 0.1 * HH], [fx + 0.7 * Ta, chin - 0.1 * HH], [fx + 0.74 * Ta, chin + 0.07 * HH], [fx + 0.3 * Ta, chin + 0.2 * HH], [fx + 14 * u, chin + 0.34 * HH],
      [fx - 8 * u, chin + 0.3 * HH], [fx - 0.34 * Ta, chin + 0.19 * HH], [fx - 0.74 * Ta, chin + 0.07 * HH]];
    p.gradFill(sp, sc, mul(sc, SH_CLOTH), light, 0.3);
    p.clip(sp, () => {
      for (let x = fx - 0.9 * Ta; x < fx + 0.9 * Ta; x += 6.5 * u) p.stroke([[x, chin - 0.12 * HH], [x, chin + 0.4 * HH]], 1.2 * u, dk2);
      for (let y = chin - 0.1 * HH; y < chin + 0.4 * HH; y += 6.5 * u) p.stroke([[fx - Ta, y], [fx + Ta, y]], 1.2 * u, dk2);
      p.stroke([[fx - 0.8 * Ta, chin + 0.03 * HH], [fx + 0.8 * Ta, chin + 0.03 * HH]], 3 * u, mix(sc, "#000000", 0.35));
    });
    p.poly(sp, null, line * 1.2);
    for (let i = 0; i < 4; i++) p.stroke([[fx - 6 * u + i * 6 * u, chin + 0.31 * HH], [fx - 7 * u + i * 6.5 * u, chin + 0.31 * HH + 8 * u]], 1.4 * u, dk2);
  }
  if (o.apron) { // apron bib + skirt with a stitched pocket, waist ties, food stains
    const ac = o.apron, wy = torsoBot - 0.22 * HH;
    for (const k of [-1, 1]) p.band([[fx + k * 20 * u, chin + 0.3 * HH], [fx + k * 30 * u, chin - 0.1 * HH]], ac, 3 * u, line * 0.6);
    const bib = rrect(fx - 24 * u, chin + 0.28 * HH, fx + 24 * u, wy, 3 * u);
    const skirt: P2[] = [[fx - 0.9 * T.a, wy], [fx + 0.9 * T.a, wy], [fx + 1.1 * T.a, bot + 10 * u], [fx - 1.1 * T.a, bot + 10 * u]];
    for (const sh of [skirt, bib]) { p.gradFill(sh, ac, mul(ac, [0.82, 0.82, 0.88]), light, 0.3); p.poly(sh, null, line); }
    p.band([[tcx - 1.4 * T.a, wy], [tcx + 1.4 * T.a, wy]], mul(ac, [0.88, 0.88, 0.92]), 0.04 * HH, line * 0.6);
    const g = p.g; g.setLineDash([2.6 * u, 2 * u]);
    p.path(rrect(fx - 14 * u, wy + 0.12 * HH, fx + 14 * u, wy + 0.26 * HH, 2 * u), true); g.strokeStyle = mix(ac, INK, 0.45); g.lineWidth = 1.3 * u; g.stroke(); g.setLineDash([]);
    if (o.stains) for (const [dx, dy, r, c] of [[-10, 0.34, 7, "#c9853e"], [12, 0.5, 5, "#b5523a"], [-22, 0.7, 6, "#a8743a"], [16, 0.82, 4, "#c9853e"], [4, 0.2, 4, "#b5523a"]] as const) {
      g.globalAlpha = 0.6; p.ell(fx + dx * u, chin + dy * HH, r * u, r * 0.8 * u, c, 0); p.ell(fx + dx * u + r * 0.7 * u, chin + dy * HH + r * u, r * 0.3 * u, r * 0.5 * u, c, 0); g.globalAlpha = 1;
    }
  }
  if (o.kerchief) for (const k of [-1, 1]) p.poly([[fx, chin + 0.2 * HH], [fx + k * 26 * u, chin - 0.06 * HH], [fx - k * 4 * u, chin - 0.04 * HH]], o.kerchief, line);
  if (o.chestBadge) { // tin badge: rounded shield with a rim and a star-less stamp
    const bx = fx - 30 * u * (facing || 1), by = chin + 0.42 * HH;
    const sh: P2[] = [[bx - 9 * u, by - 9 * u], [bx + 9 * u, by - 9 * u], [bx + 9 * u, by + 2 * u], [bx, by + 11 * u], [bx - 9 * u, by + 2 * u]];
    p.poly(sh, o.chestBadge, 1.6 * u);
    p.ell(bx, by - 1 * u, 4 * u, 4 * u, null, 1.2 * u);
    p.stroke([[bx - 5 * u, by - 6 * u], [bx - 2 * u, by - 8 * u]], 1.4 * u, "rgba(255,255,255,0.9)");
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

// ================= THE MEDIC WHO REFUSED A GUN cast =================
const OD = "#6b6a3c", ODP = "#5e5d36", HELM = "#585c38", TEE = "#d8d2b8", WEB = "#b8ac7a";
/** DOSS: slim, gentle; olive fatigues, M1 helmet with a white MEDIC band, medic satchel */
export const DOSS_FIT: Outfit = { name: "doss", style: "fatigues", build: "slim", coat: OD, pants: ODP, shoes: "#4a3424", shirt: TEE, belt: WEB,
  hat: "m1", hatCol: HELM, helmetText: "MEDIC", hair: "crop", hairCol: "#4a3020", satchel: "#77744a" };
/** SERGEANT: big square jaw, khaki shirt with chevrons, campaign hat */
export const SERGEANT_FIT: Outfit = { name: "sarge", style: "uniform", build: "stout", coat: "#b39a64", pants: "#9a8656", shoes: "#3a2a1a", shirt: "#c8b27a", tie: "#5a4a2a",
  buttons: "#7a6a40", belt: "#6a5a3a", hat: "campaign", hatCol: "#8a6a42", hatBand: "#4a3420", chevrons: "#3a3a22", jaw: 0.16, stubble: true, quirk: 2 };
/** SOLDIER (2002 Afghanistan): six US soldiers in desert DCU camo, tan MICH helmets with covers, tan plate carriers with pouches,
 *  desert boots, M4 carbines; varied faces and skin tones; some in wraparound shades, scruffy SF beards, shemagh scarves, helmet goggles. */
const TAN_HELM = "#b9a173", TAN_VEST = "#bba478", DBOOT = "#a98b58", TAN_TEE = "#c9b68a";
export const soldierFit = (v = 0): Outfit => {
  const k = ((v % 6) + 6) % 6;
  const base: Outfit = { name: `sol${k}`, style: "dcu", camo: true, camoSeed: k + 1, modern: true, coat: DCU.sand, pants: DCU.sand, shoes: DBOOT, boots: DBOOT, shirt: TAN_TEE,
    carrier: TAN_VEST, hat: "mich", hatCol: TAN_HELM, coverCamo: true, legK: 1.55, armK: 1.3 };
  const looks: Partial<Outfit>[] = [
    { head: "#f1c8a2", goggles: "#e2a63a", hair: "crop", hairCol: "#4a3020" },
    { head: "#c98a5c", build: "stout", glasses: "wrap", beard: "#2e2018", shemagh: "#d9d0b6", hair: "crop", hairCol: "#2a1e16" },
    { head: "#f5d6b4", build: "slim", freckles: true, goggles: "#8cc0d8", coverCamo: false, hair: "crop", hairCol: "#b0602a", gap: true },
    { head: "#8a5a3c", build: "short", glasses: "wrap", shemagh: "#8f9168", stubble: true, hair: "crop", hairCol: "#1e1a16" },
    { head: "#e6c09a", glasses: "round", moustache: "pencil", mCol: "#3a2a1e", hair: "crop", hairCol: "#6a4a2a", coverCamo: false },
    { head: "#b9825a", build: "stout", beard: "#6a4a2c", goggles: "#d9a24a", shemagh: "#b9a276", hair: "crop", hairCol: "#3a2a1e", jaw: 0.1 },
  ];
  return { ...base, ...looks[k] };
};
/** WOUNDED: five GIs, helmets off, gauze on the head or the forearm (no blood) */
export const woundedFit = (v = 0): Outfit => {
  const k = ((v % 5) + 5) % 5, hair = ["#4a3020", "#b0602a", "#1e1a16", "#8a6a3a", "#3a2a1e"][k];
  return { name: `wnd${k}`, style: "fatigues", build: k === 3 ? "stout" : k === 4 ? "slim" : "adult", coat: mix(OD, "#7a6a4a", 0.22), pants: mix(ODP, "#6a5a40", 0.2),
    shoes: "#4a3424", shirt: TEE, belt: WEB, hair: k === 2 ? "slick" : "crop", hairCol: hair, headWrap: k !== 3, armWrap: k === 1 || k === 3,
    stubble: k === 2 || k === 4, moustache: k === 3 ? "toothbrush" : undefined, mCol: hair };
};
/** GIANT (legend): huge, wild red hair and beard, ragged hide tunic. Spooky, not graphic. */
export const GIANT_FIT: Outfit = { name: "giant", style: "hide", build: "brute", coat: "#8a5c36", pants: "#34302a", shoes: "#e2a984", head: "#e2a984",
  hair: "mane", hairCol: "#d24a1c", beard: "#c0401a", heavyBrow: "#6e2010", jaw: 0.2, bareArms: true, armK: 3.6, legK: 5, bareLegs: true, sixFingers: true, cuffs: "#4a3020" };
/** OFFICER (2002): same desert DCU as the troops, soft patrol cap, rank patch, map in hand; v3 = the colonel (plate carrier, shades) */
export const officerFit = (v = 0): Outfit => {
  const k = ((v % 4) + 4) % 4;
  const base: Outfit = { name: `off${k}`, style: "dcu", camo: true, camoSeed: k + 11, modern: true, coat: DCU.sand, pants: DCU.sand, shoes: DBOOT, boots: DBOOT, shirt: TAN_TEE,
    belt: "#5a4a2c", hat: "patrol", hatCol: DCU.sand, legK: 1.55, armK: 1.3, hair: "crop", hairCol: "#5a4a3a", head: "#f1c8a2", rank: "bars" };
  const looks: Partial<Outfit>[] = [
    { glasses: "rect", hairCol: "#8a8478", rank: "bars" },
    { build: "stout", moustache: "toothbrush", mCol: "#6a5a4a", hairCol: "#6a5a4a", head: "#e6c09a", rank: "leaf" },
    { build: "slim", hairCol: "#2a1e16", quirk: 3, head: "#c98a5c", rank: "bar" },
    { build: "stout", carrier: TAN_VEST, glasses: "wrap", hairCol: "#c8c4bc", moustache: "toothbrush", mCol: "#c8c4bc", jaw: 0.06, head: "#f1c8a2", rank: "leaf" },
  ];
  return { ...base, ...looks[k] };
};
/** HOST (2016): tired late-night radio host. Big over-ear headphones, open plaid flannel over a radio-wave tee, rectangular glasses, goatee, eye bags */
export const HOST_FIT: Outfit = { name: "host", style: "flannel", build: "stout", coat: "#9a3a2c", pattern: "plaid", patA: "#1e1c20", patB: "#e8c4a0", shirt: "#262932", pants: "#2e3440", shoes: "#2a2a30",
  rollSleeve: true, sleeve: "#9a3a2c", head: "#f0c9a4", hair: "crop", hairCol: "#7a7064", glasses: "rect", goatee: "#8a7a66", bags: true, headphones: "#2a2a32", quirk: 2 };

// ================= BLACK BART (California 1875-83) =================
const SKIN = "#f0c9a4";
/** BART: flour-sack hood (faint mill stamp), derby, long linen duster, blanket roll, coach gun */
export const BART_FIT: Outfit = { name: "bart", style: "duster", build: "slim", long: true, coat: "#c4b07c", sleeve: "#bba774", pants: "#5a4a3c", shoes: "#3a2a1c", shirt: "#f2efe6", tie: "#7a2f2a",
  head: SKIN, sack: true, sackCol: "#f4eedc", sackStamp: "XXX", hat: "bowler", hatCol: "#3a3138", hatBand: "#1e1a20", roll: "#8a6a48", shotgun: true, cuffs: "#a8946a" };
/** GENT (Charles Bolton): dapper slim fifty-year-old, grey hair, neat white moustache, derby, three-piece suit, watch chain, diamond pin, cane */
export const GENT_FIT: Outfit = { name: "gent", style: "waistcoat", build: "slim", coat: "#4a5468", pattern: "stripe", patA: "#3c4558", pants: "#4a5468", shoes: "#1e1a22", shirt: "#f8f6ee", tie: "#8a2f3a",
  vestCol: "#c8b88a", hat: "bowler", hatCol: "#4a4750", hatBand: "#1e1a22", hair: "part", hairCol: "#bcbcc4", moustache: "handlebar", mCol: "#f4f2ee", head: SKIN, watch: true, pin: true, pocketSq: "#ffffff", quirk: 2 };
/** DRIVER: stagecoach whip. Wide-brim felt, long canvas coat, gauntlets, bushy beard */
export const DRIVER_FIT: Outfit = { name: "driver", style: "duster", build: "stout", long: true, coat: "#8a6a44", sleeve: "#80613e", pants: "#4a3a2c", shoes: "#2a1c12", shirt: "#c8b890", tie: "#b8362e",
  head: "#e2b08a", hat: "wideBrim", hatCol: "#7a5a38", hatBand: "#2a1c12", beard: "#6a4a2c", bushy: true, gauntlets: "#a8743e", heavyBrow: "#5a3c20", quirk: 2 };
/** DETECTIVE (Harry Morse type): bowler, check three-piece suit, bushy moustache, sharp eyes */
export const DETECTIVE_FIT: Outfit = { name: "detective", style: "waistcoat", build: "adult", coat: "#6e5a46", pattern: "check", patA: "#4e3e30", patB: "#a8906a", pants: "#5a4a3a", shoes: "#2a1c12",
  shirt: "#f2efe6", tie: "#2a3a5a", vestCol: "#3a4a3a", hat: "bowler", hatCol: "#3a2e28", hatBand: "#1e1612", moustache: "walrus", mCol: "#5a3c24", hair: "crop", hairCol: "#5a3c24", head: "#eec3a0", watch: true,
  heavyBrow: "#3a2616", quirk: 2, jaw: 0.08 };
/** CLERK (laundry): shirt sleeves + garters, vest, visor cap */
export const CLERK_FIT: Outfit = { name: "clerk2", style: "shirt", build: "slim", coat: "#f1ede0", sleeve: "#f1ede0", garters: "#a8332f", vestCol: "#5a4a3a", bow: "#2a2a30", pants: "#4a4440", shoes: "#2a2018",
  hat: "cap", hatCol: "#3a4a5a", hair: "slick", hairCol: "#3a2a1e", glasses: "round", head: SKIN, moustache: "pencil", mCol: "#3a2a1e" };
/** AGENT: furious Wells Fargo office agent: green eyeshade, armbands, red face */
export const AGENT_FIT: Outfit = { name: "agent", style: "shirt", build: "stout", coat: "#ece8da", sleeve: "#ece8da", garters: "#2a2a30", vestCol: "#4a5a46", bow: "#7a1e1a", pants: "#3a3a40", shoes: "#2a2018",
  hat: "visor", hatCol: "#3fae5a", hair: "slick", hairCol: "#5a4030", head: "#e57a64", flush: true, moustache: "comma", mCol: "#4a3020", heavyBrow: "#3a2616", quirk: 2 };
/** PASSENGER: 0 lady in a plum bustle dress and feathered hat; 1 nervous banker in a top hat */
export const passengerFit = (v = 0): Outfit => (v % 2 === 0
  ? { name: "pax0", style: "bodice", build: "woman", coat: "#7a3a6a", sleeve: "#7a3a6a", pants: "#6a2f5a", skirt: "#6a2f5a", skirtTrim: "#efdcae", bustleBow: "#e8b0c4", shoes: "#2a1c24", shirt: "#f6f0e2",
    hat: "lady", hatCol: "#3a2a4a", hatBand: "#e8a0b8", plume: ["#d8a0b8", "#f8e6ee"], hair: "part", hairCol: "#6b4428", lipstick: true, head: SKIN, cuffs: "#efdcae" }
  : { name: "pax1", style: "waistcoat", build: "stout", coat: "#2f3038", pants: "#3a3a44", shoes: "#1a161c", shirt: "#f8f6ee", tie: "#6a5a8a", vestCol: "#8a8a9c", hat: "top", hatCol: "#211c26", hatBand: "#101014",
    moustache: "handlebar", mCol: "#b8b4aa", glasses: "round", watch: true, satchel: "#2a5a42", head: "#f3cfae", hair: "crop", hairCol: "#b8b4aa" });

// ================= THE COBRA EFFECT cast (original designs) =================
/** HUSTLER: scruffy likeable schemer. Frayed straw hat, red plaid shirt with rolled sleeves, patched stitched vest, stubble */
export const HUSTLER: Outfit = { name: "hustler", style: "vest", coat: "#c9483a", pattern: "plaid", patA: "#f2c45a", patB: "#7a1e1a", vestCol: "#8a5a34",
  patches: true, rollSleeve: true, sleeve: "#c9483a", pants: "#4f6f8f", shoes: "#6b4226", hat: "straw", hatCol: "#e6c27a", hatBand: "#3a6a9a", fray: true,
  stubble: true, hair: null, quirk: 3, kerchief: "#2f6aa8" };
/** GOVERNOR: pompous. Tall white plumed helmet, red coat, gold epaulettes + medals, sash, curled moustache, monocle, round belly */
export const GOVERNOR: Outfit = { name: "governor", style: "coat", build: "belly", coat: "#c8302c", pants: "#f1ede2", shoes: "#1e1a22", hat: "plume", hatCol: "#f8f6f0",
  plume: ["#d8343a", "#ffffff"], epaulettes: GOLD, medals: true, sash: ["#2f5fa8", GOLD], belt: "#1e1a22", cuffs: GOLD, moustache: "curl", mCol: "#5a3420",
  glasses: "monocle" };
/** CLERK: thin; green visor, pinstripe shirt + sleeve garters, waistcoat, round specs, tin badge */
export const CLERK: Outfit = { name: "clerk", style: "shirt", build: "slim", coat: "#f4f1e8", sleeve: "#f4f1e8", garters: "#c0353a", vestCol: "#5e5048", bow: "#2f4f8a",
  pants: "#4a4440", shoes: "#2a2018", hat: "visor", hatCol: "#3fae5a", hair: "slick", hairCol: "#3a2a1e", glasses: "round", chestBadge: "#c9ccd2" };
/** TOWNSFOLK: six varied townspeople (tunics, caps, headscarves; fat / thin / short) */
export const townsfolk = (v = 0): Outfit => {
  switch (((v % 6) + 6) % 6) {
    case 0: return { name: "town0", style: "tunic", coat: "#d9a441", patA: "#8a5a1e", pants: "#6a5040", shoes: "#4a3020", hat: "cap", hatCol: "#7a5a3a",
      moustache: "comma", mCol: "#3a2a22", belt: "#7a4a2a", trim: "#2f6a8a", rollSleeve: true };
    case 1: return { name: "town1", style: "dress", build: "woman", coat: "#9a4a7a", pattern: "dots", patA: "#f4d8e4", pants: "#9a4a7a", shoes: "#5a2a3a", long: true,
      hat: "scarf", hatCol: "#2f9a8a", patB: "#f6e7c2" };
    case 2: return { name: "town2", style: "tunic", build: "stout", coat: "#5a8a4a", pattern: "check", patA: "#2f5a2a", patB: "#d8e4b0", pants: "#4a4440", shoes: "#3a2a22",
      hat: "knit", hatCol: "#c0453a", beard: "#6a4428", belt: "#c9a46a" };
    case 3: return { name: "town3", style: "vest", build: "short", coat: "#e8e0c8", pattern: "stripe", patA: "#9ab4d4", vestCol: "#3f5a7a", pants: "#7a6a50", shoes: "#4a3020",
      hat: "cap", hatCol: "#3a4a5a", stubble: true, sleeve: "#e8e0c8", rollSleeve: true };
    case 4: return { name: "town4", style: "dress", build: "woman", coat: "#d2683a", pattern: "plaid", patA: "#f2c45a", patB: "#7a2a1a", pants: "#d2683a", shoes: "#5a3020",
      long: true, hat: "scarf", hatCol: "#e8b83a" };
    default: return { name: "town5", style: "tunic", build: "slim", coat: "#7a5a8a", patA: "#3a2a4a", pants: "#5a5060", shoes: "#2a2018", hair: "crop", hairCol: "#d8d4cc",
      moustache: "walrus", mCol: "#ece8e0", glasses: "round", trim: "#e8c45a", belt: "#3a2a20" };
  }
};
/** NEIGHBOR: 0 bearded man in a cap, 1 woman in a headscarf */
export const neighbor = (v = 0): Outfit => (v % 2 === 0
  ? { name: "nbr0", style: "tunic", build: "stout", coat: "#3f7a9a", pattern: "plaid", patA: "#1f4a6a", patB: "#e8d8a0", pants: "#5a4a3a", shoes: "#3a2a1a",
    hat: "cap", hatCol: "#8a6a3a", beard: "#4a2e1e", belt: "#7a4a2a", rollSleeve: true }
  : { name: "nbr1", style: "dress", build: "woman", coat: "#6a9a3a", pattern: "check", patA: "#3a6a2a", patB: "#f0e6b0", pants: "#6a9a3a", shoes: "#4a3020", long: true,
    hat: "scarf", hatCol: "#c0453a", apron: "#f4ecd8" });
/** COOK: toque, striped shirt, stained apron, comma moustache */
export const COOK: Outfit = { name: "cook", style: "tunic", build: "stout", coat: "#f2efe6", pattern: "stripe", patA: "#c9d4e4", pants: "#4a4a58", shoes: "#2a2018",
  hat: "toque", hatCol: "#fbfaf6", apron: "#f8f4ea", stains: true, moustache: "handlebar", mCol: "#2a1a12", kerchief: "#c0353a", belt: "#f2efe6", rollSleeve: true };
/** WASHER: headscarf, blue dress, apron */
export const WASHER: Outfit = { name: "washer", style: "dress", build: "woman", coat: "#3f6ab0", pattern: "dots", patA: "#cfe0f8", pants: "#3f6ab0", shoes: "#2a2a40",
  long: true, hat: "scarf", hatCol: "#e8784a", patB: "#fff0d0", apron: "#f6f0e2", rollSleeve: true, sleeve: "#3f6ab0" };
/** KID: small, backwards red cap, gap tooth, freckles, striped tee, rolled-up trousers */
export const KID: Outfit = { name: "kid", style: "tee", build: "kid", coat: "#f2b630", patA: "#ffffff", patB: "#3b7ad0", pants: "#3b5a8a", shoes: "#c0453a",
  hat: "capBack", hatCol: "#d8343a", hair: "fringe", hairCol: "#7a4a2a", gap: true, freckles: true, rolled: true };
/** DAD: cardigan, glasses, tie, neat hair */
export const DAD: Outfit = { name: "dad", style: "cardigan", coat: "#b8823a", shirt: "#eef2f6", tie: "#3a5a8a", pants: "#5a5448", shoes: "#3a2a1a",
  hair: "part", hairCol: "#5a3a24", glasses: "round", moustache: "pencil", mCol: "#4a3020" };

// ================= CLEVER HANS: props, cast outfits, the horse =================
const wrapText = (s: string, n: number): string[] => {
  const out: string[] = []; let cur = "";
  for (const w of s.split(/\s+/).filter(Boolean)) { if (cur && (cur + " " + w).length > n) { out.push(cur); cur = w; } else cur = cur ? cur + " " + w : w; }
  if (cur) out.push(cur);
  return out.length ? out : [""];
};
/** bold centred text fitted into a w x h box centred at (x, y) */
const textIn = (p: Pen, lines: string[], x: number, y: number, w: number, h: number, col: string) => {
  const g = p.g, [X, Y] = p.P(x, y), fam = '"Arial Black", "Arial Bold", Arial, sans-serif';
  g.save(); g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = col;
  g.font = `900 100px ${fam}`;
  const wid = Math.max(1, ...lines.map((l) => g.measureText(l).width));
  const f = Math.min((100 * w) / wid, h / (lines.length * 1.1));
  g.font = `900 ${f}px ${fam}`;
  lines.forEach((l, i) => g.fillText(l, X, Y + (i - (lines.length - 1) / 2) * f * 1.1));
  g.restore();
};
/** a small wooden-framed chalkboard (half sizes hw x hh) with the text chalked as big as fits */
export const chalkboard = (p: Pen, x: number, y: number, hw: number, hh: number, u: number, text: string) => {
  p.poly(rrect(x - hw, y - hh, x + hw, y + hh, 4 * u), "#9a6236", 3 * u);
  for (let i = 0; i < 5; i++) p.stroke([[x - hw + 3 * u, y - hh + (3 + i * 0.4) * u + i * (2 * hh - 6 * u) / 4], [x - hw + 5 * u, y - hh + (5 + i * 0.4) * u + i * (2 * hh - 6 * u) / 4]], 1 * u, "#6a3e20");
  const inner = rrect(x - hw + 7 * u, y - hh + 7 * u, x + hw - 7 * u, y + hh - 7 * u, 2 * u);
  p.poly(inner, "#2f4a3e", 1.6 * u);
  p.clip(inner, () => { p.arc(x - hw * 0.4, y + hh * 0.45, hw * 0.35, 5 * u, 190, 350, 3 * u, "rgba(255,255,255,0.10)"); p.arc(x + hw * 0.5, y - hh * 0.5, hw * 0.3, 4 * u, 10, 170, 2 * u, "rgba(255,255,255,0.08)"); });
  const lines = text.length > 14 ? wrapText(text, Math.max(8, Math.ceil(text.length / 2))) : [text];
  textIn(p, lines, x, y + 1 * u, 2 * hw - 22 * u, 2 * hh - 20 * u, "#f6f3ea");
};
const notebook = (p: Pen, x: number, y: number, u: number, rot: number) => {
  const r = (pts: P2[]) => rotPts(pts, rad(rot), x, y);
  p.poly(r(rrect(x - 21 * u, y - 15 * u, x + 21 * u, y + 15 * u, 2 * u)), "#7a2a2a", 2.2 * u);
  p.poly(r(rrect(x - 19 * u, y - 13 * u, x + 19 * u, y + 13 * u, 1.5 * u)), "#f8f4e8", 1.2 * u);
  p.stroke(r([[x, y - 13 * u], [x, y + 13 * u]]), 1.6 * u);
  for (let i = 0; i < 4; i++) for (const k of [-1, 1]) p.stroke(r([[x + k * 4 * u, y - 7 * u + i * 5 * u], [x + k * 16 * u, y - 7 * u + i * 5 * u]]), 1 * u, "#8a9ab8");
};
const cardBack = (p: Pen, x: number, y: number, u: number, rot: number, sz = 1) => {
  const r = (pts: P2[]) => rotPts(pts, rad(rot), x, y), inn = r(rrect(x - 10 * u * sz, y - 15 * u * sz, x + 10 * u * sz, y + 15 * u * sz, 1.5 * u));
  p.poly(r(rrect(x - 13 * u * sz, y - 18 * u * sz, x + 13 * u * sz, y + 18 * u * sz, 2.4 * u)), "#fbf8f0", 2 * u);
  p.poly(inn, "#c0353a", 0);
  p.clip(inn, () => { for (let i = -8; i <= 8; i++) { p.stroke(r([[x + i * 4 * u * sz - 20 * u * sz, y - 20 * u * sz], [x + i * 4 * u * sz + 20 * u * sz, y + 20 * u * sz]]), 1 * u, "#f2c4b0"); p.stroke(r([[x + i * 4 * u * sz + 20 * u * sz, y - 20 * u * sz], [x + i * 4 * u * sz - 20 * u * sz, y + 20 * u * sz]]), 1 * u, "#f2c4b0"); } });
};
/** an upturned top hat (opening at y) with number cards sticking out */
const hatOfCards = (p: Pen, x: number, y: number, u: number) => {
  const col = "#26222c";
  for (const [dx, a, n] of [[-12, -18, "7"], [0, 4, "3"], [12, 20, "9"]] as const) {
    const c = rotPts(rrect(x + dx * u - 9 * u, y - 30 * u, x + dx * u + 9 * u, y - 2 * u, 2 * u), rad(a), x + dx * u, y);
    p.poly(c, "#fbf8f0", 1.8 * u);
    const [tx, ty] = rotPts([[x + dx * u, y - 21 * u]], rad(a), x + dx * u, y)[0];
    textIn(p, [n], tx, ty, 10 * u, 11 * u, "#c0353a");
  }
  p.poly([[x - 24 * u, y], [x + 24 * u, y], [x + 22 * u, y + 40 * u], [x - 22 * u, y + 40 * u]], col, 2.6 * u);
  p.band([[x - 23 * u, y + 9 * u], [x + 23 * u, y + 9 * u]], "#8a2a2a", 5 * u, 0);
  p.ell(x, y + 41 * u, 33 * u, 6 * u, shade(col, 1.3), 2.6 * u);
  p.ell(x, y, 24 * u, 4.5 * u, "#120f16", 2.2 * u);
};

/** OWNER: elderly retired maths teacher: big white beard + walrus moustache, wide black slouch hat, long dark coat */
export const OWNER_FIT: Outfit = { name: "owner", style: "suit", long: true, coat: "#35313f", pattern: "weave", patA: "#2c2934", shirt: "#f4f1e8", tie: "#7a2a2a",
  pants: "#2a2632", shoes: "#1e1a22", hat: "slouch", hatCol: "#1f1c24", hatBand: "#4a4452", hair: "crop", hairCol: "#f2f0ec", beard: "#f7f5f0", moustache: "walrus", mCol: "#f7f5f0" };
/** SCIENTIST: young psychologist: round glasses, neat checked suit, red tie */
export const SCI_FIT: Outfit = { name: "sci", style: "suit", build: "slim", coat: "#56627a", pattern: "check", patA: "#4a556c", patB: "#7a86a0", shirt: "#ffffff", tie: "#b83a3a",
  pants: "#454d5e", shoes: "#2a2018", hair: "part", hairCol: "#4a3020", glasses: "round" };
/** EXPERT: 0 vet (white coat), 1 zoo director (pith helmet), 2 circus trainer (striped jacket, curled moustache), 3..12 bearded professors */
export const expertFit = (v = 0): Outfit => {
  const k = ((v % 13) + 13) % 13;
  if (k === 0) return { name: "vet", style: "trench", build: "stout", coat: "#f2f0ea", pants: "#4a4440", shoes: "#2a2018", hair: "crop", hairCol: "#a8a29a", moustache: "walrus", mCol: "#9a948c", glasses: "round" };
  if (k === 1) return { name: "zoo", style: "suit", build: "belly", coat: "#c2ad72", pattern: "weave", patA: "#b09a60", shirt: "#f2ead0", tie: "#4a6a3a", pants: "#a8925a", shoes: "#4a3020",
    hat: "pith", hatCol: "#e8dcae", hatBand: "#8a6a3a", moustache: "toothbrush", mCol: "#3a2a22" };
  if (k === 2) return { name: "circus", style: "striped", coat: "#f4efe4", shirt: "#c0353a", pants: "#2a2632", shoes: "#1e1a22", hat: "top", hatCol: "#c0353a", hatBand: "#e8c45a",
    moustache: "curl", mCol: "#2a1a12", cuffs: "#e8c45a" };
  const i = k - 3;
  const coats = ["#4a4a5a", "#5e4a3a", "#3a4a5e", "#6a5a48", "#4a5a4a", "#5a3a3e", "#3e3a4a", "#6a6258", "#4a5260", "#584838"];
  const beards = ["#eeeae2", "#8a6a4a", "#4a3020", "#b8b2a8", "#d8d4cc", "#6a4428", "#2e2420", "#c9c4ba", "#9a7a54", "#efece6"];
  return { name: `prof${i}`, style: "suit", build: (["adult", "stout", "slim", "belly", "short"] as const)[i % 5], coat: coats[i],
    pattern: i % 3 === 0 ? "weave" : i % 3 === 1 ? "stripe" : undefined, patA: shade(coats[i], 0.85), shirt: "#f4f1e8", tie: (["#7a2a2a", "#2a4a7a", "#3a5a2a", "#5a2a5a"] as const)[i % 4],
    pants: shade(coats[i], 0.8), shoes: "#1e1a22", hat: i % 2 ? "bowler" : "top", hatCol: i % 4 === 3 ? "#5a4a3a" : "#26222c",
    beard: i % 3 === 2 ? undefined : beards[i], moustache: i % 3 === 2 ? "handlebar" : i % 4 === 1 ? "walrus" : undefined, mCol: beards[i],
    glasses: i % 4 === 0 ? "round" : i === 5 ? "monocle" : undefined, hair: "crop", hairCol: beards[i] };
};
/** CROWD: 8 Edwardian townsfolk (bowlers, flat caps, bonnets, a kid) */
export const crowdFit = (v = 0): Outfit => {
  switch (((v % 8) + 8) % 8) {
    case 0: return { name: "cr0", style: "suit", coat: "#6a4a32", pattern: "check", patA: "#5a3e2a", patB: "#8a6a4a", shirt: "#f2ede0", tie: "#2a4a6a", pants: "#4a3a2e", shoes: "#2a1e18",
      hat: "bowler", hatCol: "#2a2630", moustache: "handlebar", mCol: "#3a2a1e" };
    case 1: return { name: "cr1", style: "dress", build: "woman", coat: "#3f6ab0", pattern: "dots", patA: "#cfe0f8", pants: "#3f6ab0", shoes: "#2a2a40", long: true,
      hat: "bonnet", hatCol: "#f2e6c8", hatBand: "#c0353a" };
    case 2: return { name: "cr2", style: "vest", coat: "#e8e0c8", pattern: "stripe", patA: "#b8c8dc", vestCol: "#5a4a3a", pants: "#5a5446", shoes: "#3a2a1a", hat: "cap", hatCol: "#6a6258",
      stubble: true, rollSleeve: true, sleeve: "#e8e0c8", kerchief: "#c0453a" };
    case 3: return { name: "cr3", style: "dress", build: "woman", coat: "#8a3a6a", pattern: "plaid", patA: "#b85a8a", patB: "#f2d0e0", pants: "#8a3a6a", shoes: "#4a2030", long: true,
      hat: "bonnet", hatCol: "#5a2a4a", hatBand: "#f2e6c8" };
    case 4: return { name: "cr4", style: "tee", build: "kid", coat: "#3f8a5a", patA: "#ffffff", patB: "#2a5a3a", pants: "#4a4a5a", shoes: "#5a3020", hat: "cap", hatCol: "#3a4a6a",
      freckles: true, gap: true, rolled: true };
    case 5: return { name: "cr5", style: "suit", build: "stout", coat: "#6a6e78", pattern: "weave", patA: "#5a5e68", shirt: "#f4f1e8", tie: "#8a2a2a", pants: "#4a4e58", shoes: "#1e1a22",
      hat: "bowler", hatCol: "#3a3a42", beard: "#6a4428" };
    case 6: return { name: "cr6", style: "dress", build: "woman", coat: "#4a8a5a", pattern: "check", patA: "#2f6a3a", patB: "#e8f0d0", pants: "#4a8a5a", shoes: "#2a3a2a", long: true,
      hat: "bonnet", hatCol: "#f8f4ea", hatBand: "#3f6ab0", apron: "#f6f0e2" };
    default: return { name: "cr7", style: "tunic", build: "short", coat: "#9a6a3a", patA: "#6a4a2a", pants: "#5a4a3a", shoes: "#3a2a1a", hat: "cap", hatCol: "#4a4038",
      moustache: "walrus", mCol: "#efece6", glasses: "round", belt: "#3a2a20" };
  }
};

/** HANS card design space: 1400 x 1100 units at SU (people scale), soles at y 1060, head to screen LEFT, ear tips at ~2.1 m */
export const HORSE_W = 1400, HORSE_H = 1100, HORSE_OY = 1060;
export type HorseOpts = { expr: string; hoof: number; lid: number; open: number; look: number; light: number; blinkers: boolean; spark: number; swish: number; seed: number };
type HFace = { eye: string; brow: [number, number]; mouth: string; tilt: number; look?: number; extra?: "sweat" | "blush" | "huff" };
const HFACES: Record<string, HFace> = {
  neutral: { eye: "dot", brow: [0, -2], mouth: "flat", tilt: 0 },
  focus: { eye: "dot", brow: [11, 0], mouth: "tongue", tilt: 4, look: -0.6 },
  smug: { eye: "heavy", brow: [-4, -13], mouth: "smirk", tilt: -9 },
  proud: { eye: "happy", brow: [-7, -9], mouth: "grin", tilt: -11 },
  bored: { eye: "heavy", brow: [3, 6], mouth: "flat", tilt: 9 },
  annoyed: { eye: "lid", brow: [15, -2], mouth: "frown", tilt: 0, extra: "huff" },
  panic: { eye: "shock", brow: [-15, -9], mouth: "O", tilt: -5, extra: "sweat" },
  watch: { eye: "stare", brow: [7, 0], mouth: "flat", tilt: 3, look: -1 },
  sheepish: { eye: "small", brow: [-10, 5], mouth: "wave", tilt: 11, look: -0.4, extra: "blush" },
  grumpy: { eye: "heavy", brow: [13, -2], mouth: "frown", tilt: 5 },
};
export const HORSE_EXPRESSIONS = Object.keys(HFACES);
const H_COAT = "#c8783c", H_MANE = "#5a3020", H_MUZ = "#f1dcd2", H_HOOF = "#4a3426", H_SHOE = "#b9bec8";
export const drawHorse = (p: Pen, o: HorseOpts) => {
  const F = HFACES[o.expr] ?? HFACES.neutral, light = o.light, thick = thickAngle(light), ow = 12, rim = 6, U = 2.4;
  const shd = (c: string) => mul(c, [0.74, 0.66, 0.76]), far = (c: string) => mul(c, [0.8, 0.74, 0.84]);
  p.rot = null;
  const lift = o.hoof >= 0 ? o.hoof : 0;
  const leg = (top: P2, knee: P2, ank: P2, col: string, sock: boolean) => {
    const c = curve(top, knee, ank, 12);
    p.tube(c, 54, col, rim);
    if (sock) p.tube(c.slice(9), 57, "#fbf7f0", rim);
    const a = -Math.atan2(ank[0] - knee[0], ank[1] - knee[1]);
    p.poly(rotPts(rrect(ank[0] - 36, ank[1] - 6, ank[0] + 34, ank[1] + 36, 8), a, ank[0], ank[1]), col === H_COAT ? H_HOOF : far(H_HOOF), ow * 0.8);
    p.poly(rotPts(rrect(ank[0] - 38, ank[1] + 32, ank[0] + 36, ank[1] + 44, 5), a, ank[0], ank[1]), H_SHOE, ow * 0.6);
    for (const k of [-24, 0, 24]) p.dot(...rotPts([[ank[0] + k, ank[1] + 38]], a, ank[0], ank[1])[0], 2.4, INK);
  };
  // far legs
  leg([650, 660], [646, 862], [648, 1016], far(H_COAT), false);
  leg([1000, 660], [1036, 852], [1012, 1016], far(H_COAT), false);
  // tail
  const sw = o.swish * 18, tc = curve([1095, 455], [1178 + sw, 590], [1150 + sw * 1.6, 815], 14);
  p.tube(tc.slice(0, 11), 46, H_MANE, rim);
  p.tube(tc.slice(9), 32, H_MANE, rim);
  for (const d of [-10, 6]) p.stroke(curve([1100, 470 + d], [1172 + sw + d, 600], [1150 + sw * 1.6 + d * 0.4, 790], 12), 3, mix(H_MANE, "#ffffff", 0.22));
  // body + show blanket
  const bp = blobPts(825, 560, { a: 290, b: 160, nTop: 2.3, nBot: 2.5, egg: 0, asym: -0.03, rot: rad(-2), noise: 0.006, seed: o.seed });
  p.shadedFill(bp, H_COAT, shd(H_COAT), light, 300, 0.35, 0.7, 1.25);
  p.clip(bp, () => {
    const bl = rrect(700, 380, 950, 618, 16);
    p.poly(bl, "#b8303a", 0);
    p.clip(bl, () => { for (let x = 690; x < 960; x += 34) p.stroke([[x, 380], [x + 30, 620]], 3, "#a02832"); });
    p.poly(bl, null, 5);
    p.band([[704, 604], [946, 604]], "#e8c45a", 14, 2.5);
    textIn(p, ["H"], 825, 520, 80, 90, "#e8c45a");
  });
  p.inkRing(bp, ow, thick, 0.45);
  // near legs (front-left one taps)
  leg([1050, 680], [1084, 860], [1062, 1016], H_COAT, true);
  const sh0: P2 = [590, 680], th = rad(48 * lift), ph = rad(-72 * lift);
  const kn = rotAbout([566, 862], th, sh0), an = rotAbout(rotAbout([572, 1016], th, sh0), ph, kn);
  leg(sh0, kn, an, H_COAT, true);
  // neck (open ink lines so it melts into the body) + mane
  const topL = curve([662, 428], [500, 300], [420, 205], 12), thrL = curve([330, 330], [430, 470], [560, 642], 12);
  const neck = [...topL, ...thrL, [700, 560] as P2];
  p.gradFill(neck, H_COAT, shd(H_COAT), light);
  p.stroke(topL, ow); p.stroke(thrL, ow);
  const mane: P2[] = [];
  for (let i = 0; i < topL.length; i++) {
    const a = topL[Math.max(0, i - 1)], b = topL[Math.min(topL.length - 1, i + 1)];
    let nx = b[1] - a[1], ny = a[0] - b[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    if (ny > 0) { nx = -nx; ny = -ny; }
    const q = topL[i], L = i % 2 ? 26 : 46 + 6 * rnd(o.seed, 40 + i);
    mane.push([q[0] - nx * 16, q[1] - ny * 16]);
    if (i < topL.length - 1) { const m = lerp2(q, topL[i + 1], 0.5); mane.push([m[0] + nx * L - 12, m[1] + ny * L]); }
  }
  p.poly(mane, H_MANE, ow * 0.8);
  // ---- head (tilts about the poll) ----
  p.rot = F.tilt ? [rad(F.tilt), 400, 300] : null;
  const ear = (b: P2, tip: P2, col: string) => {
    const pts = [...curve([b[0] - 24, b[1]], [tip[0] - 18, (b[1] + tip[1]) / 2], tip, 8), ...curve(tip, [tip[0] + 20, (b[1] + tip[1]) / 2], [b[0] + 24, b[1]], 8)];
    p.poly(pts, col, ow * 0.8);
    p.stroke(curve([b[0] - 6, b[1] - 8], [tip[0] - 2, (b[1] + tip[1]) / 2], [tip[0] + 1, tip[1] + 22], 6), 7, "#e8a0a0");
  };
  ear([376, 214], [404, 150], far(H_COAT));
  ear([328, 206], [336, 140], H_COAT);
  const cp = blobPts(335, 290, { a: 112, b: 100, nTop: 2.1, nBot: 2.3, egg: -0.05, asym: 0, rot: rad(-12), noise: 0.006, seed: o.seed + 3 });
  p.shadedFill(cp, WHITE_HEAD, mul(WHITE_HEAD, SH_HEAD), light, 112, 0.42, 0.62, 1.2);
  p.inkRing(cp, ow, thick, 0.5);
  const mp = blobPts(205, 384, { a: 90, b: 70, nTop: 2.2, nBot: 2.4, egg: 0.04, asym: 0, rot: rad(-24), noise: 0.006, seed: o.seed + 4 });
  p.shadedFill(mp, H_MUZ, mul(H_MUZ, SH_HEAD), light, 90, 0.42, 0.62, 1.2);
  p.inkRing(mp, ow, thick, 0.5);
  // forelock
  p.poly([[312, 205], [362, 186], [404, 206], [378, 236], [352, 222], [332, 252], [318, 226]], H_MANE, ow * 0.75);
  // halter (red straps + brass ring)
  p.band(curve([262, 318], [236, 384], [226, 452], 8), "#c0353a", 13, 3);
  p.band(curve([262, 330], [312, 280], [356, 222], 8), "#c0353a", 11, 3);
  p.ell(262, 326, 11, 11, BRASS, 3);
  // eye + brow
  const ex = 314, ey = 268, lk = clamp(o.look + (F.look ?? 0), -1.2, 1.2);
  let kind = F.eye;
  if (o.lid >= 1 && kind !== "happy") kind = "closed";
  else if (o.lid >= 0.5) kind = kind === "lid" || kind === "heavy" ? "slit" : kind === "happy" ? kind : "lid";
  switch (kind) {
    case "dot": p.ell(ex + lk * 4, ey, 13, 18, INK, 0); p.dot(ex + lk * 4 - 4, ey - 7, 4.5, WHITE); break;
    case "small": p.ell(ex + lk * 4, ey + 5, 9, 12, INK, 0); p.dot(ex + lk * 4 - 3, ey, 3, WHITE); break;
    case "lid": p.ell(ex + lk * 3, ey, 16, 15, INK, 0, 0, 180); p.stroke([[ex - 20, ey], [ex + 20, ey]], 6); break;
    case "heavy": p.ell(ex + lk * 3, ey + 4, 15, 11, INK, 0, 0, 180); p.stroke([[ex - 20, ey + 4], [ex + 20, ey + 3]], 6); break;
    case "slit": p.ell(ex + lk * 3, ey + 6, 14, 5, INK, 0, 0, 180); p.stroke([[ex - 20, ey + 6], [ex + 20, ey + 6]], 6); break;
    case "happy": p.arc(ex, ey + 8, 18, 14, 200, 340, 7); break;
    case "shock": p.ell(ex, ey - 2, 26, 29, WHITE, 6); p.dot(ex + lk * 8 - 2, ey + 2, 6); break;
    case "stare": p.ell(ex, ey, 22, 23, WHITE, 6); p.dot(ex + lk * 11, ey, 8.5); break;
    default: p.arc(ex, ey - 2, 17, 9, 20, 160, 7);
  }
  const by = ey - (kind === "shock" ? 50 : 40);
  taper(p, [ex - 22, by + F.brow[0]], [ex + 20, by + F.brow[1]], 14, 6);
  // blinkers: a black leather cup beside the eye
  if (o.blinkers) {
    p.band([[356, 262], [420, 250]], "#2a2226", 10, 3);
    const bk = rotPts(rrect(344, 214, 404, 316, 14), rad(-8), 374, 265);
    p.poly(bk, "#2a2226", ow * 0.8);
    p.stroke(rotPts([[356, 228], [356, 300]], rad(-8), 374, 265), 4, "rgba(255,255,255,0.3)");
    p.dot(374, 236, 4, BRASS);
  }
  // nostril + mouth
  p.ell(150, 370, 10, 14, INK, 0, 0, 360, -20);
  p.arc(152, 368, 20, 22, 120, 250, 4);
  const mx = 192, my = 432;
  let mk = F.mouth;
  if (o.open > 0) mk = o.open === 1 ? "talk1" : "talk2";
  switch (mk) {
    case "smirk": p.stroke(curve([138, 432], [196, 440], [250, 416]), 6); break;
    case "smile": p.stroke(curve([138, 420], [192, 448], [248, 420]), 6); break;
    case "frown": p.stroke(curve([138, 442], [192, 424], [248, 442]), 6); break;
    case "O": p.ell(mx, my + 6, 20, 24, MOUTH, 6); break;
    case "wave": { const q: P2[] = []; for (let i = 0; i <= 12; i++) q.push([140 + i * 9, my + 4 * Math.sin(i * 1.3)]); p.stroke(q, 5); break; }
    case "grin": case "talk1": case "talk2": {
      const d = mk === "grin" ? 50 : mk === "talk1" ? 26 : 44;
      const mpts = [...curve([138, 420], [192, 420 + d], [250, 416], 12)];
      p.poly(mpts, MOUTH, 6);
      p.clip(mpts, () => { p.poly(rrect(146, 404, 238, 434, 5), WHITE, 3); for (const x of [176, 206]) p.stroke([[x, 410], [x, 432]], 3); });
      p.poly(mpts, null, 6);
      break;
    }
    case "tongue": p.stroke(curve([138, 428], [192, 438], [246, 432]), 6); p.ell(238, 446, 13, 10, TONGUE, 4); break;
    default: p.stroke(curve([138, 428], [192, 438], [246, 434]), 6);
  }
  if (F.extra === "sweat") { drop(p, 430, 214, U, 1.4); drop(p, 458, 272, U, 1.1); drop(p, 198, 246, U, 1); }
  if (F.extra === "blush") { p.ell(282, 340, 28, 15, "rgba(255,120,140,0.55)", 0); for (let i = -1; i <= 1; i++) p.stroke([[282 + i * 10 + 3, 333], [282 + i * 10 - 3, 347]], 2.6, "#e0607a"); }
  if (F.extra === "huff") for (const [x, y, r] of [[112, 360, 12], [88, 344, 15], [64, 322, 18]] as const) p.ell(x, y, r, r * 0.85, WHITE, 3.5);
  p.rot = null;
  // horseshoe spark + dust puff on the landing frame (1) and the frame after (2)
  if (o.spark) {
    const gx = 560, gy = 1052, k = o.spark === 1 ? 1 : 1.5, al = o.spark === 1 ? 0.95 : 0.55;
    for (let i = 0; i < 6; i++) {
      const side = i % 2 ? 1 : -1, r = (17 + 9 * rnd(o.seed, 300 + i)) * k;
      p.ell(gx + side * (48 + 26 * Math.floor(i / 2)) * k, gy - (6 + 16 * rnd(o.seed, 310 + i)) * k, r, r * 0.8, `rgba(226,206,170,${al})`, o.spark === 1 ? 3.5 : 2);
    }
    if (o.spark === 1) for (let i = 0; i < 7; i++) {
      const a = rad(-170 + i * 26), r0 = 22, r1 = 58 + 22 * rnd(o.seed, 330 + i);
      const seg: P2[] = [[gx - 30 + Math.cos(a) * r0, gy + Math.sin(a) * r0], [gx - 30 + Math.cos(a) * r1, gy + Math.sin(a) * r1]];
      p.stroke(seg, 11); p.stroke(seg, 6, "#ffd84a");
    }
    else for (let i = 0; i < 4; i++) { const a = rad(-150 + i * 40); p.dot(gx - 30 + Math.cos(a) * 80, gy + Math.sin(a) * 70, 5, "#ffd84a"); }
  }
};

// ================= THE COBRA (a CastActor drawn on its own card frame) =================
/** cobra card design space: 800 x 1000 units, origin (where the body meets the surface) at (400, 560) */
export const COBRA_W = 800, COBRA_H = 1000, COBRA_OY = 560;
const CBX = 400, CBY = COBRA_OY;
export type CobraCol = { body: string; dark: string; belly: string };
export const COBRA_COLS: CobraCol[] = [
  { body: "#7cd63c", dark: "#3a8a24", belly: "#fdf2c4" }, // 0 lime baby
  { body: "#3cb43a", dark: "#1c6a28", belly: "#f8e8b0" }, // 1 green adult
  { body: "#a6c234", dark: "#5a7a1a", belly: "#fbeebc" }, // 2 olive-yellow, a bit smaller
  { body: "#2fb684", dark: "#16704c", belly: "#f6eec8" }, // 3 teal baby
];
/** overall size per variant (1 = adult, rising ~0.5 m) */
export const COBRA_SIZE = [0.52, 1.0, 0.82, 0.46];
export type CobraOpts = {
  pose: string; variant?: number; sway?: number; tongue?: number; lid?: number; light?: number; facing?: number; phase?: number; scale?: number; colour?: CobraCol;
};

/** snake body along a centreline: green back, cream belly band between normal offsets belly[0..1] (in half widths), crossbands, ink edge */
const snakeBody = (p: Pen, c: P2[], w: (t: number) => number, col: CobraCol, light: number, ol: number, belly: [number, number], bands = true) => {
  const n = c.length, Lf: P2[] = [], Rt: P2[] = [], B0: P2[] = [], B1: P2[] = [];
  for (let i = 0; i < n; i++) {
    const a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)];
    let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
    const nx = ty, ny = -tx, hw = w(i / (n - 1)) / 2;
    Lf.push([c[i][0] + nx * hw, c[i][1] + ny * hw]); Rt.push([c[i][0] - nx * hw, c[i][1] - ny * hw]);
    B0.push([c[i][0] + nx * hw * belly[0], c[i][1] + ny * hw * belly[0]]); B1.push([c[i][0] + nx * hw * belly[1], c[i][1] + ny * hw * belly[1]]);
  }
  const poly = [...Lf, ...Rt.slice().reverse()];
  p.gradFill(poly, col.body, mix(col.body, col.dark, 0.55), light, 0.3);
  p.clip(poly, () => {
    if (bands) for (let i = 3; i < n - 1; i += 4) p.stroke([Lf[i], Rt[i]], ol * 0.9, mix(col.body, col.dark, 0.6));
    const bp = [...B0, ...B1.slice().reverse()];
    p.gradFill(bp, col.belly, mix(col.belly, col.dark, 0.22), light, 0.45);
    p.path(bp, true); p.g.lineWidth = ol * 0.35; p.g.strokeStyle = mix(col.belly, col.dark, 0.5); p.g.stroke();
    for (let i = 1; i < n; i += 2) p.stroke([B0[i], B1[i]], ol * 0.22, mix(col.belly, col.dark, 0.45));
    // glossy highlight along the lit edge
    const lx = Math.cos(light), ly = Math.sin(light), hi = c.map(([x, y], i) => [x + lx * w(i / (n - 1)) * 0.28, y + ly * w(i / (n - 1)) * 0.28] as P2);
    p.g.globalAlpha = 0.35; p.stroke(hi, ol * 0.6, "#ffffff"); p.g.globalAlpha = 1;
  });
  p.poly(poly, null, ol);
};

/** front cartoon cobra head centred (x, y), half width r */
const cobraHead = (p: Pen, x: number, y: number, r: number, col: CobraCol, face: string, light: number, ol: number,
  o: { tongue: number; lid: number; tilt: number; es: number; look: number; blush?: boolean }) => {
  const u = r / 50, rot = rad(o.tilt);
  const R = (pts: P2[]) => rotPts(pts, rot, x, y), Q = (px: number, py: number) => R([[px, py]])[0];
  const my = y + 22 * u;
  if (o.tongue && face !== "dead") { // forked tongue flick, behind the chin
    const [tx, ty] = Q(x, my + 4 * u), [fx, fy] = Q(x + 2 * u, my + 34 * u);
    p.stroke([[tx, ty], [fx, fy]], 4.6 * u + ol * 0.6, INK); p.stroke([[tx, ty], [fx, fy]], 4.6 * u, "#e8344a");
    for (const k of [-1, 1]) { const [ex, ey] = Q(x + 2 * u + k * 8 * u, my + 46 * u); p.stroke([[fx, fy], [ex, ey]], 3.4 * u + ol * 0.6, INK); p.stroke([[fx, fy], [ex, ey]], 3.4 * u, "#e8344a"); }
  }
  const hp = blobPts(x, y, { a: r, b: r * 0.8, nTop: 2.4, nBot: 2.0, egg: 0.16, asym: 0, rot, noise: 0.008, seed: 5 });
  p.gradFill(hp, col.body, mix(col.body, col.dark, 0.55), light, 0.3);
  p.clip(hp, () => {
    for (const k of [-1, 0, 1]) { const [ax, ay] = Q(x + k * 16 * u, y - 30 * u); p.arc(ax, ay, 9 * u, 5 * u, 200, 340, 2.2 * u, mix(col.body, col.dark, 0.6)); }
    const [cx2, cy2] = Q(x, y + 26 * u); p.ell(cx2, cy2, 26 * u, 14 * u, mix(col.belly, col.body, 0.25), 0, 0, 360, o.tilt);
  });
  p.inkRing(hp, ol, thickAngle(light), 0.35);
  for (const k of [-1, 1]) { const [nx, ny] = Q(x + k * 7 * u, y + 12 * u); p.dot(nx, ny, 2 * u); }
  // eyes
  const es = o.es, shut = o.lid >= 0.5 && face !== "dead";
  for (const k of [-1, 1]) {
    const [ex, ey] = Q(x + k * 22 * u, y - 8 * u), rx = 14 * u * es, ry = 17 * u * es;
    if (face === "dead") { for (const d of [-1, 1]) p.stroke([[ex - 9 * u, ey - 9 * u * d], [ex + 9 * u, ey + 9 * u * d]], 5 * u); continue; }
    if (shut || face === "happyShut") { p.arc(ex, ey + 2 * u, 11 * u * es, 7 * u * es, 200, 340, 4.4 * u); continue; }
    p.ell(ex, ey, rx, ry, WHITE, ol * 0.7);
    const pr = (face === "curious" ? 5 : 9) * u * es;
    p.dot(ex + o.look * 5 * u * es + (face === "menace" ? -k * 3 * u : 0), ey + 2 * u * es, pr);
    p.dot(ex + o.look * 5 * u * es - 3 * u * es, ey - 3 * u * es, 2.8 * u * es, WHITE);
    if (face === "menace" || face === "sly") { // lid slashes: angry (inner low) / sly (flat heavy)
      const top = face === "menace" ? [[ex + k * 18 * u, ey - ry - 4 * u], [ex - k * 18 * u, ey - ry - 4 * u], [ex - k * 18 * u, ey - 2 * u], [ex + k * 18 * u, ey - 10 * u]]
        : [[ex - 18 * u, ey - ry - 4 * u], [ex + 18 * u, ey - ry - 4 * u], [ex + 18 * u, ey - 3 * u], [ex - 18 * u, ey - 3 * u]];
      p.poly(top as P2[], col.body, 0);
      p.stroke([top[2] as P2, top[3] as P2], 4.6 * u);
    }
  }
  if (o.blush) for (const k of [-1, 1]) { const [bx, by] = Q(x + k * 32 * u, y + 10 * u); p.ell(bx, by, 7 * u, 4 * u, "rgba(255,120,150,0.6)", 0); }
  // mouth
  const [mx, my2] = Q(x, my);
  switch (face) {
    case "menace": {
      const mp = R(ellPts(x, my - 2 * u, 22 * u, 12 * u, 0, 180));
      p.poly(mp, MOUTH, 0);
      for (const k of [-1, 1]) p.poly(R([[x + k * 16 * u, my - 2 * u], [x + k * 8 * u, my - 2 * u], [x + k * 12 * u, my + 9 * u]]), WHITE, 1.4 * u);
      p.poly(mp, null, 3.6 * u);
      break;
    }
    case "sly": p.stroke(R(curve([x - 18 * u, my + 2 * u], [x + 2 * u, my + 4 * u], [x + 20 * u, my - 6 * u])), 4.2 * u); break;
    case "curious": p.ell(mx, my2 + 2 * u, 5 * u, 6 * u, MOUTH, 3 * u); break;
    case "dead": p.stroke(R([[x - 14 * u, my], [x - 5 * u, my - 3 * u], [x + 4 * u, my + 2 * u], [x + 14 * u, my - 2 * u]]), 3.6 * u); break;
    default: p.stroke(R(curve([x - 22 * u, my - 6 * u], [x, my + 8 * u], [x + 22 * u, my - 6 * u])), 4.4 * u); break; // happy smile
  }
};

/** hood behind the neck: flared, with a cream inner panel, dark rim band and two eyespots */
const cobraHood = (p: Pen, x: number, y: number, rx: number, ry: number, tilt: number, col: CobraCol, light: number, ol: number) => {
  const B: Blob = { a: rx, b: ry, nTop: 2.2, nBot: 1.7, egg: -0.32, asym: 0, rot: rad(tilt), noise: 0.006, seed: 9 };
  const hp = blobPts(x, y, B);
  p.gradFill(hp, col.body, mix(col.body, col.dark, 0.6), light, 0.3);
  p.clip(hp, () => {
    p.poly(blobPts(x, y, { ...B, a: rx * 0.84, b: ry * 0.86 }), null, ol * 0.8, mix(col.body, col.dark, 0.5));
    for (const k of [-1, 1]) {
      const [sx, sy] = rotPts([[x + k * rx * 0.6, y - ry * 0.18]], rad(tilt), x, y)[0];
      p.ell(sx, sy, rx * 0.17, ry * 0.15, col.belly, ol * 0.5);
      p.ell(sx, sy, rx * 0.08, ry * 0.07, col.dark, 0);
    }
    for (let i = 0; i < 3; i++) { const [bx, by] = rotPts([[x, y + ry * (0.15 + 0.2 * i)]], rad(tilt), x, y)[0]; p.arc(bx, by, rx * 0.5, ry * 0.08, 20, 160, ol * 0.45, mix(col.body, col.dark, 0.55)); }
  });
  p.inkRing(hp, ol, thickAngle(light), 0.35);
};

/** coiled base: stacked tube rings sitting on the origin line */
const cobraCoil = (p: Pen, S: number, col: CobraCol, ol: number, light: number) => {
  for (let j = 0; j < 3; j++) {
    const cy = CBY - (16 + 25 * j) * S, rx = (92 - 22 * j) * S, ry = (21 - 3 * j) * S, w = (34 - 4 * j) * S;
    const ring = ellPts(CBX + 4 * j * S, cy, rx, ry, 0, 360, 0, 40);
    p.tube(ring, w, col.body, ol * 0.5);
    p.g.globalAlpha = 0.6; p.stroke(ellPts(CBX + 4 * j * S, cy + w * 0.22, rx, ry, 20, 160, 0, 16), w * 0.35, col.belly); p.g.globalAlpha = 1;
    p.g.globalAlpha = 0.35; p.stroke(ellPts(CBX + 4 * j * S, cy - w * 0.25, rx, ry, 200, 330, 0, 16), w * 0.18, "#ffffff"); p.g.globalAlpha = 1;
  }
  p.poly([[CBX + 86 * S, CBY - 14 * S], [CBX + 128 * S, CBY - 6 * S], [CBX + 84 * S, CBY - 2 * S]], col.body, ol * 0.6);
  void light;
};

/** the cobra, in the 800 x 1000 cobra design space (origin at (400, 560) = where the body meets the surface) */
export const drawCobra = (p: Pen, o: CobraOpts) => {
  const v = (((o.variant ?? 1) % 4) + 4) % 4, col = o.colour ?? COBRA_COLS[v], S = o.scale ?? COBRA_SIZE[v], baby = v === 0 || v === 3;
  const light = o.light ?? DEF_LIGHT, sway = o.sway ?? 0, tongue = o.tongue ?? 0, lid = o.lid ?? 0, g = p.g;
  const ol = 9 * Math.pow(S, 0.6);
  const pose = o.pose;
  if (pose === "hidden") return;
  const clipTop = pose === "rise" || pose === "baby" || pose === "babySway" || pose === "peek";
  if (clipTop) { g.save(); g.beginPath(); g.rect(-400, -400, 1600, CBY + 400); g.clip(); }
  const rising = (Ht: number, headR: number, hoodRx: number, hoodRy: number, face: string, swayK: number, base: number, es: number, tiltExtra = 0, blush = false) => {
    // centreline from below the rim up to the neck, S-curved, swaying at the top
    const c: P2[] = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      c.push([CBX + 26 * S * Math.sin(Math.PI * t * 1.6) * (1 - t) * (baby ? 0.5 : 1) + swayK * sway * t * t, base - t * Ht]);
    }
    const top = c[c.length - 1], tilt = sway * 9 + tiltExtra;
    if (hoodRx > 0) cobraHood(p, top[0] - sway * 4 * S, top[1] + hoodRy * 0.25, hoodRx, hoodRy, tilt * 0.8, col, light, ol);
    snakeBody(p, c, (t) => (baby ? 34 - 6 * t : 46 - 8 * t) * S, col, light, ol, [-0.42, 0.42]);
    cobraHead(p, top[0] + sway * 6 * S, top[1] - headR * 0.55, headR, col, face, light, ol, { tongue, lid, tilt, es, look: sway * 0.3, blush });
  };
  switch (pose) {
    case "baby": case "babySway": {
      const sw = pose === "babySway";
      rising(230 * S, 78 * S, 62 * S, 70 * S, sw ? "happy" : "happy", 70 * S, CBY + 20 * S, 1.45, sw ? 14 : -4, true);
      if (sw && !tongue) { /* tongue handled by caller's flick */ }
      break;
    }
    case "rise": rising(400 * S, 50 * S, 92 * S, 110 * S, "menace", 50 * S, CBY + 20 * S, 1.1); break;
    case "peek": rising(70 * S, 52 * S, 80 * S, 86 * S, "curious", 30 * S, CBY + 30 * S, 1.3); break;
    case "sway": case "coil": {
      cobraCoil(p, S, col, ol, light);
      const tall = pose === "sway" ? 300 : 170;
      rising(tall * S, (pose === "sway" ? 50 : 46) * S, (pose === "sway" ? 86 : 60) * S, (pose === "sway" ? 100 : 66) * S, pose === "sway" ? "sly" : "happy", 60 * S, CBY - 60 * S, 1.1);
      break;
    }
    case "limp": {
      // hanging upside down from the tail (tail tip at the origin = the holding hand)
      const c: P2[] = [];
      for (let i = 0; i <= 26; i++) { const t = i / 26; c.push([CBX + 10 * S * Math.sin(t * 5.5) * t, CBY + 8 * S + t * 400 * S]); }
      snakeBody(p, c, (t) => (5 + 38 * Math.min(1, t * 2.2)) * S, col, light, ol, [-0.38, 0.38], true);
      const end = c[c.length - 1];
      // tail tip curling over the hand
      p.tube(curve([CBX, CBY + 10 * S], [CBX - 14 * S, CBY - 14 * S], [CBX - 20 * S, CBY + 4 * S], 8), 6 * S, col.body, ol * 0.45);
      const hx = end[0], hy = end[1] + 34 * S, r = 46 * S, u = r / 50;
      // the head hangs upside down, tongue lolling out sideways
      p.tube(curve([hx + 10 * u, hy - 20 * u], [hx + 28 * u, hy - 30 * u], [hx + 36 * u, hy - 4 * u], 8), 6 * u, "#e8344a", ol * 0.35);
      p.rot = [Math.PI, hx, hy];
      cobraHead(p, hx, hy, r, col, "dead", light + Math.PI, ol, { tongue: 0, lid: 0, tilt: 0, es: 1, look: 0 });
      p.rot = null;
      break;
    }
    case "slither": {
      // low S-curve, side view, head to the right (mirrored for facing left)
      const flip = (o.facing ?? 1) < 0;
      if (flip) { g.save(); g.translate(2 * CBX, 0); g.scale(-1, 1); }
      const L = 640 * S, ph = (o.phase ?? 0) * Math.PI * 2, c: P2[] = [];
      for (let i = 0; i <= 40; i++) {
        const t = i / 40, x = CBX - L / 2 + L * t;
        const lift = t > 0.82 ? ((t - 0.82) / 0.18) ** 1.6 * 60 * S : 0;
        c.push([x, CBY - 20 * S - 20 * S * Math.sin(t * Math.PI * 3.2 - ph) * Math.min(1, t * 3) * (1 - lift / (80 * S)) - lift]);
      }
      const li = flip ? Math.PI - light : light;
      snakeBody(p, c, (t) => (4 + 34 * Math.min(1, t * 2.6) - (t > 0.9 ? 8 * (t - 0.9) / 0.1 : 0)) * S, col, li, ol, [-0.95, -0.35]);
      // side-view head
      const end = c[c.length - 1], hx = end[0] + 30 * S, hy = end[1] - 8 * S, u = S;
      const hp = blobPts(hx, hy, { a: 44 * u, b: 27 * u, nTop: 2.2, nBot: 2.2, egg: 0, asym: 0.12, rot: rad(-8), noise: 0.006, seed: 4 });
      if (tongue) { p.stroke([[hx + 40 * u, hy + 6 * u], [hx + 70 * u, hy + 8 * u]], 4 * u + ol * 0.5, INK); p.stroke([[hx + 40 * u, hy + 6 * u], [hx + 70 * u, hy + 8 * u]], 4 * u, "#e8344a");
        for (const k of [-1, 1]) { p.stroke([[hx + 70 * u, hy + 8 * u], [hx + 80 * u, hy + 8 * u + k * 6 * u]], 3 * u + ol * 0.5, INK); p.stroke([[hx + 70 * u, hy + 8 * u], [hx + 80 * u, hy + 8 * u + k * 6 * u]], 3 * u, "#e8344a"); } }
      p.gradFill(hp, col.body, mix(col.body, col.dark, 0.55), li, 0.3);
      p.clip(hp, () => p.ell(hx + 4 * u, hy + 20 * u, 40 * u, 12 * u, col.belly, 0));
      p.inkRing(hp, ol, thickAngle(li), 0.35);
      const shut = lid >= 0.5;
      if (shut) p.arc(hx + 12 * u, hy - 8 * u, 10 * u, 6 * u, 200, 340, 4 * u);
      else { p.ell(hx + 12 * u, hy - 8 * u, 12 * u, 14 * u, WHITE, ol * 0.6); p.dot(hx + 16 * u, hy - 7 * u, 7 * u); p.dot(hx + 13 * u, hy - 11 * u, 2.2 * u, WHITE); }
      p.stroke(curve([hx + 18 * u, hy + 10 * u], [hx + 30 * u, hy + 13 * u], [hx + 40 * u, hy + 6 * u]), 3.4 * u);
      p.dot(hx + 36 * u, hy - 4 * u, 1.8 * u);
      if (flip) g.restore();
      break;
    }
  }
  if (clipTop) g.restore();
};


