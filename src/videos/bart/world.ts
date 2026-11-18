// THE COBRA EFFECT world: every set (built lazily, only the current shot's set visible), the cast placed at set marks,
// the light rig (camera-relative key frozen per shot), PRACTICAL lights, sky dome + fog + sun/moon disc.
// update(id, f, camera, scene) poses everything for shot `id` at film frame f (a pure function of id + f), so the two
// layers of a dissolve each pose their own shot.
//
// Practicals (look agent): a set publishes `root.userData.practicals: Practical[]` (lights.ts; set-local positions,
// re-read every frame). Each frame the PRAC_MAX strongest ones (by power and distance to the camera's look point) become
// real THREE.PointLights, scaled by the preset's `prac` gain, so they light the world (shade.ts twoTone) AND the
// character cards (cardshade.ts, through three's own light loop). Every practical also gets an HDR halo sprite (blooms).
// A character posed with arms "lantern" carries a lantern light at his hand. The pool size is FIXED (PRAC_MAX point
// lights always exist, unused ones at intensity 0) so materials never recompile between shots.
import * as THREE from "three";
import { CAST } from "./cast";
import { SETS } from "./sets";
import { GRAY_MARKS } from "./sets/_graybox";
import { LIGHTS, LightPreset, Practical } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { setCardLook } from "./cardshade";
import { SHOTS, camAt, focusAt, FPS, MarkFn, ShotDef } from "./story";
import type { CastActor, SetBuild, SetId, V3 } from "./contract";
import { makeSwarm } from "./swarm";

/** max simultaneous practical point lights (fixed: changing it recompiles every material) */
export const PRAC_MAX = 8;
const HALO_MAX = 64;
const HALO_SIZE: Record<string, number> = { lantern: 0.55, lamp: 0.6, pendant: 0.5, desk: 0.45, wall: 0.45, window: 0, bulb: 0.25, string: 0.25, fire: 1.0 };

const canvasTex = (n: number, draw: (g: CanvasRenderingContext2D, n: number) => void) => {
  const c = document.createElement("canvas"); c.width = c.height = n;
  draw(c.getContext("2d")!, n);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
/** sun / moon: crisp disc (r .36) + soft glow to the edge; moon gets faint maria */
const discTex = (moon: boolean) => canvasTex(256, (g, n) => {
  const c = n / 2, r = n * 0.18;
  const gl = g.createRadialGradient(c, c, r * 0.9, c, c, c);
  gl.addColorStop(0, "rgba(255,255,255,0.55)"); gl.addColorStop(0.25, "rgba(255,255,255,0.16)"); gl.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gl; g.fillRect(0, 0, n, n);
  g.fillStyle = "#ffffff"; g.beginPath(); g.arc(c, c, r, 0, Math.PI * 2); g.fill();
  if (moon) {
    g.fillStyle = "rgba(170,182,210,0.38)";
    for (const [x, y, s] of [[-0.3, -0.25, 0.32], [0.22, -0.05, 0.26], [-0.05, 0.32, 0.22], [0.35, 0.38, 0.12], [-0.42, 0.2, 0.14]])
      { g.beginPath(); g.arc(c + x * r, c + y * r, s * r, 0, Math.PI * 2); g.fill(); }
  }
});
const softTex = () => canvasTex(128, (g, n) => {
  const gr = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.12, "rgba(255,255,255,0.75)");
  gr.addColorStop(0.4, "rgba(255,255,255,0.18)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, n, n);
});
const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return ((h >>> 0) % 10000) / 10000; };
/** deterministic flicker multiplier in [1 - depth, 1] */
const flicker = (f: number, seed: number, depth: number) => {
  if (!depth) return 1;
  const s = seed * 50, n = 0.5 + 0.25 * Math.sin(f * 0.91 + s) + 0.15 * Math.sin(f * 2.37 + s * 1.7) + 0.1 * Math.sin(f * 5.1 + s * 3.1);
  return 1 - depth * Math.min(1, Math.max(0, n));
};

export type WorldPose = { look: THREE.Vector3; focus: THREE.Vector3 };
type ShotFrame = { fx: number; fz: number; pitch: number };

