// Two-tone world shading + untone() for Mincemeat.
// DELIBERATELY a re-export of the template module, not a copy: the TONE / CHAR uniform objects must be ONE shared
// instance. The set agents' kits import twoTone/lam from "../../bridge/shade" (via bridge/build.ts), and world.ts
// writes the per-shot light values into these uniforms every frame; a copied module would hold a second, never-updated
// set of uniforms. If the lead later forks the engine into this folder, move the code here and repoint the set kits.
export * from "../bridge/shade";
