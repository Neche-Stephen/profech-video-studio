import React from "react";
import { getAudioDurationInSeconds } from "@remotion/media-utils";
import { AbsoluteFill, Audio, Sequence, staticFile, interpolate, useVideoConfig, type CalculateMetadataFunction } from "remotion";
import { Background } from "./components/Background";
import { CallToActionCard } from "./components/CallToAction";
import { Captions } from "./components/Captions";
import { LogoBug } from "./components/Logo";
import { ctaStart } from "./components/timeline";
import { CTA_SECONDS, FPS, type Script, type VideoProps } from "./schema";
import { BeforeAfter } from "./templates/BeforeAfter";
import { FeatureSpotlight } from "./templates/FeatureSpotlight";
import { MythFact } from "./templates/MythFact";
import { PainPoint } from "./templates/PainPoint";
import { PortfolioShowcase } from "./templates/PortfolioShowcase";
import { SeasonalPromo } from "./templates/SeasonalPromo";
import { TalkingHead } from "./templates/TalkingHead";
import { TipsStats } from "./templates/TipsStats";

const TemplateBody: React.FC<{ script: Script; totalFrames: number }> = ({ script, totalFrames }) => {
  switch (script.template) {
    case "portfolio-showcase": return <PortfolioShowcase script={script} totalFrames={totalFrames} />;
    case "pain-point": return <PainPoint script={script} totalFrames={totalFrames} />;
    case "tips-stats": return <TipsStats script={script} totalFrames={totalFrames} />;
    case "talking-head": return <TalkingHead script={script} totalFrames={totalFrames} />;
    case "feature-spotlight": return <FeatureSpotlight script={script} totalFrames={totalFrames} />;
    case "before-after": return <BeforeAfter script={script} totalFrames={totalFrames} />;
    case "myth-fact": return <MythFact script={script} totalFrames={totalFrames} />;
    case "seasonal-promo": return <SeasonalPromo script={script} totalFrames={totalFrames} />;
  }
};

export const Video: React.FC<VideoProps> = ({ script, voiceover }) => {
  const { durationInFrames } = useVideoConfig();
  const cta = ctaStart(durationInFrames);
  const musicVolume = voiceover ? 0.12 : 0.35;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Sequence durationInFrames={cta}>
        {script.template === "talking-head" ? null : <Background />}
        <TemplateBody script={script} totalFrames={durationInFrames} />
        <LogoBug />
      </Sequence>
      <Sequence from={cta}>
        <CallToActionCard cta={script.callToAction} />
      </Sequence>
      {voiceover?.captions ? <Captions captions={voiceover.captions} /> : null}
      {voiceover ? <Audio src={voiceover.src} /> : null}
      {script.musicTrack ? (
        <Audio
          src={staticFile(`music/${script.musicTrack}`)}
          volume={(f) => musicVolume * interpolate(f, [0, 15, durationInFrames - 30, durationInFrames], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
        />
      ) : null}
    </AbsoluteFill>
  );
};

const fetchJson = async (src: string) => {
  const res = await fetch(src);
  return res.ok ? res.json() : null;
};

/**
 * Works out the Video's length. With a voiceover the Video lasts as long as the narration
 * (plus a moment of breathing room), otherwise it uses the Script's targetSeconds.
 * Voiceover audio lives at public/voiceovers/<id>.mp3 and its captions at <id>.captions.json.
 */
export const calculateMetadata: CalculateMetadataFunction<VideoProps> = async ({ props }) => {
  const { script } = props;
  let voiceover: VideoProps["voiceover"] = null;
  if (script.audioMode !== "music-only") {
    const src = staticFile(`voiceovers/${script.id}.mp3`);
    try {
      const durationSec = await getAudioDurationInSeconds(src);
      const captions = await fetchJson(staticFile(`voiceovers/${script.id}.captions.json`)).catch(() => null);
      voiceover = { src, durationSec, captions };
    } catch {
      voiceover = null; // Not recorded or generated yet: preview without it.
    }
  }
  const seconds = Math.max(script.targetSeconds, voiceover ? voiceover.durationSec + 0.6 : 0, CTA_SECONDS + 4);
  return { durationInFrames: Math.ceil(seconds * FPS), props: { ...props, voiceover } };
};
