// Stand-alone Remotion entry for the set look-dev sandbox only (does not load the film, so a half-edited story /
// Giant.tsx never blocks set look-dev). Used by scripts/giant_setlook.mjs.
import React from "react";
import { Composition, registerRoot } from "remotion";
import { SetLook } from "./SetLook";

const LookRoot: React.FC = () => <Composition id="GiantSetLook" component={SetLook} durationInFrames={60} fps={30} width={1080} height={1920} />;
registerRoot(LookRoot);
