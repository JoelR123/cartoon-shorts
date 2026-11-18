// The Mincemeat world: every set (built lazily, only the current shot's set visible), the cast placed at set marks,
// the light rig (camera-relative key frozen per shot, as in the template), sky dome + fog + sun/moon disc.
// update(id, f, camera, scene) poses everything for shot `id` at film frame f (a pure function of id + f), so the two
// layers of a dissolve each pose their own shot.
import * as THREE from "three";
import { CAST } from "./cast"; // <-- SWAP POINT: the real cast is `import { CAST } from "./cast";`
import { SETS } from "./sets";
import { GRAY_MARKS } from "./sets/_graybox";
import { LIGHTS, LightPreset } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { setCardLook } from "./cardshade";
import { SHOTS, camAt, focusAt, FPS, MarkFn, ShotDef } from "./story";
import type { CastActor, SetBuild, SetId, V3 } from "./contract";
import { makeSwarm } from "./swarm";

const discTex = () => {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const g = c.getContext("2d")!, gr = g.createRadialGradient(64, 64, 40, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
};

export type WorldPose = { look: THREE.Vector3; focus: THREE.Vector3 };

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
  private fog = new THREE.Fog("#000000", 20, 300);
  private keyDir = new Map<number, THREE.Vector3>();
  private swarm = makeSwarm();

  constructor() {
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(4096, 4096);
    this.root.add(this.hemi, this.key, this.key.target, this.fill, this.fill.target);
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() } },
      vertexShader: "varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 top, hor; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0)); gl_FragColor = vec4(mix(hor, top, smoothstep(0.0, 0.7, el)), 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 32, 16), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    this.disc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), fog: false, depthWrite: false, transparent: true }));
    this.disc.renderOrder = -0.5; this.disc.frustumCulled = false; this.disc.layers.set(NOINK);
    this.root.add(this.sky, this.disc, this.swarm.object);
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
      if (!s.marks[name] && !this.warned.has(setId + name)) { this.warned.add(setId + name); console.warn(`[mincemeat] set ${setId} has no mark "${name}"${m ? " (graybox fallback)" : ""}`); }
      return m ?? [0, 0, 0];
    };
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
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) {
      const c = camAt(s.id, f, M), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1;
      fx += x / n; fz += z / n;
    }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const az = THREE.MathUtils.degToRad(L.az), el = THREE.MathUtils.degToRad(L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.keyDir.set(s.id, v);
    return v;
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
    //      and set the card gain so heads land on L.face (linear) whatever the light colours / directions are ----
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
    this.disc.visible = !ownSky && !set.env?.indoor && !!L.sunDisc;
    if (this.disc.visible) {
      this.disc.position.copy(cam.position).addScaledVector(dir, 900);
      this.disc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(s.light === "night" ? 2.2 : 3.2)));
      (this.disc.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(s.light === "night" ? 2.0 : 4.0);
    }
    // ---- cast at marks ----
    const used = new Set<string>(), count = new Map<string, number>();
    for (const e of s.cast) {
      const base = `${e.id}#${e.variant ?? 0}`, n = count.get(base) ?? 0;
      count.set(base, n + 1);
      const key = `${base}#${n}`;
      let a = this.actors.get(key);
      if (!a) { a = CAST.make(e.id, e.variant); this.actors.set(key, a); this.root.add(a.object); }
      const p = M(e.at), o = e.off ?? [0, 0, 0], q = e.path ? e.path(t, f) : [0, 0, 0];
      a.object.position.set(p[0] + o[0] + q[0], p[1] + o[1] + q[1], p[2] + o[2] + q[2]);
      a.object.scale.setScalar(e.scale ?? 1);
      a.object.visible = true;
      // low-sun presets: the card casts a long shadow (its customDepthMaterial cuts out the drawing)
      a.object.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && m.customDepthMaterial) m.castShadow = L.actorShadow; });
      a.pose(typeof e.pose === "function" ? e.pose(f) : e.pose ?? {}, f, cam);
      used.add(key);
    }
    for (const [k, a] of this.actors) if (!used.has(k)) a.object.visible = false;
    // ---- cobra crowds ----
    this.swarm.update(s.swarm, f, t, cam, M);
    return { look, focus };
  }
}
