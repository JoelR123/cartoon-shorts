import React from "react";
import { Composition, registerRoot } from "remotion";
import { Hans, HANS_FRAMES } from "../../videos/hans_chars/Hans";
const Root: React.FC = () => <Composition id="Hans" component={Hans} durationInFrames={HANS_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(Root);
