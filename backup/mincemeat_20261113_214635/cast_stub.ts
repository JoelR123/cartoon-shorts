// Placeholder cast implementing the contract's CastApi: one camera-facing card per actor with a white round head, a
// coloured body, stick legs, a crude face for the expression, and labels (name, expr, arms) so blocking can be read on
// stills. Feet at the local origin; lying poses turn the card sideways and centre it on the origin, 0.25 m up.
// Replaced by ./cast (the characters agent) through the single import line in world.ts.
import * as THREE from "three";
import type { CastActor, CastApi, CastId, Pose } from "./contract";
import { NOINK } from "./ink";

const COL: Record<CastId, string> = {
  HERO: "#c9a46a", ASSISTANT: "#2c3e6b", BOSS: "#1f2d55", MARTIN: "#7d7a4a", CREW: "#1d2540", GENERAL: "#6f747a",
  SPY: "#555a60", FISHERMAN: "#d0a050", OFFICIAL: "#f0ece0", PAM: "#c4677a", STRANGER: "#6b4325", GUARD: "#6f747a",
  TANKMAN: "#5f6870", HONORGUARD: "#3f5a3a", ALLIES: "#5c6b3a",
};
const H = 1.75, CW = 256, CH = 512; // card height (m) and canvas size; width = H / 2

const draw = (g: CanvasRenderingContext2D, id: CastId, v: number, p: Pose) => {
  g.clearRect(0, 0, CW, CH);
  g.lineWidth = 6; g.strokeStyle = "#1c1420"; g.lineCap = "round";
  // legs
  g.beginPath(); g.moveTo(108, 400); g.lineTo(100, 506); g.moveTo(148, 400); g.lineTo(156, 506); g.stroke();
  // body
  g.fillStyle = COL[id];
  g.beginPath(); g.roundRect(64, 150, 128, 260, 36); g.fill(); g.stroke();
  // arms (only a hint of the pose)
  const up = /fingerUp|salute|point|binoculars|magnifier|pin|toss/.test(p.arms ?? "");
  g.beginPath(); g.moveTo(70, 200); g.lineTo(34, up ? 120 : 330); g.moveTo(186, 200); g.lineTo(222, /tray|sip|holdCup|sandwich|umbrella|push/.test(p.arms ?? "") ? 250 : 330); g.stroke();
  // head
  g.fillStyle = "#ffffff";
  g.beginPath(); g.ellipse(128, 82, 70, 74, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  // face
  g.fillStyle = "#1c1420";
  const e = p.expr ?? "";
  if (e === "dead" || p.lying) { g.beginPath(); g.arc(104, 78, 10, 0, Math.PI); g.arc(152, 78, 10, 0, Math.PI); g.stroke(); }
  else { g.beginPath(); g.arc(104, 76, 7, 0, 7); g.arc(152, 76, 7, 0, 7); g.fill(); }
  g.beginPath();
  if (/sad|frown|confused|nervous|squint/.test(e)) g.arc(128, 128, 18, Math.PI * 1.15, Math.PI * 1.85);
  else if (/spitTake|stare/.test(e)) g.arc(128, 116, 10, 0, 7);
  else g.arc(128, 100, 20, Math.PI * 0.15, Math.PI * 0.85);
  g.stroke();
  // labels
  g.fillStyle = id === "OFFICIAL" ? "#000" : "#fff"; g.textAlign = "center";
  g.font = "bold 30px Arial"; g.fillText(id + (v ? v : ""), 128, 210, 124);
  g.font = "bold 22px Arial"; g.fillText(e, 128, 250, 124); g.fillText(p.arms ?? "", 128, 280, 124);
};

class StubActor implements CastActor {
  object = new THREE.Group();
  private mesh: THREE.Mesh;
  private canvas = document.createElement("canvas");
  private tex: THREE.CanvasTexture;
  private key = "";
  constructor(private id: CastId, private variant = 0) {
    this.canvas.width = CW; this.canvas.height = CH;
    this.tex = new THREE.CanvasTexture(this.canvas);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshBasicMaterial({ map: this.tex, alphaTest: 0.5, side: THREE.DoubleSide, fog: false });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(H / 2, H), mat);
    this.mesh.layers.set(NOINK);
    this.object.add(this.mesh);
    this.object.name = "stub_" + id;
  }
  pose(p: Pose, _f: number, camera: THREE.Camera) {
    const key = JSON.stringify(p);
    if (key !== this.key) { this.key = key; draw(this.canvas.getContext("2d")!, this.id, this.variant, p); this.tex.needsUpdate = true; }
    this.object.quaternion.copy(camera.quaternion); // full billboard (pivot at the feet)
    if (p.lying) { this.mesh.position.set(0, 0.25, 0); this.mesh.rotation.z = Math.PI / 2; }
    else { this.mesh.position.set(0, H / 2, 0); this.mesh.rotation.z = 0; }
  }
  dispose() { this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); this.tex.dispose(); }
}

export const CAST: CastApi = { make: (id, variant) => new StubActor(id, variant ?? 0) };
