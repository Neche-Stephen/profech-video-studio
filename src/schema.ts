import { z } from "zod";

/**
 * A Script is the complete written specification of one Video (see CONTEXT.md).
 * It lives at videos/<id>/script.json and a Video is always re-rendered from it.
 *
 * Text fields support *emphasis*: words wrapped in asterisks are highlighted in the accent colour.
 */

/** A path relative to public/, e.g. "media/team-photo.jpg" or "portfolio/greenfield/phone.mp4". */
const publicPath = z.string().min(1);

export const STATUSES = ["draft", "in-review", "approved", "rejected", "posted"] as const;
export const AUDIO_MODES = ["music-only", "ai-voiceover", "own-voiceover"] as const;
export const CALLS_TO_ACTION = ["whatsapp", "website", "demo", "call"] as const;

const content = {
  "portfolio-showcase": z.object({
    schoolName: z.string(),
    location: z.string().optional(),
    hook: z.string(),
    /** Portfolio Recording to show in the phone frame, e.g. "portfolio/greenfield-academy/phone.mp4". */
    recording: publicPath,
    /** Short callouts shown one after another over the recording. */
    callouts: z.array(z.string()).min(1).max(5),
  }),
  "pain-point": z.object({
    hook: z.string(),
    pains: z.array(z.string()).min(1).max(4),
    solution: z.string(),
    proofLine: z.string().optional(),
  }),
  "tips-stats": z.object({
    title: z.string(),
    items: z
      .array(z.object({ big: z.string().optional(), text: z.string() }))
      .min(2)
      .max(5),
    source: z.string().optional(),
  }),
  "talking-head": z.object({
    /** Photo or video of the speaker, e.g. "media/ceo-office.mp4". */
    media: publicPath,
    name: z.string(),
    role: z.string(),
    headline: z.string().optional(),
  }),
  "feature-spotlight": z.object({
    kind: z.enum(["service", "site-section"]),
    feature: z.string(),
    hook: z.string(),
    points: z.array(z.string()).min(1).max(4),
    /** Optional screenshot or recording shown in a phone frame. */
    media: publicPath.optional(),
  }),
  "before-after": z.object({
    schoolName: z.string(),
    before: z.object({ label: z.string(), points: z.array(z.string()).min(1).max(3), media: publicPath.optional() }),
    after: z.object({ label: z.string(), points: z.array(z.string()).min(1).max(3), media: publicPath.optional() }),
    punchline: z.string(),
  }),
  "myth-fact": z.object({
    pairs: z.array(z.object({ myth: z.string(), fact: z.string() })).min(1).max(3),
  }),
  "seasonal-promo": z.object({
    occasion: z.string(),
    headline: z.string(),
    offer: z.string().optional(),
    /** ISO date (YYYY-MM-DD) the offer ends. Shown as "Ends 15 January". */
    deadline: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    points: z.array(z.string()).max(4).default([]),
  }),
} as const;

export type TemplateName = keyof typeof content;
export const TEMPLATE_NAMES = Object.keys(content) as TemplateName[];

const base = {
  id: z.string().regex(/^[a-z0-9-]+$/, "lowercase letters, numbers and dashes only"),
  topic: z.string(),
  status: z.enum(STATUSES),
  audioMode: z.enum(AUDIO_MODES),
  /** File name in public/music (see public/music/library.json), or null for a Music-Free render. */
  musicTrack: z.string().nullable(),
  callToAction: z.enum(CALLS_TO_ACTION),
  /** Spoken narration. Required for ai-voiceover; for own-voiceover it is the intended script for the recording. */
  narration: z.string().optional(),
  /** Length to aim for in seconds when there is no voiceover. Voiceover length wins if it's longer. */
  targetSeconds: z.number().min(15).max(30).default(20),
  /** Review history: what was asked for at each revision. */
  reviewNotes: z.array(z.string()).default([]),
};

const variant = <T extends TemplateName>(name: T) =>
  z.object({ ...base, template: z.literal(name), content: content[name] });

export const ScriptSchema = z.discriminatedUnion("template", [
  variant("portfolio-showcase"),
  variant("pain-point"),
  variant("tips-stats"),
  variant("talking-head"),
  variant("feature-spotlight"),
  variant("before-after"),
  variant("myth-fact"),
  variant("seasonal-promo"),
]);

export type Script = z.infer<typeof ScriptSchema>;
export type ScriptOf<T extends TemplateName> = Extract<Script, { template: T }>;

/** A word with timing, as produced by the captions step (matches @remotion/captions Caption). */
export const CaptionSchema = z.object({
  text: z.string(),
  startMs: z.number(),
  endMs: z.number(),
  timestampMs: z.number().nullable(),
  confidence: z.number().nullable(),
});

export const VideoPropsSchema = z.object({
  script: ScriptSchema,
  /** Filled in by calculateMetadata; leave empty. */
  voiceover: z
    .object({ src: z.string(), durationSec: z.number(), captions: z.array(CaptionSchema).nullable() })
    .nullable()
    .default(null),
});

export type VideoProps = z.infer<typeof VideoPropsSchema>;

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
/** The Call to Action end card always lasts this long. */
export const CTA_SECONDS = 3.5;
