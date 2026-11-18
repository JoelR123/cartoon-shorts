// LOOK-agent TEST entry only (not production): wraps the graybox sets with a few test practicals + coloured blocks so
// the lighting can be tuned before the real sets land. Render with this file as the entry instead of index.tsx.
import React from "react";
import * as THREE from "three";
import { Composition, registerRoot } from "remotion";
import { Cobra, COBRA_FRAMES } from "../../videos/cobra_look/Cobra";
import { SETS } from "../../videos/cobra_look/sets";
import { twoTone } from "../../videos/cobra_look/shade";
import type { Practical } from "../../videos/cobra_look/lights";
import type { SetBuilder, V3 } from "../../videos/cobra_look/contract";

const mats = new Map<string, THREE.Material>();
const M = (hex: string) => { let m = mats.get(hex); if (!m) { m = twoTone(new THREE.MeshLambertMaterial({ color: hex })); mats.set(hex, m); } return m; };
const box = (g: THREE.Object3D, s: V3, p: V3, hex: string) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(...s).translate(0, s[1] / 2, 0), M(hex));
  m.position.set(...p); m.castShadow = m.receiveShadow = true; g.add(m); return m;
};
const bulb = (g: THREE.Object3D, p: V3, r: number, hex: string, k = 4) => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k) }));
  m.position.set(...p); g.add(m);
};
const wrap = (b: SetBuilder, add: (root: THREE.Group) => Practical[]): SetBuilder => () => {
  const s = b(); s.root.userData.practicals = add(s.root); return s;
};

SETS.town = wrap(SETS.town, (root) => {
  // terracotta / ochre houses around the square + yard, baskets
  box(root, [5, 6, 4], [-8, 0, -6], "#c8643c"); box(root, [5, 7, 4], [7, 0, -7.5], "#d9a441");
  box(root, [4, 5, 4], [-8, 0, 4], "#e0b88a"); box(root, [6, 5, 4], [15, 0, -7], "#b85a3a");
  for (let i = 0; i < 12; i++) box(root, [0.6, 0.48, 0.6], [10.5 + (i % 4) * 1.1, 0, -1.5 + Math.floor(i / 4) * 1.1], "#b58a4e");
  // lantern posts
  const P: Practical[] = [];
  const post = (x: number, z: number, h = 2.4) => {
    box(root, [0.1, h, 0.1], [x, 0, z], "#3a2a20"); bulb(root, [x, h + 0.12, z], 0.13, "#ffb860", 5);
    P.push({ name: `post${x},${z}`, pos: [x, h + 0.12, z], color: "#ffb05a", power: 6, kind: "lantern" });
  };
  post(-1.6, -2.4); post(-3.8, -3.9); post(7.6, -0.6); post(1.8, 2.6);
  bulb(root, [12.0, 2.3, 1.2], 0.14, "#ffb860", 5);
  P.push({ name: "yardLantern", pos: [12.0, 2.3, 1.2], color: "#ffb05a", power: 7, kind: "lantern" });
  // string lights over the yard
  for (let i = 0; i <= 12; i++) {
    const t = i / 12, x = 9 + 6 * t, z = -2 + 4 * t, y = 3.0 - 0.5 * Math.sin(Math.PI * t);
    bulb(root, [x, y, z], 0.05, i % 3 ? "#ffd27a" : "#ff8a5a", 5);
    if (i % 3 === 1) P.push({ name: "str" + i, pos: [x, y, z], color: "#ffc070", power: 1.6, kind: "string" });
    else P.push({ name: "strh" + i, pos: [x, y, z], color: "#ffc070", power: 0.0001, kind: "string" });
  }
  // a lit window on the facade
  const w = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.3), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffc878").multiplyScalar(1.4) }));
  w.position.set(1.6, 2.4, -4.89); root.add(w);
  P.push({ name: "window", pos: [1.6, 2.4, -4.3], color: "#ffbe70", power: 6, kind: "window" });
  return P;
});
SETS.govhouse = wrap(SETS.govhouse, (root) => {
  bulb(root, [1.4, 1.9, -2.6], 0.1, "#ffc070", 5);
  return [{ name: "lamp", pos: [1.4, 1.9, -2.6], color: "#ffbe70", power: 3, kind: "lamp" }];
});
SETS.kidroom = wrap(SETS.kidroom, (root) => {
  bulb(root, [1.3, 1.5, -1.5], 0.1, "#ffc070", 5);
  return [{ name: "lamp", pos: [1.3, 1.5, -1.5], color: "#ffbe70", power: 3, kind: "lamp" }];
});

const Root: React.FC = () => <Composition id="Cobra" component={Cobra} durationInFrames={COBRA_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(Root);
