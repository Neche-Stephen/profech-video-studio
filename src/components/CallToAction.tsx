import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { brand, colors, ctaValue, fonts, type CallToActionKey } from "../brand";
import { Background } from "./Background";

const ICONS: Record<CallToActionKey, string> = { whatsapp: "💬", website: "🌐", demo: "📅", call: "📞" };

/** The closing card: logo, the chosen Call to Action and the tagline. */
export const CallToActionCard: React.FC<{ cta: CallToActionKey }> = ({ cta }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 12 } });
  const button = spring({ frame: frame - 10, fps, config: { damping: 12 } });
  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 70, padding: 90, paddingBottom: 300 }}>
        <Img src={staticFile(brand.logo)} style={{ width: 640, transform: `scale(${pop})` }} />
        <div
          style={{
            transform: `scale(${button})`,
            background: colors.accent,
            color: colors.textDark,
            borderRadius: 999,
            padding: "36px 64px",
            fontFamily: fonts.heading,
            fontSize: 56,
            textAlign: "center",
            boxShadow: "0 20px 50px rgba(0,0,0,0.3)",
          }}
        >
          {ICONS[cta]} {brand.callsToAction[cta].label}
        </div>
        <div
          style={{
            opacity: interpolate(frame, [18, 30], [0, 1], { extrapolateRight: "clamp" }),
            color: colors.text,
            fontFamily: fonts.heading,
            fontSize: 64,
            textAlign: "center",
          }}
        >
          {ctaValue(cta)}
        </div>
        <div
          style={{
            opacity: interpolate(frame, [26, 40], [0, 1], { extrapolateRight: "clamp" }),
            color: colors.light,
            fontFamily: fonts.body,
            fontSize: 40,
          }}
        >
          {brand.tagline}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
