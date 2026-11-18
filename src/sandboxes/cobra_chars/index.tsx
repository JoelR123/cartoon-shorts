import React from "react";
import { Composition, registerRoot } from "remotion";
import { Cobra, COBRA_FRAMES } from "../../videos/cobra_chars/Cobra";
const Root: React.FC = () => <Composition id="Cobra" component={Cobra} durationInFrames={COBRA_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(Root);
