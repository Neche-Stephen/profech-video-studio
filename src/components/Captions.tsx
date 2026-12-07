import React, { useMemo } from "react";
import { createTikTokStyleCaptions, type Caption } from "@remotion/captions";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { colors, fonts } from "../brand";

/** Word-highlighted captions for voiceover Videos, in a band above the platforms' bottom UI. */
export const Captions: React.FC<{ captions: Caption[] }> = ({ captions }) => {
  const { fps } = useVideoConfig();
  const { pages } = useMemo(
    () => createTikTokStyleCaptions({ captions, combineTokensWithinMilliseconds: 900 }),
    [captions],
  );
  return (
    <AbsoluteFill>
      {pages.map((page, i) => {
        const next = pages[i + 1]?.startMs ?? page.startMs + page.durationMs;
        const from = Math.round((page.startMs / 1000) * fps);
        const duration = Math.max(1, Math.round(((next - page.startMs) / 1000) * fps));
        return (
          <Sequence key={i} from={from} durationInFrames={duration} layout="none">
            <Page page={page} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

const Page: React.FC<{ page: ReturnType<typeof createTikTokStyleCaptions>["pages"][number] }> = ({ page }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const nowMs = page.startMs + (frame / fps) * 1000;
  return (
    <div
      style={{
        position: "absolute",
        left: 80,
        right: 160,
        top: 1290,
        textAlign: "center",
        fontFamily: fonts.heading,
        fontSize: 64,
        lineHeight: 1.2,
        color: "#fff",
        textShadow: "0 4px 18px rgba(0,0,0,0.85)",
        WebkitTextStroke: "2px rgba(0,0,0,0.6)",
        paintOrder: "stroke",
      }}
    >
      {page.tokens.map((t, i) => (
        <span key={i} style={{ color: t.fromMs <= nowMs && nowMs < t.toMs ? colors.accent : undefined }}>
          {t.text}
        </span>
      ))}
    </div>
  );
};
