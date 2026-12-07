import React from "react";
import { Composition, continueRender, delayRender } from "remotion";
import { loadBrandFonts } from "./brand";
import { videos } from "./generated/videos";
import { FPS, HEIGHT, VideoPropsSchema, WIDTH, type Script } from "./schema";
import { Video, calculateMetadata } from "./Video";

const fontsHandle = delayRender("Loading brand fonts");
loadBrandFonts().then(() => continueRender(fontsHandle));

const composition = (id: string, script: Script) => (
  <Composition
    key={id}
    id={id}
    component={Video}
    schema={VideoPropsSchema}
    calculateMetadata={calculateMetadata}
    durationInFrames={FPS * 20}
    fps={FPS}
    width={WIDTH}
    height={HEIGHT}
    defaultProps={{ script, voiceover: null }}
  />
);

/** One composition per Video in videos/<id>/script.json (regenerate the list with `npm run index`). */
export const Root: React.FC = () => <>{videos.map((s) => composition(s.id, s))}</>;
