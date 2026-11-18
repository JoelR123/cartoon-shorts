// GiantSetLook: look-dev sandbox for ONE Kandahar Giant set, rendered through the film's own pipeline (ink pass,
// lens blur, bloom, Neutral tone map, grade) and the film's light rig (camera-relative key, two-tone TONE uniforms,
// practical point-light pool, sky dome / fog / disc), without story.ts shots.
// inputProps: { set, light, f0?, cams: [{ pos, look, fov?, focus? }], battle?, lift?, cInf?, cast?: [{ id, at, off?, facing?, variant? }] }
// Frame i renders cams[i] (clamped) at film frame f0 + i, so one bundle renders every angle:
//   node scripts/stills.mjs src/index.ts GiantSetLook out/giant_sets/valley_ 0,1,2,3 0.5 '{"set":"valley",...}'
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, getInputProps, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, noInkFallback, NOINK } from "../ink";
import { LensBlur } from "../lensblur";
import { GradeEffect, GRADES, gradeFor } from "../grade";
import { LIGHTS, Practical } from "../lights";
import { TONE, CHAR, untone } from "../shade";
import { setCardLook } from "../cardshade";
import { SETS } from "../sets";
import { LOOK } from "../sets/_look";
import { CAST } from "../cast";
import type { CastActor, CastId, LightId, SetBuild, SetId, V3 } from "../contract";

type Cam = { pos: V3; look: V3; fov?: number; focus?: V3 };
type LookCast = { id: CastId; at: string | V3; off?: V3; facing?: "front" | "left" | "right"; variant?: number; arms?: string; scale?: number };
export type LookProps = { set: SetId; light: LightId; f0?: number; cams: Cam[]; battle?: number; lift?: number; cInf?: number; cast?: LookCast[] };

const DEFAULT: LookProps = { set: "valley", light: "day", cams: [{ pos: [0, 1.6, 9], look: [0, 2, -6], fov: 40 }] };
const props = (): LookProps => ({ ...DEFAULT, ...(getInputProps() as Partial<LookProps>) });

