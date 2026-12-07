import { CTA_SECONDS, FPS } from "../schema";

export type Slot = { from: number; durationInFrames: number };

/** Splits the frames before the Call to Action into slots proportional to the given weights. */
export const splitTimeline = (totalFrames: number, weights: number[]): Slot[] => {
  const available = totalFrames - Math.round(CTA_SECONDS * FPS);
  const sum = weights.reduce((a, b) => a + b, 0);
  let from = 0;
  return weights.map((w, i) => {
    const durationInFrames =
      i === weights.length - 1 ? available - from : Math.max(1, Math.round((available * w) / sum));
    const slot = { from, durationInFrames };
    from += durationInFrames;
    return slot;
  });
};

export const ctaStart = (totalFrames: number) => totalFrames - Math.round(CTA_SECONDS * FPS);
