// Graybox placeholder sets for BLACK BART (lead). GRAY_MARKS is THE mark contract (+-0.3 m).
// Units m, Y up, ground y = 0. "feet" = where a character stands. Prop marks = where the prop sits.
import * as THREE from "three";
import type { SetBuild, SetBuilder, SetId, V3 } from "../contract";
import { twoTone } from "../shade";

export const GRAY_MARKS: Record<SetId, Record<string, V3>> = {
  road: {
    // Sierra foothills stage road, 1880s. The dirt road runs along x through the origin (ruts at z +-0.8), winding
    // away to -z at +x and to +z at -x. Coach + team stopped on it facing +x.
    road: [0, 0, 0],
    coach: [-2, 0, 0],              // Concord coach centre (body x -3.3..-0.7 incl. boot), faces +x
    driver: [-1.0, 1.65, 0],        // feet: the driver on the box-seat footboard (seat y ~2.1 at x -1.45)
    bart: [2.6, 0, 2.6],            // feet: Bart beside the lead horses (horses span x 0.5..4.5 at z +-0.6)
    box: [0.4, 0, 2.0],             // the green Wells Fargo treasure box lying at the road edge
    stump: [-3.5, 0, 3.2],          // tree stump; the folded poem on top at y ~0.9
    rock: [6, 0, 3.5],              // the huge granite boulder (centre; ~2.7 m tall) Bart hides behind
    hank: [5.2, 0, 4.6],            // the white handkerchief in the grass at the boulder's foot
    gun: [-6, 0, 6],                // the flat rock (top y ~0.6) with the double-barrel shotgun, own clear area
    far: [0, 0, -12],               // far meadow point (camera target for the reverse / establishing)
  },
  city: {
    // San Francisco street, 1883. Shopfronts face +z along z = -4 (x -14..14); sidewalk y 0 from z -4 to 2.4
    // (planks to z -0.6, granite flags beyond); cobbled street (y -0.18) z 2.4..12 with the cable-car track at z 6.8.
    street: [0, 0, 0],
    wf: [-4, 0, -3],                // feet: in front of the Wells Fargo office door (door at x -4)
    poster: [-2.0, 1.7, -3.9],      // the $800 REWARD poster centre on the wall, facing +z (1.0 x 1.35 m)
    walk: [3, 0, 1],                // feet: start of the detective's walk along -x (path z ~1 kept clear to x -12)
    laundry: [4, 0, -3],            // feet: in front of the CALIFORNIA STEAM LAUNDRY door (door at x 4)
    gent: [1.0, 0, 1.5],            // feet: open sidewalk for the dapper gentleman
  },
  laundry: {
    // Inside a steam laundry, 1883. Room x +-4, back wall z -3.2, open to the camera at +z, ceiling 3.3.
    counter: [0, 0, 0],             // counter top y 0.95, spans x +-1.5, z -0.35..0.35
    clerk: [0, 0, -0.9],            // feet: the clerk behind the counter (faces +z)
    detective: [0.6, 0, 1.1],       // feet: the detective in front of the counter
    hank: [0.25, 0.96, 0.05],       // the hero handkerchief on the counter (F.O.X.7 mark at its +x/+z corner)
    ledger: [-0.7, 0.96, 0],        // the open leather ledger on the counter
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
  if (id === "laundry") { box(root, [8, 0.1, 8], [0, -0.1, 0], "#8a6a4a"); box(root, [8, 3.3, 0.2], [0, 0, -3.3], "#9d8c6e"); box(root, [3, 0.95, 0.7], [0, 0, 0], "#6d5a40"); }
  else if (id === "city") { box(root, [30, 0.1, 30], [0, -0.1, 0], "#a89a80"); box(root, [28, 8, 6], [0, 0, -7], "#9a6a50"); }
  else { box(root, [40, 0.1, 40], [0, -0.1, 0], "#c8a860"); box(root, [2.6, 2.2, 1.5], [-2, 0, 0], "#a03028"); }
  for (const v of Object.values(GRAY_MARKS[id])) box(root, [0.08, 0.08, 0.08], v, "#ff00ff");
  return { root, marks: { ...GRAY_MARKS[id] }, env: id === "laundry" ? { indoor: true } : undefined } as SetBuild;
};