const PRAC_MAX = 8, HALO_MAX = 64;
const HALO_SIZE: Record<string, number> = { lantern: 0.55, lamp: 0.6, pendant: 0.5, desk: 0.45, wall: 0.45, window: 0, bulb: 0.25, string: 0.25, fire: 1.0 };
const canvasTex = (n: number, draw: (g: CanvasRenderingContext2D, n: number) => void) => {
  const c = document.createElement("canvas"); c.width = c.height = n; draw(c.getContext("2d")!, n);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
const discTex = (moon: boolean) => canvasTex(256, (g, n) => {
  const c = n / 2, r = n * 0.18, gl = g.createRadialGradient(c, c, r * 0.9, c, c, c);
  gl.addColorStop(0, "rgba(255,255,255,0.55)"); gl.addColorStop(0.25, "rgba(255,255,255,0.16)"); gl.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gl; g.fillRect(0, 0, n, n); g.fillStyle = "#ffffff"; g.beginPath(); g.arc(c, c, r, 0, Math.PI * 2); g.fill();
  if (moon) { g.fillStyle = "rgba(170,182,210,0.38)"; for (const [x, y, s] of [[-0.3, -0.25, 0.32], [0.22, -0.05, 0.26], [-0.05, 0.32, 0.22], [0.35, 0.38, 0.12], [-0.42, 0.2, 0.14]]) { g.beginPath(); g.arc(c + x * r, c + y * r, s * r, 0, Math.PI * 2); g.fill(); } }
});
const softTex = () => canvasTex(128, (g, n) => {
  const gr = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.12, "rgba(255,255,255,0.75)"); gr.addColorStop(0.4, "rgba(255,255,255,0.18)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, n, n);
});

/** the film's light rig (world.ts) driven by an explicit camera + LightId instead of a story shot */
class LookWorld {
  root = new THREE.Group();
  set: SetBuild;
  private hemi = new THREE.HemisphereLight("#ffffff", "#444444", 0.5);
  private key = new THREE.DirectionalLight("#ffffff", 2.5);
  private fill = new THREE.DirectionalLight("#9fb8ff", 0.3);
  private skyMat: THREE.ShaderMaterial; private sky: THREE.Mesh; private disc: THREE.Sprite;
  private fog = new THREE.Fog("#000000", 20, 300);
  private prac: THREE.PointLight[] = []; private halos: THREE.Sprite[] = [];
  private actors: CastActor[] = [];
  constructor(private p: LookProps) {
    LOOK.light = p.light; LOOK.battle = p.battle; LOOK.lift = p.lift;
    this.key.castShadow = true; this.key.shadow.mapSize.set(4096, 4096);
    this.root.add(this.hemi, this.key, this.key.target, this.fill, this.fill.target);
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, gDir: { value: new THREE.Vector3(0, 1, 0) }, gCol: { value: new THREE.Color(0, 0, 0) } },
      vertexShader: "varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 top, hor, gDir, gCol; varying vec3 vP;
        void main(){ vec3 d = normalize(vP); float el = asin(clamp(d.y, -1.0, 1.0));
          vec3 c = mix(hor, top, smoothstep(0.0, 0.7, el)); float a = max(dot(d, gDir), 0.0);
          c += gCol * (0.6 * pow(a, 140.0) + 0.4 * pow(a, 22.0)); gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat); this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    this.disc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(p.light === "night"), fog: false, depthWrite: false, transparent: true }));
    this.disc.renderOrder = -0.5; this.disc.frustumCulled = false; this.disc.layers.set(NOINK);
    this.root.add(this.sky, this.disc);
    for (let i = 0; i < PRAC_MAX; i++) { const l = new THREE.PointLight("#ffffff", 0, 10, 2); this.prac.push(l); this.root.add(l); }
    const st = softTex();
    for (let i = 0; i < HALO_MAX; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: st, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.visible = false; s.renderOrder = 12; s.layers.set(NOINK); this.halos.push(s); this.root.add(s); }
    const t0 = performance.now();
    this.set = SETS[p.set]();
    console.log(`[look] built ${p.set} in ${(performance.now() - t0).toFixed(0)} ms`);
    this.root.add(this.set.root);
    for (const c of p.cast ?? []) { const a = CAST.make(c.id, c.variant); this.actors.push(a); this.root.add(a.object); }
  }
  update(i: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const p = this.p, L = LIGHTS[p.light], c = p.cams[Math.min(i, p.cams.length - 1)], f = (p.f0 ?? 0) + i;
    const t0 = performance.now();
    this.set.update?.(f, 0, 1);
    const M = (name: string | V3): V3 => (typeof name === "string" ? this.set.marks[name] ?? [0, 0, 0] : name);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.fov = c.fov ?? 40; cam.near = 0.05; cam.far = 1500;
    cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
    const look = new THREE.Vector3(...c.look), dist = cam.position.distanceTo(look);
    // frozen camera-relative key (world.ts dirFrom / shotBody)
    const fx0 = c.look[0] - c.pos[0], fz0 = c.look[2] - c.pos[2], h = Math.hypot(fx0, fz0) || 1, F = { fx: fx0 / h, fz: fz0 / h, pitch: Math.atan2(c.look[1] - c.pos[1], h) };
    const dirFrom = (azDeg: number, elDeg: number) => { const az = THREE.MathUtils.degToRad(azDeg), el = THREE.MathUtils.degToRad(elDeg); const hx = F.fx * Math.cos(az) - F.fz * Math.sin(az), hz = F.fz * Math.cos(az) + F.fx * Math.sin(az); return new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize(); };
    const body = L.discAz === undefined ? null : dirFrom(L.discAz, THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(F.pitch) + (L.discEl ?? 12), 6, 70));
    const dir = dirFrom(L.discAz ?? L.az, body ? Math.max(L.el, THREE.MathUtils.radToDeg(Math.asin(body.y))) : L.el);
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
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad; CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    {
      const n = cam.getWorldDirection(new THREE.Vector3()).negate();
      const wrap = (d: THREE.Vector3) => THREE.MathUtils.clamp(0.62 + 0.38 * n.dot(d), L.card.back, 1);
      const lum = (k: THREE.Color) => 0.2126 * k.r + 0.7152 * k.g + 0.0722 * k.b;
      const fd = new THREE.Vector3(-dir.x, 0.4, -dir.z).normalize(), hemiC = new THREE.Color(L.hemiGround).lerp(new THREE.Color(L.hemiSky), 0.5 + 0.5 * n.y);
      const est = (lum(this.key.color) * L.sunI * wrap(dir) + lum(hemiC) * L.hemiI + lum(this.fill.color) * L.fillI * wrap(fd)) / Math.PI;
      setCardLook({ gain: THREE.MathUtils.clamp((L.face - L.card.lift) / Math.max(est, 1e-3) / (1 - L.card.ramp * 0.3), 0.3, 4), lift: L.card.lift, ramp: L.card.ramp, back: L.card.back });
    }
    const set = this.set, ownSky = !!set.root.getObjectByName("sky");
    const sky = set.env?.sky ?? L.sky, fog = set.env?.fog ?? [L.fog, L.fogNear, L.fogFar];
    this.sky.visible = !ownSky; untone(sky[0], this.skyMat.uniforms.top.value); untone(sky[1], this.skyMat.uniforms.hor.value); this.sky.position.copy(cam.position);
    untone(fog[0], this.fog.color); this.fog.near = fog[1]; this.fog.far = fog[2]; scene.fog = this.fog; scene.background = null;
    const bodyDir = body ?? dir, showDisc = !ownSky && !set.env?.indoor && !!L.disc;
    this.disc.visible = showDisc; (this.skyMat.uniforms.gCol.value as THREE.Color).set(0, 0, 0);
    if (showDisc) {
      const moon = p.light === "night", m = this.disc.material as THREE.SpriteMaterial;
      this.disc.position.copy(cam.position).addScaledVector(bodyDir, 900); this.disc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(L.discDeg / 0.36 / 2)));
      m.color.set(L.disc).multiplyScalar(L.discK); (this.skyMat.uniforms.gDir.value as THREE.Vector3).copy(bodyDir);
      untone(L.disc, this.skyMat.uniforms.gCol.value).multiplyScalar(moon ? 0.12 : 0.3);
    }
    // scale figures
    (p.cast ?? []).forEach((e, k) => {
      const a = this.actors[k], at = M(e.at), o = e.off ?? [0, 0, 0];
      a.object.position.set(at[0] + o[0], at[1] + o[1], at[2] + o[2]); a.object.scale.setScalar(e.scale ?? 1);
      a.pose({ facing: e.facing ?? "front", arms: e.arms } as never, f, cam);
    });
    // practicals -> point light pool + halos
    const list = (set.root.userData.practicals as Practical[] | undefined) ?? [];
    set.root.updateMatrixWorld();
    const items = list.map((q) => { const pos = new THREE.Vector3(...q.pos).applyMatrix4(set.root.matrixWorld), power = q.power * (q.always ? 1 : L.prac); return { q, pos, power, score: power / (1 + pos.distanceToSquared(look) * 0.05) }; }).filter((x) => x.power > 0.001);
    items.sort((a, b) => b.score - a.score);
    for (let k = 0; k < PRAC_MAX; k++) {
      const l = this.prac[k], it = items[k];
      if (!it) { l.intensity = 0; l.position.set(0, -1000, 0); continue; }
      l.color.set(it.q.color); l.intensity = it.power * Math.PI; l.decay = 2; l.distance = it.q.range ?? 1.3 * Math.sqrt(it.q.power) + 1.2; l.position.copy(it.pos);
    }
    let hn = 0;
    for (const it of items) {
      if (hn >= HALO_MAX) break;
      const size = it.q.halo ?? HALO_SIZE[it.q.kind ?? "lantern"] ?? 0.6; if (size <= 0) continue;
      const s = this.halos[hn++], k = Math.min(1, it.power / Math.max(it.q.power, 1e-3));
      s.visible = true; s.position.copy(it.pos); s.scale.setScalar(size * (0.7 + 0.3 * k)); (s.material as THREE.SpriteMaterial).color.set(it.q.color).multiplyScalar(1.15 * k);
    }
    for (; hn < HALO_MAX; hn++) this.halos[hn].visible = false;
    if (i === 0) console.log(`[look] update ${(performance.now() - t0).toFixed(0)} ms`);
    return { focus: new THREE.Vector3(...(c.focus ?? c.look)) };
  }
}

