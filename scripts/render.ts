/**
 * Renders Videos from their Scripts and delivers them for Review.
 *   npm run render -- <id> [<id> ...]   render these Videos
 *   npm run render -- --drafts          render every Video whose Status is draft
 * Options: --no-upload (skip Google Drive), --preview (fast low-quality render, Status unchanged)
 * For each Video: validate → voiceover (AI, if missing) → captions (if missing) → render
 * → videos/<id>/video.mp4 → Status in-review → upload to Drive (if configured).
 */
import { existsSync } from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { join } from "node:path";
import { findBrowserExecutable } from "./lib/browser";
import { ROOT, PUBLIC, captionsPath, renderPath, voiceoverPath } from "./lib/paths";
import { listVideoIds, loadScript, updateScript } from "./lib/scripts";
import { writeIndex } from "./index-videos";
import { problems } from "./validate";
import { makeVoiceover } from "./voiceover";
import { makeCaptions } from "./captions";
import { driveConfigured, uploadForReview } from "./upload-drive";

const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith("--")));
let ids = args.filter((a) => !a.startsWith("--"));
if (flags.has("--drafts")) ids = listVideoIds().filter((id) => loadScript(id).status === "draft");
if (!ids.length) {
  console.error("Usage: npm run render -- <id> [<id> ...] | --drafts   [--no-upload] [--preview]");
  process.exit(1);
}
const preview = flags.has("--preview");

// 1. Prepare every Video first so problems surface before the slow part.
const ready: string[] = [];
for (const id of ids) {
  try {
    const script = loadScript(id);
    const { errors, warnings } = problems(script);
    warnings.forEach((w) => console.log(`  note (${id}): ${w}`));
    if (errors.length) throw new Error(errors.join("; "));
    if (script.audioMode !== "music-only") {
      if (!existsSync(voiceoverPath(id))) {
        if (script.audioMode === "own-voiceover") throw new Error("waiting for your recording");
        await makeVoiceover(id);
      }
      if (!existsSync(captionsPath(id))) await makeCaptions(id);
    }
    ready.push(id);
  } catch (e) {
    console.error(`✗ ${id}: ${(e as Error).message}`);
  }
}
if (!ready.length) process.exit(1);

// 2. Bundle once, render each.
writeIndex();
console.log("Bundling…");
const serveUrl = await bundle({ entryPoint: join(ROOT, "src", "index.ts"), publicDir: PUBLIC });
const browserExecutable = findBrowserExecutable();
const failed: string[] = [];

for (const id of ready) {
  try {
    const script = loadScript(id);
    const inputProps = { script, voiceover: null };
    const composition = await selectComposition({ serveUrl, id, inputProps, browserExecutable });
    const output = preview ? join(ROOT, "out", `${id}-preview.mp4`) : renderPath(id);
    let last = -1;
    await renderMedia({
      serveUrl,
      composition,
      inputProps,
      codec: "h264",
      outputLocation: output,
      browserExecutable,
      crf: preview ? 30 : 18,
      scale: preview ? 0.5 : 1,
      // Settings Instagram/TikTok/WhatsApp all accept without re-compressing badly.
      pixelFormat: "yuv420p",
      audioBitrate: "192k",
      onProgress: ({ progress }) => {
        const pct = Math.floor(progress * 10) * 10;
        if (pct !== last) { last = pct; process.stdout.write(`\r  ${id}: ${pct}%`); }
      },
    });
    console.log(`\r✓ ${id}: ${output.replace(ROOT + "/", "").replace(ROOT + "\\", "")} (${(composition.durationInFrames / composition.fps).toFixed(1)}s)`);
    if (preview) continue;
    updateScript(id, { status: "in-review" });
    if (flags.has("--no-upload")) continue;
    if (driveConfigured()) await uploadForReview(id).catch((e) => console.error(`  Drive upload failed: ${e.message}`));
    else console.log("  (Google Drive not set up; skipped upload. See docs/setup-google-drive.md)");
  } catch (e) {
    failed.push(id);
    console.error(`\n✗ ${id}: ${(e as Error).message}`);
  }
}
process.exit(failed.length || ready.length < ids.length ? 1 : 0);
