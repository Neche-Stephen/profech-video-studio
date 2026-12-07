import React from "react";
import { Sequence, spring, useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { AnimatedText } from "../components/Emphasis";
import { PhoneFrame } from "../components/Media";
import { SafeArea, headingStyle, Pill } from "../components/Layout";
import { RevealList } from "../components/RevealList";
import { splitTimeline } from "../components/timeline";
import type { TemplateProps } from "./types";

export const FeatureSpotlight: React.FC<TemplateProps<"feature-spotlight">> = ({ script, totalFrames }) => {
  const c = script.content;
  const [hook, detail] = splitTimeline(totalFrames, [1, 2 + c.points.length * 0.4]);
  const label = c.kind === "service" ? "Why schools choose us" : "Every school site gets";
  return (
    <>
      <Sequence {...hook}>
        <SafeArea>
          <Pill>{label}</Pill>
          <AnimatedText text={c.hook} style={headingStyle} />
        </SafeArea>
      </Sequence>
      <Sequence {...detail}>
        <Detail feature={c.feature} points={c.points} media={c.media} frames={detail.durationInFrames} />
      </Sequence>
    </>
  );
};

const Detail: React.FC<{ feature: string; points: string[]; media?: string; frames: number }> = ({ feature, points, media, frames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const phone = spring({ frame, fps, config: { damping: 16 } });
  if (!media) {
    return (
      <SafeArea>
        <AnimatedText text={feature} style={{ ...headingStyle, fontSize: 84 }} />
        <RevealList items={points} spreadFrames={frames * 0.7} />
      </SafeArea>
    );
  }
  return (
    <SafeArea justify="flex-start" style={{ bottom: 560 }}>
      <AnimatedText text={feature} style={{ ...headingStyle, fontSize: 70 }} />
      <div style={{ display: "flex", gap: 40, alignItems: "flex-start" }}>
        <div style={{ transform: `translateY(${interpolate(phone, [0, 1], [600, 0])}px)` }}>
          <PhoneFrame src={media} width={400} />
        </div>
        <div style={{ flex: 1, paddingTop: 20 }}>
          <RevealList items={points} spreadFrames={frames * 0.7} fontSize={40} />
        </div>
      </div>
    </SafeArea>
  );
};
