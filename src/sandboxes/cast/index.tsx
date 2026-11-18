// CastSheet: test composition for the MINCEMEAT cast (characters agent sandbox).
// Sections by frame:  0 lineup A | 10 lineup B | 20 allies + honor guard | 30 expressions I | 40 expressions II |
// 50 expressions III | 60 MARTIN lying / floating + PAM photo | 70 lying side (low camera) | 90 props I | 100 props II |
// 110-125 walk cycle + talk | 130 close-up crop on BOSS | 140 night teal light (morgue-ish) | 150 red enemy lamp
import React, { useMemo } from "react";
import * as THREE from "three";
import { Composition, registerRoot, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { CAST, NOINK, CastPose, pamPhotoTexture } from "../../videos/mincemeat/cast";
import type { CastActor, CastId } from "../../videos/mincemeat/contract";

type Slot = { id: CastId; v?: number; x: number; y?: number; z: number; rotY?: number; pose: CastPose };
type Section = { cam: [number, number, number]; look: [number, number, number]; fov?: number; slots: Slot[]; light?: "warm" | "teal" | "red" | "night"; table?: boolean; sea?: boolean; photo?: boolean };

const row = (r: number) => ({ z: -r * 1.3, y: r * 0.5 });
const lineup = (items: [CastId, CastPose, number?][]): Slot[] => items.map(([id, pose, v], i) => ({ id, v, x: -1.2 + (i % 3) * 1.2, ...row(Math.floor(i / 3)), pose }));
const lineupA = lineup([
  ["HERO", { expr: "smug" }], ["ASSISTANT", { expr: "nervous" }], ["BOSS", { expr: "deadpan", arms: "holdCup" }],
  ["MARTIN", { expr: "dead" }], ["CREW", { expr: "neutral" }, 0], ["CREW", { expr: "stern" }, 1],
  ["GENERAL", { expr: "smugAngry", arms: "hips" }], ["SPY", { expr: "sly" }], ["PAM", { expr: "happy" }],
]).reverse();
const lineupB = lineup([
  ["FISHERMAN", { expr: "shock", arms: "point", facing: "right" }], ["OFFICIAL", { expr: "forced", arms: "holdCase" }], ["STRANGER", { expr: "neutral", arms: "tray" }],
  ["GUARD", { expr: "confused", arms: "sandwich" }], ["TANKMAN", { expr: "grin", arms: "wave" }], ["HONORGUARD", { expr: "salute", arms: "salute" }, 0],
  ["HONORGUARD", { expr: "salute", arms: "salute", facing: "left" }, 1], ["HONORGUARD", { expr: "proud" }, 2], ["CREW", { expr: "laugh", arms: "push", facing: "right" }, 1],
]).reverse();
const allies = lineup([0, 1, 2, 3, 4, 5].map((v) => ["ALLIES", {}, v] as [CastId, CastPose, number])).reverse();
/** bleachers: 2 wide, rows rise and step back so each row shows heads and chests */
const bleach = (items: [CastId, string, string?, number?, CastPose?][]): Slot[] => items.map(([id, expr, arms, v, extra], i) => {
  const r = Math.floor(i / 2), col = i % 2;
  return { id, v, x: -0.62 + col * 1.24, y: r * 0.78, z: -r * 0.9, pose: { expr, arms: arms ?? "down", noBlink: true, blob: false, ...(extra ?? {}) } };
}).reverse();
const E1 = bleach([["HERO", "smug"], ["HERO", "sly"], ["HERO", "idea", "fingerUp"], ["BOSS", "stare", "holdCup"], ["BOSS", "browRaise", "holdCup"], ["BOSS", "deadpan", "sip"]]);
const E2 = bleach([["ASSISTANT", "eager"], ["ASSISTANT", "nervous"], ["HERO", "chew", "sandwich"], ["BOSS", "spitTake", "sip"], ["BOSS", "spit", "holdCup"], ["HONORGUARD", "salute", "salute"]]);
const E3 = bleach([["SPY", "peek", "binoculars"], ["SPY", "frown"], ["HERO", "nod"], ["HERO", "squint"], ["ASSISTANT", "sad"], ["HERO", "proud", "hips"]]);
const E4 = bleach([["GUARD", "confused", "sandwichDrop"], ["MARTIN", "dead"], ["GENERAL", "angry", "point"], ["OFFICIAL", "forced", "slide"], ["FISHERMAN", "shock", "point"], ["STRANGER", "sad", "tray"]]);
const P1 = bleach([["HERO", "smug", "umbrella"], ["SPY", "sly", "magnifier"], ["MARTIN", "dead", "briefcase"], ["SPY", "nod", "read"], ["SPY", "frown", "toss"], ["HERO", "eager", "receive"]]);
const P2 = bleach([["CREW", "neutral", "push", 0], ["HERO", "grin", "point"], ["BOSS", "stare", "cross"], ["ASSISTANT", "confused", "shrug"], ["GENERAL", "smugAngry", "pointer"], ["SPY", "convinced", "pin"]]);
const BL: Partial<Section> = { cam: [0, 2.35, 5.6], look: [0, 1.95, -0.9] };
const LU: Partial<Section> = { cam: [0, 2.0, 7.6], look: [0, 1.35, -1.3] };

const SECTIONS: Record<number, Section> = {
  0: { ...LU, slots: lineupA } as Section,
  10: { ...LU, slots: lineupB } as Section,
  20: { ...LU, slots: allies } as Section,
  30: { ...BL, slots: E1 } as Section,
  35: { ...BL, slots: E2 } as Section,
  40: { ...BL, slots: E3 } as Section,
  45: { ...BL, slots: E4 } as Section,
  60: { cam: [0, 3.3, 2.2], look: [0, 0.9, -0.5], table: true, photo: true, light: "teal", slots: [
    { id: "MARTIN", x: 0, y: 0.92, z: -0.6, rotY: Math.PI / 2, pose: { lying: true, lie: "top", expr: "dead" } },
  ] },
  65: { cam: [0, 3.0, 1.6], look: [0, 0, -0.2], sea: true, light: "night", slots: [
    { id: "MARTIN", x: 0, y: 0.0, z: -0.2, rotY: Math.PI / 2 + 0.3, pose: { lying: true, lie: "float", arms: "briefcase" } },
  ] },
  70: { cam: [0.3, 1.9, 4.6], look: [0, 1.0, 0], table: true, light: "teal", slots: [
    { id: "MARTIN", x: 0, y: 0.92, z: 0, pose: { lying: true, lie: "side", arms: "briefcase", chain: true } },
    { id: "HERO", x: -0.75, z: -0.75, pose: { expr: "smug", facing: "right", arms: "push" } },
    { id: "ASSISTANT", x: 0.8, z: -0.75, pose: { expr: "nervous", facing: "left" } },
  ] },
  90: { ...BL, slots: P1 } as Section,
  95: { ...BL, slots: P2 } as Section,
  110: { cam: [0, 1.4, 4.4], look: [0, 1.0, 0], slots: [
    { id: "HERO", x: -0.6, z: 0, pose: { expr: "smug", walk: 0, talk: true, facing: "right", arms: "umbrella" } },
    { id: "BOSS", x: 0.6, z: 0, pose: { expr: "deadpan", talk: true, arms: "holdCup", facing: "left" } },
  ] },
  130: { cam: [0.05, 1.5, 0.75], look: [0, 1.48, 0], slots: [{ id: "BOSS", x: 0, z: 0, pose: { expr: "browRaise", arms: "holdCup" } }] },
  140: { cam: [0, 1.9, 6.0], look: [0, 1.2, -0.6], light: "teal", slots: lineupA.slice(3) },
  150: { cam: [0, 1.7, 4.6], look: [0, 1.1, 0], light: "red", slots: [
    { id: "GENERAL", x: -0.6, z: 0, pose: { expr: "smugAngry", arms: "pointer", facing: "right" } },
    { id: "SPY", x: 0.65, z: 0, pose: { expr: "convinced", arms: "pin", facing: "left" } },
  ] },
};const sectionOf = (f: number) => {
  const keys = Object.keys(SECTIONS).map(Number).sort((a, b) => a - b);
  let k = 0;
  for (const s of keys) if (f >= s) k = s;
  return { start: k, sec: SECTIONS[k] };
};

const Scene: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, gl, scene } = useThree();
  const { start, sec } = sectionOf(f);
  const built = useMemo(() => {
    const root = new THREE.Group();
    const key = new THREE.DirectionalLight("#ffd9a8", 2.6); key.position.set(-4, 6, 5); root.add(key, key.target);
    const hemi = new THREE.HemisphereLight("#a8cce8", "#5a4a5e", 1.1); root.add(hemi);
    const lamp = new THREE.PointLight("#9fe0e6", 0, 8, 1.4); lamp.position.set(0, 2.6, 0); root.add(lamp);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshLambertMaterial({ color: "#c7b49a" }));
    ground.rotation.x = -Math.PI / 2; root.add(ground);
    const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), new THREE.MeshLambertMaterial({ color: "#5d8fb0" }));
    backdrop.position.set(0, 6, -8); root.add(backdrop);
    // bleacher steps (so the rows read as standing on something)
    const steps: THREE.Mesh[] = [];
    for (let r = 1; r < 3; r++) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(3.0, r * 0.78, 0.9), new THREE.MeshLambertMaterial({ color: r % 2 ? "#b49a7e" : "#a58c72" }));
      m.position.set(0, (r * 0.78) / 2, -r * 0.9); root.add(m); steps.push(m);
    }
    const table = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 2.2), new THREE.MeshLambertMaterial({ color: "#9aa7ad" }));
    table.position.set(-0.3, 0.45, -0.6); root.add(table);
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshLambertMaterial({ color: "#1f4f7a" }));
    sea.rotation.x = -Math.PI / 2; sea.position.set(0, 0.01, -0.2); root.add(sea);
    const photo = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.525), new THREE.MeshLambertMaterial({ map: pamPhotoTexture() }));
    photo.rotation.x = -Math.PI / 2; photo.position.set(0.62, 0.905, -0.2); photo.rotation.z = -0.25; root.add(photo);
    const actors = new Map<string, CastActor>();
    for (const [k, s] of Object.entries(SECTIONS)) s.slots.forEach((sl, i) => {
      const a = CAST.make(sl.id, sl.v ?? 0);
      actors.set(`${k}:${i}`, a); root.add(a.object);
    });
    return { root, key, hemi, lamp, steps, table, sea, photo, actors };
  }, []);
  camera.layers.enable(NOINK);
  gl.toneMapping = THREE.NeutralToneMapping;
  scene.background = new THREE.Color(sec.light === "teal" ? "#16303a" : sec.light === "red" ? "#2a1012" : sec.light === "night" ? "#0a1426" : "#6c9ec2");
  const cam = camera as THREE.PerspectiveCamera;
  cam.fov = sec.fov ?? 40; cam.near = 0.05; cam.updateProjectionMatrix();
  cam.position.set(...sec.cam); cam.lookAt(...sec.look); cam.updateMatrixWorld();
  const { key, hemi, lamp } = built;
  if (sec.light === "teal") { key.color.set("#8fd6dc"); key.intensity = 1.0; hemi.color.set("#2c5d7a"); hemi.groundColor.set("#101a2a"); hemi.intensity = 0.7; lamp.intensity = 9; }
  else if (sec.light === "night") { key.color.set("#9db8ff"); key.intensity = 1.4; key.position.set(-2, 6, -3); hemi.color.set("#20345a"); hemi.groundColor.set("#050a14"); hemi.intensity = 0.6; lamp.intensity = 0; }
  else if (sec.light === "red") { key.color.set("#ff7a3a"); key.intensity = 2.2; key.position.set(4, 5, 3); hemi.color.set("#5a2a3a"); hemi.groundColor.set("#1a0a10"); hemi.intensity = 0.6; lamp.intensity = 0; }
  else { key.color.set("#ffe7cc"); key.intensity = 2.6; key.position.set(-4, 6, 5); hemi.color.set("#a8cce8"); hemi.groundColor.set("#5a4a5e"); hemi.intensity = 1.1; lamp.intensity = 0; }
  const bleachers = (start >= 30 && start < 60) || start === 90 || start === 95;
  built.steps.forEach((m) => (m.visible = bleachers));
  built.table.visible = !!sec.table; built.sea.visible = !!sec.sea; built.photo.visible = !!sec.photo;
  built.table.position.set(0, 0.45, start === 70 ? 0 : -0.6); built.table.rotation.y = start === 70 ? Math.PI / 2 : 0;
  for (const [k, a] of built.actors) a.object.visible = false;
  sec.slots.forEach((sl, i) => {
    const a = built.actors.get(`${start}:${i}`)!;
    a.object.visible = true;
    a.object.position.set(sl.x, sl.y ?? 0, sl.z); a.object.rotation.y = sl.rotY ?? 0;
    const pose: CastPose = { ...sl.pose };
    if (start === 110 && sl.id === "HERO") pose.walk = (f - 110) / 16;
    a.pose(pose, f, camera);
  });
  return <primitive object={built.root} dispose={null} />;
};

const CastSheet: React.FC = () => (
  <ThreeCanvas width={1080} height={1920} camera={{ fov: 40, near: 0.05, far: 200 }} gl={{ antialias: true }}>
    <Scene />
  </ThreeCanvas>
);

const Root: React.FC = () => (
  <Composition id="CastSheet" component={CastSheet} durationInFrames={160} fps={30} width={1080} height={1920} />
);
registerRoot(Root);
