import React from "react";
import { Composition } from "remotion";
import { BridgeShort, BRIDGE_FRAMES } from "./videos/bridge/Bridge";
import { Mincemeat, MINCEMEAT_FRAMES } from "./videos/mincemeat/Mincemeat";
import { Cobra, COBRA_FRAMES } from "./videos/cobra/Cobra";
import { Hans, HANS_FRAMES } from "./videos/hans/Hans";
import { Doss, DOSS_FRAMES } from "./videos/doss/Doss";
import { Giant, GIANT_FRAMES } from "./videos/giant/Giant";
import { Bart, BART_FRAMES } from "./videos/bart/Bart";
import { SetLook } from "./videos/giant/look/SetLook";
import { CastLook } from "./videos/giant/look/CastLook";

export const Root: React.FC = () => (
  <>
    <Composition id="Doss" component={Doss} durationInFrames={DOSS_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Bart" component={Bart} durationInFrames={BART_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Giant" component={Giant} durationInFrames={GIANT_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="GiantSetLook" component={SetLook} durationInFrames={60} fps={30} width={1080} height={1920} />
    <Composition id="GiantCastLook" component={CastLook} durationInFrames={12} fps={30} width={1920} height={1080} />
    <Composition id="Hans"component={Hans} durationInFrames={HANS_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Cobra" component={Cobra} durationInFrames={COBRA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Mincemeat" component={Mincemeat} durationInFrames={MINCEMEAT_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="BridgeShort" component={BridgeShort} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
