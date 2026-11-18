// SET REGISTRY: every SetId -> its builder. Swap a set in by replacing its line, e.g.
//     morgue: graybox("morgue"),   ->   morgue: buildMorgue,     (with `import { buildMorgue } from "./morgue";`)
// world.ts builds each set lazily the first time a shot needs it, keeps one visible at a time, calls
// set.update(f, t, shot) every frame BEFORE reading marks (so a set may move a mark, e.g. the drawer tray or a tank),
// and falls back to the graybox mark (GRAY_MARKS in ./_graybox.ts, with a console warning) if a set lacks one.
//
// ======================= MARKS EACH SET MUST PROVIDE (names are case-sensitive) =======================
// Units m, Y up, ground y=0. "feet" marks are on the floor/deck where a character stands; "surface" marks are ON the
// top of a prop (the y is the surface height). Cameras in story.ts are anchor-mark + offset, so keep the marks where
// the graybox puts them (Â±0.5 m) or tell the lead the new positions. Graybox values in brackets.
//  morgue      table   surface: top centre of the steel table, MARTIN lies here            [0,0.86,0]
//              lamp    the hanging lamp bulb                                                [0,2.68,0]
//              hero / assistant   feet BEHIND the table (far side from the camera), right / left of centre
//                                                                                           [0.6,0,-0.9] / [-0.6,0,-0.95]
//              drawer  surface: centre of the fridge drawer TRAY top; MOVES with the slide (shot 10 opens it over
//                      ~1.2 s, shot 11 open, closed otherwise); the tray carries the toe tag UNCLAIMED and the
//                      label DO NOT EAT; mist in shots 10-11                                [-2.5,1.02,-4.0 -> -2.25 open]
//              drawerSide  feet of HERO next to the open drawer                            [-1.55,0,-2.7]
//              door                                                                         [3.5,0,-4.95]
//  office      desk (surface top centre) [0.3,0.78,-1.3], boss (feet, behind the desk) [0.5,0,-2.3],
//              hero (feet, in front-left of the desk) [-1.2,0,-0.1], door, lamp (desk lamp bulb). Keep >= 1.7 m of
//              free floor between the boss mark and the back wall (shot 8 puts HERO at boss + [-1.2,0,-1.1]).
//  desk        overhead desk-top inserts, all SURFACE marks on the desk top: desk (centre) [0,0.78,0],
//              idCard [0,0.78,0.12] (shot 13 stamp lands on word 92), wallet [0.45,..,0.3] (shot 14 PAM photo slides in),
//              letters [-0.45,..,0.3] (shot 15 pan across 0.24 m), ringBox [0.3,..,-0.2] (shot 16 lid snaps on word 106),
//              receipt [0.45,..,-0.16], bankLetter [-0.25,..,-0.12] (shot 17 shakes + steam), typewriter, lamp
//  warroom     mapTable (surface centre of the map) [0,0.92,0], sicily / greece (surface points on the map)
//              [-0.15,0.92,0.2] / [0.75,0.92,0], envelope (surface, shot 19; arrow to GREECE shown in shot 19)
//              [-0.3,0.93,0.65]; pointer taps SICILY in shot 4
//  enemyhq     mapTable, sicily (as warroom), wall (centre of the pin board on the back wall) [0.6,1.6,-3.35],
//              general (feet) [-1.0,0,-0.9], spy (feet, shot 28) [0.9,0,0.5], wallSpy (feet in front of the board,
//              shot 29) [0.2,0,-2.6], lamp
//  london      street [0,0,0], door (base centre of the MORTUARY door) [0,0.15,-4.45], hero (feet) [-0.5,0.15,-3.2],
//              lamp (streetlamp head) [1.8,4.1,-2.6]
//  sea         water surface y=0. sub (hull origin at the waterline) [0,0,0], deck (deck surface) [2,1.42,0],
//              crew1 / crew2 (feet on deck) [1.2,1.42,-0.4] / [3.2,1.42,-0.3], edge (deck surface at the near
//              rail, +z side, where MARTIN goes over) [2.3,1.42,0.75], splash (water point below edge) [2.3,0,2.4],
//              water (where MARTIN floats in shot 22) [3.5,0,4.5]. Shot 21: the sub surfaces (rises ~2.2 m) in ~2 s.
//  beach       sea toward -z. shore (waterline, MARTIN washes up here) [0,0,-1.6], fisherman (feet) [1.7,0,-0.2],
//              palm (trunk base) [-2.6,0,1.4], spy (feet, hidden behind the palm seen from +z/+x) [-2.95,0,0.9], sea
//  spainoffice desk (surface) [0,0.78,-1.0], official (feet, desk left) [-1.25,0,-1.0], hero (feet, desk right)
//              [1.25,0,-0.9], briefcase (surface, slides -x -> +x across the desk in shot 25)
//  lab         bench (surface) [0,0.95,-1.0], microscope (base on the bench) [0.1,0.95,-1.05], hero (feet)
//              [-0.6,0,-0.5], macro (surface: centre of a creased paper seen top-down by the shot-27 POV camera
//              from 0.38 m, fov 30: keep 0.4 m around it clear) [3.0,0.96,-1.0]
//  park        bench (feet centre of the bench) [0,0,-1.0], stranger / hero (feet, either side of it, in front)
//              [-0.5,0,-0.6] / [0.5,0,-0.6]
//  greece      street (centre of the village street) [0,0,0], tank0..tank2 (MOVING, tank centres on the ground,
//              rolling +x during shot 32), tankman (MOVING, top of tank0's hatch; TANKMAN is placed 1.1 m below it)
//  sicily      sea toward -z. beach (waterline-ish centre) [0,0,0], boat0..boat2 (MOVING landing-craft floor
//              centres, ALLIES stand at +-0.5 x, 0.3 up), guard (feet of the lone sentry) [2.0,0,2.0]
//  cemetery    grave (base centre of WILLIAM MARTIN's headstone) [0,0,-1.0], headstone (centre of its inscribed
//              face) [0,0.55,-0.92], guard0..guard2 (feet of the honor guard) [-1.7,0,-0.2] [-2.4,0,-0.35]
//              [-3.1,0,-0.5], flowers
// =======================================================================================================
import type { SetBuilder, SetId } from "../contract";
import { graybox } from "./_graybox";
import { build as morgue } from "./morgue";
import { build as office } from "./office";
import { build as desk } from "./desk";
import { build as warroom } from "./warroom";
import { build as london } from "./london";
import { build as sea } from "./sea";
import { build as beach } from "./beach";
import { build as park } from "./park";
import { build as greece } from "./greece";
import { build as sicily } from "./sicily";
import { build as cemetery } from "./cemetery";
import { build as enemyhq } from "./enemyhq";
import { build as spainoffice } from "./spainoffice";
import { build as lab } from "./lab";

export const SETS: Record<SetId, SetBuilder> = {
  morgue,
  office,
  desk,
  warroom,
  enemyhq,
  london,
  sea,
  beach,
  spainoffice,
  lab,
  park,
  greece,
  sicily,
  cemetery,
};
