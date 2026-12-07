import React from "react";
import { AbsoluteFill, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { colors, fonts } from "../brand";
import { AnimatedText, EmphasisText } from "../components/Emphasis";
import { PhoneFrame } from "../components/Media";
import { SafeArea, headingStyle, Pill } from "../components/Layout";
import { splitTimeline } from "../components/timeline";
import type { TemplateProps } from "./types";

export const PortfolioShowcase: React.FC<TemplateProps<"portfolio-showcase">> = ({ script, totalFrames }) => {
  const c = script.content;
  const [hook, showcase] = splitTimeline(totalFrames, [1, 3]);
  return (
    <>
      <Sequence {...hook}>
        <SafeArea>
          <Pill>Website we built</Pill>
          <AnimatedText text={c.hook} style={headingStyle} />
        </SafeArea>
      </Sequence>
      <Sequence {...showcase}>
        <Showcase c={c} frames={showcase.durationInFrames} />
      </Sequence>
    </>
  );
};

const Showcase: React.FC<{ c: TemplateProps<"portfolio-showcase">["script"]["content"]; frames: number }> = ({ c, frames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16 } });
  const per = frames / c.callouts.length;
  const idx = Math.min(c.callouts.length - 1, Math.floor(frame / per));
  const local = frame - idx * per;
  const calloutIn = spring({ frame: local, fps, config: { damping: 14 } });
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 190, left: 80, right: 140, color: colors.text }}>
        <div style={{ fontFamily: fonts.heading, fontSize: 64, lineHeight: 1.1 }}>{c.schoolName}</div>
        {c.location ? <div style={{ fontFamily: fonts.body, fontSize: 38, opacity: 0.8 }}>📍 {c.location}</div> : null}
      </div>
      <div
        style={{
          position: "absolute",
          top: 400,
          left: "50%",
          transform: `translateX(-50%) translateY(${interpolate(enter, [0, 1], [900, 0])}px) rotate(${interpolate(enter, [0, 1], [8, -3])}deg)`,
        }}
      >
        <PhoneFrame src={c.recording} width={500} />
      </div>
      <div
        style={{
          position: "absolute",
          top: 1060,
          left: 80,
          right: 140,
          transform: `scale(${calloutIn})`,
          background: colors.accent,
          color: colors.textDark,
          borderRadius: 32,
          padding: "28px 40px",
          fontFamily: fonts.heading,
          fontSize: 50,
          textAlign: "center",
          boxShadow: "0 20px 50px rgba(0,0,0,0.35)",
        }}
      >
        <EmphasisText text={c.callouts[idx]} emphasisColor={colors.primary} />
      </div>
    </AbsoluteFill>
  );
};
