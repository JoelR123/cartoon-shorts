import React from "react";
import { Composition, registerRoot } from "remotion";
import { Mincemeat, MINCEMEAT_FRAMES } from "../../videos/mincemeat_lighting/Mincemeat";
const Root: React.FC = () => <Composition id="Mincemeat" component={Mincemeat} durationInFrames={MINCEMEAT_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(Root);
