import React from "react";
import { Sequence } from "remotion";
import { colors } from "../brand";
import { AnimatedText } from "../components/Emphasis";
import { SafeArea, headingStyle, subheadingStyle, Pill } from "../components/Layout";
import { RevealList } from "../components/RevealList";
import { splitTimeline } from "../components/timeline";
import type { TemplateProps } from "./types";

export const PainPoint: React.FC<TemplateProps<"pain-point">> = ({ script, totalFrames }) => {
  const c = script.content;
  const [hook, pains, fix] = splitTimeline(totalFrames, [1, 1 + c.pains.length * 0.5, 1.5]);
  return (
    <>
      <Sequence {...hook}>
        <SafeArea>
          <AnimatedText text={c.hook} style={headingStyle} />
        </SafeArea>
      </Sequence>
      <Sequence {...pains}>
        <SafeArea>
          <Pill color={colors.danger} textColor="#fff">Sound familiar?</Pill>
          <RevealList items={c.pains} spreadFrames={pains.durationInFrames} bullet="✕" bulletColor={colors.danger} />
        </SafeArea>
      </Sequence>
      <Sequence {...fix}>
        <SafeArea>
          <Pill color={colors.success} textColor="#fff">The fix</Pill>
          <AnimatedText text={c.solution} style={headingStyle} />
          {c.proofLine ? <AnimatedText text={c.proofLine} delay={20} style={{ ...subheadingStyle, opacity: 0.85 }} /> : null}
        </SafeArea>
      </Sequence>
    </>
  );
};
