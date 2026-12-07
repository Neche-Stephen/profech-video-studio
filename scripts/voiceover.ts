/**
 * Produces public/voiceovers/<id>.mp3 for a Video.
 *   AI Voiceover:   npm run voiceover -- <id>                 (speaks the Script's narration)
 *   Own Voiceover:  npm run voiceover -- <id> --file <path>   (any audio/video file you recorded)
 * Either way the audio is cleaned up: mono, loudness-normalised for phones, silence trimmed at the ends.
 */
import { mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";
import { ffmpeg, durationSeconds } from "./lib/ffmpeg";
import { voiceoverPath } from "./lib/paths";
import { loadScript } from "./lib/scripts";
import { synthesise } from "./lib/tts";

const CLEAN = [
  "-af",
  "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-16:TP=-1.5:LRA=11",
  "-ac", "1", "-ar", "44100", "-b:a", "160k",
];

export const makeVoiceover = async (id: string, file?: string) => {
  const script = loadScript(id);
  const out = voiceoverPath(id);
  mkdirSync(dirname(out), { recursive: true });
  let source = file;
  if (!source) {
    if (script.audioMode !== "ai-voiceover") throw new Error(`${id} is ${script.audioMode}; attach the recording and pass --file <path>.`);
    if (!script.narration) throw new Error(`${id} has no narration to speak.`);
    source = join(tmpdir(), `${id}-tts.mp3`);
    const provider = await synthesise(script.narration, source);
    console.log(`Generated AI Voiceover with ${provider}.`);
  }
  ffmpeg(["-i", source, "-vn", ...CLEAN, out]);
  if (!file) rmSync(source, { force: true });
  // Captions belong to the old audio; drop them so they get regenerated.
  rmSync(out.replace(/\.mp3$/, ".captions.json"), { force: true });
  const secs = durationSeconds(out);
  console.log(`Voiceover saved: public/voiceovers/${id}.mp3 (${secs.toFixed(1)}s)`);
  if (secs > 29.4) console.warn(`⚠ ${secs.toFixed(1)}s is over the 30s limit once the end card is added. Shorten the narration.`);
  return out;
};

if (process.argv[1]?.endsWith("voiceover.ts")) {
  const [id, flag, file] = process.argv.slice(2);
  if (!id) {
    console.error("Usage: npm run voiceover -- <id> [--file <recording>]");
    process.exit(1);
  }
  makeVoiceover(id, flag === "--file" ? file : undefined).catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
}
