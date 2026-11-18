// Graybox placeholder sets for THE MEDIC WHO REFUSED A GUN (lead). GRAY_MARKS is THE mark contract (+-0.4 m).
// Units m, Y up, ground y = 0. "feet" = where a character stands.
import * as THREE from "three";
import type { SetBuild, SetBuilder, SetId, V3 } from "../contract";
import { twoTone } from "../shade";

export const GRAY_MARKS: Record<SetId, Record<string, V3>> = {
  bunks: {
    // 1942 army barracks hut interior: two rows of bunks along a centre aisle (z from -4 to +4), door at +z
    aisle: [0, 0, 0],
    // bunks fill |x| 0.58..2.85 at z = -3.6/-2.0/-0.4/1.2/2.8 (+-0.4); clear floor = the aisle (|x| < 0.55) and the
    // gaps between bunks (z = -2.8/-1.2/0.4/2.0, +-0.35). Every standing / kneeling mark sits in clear floor.
    doss: [-0.3, 0, -1.2],          // feet: DOSS kneeling in the aisle at the foot of his bunk (praying)
    bunkDoss: [-1.6, 0.48, -2.0],   // surface: his bunk's mattress
    sol0: [0.75, 0, -1.2], sol1: [0.8, 0, 0.4], sol2: [-0.8, 0, 0.4], sol3: [0.8, 0, 2.0], sol4: [-0.8, 0, 2.0],
    sergeant: [0, 0, 3.0],          // feet: SERGEANT in the doorway
    door: [0, 1.1, 3.6],
    lamp: [0, 2.6, 0],              // hanging bulb (practical)
  },
  camp: {
    // 1942 training camp exterior: parade ground (origin), command tent, flagpole, ceremony stage
    ground: [0, 0, 0],
    tent: [3.2, 0, -3.0],           // front centre of the open command tent (court-martial)
    desk: [3.2, 0.8, -3.7],         // surface: hearing table
    officer0: [2.4, 0, -4.3], officer1: [3.2, 0, -4.4], officer2: [4.0, 0, -4.3],
    dossHearing: [3.2, 0, -2.3],    // feet: DOSS standing before the board
    sergeantHearing: [4.5, 0, -2.5],
    flag: [-4.2, 0, -4.2],          // flagpole base
    stage: [-1.6, 0.5, -3.6],       // surface: ceremony platform top (medal)
    general: [-0.7, 0.5, -3.7],     // feet (on the stage)
    ranks: [-1.2, 0, 2.6],          // centre of the troops in formation (applauding at the ceremony)
    wall: [6.0, 0, 1.5],            // training obstacle wall
  },
  ridge: {
    // Hacksaw Ridge: flat ground at the foot (y = 0, z > -2), a sheer 12 m cliff face at z = -2, the plateau on top
    base: [0, 0, 0],
    edge: [0, 12, -2.3],            // the top edge where Doss lowers men (rope runs down from here)
    dossTop: [0.7, 12, -3.3],       // feet: DOSS bracing the rope at the top
    rope: [0, 12, -2.05],           // rope anchor at the lip
    landing: [0, 0, -1.4],          // where lowered men arrive at the foot
    w0: [-2.2, 12, -5.0], w1: [1.8, 12, -6.2], w2: [-0.6, 12, -8.0], w3: [3.0, 12, -4.6], w4: [-3.6, 12, -7.2], // wounded on top
    ladder0: [-4.0, 0, -1.9], ladder1: [4.0, 0, -1.9], // feet of the two rope/cargo-net ladders
    troops: [-2.2, 0, 2.2],         // soldiers gathered at the foot looking up
    medics: [2.4, 0, 1.6],          // stretcher bearers at the foot
    cave: [-1.8, 0, -1.3],          // GIANT: feet just inside the cave mouth
    caveOut: [-1.8, 0, 0.8],        // GIANT: steps out onto the flat
    team: [1.2, 0, 3.6],            // GIANT: the patrol, in clear ground facing the cave
    flare: [3.0, 22, -12],          // a parachute flare hanging in the night sky (practical, orange-white)
  },
  valley: {
    // KANDAHAR GIANT: dusty valley floor (y 0) in front of a 14 m sandstone cliff (face at z = -6.5, x +-20) with a
    // cave mouth centred on x = 0 (3.8 m wide, 5.2 m tall; cave floor y 0 receding into darkness to z = -14)
    trail: [0, 0, 2],               // open ground
    team: [2.5, 0, 3.5],            // patrol centre (4 soldiers, +-2.2 x / +-0.8 z kept clear)
    cave: [0, 0, -6.2],             // the giant's feet just inside the mouth
    caveOut: [0, 0, -3.6],
    spear: [-1.6, 0, -3.4],         // centre of the 4.2 m spear lying on the ground
    prints: [1.4, 0, -0.8],         // first of 6 giant footprints, the line runs toward the cave
    humvee: [8, 0, 5],              // M1114 centre, facing +x
    fall: [0.5, 0, -2.2],           // open ground where the giant falls (x -2..3.5, z +-1.2 kept clear)
  },
  base: {
    // KANDAHAR GIANT: 2002 FOB. HESCO perimeter at the back (z ~ -21), helipad + Chinook at the left back
    yard: [0, 0, 0],
    heli: [-7, 0, -7],              // Chinook aft rotor hub / pad centre (fuselage z -14.4..-4.4, ramp foot z ~ -2.4)
    ramp: [-7, 0, -2.2],            // foot of the lowered rear ramp (the stretcher + tarp body lie on the ramp)
    ranks: [1.5, 0, 3],             // 5 soldiers along x -0.5..3.5
    officer: [1.5, 0, 0.6],         // officer facing the ranks
    flag: [7, 0, -6],               // flagpole base
    tent: [6, 0, -2],               // GP-medium tent door (tent runs +x from here)
    hummer: [5, 0, 5],
  },
  studio: {
    // KANDAHAR GIANT: late-night AM talk-radio studio (2016). Room x +-3.5, z -2.6 (back wall) .. +4, ceiling 2.8
    desk: [0, 0, 0],                // desk top y 0.78, spans x +-1.4, z -0.4..0.4
    host: [0, 0, -1.0],             // host stands behind the desk facing +z (head ~1.5)
    mic: [0, 1.15, -0.35],          // broadcast mic capsule
    onair: [0, 2.25, -2.55],        // ON AIR light box (red practical)
    window: [2.3, 1.5, -2.55],      // control-room window centre (dim blue)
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
  if (id === "bunks") { box(root, [6, 0.1, 9], [0, -0.1, 0], "#8a6a4a"); box(root, [6, 3, 0.2], [0, 0, -4.4], "#9d8c6e"); }
  else if (id === "camp") { box(root, [30, 0.1, 30], [0, -0.1, 0], "#b49a6c"); box(root, [3, 2.5, 2], [3.2, 0, -4.5], "#7d7a52"); box(root, [3, 0.5, 2], [-1.2, 0, -2], "#6d5a40"); }
  else { box(root, [30, 0.1, 30], [0, -0.1, 10], "#6b5a48"); box(root, [30, 12, 0.6], [0, 0, -2.3], "#5d5048"); box(root, [30, 0.1, 20], [0, 12, -12], "#6b5a48"); }
  for (const v of Object.values(GRAY_MARKS[id])) box(root, [0.08, 0.08, 0.08], v, "#ff00ff");
  return { root, marks: { ...GRAY_MARKS[id] }, env: id === "bunks" || id === "studio" ? { indoor: true } : undefined } as SetBuild;
};
