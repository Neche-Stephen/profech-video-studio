import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";
import brandJson from "../public/brand/brand.json";

export const brand = brandJson;
export type CallToActionKey = keyof typeof brand.callsToAction;

export const colors = brand.colors;
/** Each role gets its own font family name, so weights never depend on CSS font-weight. */
export const fonts = {
  heading: `"Brand Heading", "${brand.fonts.heading.family}", sans-serif`,
  subheading: `"Brand Subheading", "${brand.fonts.subheading.family}", sans-serif`,
  body: `"Brand Body", "${brand.fonts.body.family}", sans-serif`,
};
const ROLE_FAMILIES = { heading: "Brand Heading", subheading: "Brand Subheading", body: "Brand Body" } as const;

let loaded: Promise<unknown> | null = null;
export const loadBrandFonts = () => {
  loaded ??= Promise.all(
    (Object.keys(ROLE_FAMILIES) as (keyof typeof ROLE_FAMILIES)[]).map((role) =>
      loadFont({ family: ROLE_FAMILIES[role], url: staticFile(brand.fonts[role].file) }),
    ),
  );
  return loaded;
};

/** Strips the "TODO: " marker from placeholder values so renders still look right. */
export const ctaValue = (key: CallToActionKey) => brand.callsToAction[key].value.replace(/^TODO:\s*/, "");
