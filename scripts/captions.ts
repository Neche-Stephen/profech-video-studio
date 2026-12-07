/**
 * Transcribes public/voiceovers/<id>.mp3 into word-timed Captions (public/voiceovers/<id>.captions.json).
 * TRANSCRIBE_PROVIDER picks the engine: "whisper-local" (default, free, runs on this machine) or "openai".
 * Usage: npm run captions -- <id>
 */
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import type { Caption } from "@remotion/captions";
import { downloadWhisperModel, installWhisperCpp, toCaptions, transcribe, type WhisperModel } from "@remotion/install-whisper-cpp";
import { openAiWhisperApiToCaptions } from "@remotion/openai-whisper";
import { env, requireEnv } from "./lib/env";
import { ffmpeg } from "./lib/ffmpeg";
import { ROOT, captionsPath, voiceoverPath } from "./lib/paths";
import { loadScript } from "./lib/scripts";

const WHISPER_DIR = join(ROOT, ".whisper");
const WHISPER_VERSION = "1.5.5";

const whisperLocal = async (audio: string, hint?: string): Promise<Caption[]> => {
  const model = (env("WHISPER_MODEL") ?? "medium.en") as WhisperModel;
  await installWhisperCpp({ to: WHISPER_DIR, version: WHISPER_VERSION, printOutput: false });
  await downloadWhisperModel({ model, folder: WHISPER_DIR, printOutput: false });
  const wav = join(tmpdir(), `captions-${Date.now()}.wav`);
  ffmpeg(["-i", audio, "-ar", "16000", "-ac", "1", wav]);
  try {
    const result = await transcribe({
      inputPath: wav,
      whisperPath: WHISPER_DIR,
      whisperCppVersion: WHISPER_VERSION,
      model,
      tokenLevelTimestamps: true,
      // The Script's narration tells Whisper how names like "Profech" are spelled.
      additionalArgs: hint ? [["--prompt", hint.slice(0, 600)]] : [],
    });
    return toCaptions({ whisperCppOutput: result }).captions;
  } finally {
    rmSync(wav, { force: true });
  }
};

const openai = async (audio: string, hint?: string): Promise<Caption[]> => {
  const key = requireEnv("OPENAI_API_KEY", "Add it to .env (laptop) or as a network secret for api.openai.com (cloud).");
  const { readFileSync } = await import("node:fs");
  const form = new FormData();
  form.append("file", new Blob([readFileSync(audio)], { type: "audio/mpeg" }), "voiceover.mp3");
  form.append("model", "whisper-1");
  form.append("response_format", "verbose_json");
  form.append("timestamp_granularities[]", "word");
  if (hint) form.append("prompt", hint.slice(0, 800));
  const res = await fetch("https://api.openai.com/v1/audio/transcriptions", {
    method: "POST",
    headers: { authorization: `Bearer ${key}` },
    body: form,
  });
  if (!res.ok) throw new Error(`OpenAI transcription failed (${res.status}): ${await res.text()}`);
  return openAiWhisperApiToCaptions({ transcription: await res.json() }).captions;
};

const PROVIDERS: Record<string, (audio: string, hint?: string) => Promise<Caption[]>> = { "whisper-local": whisperLocal, openai };

export const makeCaptions = async (id: string) => {
  const script = loadScript(id);
  const audio = voiceoverPath(id);
  if (!existsSync(audio)) throw new Error(`No voiceover at public/voiceovers/${id}.mp3. Run \`npm run voiceover -- ${id}\` first.`);
  const name = env("TRANSCRIBE_PROVIDER") ?? "whisper-local";
  const provider = PROVIDERS[name];
  if (!provider) throw new Error(`Unknown TRANSCRIBE_PROVIDER "${name}". Options: ${Object.keys(PROVIDERS).join(", ")}.`);
  console.log(`Transcribing with ${name}…`);
  const captions = await provider(audio, script.narration);
  mkdirSync(join(ROOT, "public", "voiceovers"), { recursive: true });
  writeFileSync(captionsPath(id), JSON.stringify(captions, null, 1));
  console.log(`Captions saved: public/voiceovers/${id}.captions.json (${captions.length} words). Check spellings of names before rendering.`);
};

if (process.argv[1]?.endsWith("captions.ts")) {
  const [id] = process.argv.slice(2);
  if (!id) {
    console.error("Usage: npm run captions -- <id>");
    process.exit(1);
  }
  makeCaptions(id).catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
}
