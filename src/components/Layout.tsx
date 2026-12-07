import React from "react";
import { colors, fonts } from "../brand";

/**
 * Content area that stays clear of the platforms' UI: top bar, the right-hand
 * action buttons and the bottom caption/description area (where our Captions sit).
 */
export const SafeArea: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; justify?: React.CSSProperties["justifyContent"] }> = ({
  children,
  style,
  justify = "center",
}) => (
  <div
    style={{
      position: "absolute",
      top: 230,
      bottom: 680,
      left: 80,
      right: 140,
      display: "flex",
      flexDirection: "column",
      justifyContent: justify,
      gap: 40,
      color: colors.text,
      fontFamily: fonts.body,
      ...style,
    }}
  >
    {children}
  </div>
);

export const headingStyle: React.CSSProperties = { fontFamily: fonts.heading, fontSize: 92, lineHeight: 1.08 };
export const subheadingStyle: React.CSSProperties = { fontFamily: fonts.subheading, fontSize: 58, lineHeight: 1.2 };
export const bodyStyle: React.CSSProperties = { fontFamily: fonts.body, fontSize: 48, lineHeight: 1.3 };

export const Pill: React.FC<{ children: React.ReactNode; color?: string; textColor?: string }> = ({
  children,
  color = colors.accent,
  textColor = colors.textDark,
}) => (
  <div
    style={{
      alignSelf: "flex-start",
      background: color,
      color: textColor,
      fontFamily: fonts.subheading,
      fontSize: 38,
      borderRadius: 999,
      padding: "12px 34px",
      textTransform: "uppercase",
      letterSpacing: 2,
    }}
  >
    {children}
  </div>
);
