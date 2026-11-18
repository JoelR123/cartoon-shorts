// SET REGISTRY (THE KANDAHAR GIANT). Marks: GRAY_MARKS in ./_graybox.ts (every set returns them unchanged).
// Painterly sets with NO world ink outlines: each set root goes on the NOINK layer after it is built.
// bunks / camp / ridge are the old WWII sets (kept so the current cut still builds); valley / base / studio are the
// period-accurate 2002 / 2016 sets.
import type { SetBuilder, SetId } from "../contract";
import { noInk } from "./cobra_kit";
import { build as bunks } from "./bunks";
import { build as camp } from "./camp";
import { build as ridge } from "./ridge";
import { build as valley } from "./valley";
import { build as base } from "./base";
import { build as studio } from "./studio";

const painted = (b: SetBuilder): SetBuilder => () => { const s = b(); noInk(s.root); return s; };

export const SETS: Record<SetId, SetBuilder> = {
  bunks: painted(bunks),
  camp: painted(camp),
  ridge: painted(ridge),
  valley: painted(valley),
  base: painted(base),
  studio: painted(studio),
};
