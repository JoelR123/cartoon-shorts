// Graybox placeholder sets for CLEVER HANS (lead). GRAY_MARKS is THE mark contract: every real set exposes these names
// at these positions (+-0.4 m) or tells the lead. Units m, Y up, ground y = 0. "feet" = where a character stands.
import * as THREE from "three";
import type { SetBuild, SetBuilder, SetId, V3 } from "../contract";
import { twoTone } from "../shade";

export const GRAY_MARKS: Record<SetId, Record<string, V3>> = {
  courtyard: {
    // a cobbled Berlin tenement courtyard, ~12 x 12 m, 4-5 storey walls, the stable door at the back (z = -4)
    yard: [0, 0, 0],
    hans: [0, 0, -1.0],             // feet: HANS (side-on horse card, ~2.1 m to the ears), head to screen left
    hoof: [-0.45, 0.04, -0.95],     // ground point under his tapping front hoof
    owner: [-1.6, 0, -0.5],         // feet: OWNER beside Hans's head
    scientist: [1.6, 0, -0.3],      // feet: SCIENTIST
    hat: [1.1, 0.95, 0.2],          // surface: top hat full of number cards on a crate
    crowd: [0, 0, 2.6],             // centre of the crowd arc (crowd0..7 spread on an arc around it)
    crowd0: [-3.2, 0, 1.6], crowd1: [-2.3, 0, 2.3], crowd2: [-1.2, 0, 2.7], crowd3: [0, 0, 2.9],
    crowd4: [1.2, 0, 2.7], crowd5: [2.3, 0, 2.3], crowd6: [3.2, 0, 1.6], crowd7: [-0.6, 0, 3.6],
    experts: [-4.5, 0, 1.2],        // feet: head of the line of 13 experts (they file in toward +x)
    stable: [0, 1.2, -4.0],         // centre of the stable door
    plaque: [0, 2.7, -3.95],        // centre of the plaque above the stable door (reads THE CLEVER HANS EFFECT in shot 34)
    banner: [0, 4.2, -3.9],         // centre of the big banner: "CLEVER HANS - THE THINKING HORSE"
    board: [-3.2, 1.5, -3.6],       // centre of the big wall chalkboard (sums, then the 90% / 6% results)
    lamp: [2.6, 2.7, -2.4],         // gas-lamp bulb (lit for the evening test)
    wagon: [4.2, 0, -1.6],          // feet: centre of the tour wagon "CLEVER HANS WORLD TOUR"
    roofCam: [0, 10, 11],           // high window looking down into the courtyard
  },
  kidroom: {
    kid: [0.35, 0, -0.5], dad: [-0.55, 0, -0.35], jar: [0.75, 0.78, -1.0], bed: [-1.2, 0.5, -1.4], lamp: [1.3, 1.5, -1.5],
  },
};

const mats = new Map<string, THREE.Material>();
const M = (hex: string) => { let m = mats.get(hex); if (!m) { m = twoTone(new THREE.MeshLambertMaterial({ color: hex })); mats.set(hex, m); } return m; };
const box = (g: THREE.Group, s: V3, p: V3, hex: string) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(...s).translate(0, s[1] / 2, 0), M(hex));
  m.position.set(...p); m.castShadow = m.receiveShadow = true; g.add(m); return m;
};

export const graybox = (id: SetId): SetBuilder => () => {
  const root = new THREE.Group(); root.name = "graybox_" + id;
  if (id === "courtyard") {
    box(root, [14, 0.1, 14], [0, -0.1, 0], "#9c8f80");
    box(root, [14, 9, 0.3], [0, 0, -4.3], "#c9b9a0"); box(root, [0.3, 9, 14], [-6.5, 0, 0], "#bfae95"); box(root, [0.3, 9, 14], [6.5, 0, 0], "#bfae95");
  } else {
    box(root, [6, 0.1, 5], [0, -0.1, -1], "#a07850"); box(root, [6, 3, 0.2], [0, 0, -2.2], "#9fc3e6");
  }
  for (const v of Object.values(GRAY_MARKS[id])) box(root, [0.08, 0.08, 0.08], v, "#ff00ff");
  return { root, marks: { ...GRAY_MARKS[id] }, env: id === "courtyard" ? undefined : { indoor: true } } as SetBuild;
};
