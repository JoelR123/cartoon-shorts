// SET REGISTRY (BLACK BART). Marks: GRAY_MARKS in ./_graybox.ts (every set returns them unchanged).
// Painterly sets with NO world ink outlines: each set root goes on the NOINK layer after it is built.
//  road    = Sierra foothills stagecoach road, 1880s (Concord coach, team, strongbox, boulder, shotgun rock)
//  city    = San Francisco street, 1883 (Wells Fargo office, steam laundries, cable car, wanted poster)
//  laundry = inside a steam laundry, 1883 (counter, ledger, the F.O.X.7 handkerchief)
import type { SetBuilder, SetId } from "../contract";
import { noInk } from "./cobra_kit";
import { build as road } from "./road";
import { build as city } from "./city";
import { build as laundry } from "./laundry";

const painted = (b: SetBuilder): SetBuilder => () => { const s = b(); noInk(s.root); return s; };

export const SETS: Record<SetId, SetBuilder> = {
  road: painted(road),
  city: painted(city),
  laundry: painted(laundry),
};
