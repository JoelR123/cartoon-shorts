// Graybox placeholder sets for THE COBRA EFFECT (lead). GRAY_MARKS is THE mark contract: every real set must expose
// these names at these positions (+-0.4 m) or tell the lead. world.ts falls back to these when a real set lacks a mark.
// Units m, Y up, ground y = 0. "feet" marks = where a character stands; "surface" marks = on top of a prop.
import * as THREE from "three";
import type { SetBuild, SetBuilder, SetId, V3 } from "../contract";
import { twoTone } from "../shade";

export const GRAY_MARKS: Record<SetId, Record<string, V3>> = {
  town: {
    // --- the square (centre = origin; the governor's house facade closes the square at z = -5) ---
    square: [0, 0, 0],
    desk: [0, 0.92, -3.0],          // surface: bounty payout desk (coins, bucket of dead cobras land here)
    clerk: [0, 0, -3.8],            // feet: CLERK behind the desk
    counter: [2.6, 3.1, -4.7],      // centre of the big flip-counter board face "COBRAS PAID FOR" (on the facade)
    board: [-2.6, 1.9, -4.6],       // centre of the bounty notice board face (signs get nailed here)
    governor: [-2.4, 0, -3.7],      // feet: GOVERNOR in front of the notice board
    balcony: [0, 3.4, -4.6],        // feet: GOVERNOR on the house balcony above the desk
    queue0: [0.5, 0, -1.9], queue1: [0.9, 0, -0.9], queue2: [1.3, 0, 0.1], queue3: [1.7, 0, 1.1], queue4: [2.1, 0, 2.1],
    stall: [-5.2, 0, 1.0],          // feet: front centre of the soup stall
    pot: [-5.2, 1.0, 0.7],          // surface: top of the soup in the pot
    cook: [-5.8, 0, 0.1],           // feet: COOK behind the pot
    laundry: [5.2, 0.55, 1.4],      // surface: top of the laundry basket (a cobra rises out of it)
    washer: [5.9, 0, 0.8],          // feet: WASHER next to the basket
    shoe: [-3.4, 0.1, 3.9],        // surface: a boot on a doorstep (a cobra pokes out)
    street: [0, 0, 6.0],            // centre of the main street leaving the square toward +z (the flood pours along it)
    townSign: [0, 2.6, 9.5],        // centre of the gate sign face (says THE COBRA EFFECT in the reveal shot)
    // --- the hustler's backyard (east, behind a fence at x = 8.5) ---
    fence: [8.5, 1.6, 0.4],         // top of the fence where the governor peeks over (night)
    fenceClimb: [7.9, 0, 0.6],      // feet: the governor on the square side of the fence
    yard: [12.5, 0, 0],             // centre of the yard
    hustler: [11.2, 0, 1.6],        // feet: HUSTLER kneeling/standing by the first basket
    basketA: [11.9, 0.48, 1.0],     // surface: top of the first basket (open lid, baby cobras)
    rows: [14.5, 0.48, -1.0],       // surface: middle of the basket rows (grows over the film: 1 -> 2 -> 200 -> thousands)
    lantern: [12.0, 2.3, 1.2],      // lantern bulb in the yard
    nbrPeek: [12.5, 0, -4.4],       // feet: a NEIGHBOR peeking over the 1 m side fence (z -3.8) from the next yard
    nbrYard: [13.0, 0, 9.0],        // centre of the neighbours' yards (more baskets)
    roofCam: [4.0, 15.0, 16.0],     // a high crane position looking over the whole town
  },
  govhouse: {
    tub: [0, 0.58, -1.0],           // surface: centre of the bath water (bubbles)
    govInTub: [0, -0.32, -1.05],    // feet: GOVERNOR card placed so he sits in the tub (rim hides the legs)
    rise: [0, 0.58, -0.55],         // surface: where the cobra rises out of the bubbles, in front of him
    tap: [0, 0.95, -1.75],          // the brass tap (running water in the "runs himself a bath" shot)
    duck: [0.35, 0.6, -0.75],       // rubber duck on the water
    window: [-2.4, 1.7, -2.9],      // window centre (main light comes in here)
    chest: [2.6, 0.9, -2.0],        // surface: top of the gold pile in the open treasure chest
    govChest: [2.0, 0, -1.2],       // feet: GOVERNOR standing by the chest
    lamp: [1.4, 1.9, -2.6],         // brass lamp bulb
  },
  kidroom: {
    kid: [0.35, 0, -0.5],           // feet: KID
    dad: [-0.55, 0, -0.35],         // feet: DAD handing over the dollar
    jar: [0.75, 0.78, -1.0],        // surface: bug jar on the dresser
    bed: [-1.2, 0.5, -1.4],
    lamp: [1.3, 1.5, -1.5],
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
  const mk = GRAY_MARKS[id];
  if (id === "town") {
    box(root, [40, 0.1, 40], [4, -0.1, 0], "#c9a37a");
    box(root, [14, 7, 1], [0, 0, -5.4], "#e8c9a0");
    box(root, [0.15, 1.6, 12], [8.5, 0, 0], "#8a6a4a");
    box(root, [1.6, 0.92, 0.8], [0, 0, -3.0], "#7a5232");
  } else if (id === "govhouse") {
    box(root, [8, 0.1, 7], [0, -0.1, -1], "#b08a68"); box(root, [8, 3.4, 0.2], [0, 0, -3.1], "#e8d8bf");
    box(root, [1.7, 0.58, 0.85], [0, 0, -1.0], "#f2f2f2");
  } else {
    box(root, [6, 0.1, 5], [0, -0.1, -1], "#a07850"); box(root, [6, 3, 0.2], [0, 0, -2.2], "#9fc3e6");
  }
  for (const v of Object.values(mk)) box(root, [0.08, 0.08, 0.08], v, "#ff00ff");
  return { root, marks: { ...mk }, env: id === "town" ? undefined : { indoor: true } } as SetBuild;
};
