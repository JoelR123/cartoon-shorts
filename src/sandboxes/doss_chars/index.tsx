import React from "react";
import { Composition, registerRoot } from "remotion";
import { Doss, DOSS_FRAMES } from "../../videos/doss_chars/Doss";
const Root: React.FC = () => <Composition id="Doss" component={Doss} durationInFrames={DOSS_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(Root);
