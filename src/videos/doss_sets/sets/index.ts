// SET REGISTRY (THE MEDIC WHO REFUSED A GUN). Marks: GRAY_MARKS in ./_graybox.ts (every set returns them unchanged).
// Painterly sets with NO world ink outlines: each set root goes on the NOINK layer after it is built.
import type { SetBuilder, SetId } from "../contract";
import { noInk } from "./cobra_kit";
import { build as bunks } from "./bunks";
import { build as camp } from "./camp";
import { build as ridge } from "./ridge";

const painted = (b: SetBuilder): SetBuilder => () => { const s = b(); noInk(s.root); return s; };

export const SETS: Record<SetId, SetBuilder> = {
  bunks: painted(bunks),
  camp: painted(camp),
  ridge: painted(ridge),
};
