import React from "react";
import { AbsoluteFill, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { colors, fonts } from "../brand";
import { AnimatedText } from "../components/Emphasis";
import { PhoneFrame } from "../components/Media";
import { SafeArea, headingStyle, Pill } from "../components/Layout";
import { RevealList } from "../components/RevealList";
import { splitTimeline } from "../components/timeline";
import type { TemplateProps } from "./types";

export const BeforeAfter: React.FC<TemplateProps<"before-after">> = ({ script, totalFrames }) => {
  const c = script.content;
  const [before, after, punch] = splitTimeline(totalFrames, [2, 2, 1.2]);
  return (
    <>
      <Sequence {...before}>
        <Side tag="Before" tagColor={colors.danger} school={c.schoolName} side={c.before} frames={before.durationInFrames} bullet="✕" dim />
      </Sequence>
      <Sequence {...after}>
        <Wipe />
        <Side tag="After" tagColor={colors.success} school={c.schoolName} side={c.after} frames={after.durationInFrames} bullet="✓" />
      </Sequence>
      <Sequence {...punch}>
        <SafeArea>
          <AnimatedText text={c.punchline} style={headingStyle} />
        </SafeArea>
      </Sequence>
    </>
  );
};

const Side: React.FC<{
  tag: string;
  tagColor: string;
  school: string;
  side: { label: string; points: string[]; media?: string };
  frames: number;
  bullet: string;
  dim?: boolean;
}> = ({ tag, tagColor, school, side, frames, bullet, dim }) => (
  <SafeArea justify="flex-start">
    <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
      <Pill color={tagColor} textColor="#fff">{tag}</Pill>
      <div style={{ fontFamily: fonts.subheading, fontSize: 36, opacity: 0.8 }}>{school}</div>
    </div>
    <AnimatedText text={side.label} style={{ ...headingStyle, fontSize: 72 }} />
    <div style={{ display: "flex", gap: 40, alignItems: "flex-start" }}>
      {side.media ? (
        <div style={{ filter: dim ? "grayscale(0.8) brightness(0.8)" : undefined }}>
          <PhoneFrame src={side.media} width={300} />
        </div>
      ) : null}
      <div style={{ flex: 1 }}>
        <RevealList items={side.points} spreadFrames={frames * 0.6} bullet={bullet} bulletColor={tagColor} fontSize={side.media ? 40 : 52} />
      </div>
    </div>
  </SafeArea>
);

/** A quick accent-coloured sweep that marks the switch from Before to After. */
const Wipe: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: 200 }, durationInFrames: 14 });
  const x = interpolate(p, [0, 1], [-160, 160]);
  return <AbsoluteFill style={{ background: colors.accent, transform: `translateX(${x}%) skewX(-12deg)`, zIndex: 5 }} />;
};