const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.25, luminanceThreshold: 1.2, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass, setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};
const fwd = new THREE.Vector3(), tmp = new THREE.Vector3();

const Inner: React.FC = () => {
  const i = useCurrentFrame();
  const { camera, scene } = useThree();
  const p = useMemo(props, []);
  const world = useMemo(() => new LookWorld(p), [p]);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera), lens: new LensBlur({ maxCoC: 28, nearScale: 1.2 }), bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }), grade: new GradeEffect(GRADES.day, 1),
  }), [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);
  const post = useMemo(() => (
    <EffectComposer multisampling={4}>
      <primitive object={fx.ink} dispose={null} />
      <primitive object={fx.lens.pre} dispose={null} />
      <primitive object={fx.lens.main} dispose={null} />
      <primitive object={fx.bloom} dispose={null} />
      <primitive object={fx.tone} dispose={null} />
      <primitive object={fx.grade} dispose={null} />
    </EffectComposer>
  ), [fx]);
  const cam = camera as THREE.PerspectiveCamera;
  const r = world.update(i, cam, scene);
  noInkFallback(world.root);
  cam.getWorldDirection(fwd);
  fx.lens.focus = Math.max(0.1, tmp.copy(r.focus).sub(cam.position).dot(fwd));
  fx.lens.cInf = p.cInf ?? 1.5;
  gradeFor(fx.grade, p.light);
  return (<><primitive object={world.root} dispose={null} />{post}</>);
};

export const SetLook: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }} camera={{ fov: 40, near: 0.05, far: 1500 }}>
      <Inner />
    </ThreeCanvas>
  </AbsoluteFill>
);
