// SET REGISTRY (THE COBRA EFFECT). Marks every set must provide: GRAY_MARKS in ./_graybox.ts.
// Swap a real set in by replacing its line, e.g.  town: graybox("town")  ->  town: buildTown  (import from ./town).
import type { SetBuilder, SetId } from "../contract";
import { graybox } from "./_graybox";

export const SETS: Record<SetId, SetBuilder> = {
  town: graybox("town"),
  govhouse: graybox("govhouse"),
  kidroom: graybox("kidroom"),
};
