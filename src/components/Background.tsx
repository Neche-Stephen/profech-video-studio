import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { colors } from "../brand";

/** Brand gradient with slowly drifting shapes, so static text never sits on a dead background. */
export const Background: React.FC<{ variant?: "dark" | "light" }> = ({ variant = "dark" }) => {
  const frame = useCurrentFrame();
  const drift = interpolate(frame, [0, 900], [0, 120]);
  const dark = variant === "dark";
  return (
    <AbsoluteFill
      style={{
        background: dark
          ? `linear-gradient(160deg, ${colors.primary} 0%, ${colors.secondary} 100%)`
          : `linear-gradient(160deg, ${colors.light} 0%, #FFFFFF 100%)`,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          width: 900,
          height: 900,
          borderRadius: "50%",
          right: -380 + drift,
          top: -300 + drift / 2,
          background: colors.accent,
          opacity: dark ? 0.08 : 0.12,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 700,
          height: 700,
          borderRadius: "50%",
          left: -320 - drift / 2,
          bottom: -260 + drift,
          background: colors.success,
          opacity: dark ? 0.07 : 0.1,
        }}
      />
    </AbsoluteFill>
  );
};
