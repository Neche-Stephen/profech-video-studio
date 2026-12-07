import React from "react";
import { Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { colors, fonts } from "../brand";
import { AnimatedText } from "../components/Emphasis";
import { SafeArea, headingStyle, Pill } from "../components/Layout";
import { RevealList } from "../components/RevealList";
import { splitTimeline } from "../components/timeline";
import type { TemplateProps } from "./types";

const formatDeadline = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" });

export const SeasonalPromo: React.FC<TemplateProps<"seasonal-promo">> = ({ script, totalFrames }) => {
  const c = script.content;
  const hasDetail = c.points.length > 0 || c.offer;
  const slots = splitTimeline(totalFrames, hasDetail ? [1.2, 1.8] : [1]);
  return (
    <>
      <Sequence {...slots[0]}>
        <SafeArea>
          <Pill>{c.occasion}</Pill>
          <AnimatedText text={c.headline} style={headingStyle} />
        </SafeArea>
      </Sequence>
      {hasDetail ? (
        <Sequence {...slots[1]}>
          <SafeArea>
            {c.offer ? <Offer offer={c.offer} deadline={c.deadline} /> : null}
            {c.points.length ? <RevealList items={c.points} spreadFrames={slots[1].durationInFrames * 0.6} fontSize={46} /> : null}
          </SafeArea>
        </Sequence>
      ) : null}
    </>
  );
};

const Offer: React.FC<{ offer: string; deadline?: string }> = ({ offer, deadline }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 9 } });
  return (
    <div
      style={{
        transform: `scale(${pop}) rotate(-2deg)`,
        background: colors.accent,
        color: colors.textDark,
        borderRadius: 36,
        padding: "40px 50px",
        boxShadow: "0 24px 60px rgba(0,0,0,0.35)",
      }}
    >
      <div style={{ fontFamily: fonts.heading, fontSize: 76, lineHeight: 1.08 }}>{offer}</div>
      {deadline ? <div style={{ fontFamily: fonts.subheading, fontSize: 40, marginTop: 14 }}>⏳ Ends {formatDeadline(deadline)}</div> : null}
    </div>
  );
};
