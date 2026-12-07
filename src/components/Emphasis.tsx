import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { colors } from "../brand";

/** Splits "Win *more* admissions" into words, marking the *starred* ones for emphasis. */
const parse = (text: string) => {
  const words: { word: string; emphasis: boolean }[] = [];
  let emphasis = false;
  for (const raw of text.split(/\s+/).filter(Boolean)) {
    // Allow punctuation around the markers: "*nothing*," or "(*free*)".
    const starts = /^[^\w*]*\*/.test(raw);
    const ends = /\*[^\w*]*$/.test(raw) && raw.replace(/[^*]/g, "").length >= (starts ? 2 : 1);
    if (starts) emphasis = true;
    words.push({ word: raw.replace(/\*/g, ""), emphasis });
    if (ends) emphasis = false;
  }
  return words;
};

/** Text that springs in word by word. *Starred* words use the accent colour. */
export const AnimatedText: React.FC<{
  text: string;
  delay?: number;
  stagger?: number;
  style?: React.CSSProperties;
  emphasisColor?: string;
}> = ({ text, delay = 0, stagger = 3, style, emphasisColor = colors.accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", columnGap: "0.28em", ...style }}>
      {parse(text).map(({ word, emphasis }, i) => {
        const s = spring({ frame: frame - delay - i * stagger, fps, config: { damping: 14, mass: 0.6 } });
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              opacity: s,
              transform: `translateY(${interpolate(s, [0, 1], [40, 0])}px)`,
              color: emphasis ? emphasisColor : undefined,
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

/** Plain text with *emphasis* support and no animation. */
export const EmphasisText: React.FC<{ text: string; emphasisColor?: string }> = ({
  text,
  emphasisColor = colors.accent,
}) => (
  <>
    {parse(text).map(({ word, emphasis }, i) => (
      <React.Fragment key={i}>
        {i > 0 ? " " : null}
        <span style={{ color: emphasis ? emphasisColor : undefined }}>{word}</span>
      </React.Fragment>
    ))}
  </>
);
