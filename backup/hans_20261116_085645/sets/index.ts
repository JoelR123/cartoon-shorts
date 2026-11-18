// SET REGISTRY (CLEVER HANS). Marks: GRAY_MARKS in ./_graybox.ts. The kid's room is reused from the cobra film.
import type { SetBuilder, SetId } from "../contract";
import { build as buildCourtyard } from "./courtyard";
import { build as buildKid } from "./kidroom";

export const SETS: Record<SetId, SetBuilder> = {
  courtyard: buildCourtyard,
  kidroom: buildKid,
};
