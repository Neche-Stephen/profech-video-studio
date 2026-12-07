/**
 * Checks Scripts before rendering: valid shape, referenced files exist, narration fits the length.
 * Usage: npm run validate [-- <id> ...]   (no ids = every Video)
 */
import { existsSync } from "node:fs";
import { estimateNarrationSeconds, listVideoIds, loadScript, missingFiles } from "./lib/scripts";
import { voiceoverPath } from "./lib/paths";
import type { Script } from "../src/schema";

export const problems = (s: Script): { errors: string[]; warnings: string[] } => {
  const errors: string[] = [];
  const warnings: string[] = [];
  for (const f of missingFiles(s)) errors.push(`missing file public/${f}`);
  if (s.audioMode === "ai-voiceover" && !s.narration) errors.push("ai-voiceover needs `narration`");
  if (s.audioMode === "own-voiceover" && !existsSync(voiceoverPath(s.id)))
    warnings.push(`no recording yet: attach it and run \`npm run voiceover -- ${s.id} --file <path>\``);
  if (s.narration && s.audioMode !== "music-only") {
    const secs = estimateNarrationSeconds(s.narration);
    if (secs > 28) errors.push(`narration is about ${secs.toFixed(0)}s; Videos must stay at or under 30s`);
  }
  if (s.audioMode === "music-only" && !s.musicTrack) warnings.push("music-only with no musicTrack: Music-Free render (silent)");
  return { errors, warnings };
};

if (process.argv[1]?.endsWith("validate.ts")) {
  const ids = process.argv.slice(2).length ? process.argv.slice(2) : listVideoIds();
  let failed = false;
  for (const id of ids) {
    try {
      const { errors, warnings } = problems(loadScript(id));
      if (errors.length) failed = true;
      console.log(`${errors.length ? "✗" : "✓"} ${id}`);
      for (const e of errors) console.log(`    error: ${e}`);
      for (const w of warnings) console.log(`    note:  ${w}`);
    } catch (e) {
      failed = true;
      console.log(`✗ ${id}\n    ${(e as Error).message}`);
    }
  }
  if (!ids.length) console.log("No Videos yet. Create videos/<id>/script.json.");
  process.exit(failed ? 1 : 0);
}
