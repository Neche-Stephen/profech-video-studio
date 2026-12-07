import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { colors, fonts } from "../brand";
import { EmphasisText } from "./Emphasis";

/** Items that slide in one after another, spread across `spreadFrames`. */
export const RevealList: React.FC<{
  items: string[];
  spreadFrames: number;
  bullet?: string;
  bulletColor?: string;
  fontSize?: number;
}> = ({ items, spreadFrames, bullet = "✓", bulletColor = colors.success, fontSize = 52 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const gap = Math.max(8, Math.floor(spreadFrames / (items.length + 1)));
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 34 }}>
      {items.map((item, i) => {
        const s = spring({ frame: frame - 8 - i * gap, fps, config: { damping: 15 } });
        return (
          <div
            key={i}
            style={{
              display: "flex",
              gap: 26,
              alignItems: "flex-start",
              opacity: s,
              transform: `translateX(${interpolate(s, [0, 1], [-80, 0])}px)`,
              fontFamily: fonts.subheading,
              fontSize,
              lineHeight: 1.25,
            }}
          >
            <span
              style={{
                flex: "none",
                width: fontSize * 1.3,
                height: fontSize * 1.3,
                borderRadius: "50%",
                background: bulletColor,
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: fontSize * 0.7,
              }}
            >
              {bullet}
            </span>
            <span>
              <EmphasisText text={item} />
            </span>
          </div>
        );
      })}
    </div>
  );
};
