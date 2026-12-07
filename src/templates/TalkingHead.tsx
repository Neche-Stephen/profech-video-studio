import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { colors, fonts } from "../brand";
import { AnimatedText } from "../components/Emphasis";
import { Media } from "../components/Media";
import type { TemplateProps } from "./types";

/** Full-screen footage or photo of the speaker, with a name strap and optional headline. Captions carry the words. */
export const TalkingHead: React.FC<TemplateProps<"talking-head">> = ({ script }) => {
  const c = script.content;
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const strap = spring({ frame: frame - 10, fps, config: { damping: 15 } });
  // Slow push-in, which keeps still photos alive.
  const zoom = interpolate(frame, [0, 900], [1.05, 1.2]);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
        <Media src={c.media} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(11,37,69,0.55) 0%, rgba(0,0,0,0) 35%, rgba(0,0,0,0) 55%, rgba(11,37,69,0.85) 100%)" }} />
      {c.headline ? (
        <div style={{ position: "absolute", top: 230, left: 80, right: 140, color: "#fff" }}>
          <AnimatedText text={c.headline} style={{ fontFamily: fonts.heading, fontSize: 78, lineHeight: 1.1 }} />
        </div>
      ) : null}
      <div
        style={{
          position: "absolute",
          left: 80,
          top: 1110,
          transform: `translateX(${interpolate(strap, [0, 1], [-700, 0])}px)`,
          background: colors.accent,
          color: colors.textDark,
          borderRadius: 20,
          padding: "18px 34px",
        }}
      >
        <div style={{ fontFamily: fonts.heading, fontSize: 46 }}>{c.name}</div>
        <div style={{ fontFamily: fonts.body, fontSize: 32 }}>{c.role}</div>
      </div>
    </AbsoluteFill>
  );
};
