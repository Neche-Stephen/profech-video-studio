import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ScriptSchema, STATUSES, type Script } from "../../src/schema";
import { PUBLIC, VIDEOS, scriptPath } from "./paths";

export type Status = (typeof STATUSES)[number];

export const listVideoIds = () =>
  existsSync(VIDEOS)
    ? readdirSync(VIDEOS, { withFileTypes: true })
        .filter((d) => d.isDirectory() && existsSync(scriptPath(d.name)))
        .map((d) => d.name)
        .sort()
    : [];

export const readScriptRaw = (id: string): Record<string, unknown> => {
  const file = scriptPath(id);
  if (!existsSync(file)) throw new Error(`No Script at videos/${id}/script.json`);
  return JSON.parse(readFileSync(file, "utf8"));
};

export const loadScript = (id: string): Script => {
  const parsed = ScriptSchema.safeParse(readScriptRaw(id));
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `  - ${i.path.join(".") || "(root)"}: ${i.message}`).join("\n");
    throw new Error(`videos/${id}/script.json is not a valid Script:\n${issues}`);
  }
  if (parsed.data.id !== id) throw new Error(`videos/${id}/script.json has id "${parsed.data.id}"; it must match its folder name.`);
  return parsed.data;
};

/** Updates fields in script.json without reformatting the rest of the Script. */
export const updateScript = (id: string, patch: Record<string, unknown>) => {
  const raw = { ...readScriptRaw(id), ...patch };
  writeFileSync(scriptPath(id), JSON.stringify(raw, null, 2) + "\n");
};

/** Public-folder files a Script points at, so we can check they exist before rendering. */
export const referencedFiles = (s: Script): string[] => {
  const files: (string | undefined)[] = [];
  if (s.musicTrack) files.push(`music/${s.musicTrack}`);
  switch (s.template) {
    case "portfolio-showcase": files.push(s.content.recording); break;
    case "talking-head": files.push(s.content.media); break;
    case "feature-spotlight": files.push(s.content.media); break;
    case "before-after": files.push(s.content.before.media, s.content.after.media); break;
    default: break;
  }
  return files.filter((f): f is string => Boolean(f));
};

export const missingFiles = (s: Script) => referencedFiles(s).filter((f) => !existsSync(join(PUBLIC, f)));

/** Rough speaking time for Nigerian English narration (about 2.5 words per second). */
export const estimateNarrationSeconds = (text: string) => text.split(/\s+/).filter(Boolean).length / 2.5;
