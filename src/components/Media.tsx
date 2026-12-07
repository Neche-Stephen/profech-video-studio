import React from "react";
import { Img, OffthreadVideo, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

const isVideo = (path: string) => /\.(mp4|webm|mov|m4v)$/i.test(path);

/** Shows a photo or a muted, looping-free video from public/. */
export const Media: React.FC<{ src: string; style?: React.CSSProperties }> = ({ src, style }) => {
  const common: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover", ...style };
  return isVideo(src) ? <OffthreadVideo src={staticFile(src)} muted style={common} /> : <Img src={staticFile(src)} style={common} />;
};

/** Full-page screenshots ("…-full.png" from `npm run record`) scroll from top to bottom over the Sequence. */
const isFullPage = (path: string) => /-full\.(png|jpe?g|webp)$/i.test(path);

const ScrollingScreenshot: React.FC<{ src: string; viewportHeight: number }> = ({ src, viewportHeight }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const p = interpolate(frame, [20, Math.max(21, durationInFrames - 20)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2),
  });
  return (
    <Img
      src={staticFile(src)}
      style={{ width: "100%", display: "block", transform: `translateY(calc(${-p} * (100% - ${viewportHeight}px)))` }}
    />
  );
};

/** A phone outline around a Portfolio Recording or screenshot. */
export const PhoneFrame: React.FC<{ src: string; width?: number; style?: React.CSSProperties }> = ({
  src,
  width = 560,
  style,
}) => {
  const height = width * 2.05;
  return (
    <div
      style={{
        width,
        height,
        borderRadius: width * 0.12,
        background: "#0A0A0A",
        padding: width * 0.035,
        boxShadow: "0 40px 90px rgba(0,0,0,0.45)",
        ...style,
      }}
    >
      <div style={{ width: "100%", height: "100%", borderRadius: width * 0.09, overflow: "hidden", background: "#fff" }}>
        {isFullPage(src) ? (
          <ScrollingScreenshot src={src} viewportHeight={height - width * 0.07} />
        ) : (
          <Media src={src} style={{ objectPosition: "top" }} />
        )}
      </div>
    </div>
  );
};