export class World {
  root = new THREE.Group();
  private sets = new Map<SetId, SetBuild>();
  private actors = new Map<string, CastActor>();
  private warned = new Set<string>();
  private hemi = new THREE.HemisphereLight("#ffffff", "#444444", 0.5);
  private key = new THREE.DirectionalLight("#ffffff", 2.5);
  private fill = new THREE.DirectionalLight("#9fb8ff", 0.3);
  private skyMat: THREE.ShaderMaterial;
  private sky: THREE.Mesh;
  private disc: THREE.Sprite;
  private discMoon: THREE.Texture;
  private discSun: THREE.Texture;
  private fog = new THREE.Fog("#000000", 20, 300);
  private keyDir = new Map<number, THREE.Vector3>();
  private bodyDir = new Map<number, THREE.Vector3>();
  private frames = new Map<number, ShotFrame>();
  private swarm = makeSwarm();
  private prac: THREE.PointLight[] = [];
  private halos: THREE.Sprite[] = [];

  constructor() {
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(4096, 4096);
    this.root.add(this.hemi, this.key, this.key.target, this.fill, this.fill.target);
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, gDir: { value: new THREE.Vector3(0, 1, 0) }, gCol: { value: new THREE.Color(0, 0, 0) } },
      vertexShader: "varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      // gradient + a wide soft glow around the sun / moon (the sky brightens toward the body, like the reference)
      fragmentShader: `uniform vec3 top, hor, gDir, gCol; varying vec3 vP;
        void main(){ vec3 d = normalize(vP); float el = asin(clamp(d.y, -1.0, 1.0));
          vec3 c = mix(hor, top, smoothstep(0.0, 0.7, el));
          float a = max(dot(d, gDir), 0.0);
          c += gCol * (0.6 * pow(a, 140.0) + 0.4 * pow(a, 22.0));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    this.discMoon = discTex(true); this.discSun = discTex(false);
    this.disc = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.discSun, fog: false, depthWrite: false, transparent: true }));
    this.disc.renderOrder = -0.5; this.disc.frustumCulled = false; this.disc.layers.set(NOINK);
    this.root.add(this.sky, this.disc, this.swarm.object);
    // practical pool: fixed count, all present from the first frame
    for (let i = 0; i < PRAC_MAX; i++) {
      const l = new THREE.PointLight("#ffffff", 0, 10, 2); l.castShadow = false; l.name = "practical" + i;
      this.prac.push(l); this.root.add(l);
    }
    const st = softTex();
    for (let i = 0; i < HALO_MAX; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: st, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
      s.visible = false; s.renderOrder = 12; s.layers.set(NOINK); s.name = "praticalHalo";
      this.halos.push(s); this.root.add(s);
    }
  }

  /** the set for a shot, built on first use */
  private set(id: SetId) {
    let s = this.sets.get(id);
    if (!s) { s = SETS[id](); s.root.visible = false; this.root.add(s.root); this.sets.set(id, s); }
    return s;
  }

  /** mark lookup with the graybox table as fallback (warns once per missing mark) */
  private marks(setId: SetId, s: SetBuild): MarkFn {
    return (name: string): V3 => {
      const m = s.marks[name] ?? GRAY_MARKS[setId][name];
      if (!s.marks[name] && !this.warned.has(setId + name)) { this.warned.add(setId + name); console.warn(`[cobra] set ${setId} has no mark "${name}"${m ? " (graybox fallback)" : ""}`); }
      return m ?? [0, 0, 0];
    };
  }

  /** the shot's mean horizontal view direction and mean camera pitch (frozen per shot) */
  private shotFrame(s: ShotDef, M: MarkFn): ShotFrame {
    let r = this.frames.get(s.id);
    if (r) return r;
    let fx = 0, fz = 0, pitch = 0, n = 0;
    for (let f = s.a; f < s.b; f += 3) {
      const c = camAt(s.id, f, M), x = c.look[0] - c.pos[0], y = c.look[1] - c.pos[1], z = c.look[2] - c.pos[2], h = Math.hypot(x, z) || 1;
      fx += x / h; fz += z / h; pitch += Math.atan2(y, h); n++;
    }
    const k = Math.hypot(fx, fz) || 1;
    r = { fx: fx / k, fz: fz / k, pitch: n ? pitch / n : 0 };
    this.frames.set(s.id, r);
    return r;
  }
  /** direction az degrees toward screen right of the shot's mean view, el degrees up */
  private dirFrom(F: ShotFrame, azDeg: number, elDeg: number) {
    const az = THREE.MathUtils.degToRad(azDeg), el = THREE.MathUtils.degToRad(elDeg);
    const hx = F.fx * Math.cos(az) - F.fz * Math.sin(az), hz = F.fz * Math.cos(az) + F.fx * Math.sin(az);
    return new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
  }
  /** where the visible sun / moon sits for a shot (null = on the key direction) */
  private shotBody(s: ShotDef, L: LightPreset, M: MarkFn) {
    if (L.discAz === undefined) return null;
    let v = this.bodyDir.get(s.id);
    if (v) return v;
    const F = this.shotFrame(s, M);
    const el = THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(F.pitch) + (L.discEl ?? 12), 6, 70);
    v = this.dirFrom(F, L.discAz, el);
    this.bodyDir.set(s.id, v);
    return v;
  }

  /** key light direction for a shot: the shot's mean view direction turned by az toward screen right, lifted by el */
  private shotKey(s: ShotDef, L: LightPreset, M: MarkFn, set: SetBuild) {
    let v = this.keyDir.get(s.id);
    if (v) return v;
    // followSky: light FROM the set's own visible sun/moon so shadows and the disc agree
    const body = L.followSky ? set.root.getObjectByName("sky")?.getObjectByName("skyBody") : undefined;
    if (body && body.children[0]) {
      v = body.children[0].position.clone().normalize();
      v.y = Math.max(v.y, Math.sin(THREE.MathUtils.degToRad(4))); v.normalize();
      this.keyDir.set(s.id, v);
      return v;
    }
    // a preset with a placed disc (night moon): key from the disc's azimuth, at least L.el high for readable shadows
    const F = this.shotFrame(s, M);
    const az = L.discAz ?? L.az;
    let el = L.el;
    const b = this.shotBody(s, L, M);
    if (b) el = Math.max(L.el, THREE.MathUtils.radToDeg(Math.asin(b.y)));
    v = this.dirFrom(F, az, el);
    this.keyDir.set(s.id, v);
    return v;
  }

  /** practicals of the shot -> point light pool + halos */
  private practicals(set: SetBuild, L: LightPreset, f: number, look: THREE.Vector3, extra: Practical[]) {
    const list = ((set.root.userData.practicals as Practical[] | undefined) ?? []).concat(extra);
    set.root.updateMatrixWorld();
    const items = list.map((p) => {
      const gain = p.always ? 1 : L.prac;
      const pos = new THREE.Vector3(...p.pos);
      if (!extra.includes(p)) pos.applyMatrix4(set.root.matrixWorld);
      const fl = flicker(f, hash(p.name ?? p.pos.join(",")), p.flicker ?? (p.kind === "fire" ? 0.35 : p.kind === "lantern" ? 0.12 : 0));
      const power = p.power * gain * fl;
      return { p, pos, power, score: power / (1 + pos.distanceToSquared(look) * 0.05) };
    }).filter((x) => x.power > 0.001);
    items.sort((a, b) => b.score - a.score);
    for (let i = 0; i < PRAC_MAX; i++) {
      const l = this.prac[i], it = items[i];
      if (!it) { l.intensity = 0; l.position.set(0, -1000, 0); continue; }
      l.color.set(it.p.color); l.intensity = it.power * Math.PI; l.decay = 2; // shade.ts divides by PI (Lambert units)
      l.distance = it.p.range ?? 1.3 * Math.sqrt(it.p.power) + 1.2;
      l.position.copy(it.pos);
    }
    let h = 0;
    for (const it of items) {
      if (h >= HALO_MAX) break;
      const size = it.p.halo ?? HALO_SIZE[it.p.kind ?? "lantern"] ?? 0.6;
      if (size <= 0) continue;
      const s = this.halos[h++], k = Math.min(1, it.power / Math.max(it.p.power, 1e-3));
      s.visible = true; s.position.copy(it.pos); s.scale.setScalar(size * (0.7 + 0.3 * k));
      // HDR core so the bloom pass picks the bulb up
      (s.material as THREE.SpriteMaterial).color.set(it.p.color).multiplyScalar(1.15 * k);
    }
    for (; h < HALO_MAX; h++) this.halos[h].visible = false;
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene): WorldPose {
    const s = SHOTS[id - 1], L = LIGHTS[s.light], t = (f - s.a) / FPS;
    // ---- set: only this one visible; animate it first so moving marks are current ----
    const set = this.set(s.set);
    for (const [k, v] of this.sets) v.root.visible = k === s.set;
    set.update?.(f, t, id);
    const M = this.marks(s.set, set);
    // ---- camera ----
    const c = camAt(id, f, M);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.05; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    const look = new THREE.Vector3(...c.look), focus = new THREE.Vector3(...focusAt(id, f, M));
    const dist = cam.position.distanceTo(look);
    // ---- light rig ----
    const dir = this.shotKey(s, L, M, set);
    this.hemi.color.set(L.hemiSky); this.hemi.groundColor.set(L.hemiGround); this.hemi.intensity = L.hemiI;
    this.key.color.set(L.sunCol); this.key.intensity = L.sunI;
    this.key.position.copy(look).addScaledVector(dir, 120); this.key.target.position.copy(look);
    const R = THREE.MathUtils.clamp(dist * 1.2 + 4, 4, 60), sc = this.key.shadow.camera;
    sc.left = -R; sc.right = R; sc.top = R; sc.bottom = -R; sc.near = 1; sc.far = 300; sc.updateProjectionMatrix();
    this.key.shadow.bias = L.bias; this.key.shadow.normalBias = L.normalBias * Math.max(1, R / 12);
    this.fill.color.set(L.fillCol); this.fill.intensity = L.fillI;
    this.fill.position.copy(look).addScaledVector(new THREE.Vector3(-dir.x, 0.4, -dir.z).normalize(), 50); this.fill.target.position.copy(look);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...L.bounce); TONE.uSat.value = L.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- card auto-exposure: estimate the (wrapped) irradiance a camera-facing white card gets from key + hemi + fill
    //      and set the card gain so heads land on L.face (linear) whatever the light colours / directions are.
    //      Practicals are NOT in the estimate: they add on top, so faces near a lantern glow warm. ----
    {
      const n = cam.getWorldDirection(new THREE.Vector3()).negate();
      const wrap = (d: THREE.Vector3) => THREE.MathUtils.clamp(0.62 + 0.38 * n.dot(d), L.card.back, 1);
      const lum = (c: THREE.Color) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
      const fd = new THREE.Vector3(-dir.x, 0.4, -dir.z).normalize();
      const hemiC = new THREE.Color(L.hemiGround).lerp(new THREE.Color(L.hemiSky), 0.5 + 0.5 * n.y);
      const est = (lum(this.key.color) * L.sunI * wrap(dir) + lum(hemiC) * L.hemiI + lum(this.fill.color) * L.fillI * wrap(fd)) / Math.PI;
      const gain = THREE.MathUtils.clamp((L.face - L.card.lift) / Math.max(est, 1e-3) / (1 - L.card.ramp * 0.3), 0.3, 4);
      setCardLook({ gain, lift: L.card.lift, ramp: L.card.ramp, back: L.card.back });
    }
    // ---- sky / fog / disc: the set's env (or its own "sky" group) wins over the preset ----
    const ownSky = !!set.root.getObjectByName("sky");
    const sky = set.env?.sky ?? L.sky, fog = set.env?.fog ?? [L.fog, L.fogNear, L.fogFar];
    this.sky.visible = !ownSky;
    untone(sky[0], this.skyMat.uniforms.top.value); untone(sky[1], this.skyMat.uniforms.hor.value);
    this.sky.position.copy(cam.position);
    untone(fog[0], this.fog.color); this.fog.near = fog[1]; this.fog.far = fog[2];
    scene.fog = this.fog; scene.background = null;
    const bodyDir = this.shotBody(s, L, M) ?? dir;
    const showDisc = !ownSky && !set.env?.indoor && !!L.disc;
    this.disc.visible = showDisc;
    (this.skyMat.uniforms.gCol.value as THREE.Color).set(0, 0, 0);
    if (showDisc) {
      const moon = s.light === "night", m = this.disc.material as THREE.SpriteMaterial;
      m.map = moon ? this.discMoon : this.discSun;
      this.disc.position.copy(cam.position).addScaledVector(bodyDir, 900);
      // texture disc radius = .18 of the sprite -> sprite = discDeg / .36
      this.disc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(L.discDeg / 0.36 / 2)));
      m.color.set(L.disc).multiplyScalar(L.discK);
      (this.skyMat.uniforms.gDir.value as THREE.Vector3).copy(bodyDir);
      untone(L.disc, this.skyMat.uniforms.gCol.value).multiplyScalar(moon ? 0.12 : 0.3);
    }
    // ---- cast at marks (STRIDE: metres per full walk cycle = two steps; POP: settle after a pose change) ----
    const STRIDE = 1.2, POP = [0.045, 0.03, 0.008, -0.012, -0.012, -0.006, -0.002];
    const used = new Set<string>(), count = new Map<string, number>(), carried: Practical[] = [];
    const camRight = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0);
    for (const e of s.cast) {
      const base = `${e.id}#${e.variant ?? 0}`, n = count.get(base) ?? 0;
      count.set(base, n + 1);
      const key = `${base}#${n}`;
      let a = this.actors.get(key);
      if (!a) { a = CAST.make(e.id, e.variant); this.actors.set(key, a); this.root.add(a.object); }
      const p = M(e.at), o = e.off ?? [0, 0, 0], q = e.path ? e.path(t, f) : [0, 0, 0];
      a.object.position.set(p[0] + o[0] + q[0], p[1] + o[1] + q[1], p[2] + o[2] + q[2]);
      a.object.visible = true;
      // low-sun presets: the card casts a long shadow (its customDepthMaterial cuts out the drawing)
      a.object.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && m.customDepthMaterial) m.castShadow = L.actorShadow; });
      let pose = typeof e.pose === "function" ? e.pose(f) : e.pose ?? {};
      // ---- motion layer ----
      // walk cycles locked to the ground: the phase comes from the distance the path has travelled (no sliding feet)
      if (pose.walk && e.path) {
        const q0 = e.path(0, s.a), d = Math.hypot(q[0] - q0[0], q[2] - q0[2]);
        pose = { ...pose, walk: 1 + ((d / STRIDE + 0.37 * n + (e.variant ?? 0) * 0.29) % 1) };
      }
      // pose changes: a 3-frame anticipation dip before the new drawing, then a squash-and-stretch settle after it
      let sy = 1;
      if (typeof e.pose === "function" && !pose.lying) {
        const pf = e.pose, sig = (x: number) => { const p0 = pf(x); return /^clap/.test(p0.arms ?? "") ? "clap|" + p0.expr : `${p0.arms}|${p0.expr}|${p0.facing}`; };
        for (let k = 1; k <= 7 && f - k >= s.a; k++) if (sig(f - k) !== sig(f - k + 1)) { sy += POP[k - 1]; break; }
        for (let k = 1; k <= 3 && f + k < s.b; k++) if (sig(f + k) !== sig(f + k - 1)) { sy -= 0.03 * (4 - k) / 3; break; }
      }
      const sc0 = e.scale ?? 1, sx = 1 / Math.sqrt(sy);
      a.object.scale.set(sc0 * sx, sc0 * sy, sc0 * sx);
      a.pose(pose, f, cam);
      // a character carrying a lantern lights his surroundings (hand at screen right of the card, ~1 m up)
      if ((pose as { arms?: string }).arms === "lantern") {
        const sc = e.scale ?? 1, side = (pose as { facing?: string }).facing === "left" ? -1 : 1;
        const hp = a.object.position.clone().addScaledVector(camRight, 0.42 * sc * side); hp.y += 0.95 * sc;
        carried.push({ name: key + "lantern", pos: [hp.x, hp.y, hp.z], color: "#ffb45a", power: 1.8, kind: "lantern", halo: 0.55, flicker: 0.12 });
      }
      used.add(key);
    }
    for (const [k, a] of this.actors) if (!used.has(k)) a.object.visible = false;
    this.practicals(set, L, f, look, carried);
    // ---- cobra crowds ----
    this.swarm.update(s.swarm, f, t, cam, M);
    return { look, focus };
  }
}
