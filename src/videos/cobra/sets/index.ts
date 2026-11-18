// SET REGISTRY (THE COBRA EFFECT). Marks every set must provide: GRAY_MARKS in ./_graybox.ts.
// Swap a real set in by replacing its line, e.g.  town: graybox("town")  ->  town: buildTown  (import from ./town).
import type { SetBuilder, SetId } from "../contract";
import { graybox } from "./_graybox";
import { build as buildTown } from "./town";
import { build as buildGov } from "./govhouse";
import { build as buildKid } from "./kidroom";

export const SETS: Record<SetId, SetBuilder> = {
  town: buildTown,
  govhouse: buildGov,
  kidroom: buildKid,
};
