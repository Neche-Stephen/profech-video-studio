import React from "react";
import { Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { colors, fonts } from "../brand";
import { AnimatedText, EmphasisText } from "../components/Emphasis";
import { SafeArea, Pill } from "../components/Layout";
import { splitTimeline } from "../components/timeline";
import type { TemplateProps } from "./types";

export const MythFact: React.FC<TemplateProps<"myth-fact">> = ({ script, totalFrames }) => {
  const { pairs } = script.content;
  const slots = splitTimeline(totalFrames, pairs.map(() => 1));
  return (
    <>
      {pairs.map((pair, i) => (
        <Sequence key={i} {...slots[i]}>
          <Pair myth={pair.myth} fact={pair.fact} frames={slots[i].durationInFrames} />
        </Sequence>
      ))}
    </>
  );
};

const Pair: React.FC<{ myth: string; fact: string; frames: number }> = ({ myth, fact, frames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const factAt = Math.round(frames * 0.4);
  const strike = interpolate(frame, [factAt - 12, factAt], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const factIn = spring({ frame: frame - factAt, fps, config: { damping: 14 } });
  return (
    <SafeArea>
      <Pill color={colors.danger} textColor="#fff">Myth</Pill>
      <div style={{ position: "relative", alignSelf: "flex-start" }}>
        <AnimatedText text={`“${myth}”`} style={{ fontFamily: fonts.heading, fontSize: 70, lineHeight: 1.12, opacity: frame > factAt ? 0.55 : 1 }} />
        <div style={{ position: "absolute", left: 0, top: "50%", height: 10, width: `${strike}%`, background: colors.danger, borderRadius: 5 }} />
      </div>
      <div style={{ opacity: factIn, transform: `translateY(${interpolate(factIn, [0, 1], [60, 0])}px)`, display: "flex", flexDirection: "column", gap: 30 }}>
        <Pill color={colors.success} textColor="#fff">Fact</Pill>
        <div style={{ fontFamily: fonts.subheading, fontSize: 58, lineHeight: 1.22 }}>
          <EmphasisText text={fact} />
        </div>
      </div>
    </SafeArea>
  );
};
