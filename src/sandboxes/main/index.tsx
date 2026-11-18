// Architect / lead sandbox entry: only the Mincemeat composition (no bridge bundle work).
// node scripts/stills.mjs src/sandboxes/main/index.tsx Mincemeat out/main/x_ 100,400 0.5
import React from "react";
import { Composition, registerRoot } from "remotion";
import { Mincemeat, MINCEMEAT_FRAMES } from "../../videos/mincemeat/Mincemeat";

const Root: React.FC = () => (
  <Composition id="Mincemeat" component={Mincemeat} durationInFrames={MINCEMEAT_FRAMES} fps={30} width={1080} height={1920} />
);
registerRoot(Root);
