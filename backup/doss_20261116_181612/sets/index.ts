// SET REGISTRY (THE MEDIC WHO REFUSED A GUN). Marks: GRAY_MARKS in ./_graybox.ts.
import type { SetBuilder, SetId } from "../contract";
import { graybox } from "./_graybox";

export const SETS: Record<SetId, SetBuilder> = {
  bunks: graybox("bunks"),
  camp: graybox("camp"),
  ridge: graybox("ridge"),
};
