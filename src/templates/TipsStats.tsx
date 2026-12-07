import React from "react";
import { Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { colors, fonts } from "../brand";
import { AnimatedText, EmphasisText } from "../components/Emphasis";
import { SafeArea, headingStyle, bodyStyle } from "../components/Layout";
import { splitTimeline } from "../components/timeline";
import type { TemplateProps } from "./types";

export const TipsStats: React.FC<TemplateProps<"tips-stats">> = ({ script, totalFrames }) => {
  const c = script.content;
  const slots = splitTimeline(totalFrames, [1, ...c.items.map(() => 1)]);
  return (
    <>
      <Sequence {...slots[0]}>
        <SafeArea>
          <AnimatedText text={c.title} style={headingStyle} />
        </SafeArea>
      </Sequence>
      {c.items.map((item, i) => (
        <Sequence key={i} {...slots[i + 1]}>
          <Item index={i + 1} total={c.items.length} big={item.big} text={item.text} source={i === c.items.length - 1 ? c.source : undefined} />
        </Sequence>
      ))}
    </>
  );
};

const Item: React.FC<{ index: number; total: number; big?: string; text: string; source?: string }> = ({ index, total, big, text, source }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 11 } });
  return (
    <SafeArea>
      <div style={{ fontFamily: fonts.subheading, fontSize: 40, color: colors.accent, letterSpacing: 3 }}>
        {String(index).padStart(2, "0")} / {String(total).padStart(2, "0")}
      </div>
      {big ? (
        <div style={{ fontFamily: fonts.heading, fontSize: 220, lineHeight: 1, color: colors.accent, transform: `scale(${pop})`, transformOrigin: "left center" }}>
          {big}
        </div>
      ) : null}
      <AnimatedText text={text} delay={6} style={big ? { ...bodyStyle, fontSize: 58 } : headingStyle} />
      {source ? (
        <div style={{ ...bodyStyle, fontSize: 30, opacity: 0.6 }}>
          Source: <EmphasisText text={source} />
        </div>
      ) : null}
    </SafeArea>
  );
};
