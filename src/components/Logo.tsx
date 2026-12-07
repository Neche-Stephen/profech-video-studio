import React from "react";
import { Img, staticFile } from "remotion";
import { brand } from "../brand";

/** Small logo in the top-left corner, inside the platform-safe area. */
export const LogoBug: React.FC = () => (
  <Img
    src={staticFile(brand.logo)}
    style={{ position: "absolute", top: 110, left: 70, height: 72, opacity: 0.95 }}
  />
);
