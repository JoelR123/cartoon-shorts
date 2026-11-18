// SET REGISTRY (CLEVER HANS). Marks: GRAY_MARKS in ./_graybox.ts. The kid's room is reused from the cobra film.
import type { SetBuilder, SetId } from "../contract";
import { graybox } from "./_graybox";
import { build as buildKid } from "./kidroom";

export const SETS: Record<SetId, SetBuilder> = {
  courtyard: graybox("courtyard"),
  kidroom: buildKid,
};
