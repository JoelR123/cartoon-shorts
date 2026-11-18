// Standalone entry for the cast sandbox (does not pull in the whole film / sets):
//   node scripts/stills.mjs src/videos/bart/look/castEntry.tsx BartCastLook out/bart_cast/look_ 0,1,2 1
import React from "react";
import { Composition, registerRoot } from "remotion";
import { CastLook } from "./CastLook";

registerRoot(() => (
  <Composition id="BartCastLook" component={CastLook} durationInFrames={15} fps={30} width={1920} height={1080} />
));



