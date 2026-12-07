import { writeFileSync } from "node:fs";
import { env, requireEnv } from "./env";

/**
 * AI Voiceover providers. The provider is not decided yet (see CONTEXT.md), so each one
 * sits behind the same function and TTS_PROVIDER picks which runs.
 * To add one: write a function with this signature and register it in PROVIDERS.
 */
type Provider = (text: string, outFile: string) => Promise<void>;

const save = async (res: Response, outFile: string) => {
  if (!res.ok) throw new Error(`TTS request failed (${res.status}): ${await res.text()}`);
  writeFileSync(outFile, Buffer.from(await res.arrayBuffer()));
};

const elevenlabs: Provider = async (text, outFile) => {
  const key = requireEnv("ELEVENLABS_API_KEY", "Add it to .env (laptop) or as a network secret for api.elevenlabs.io (cloud).");
  const voice = requireEnv("ELEVENLABS_VOICE_ID", "Pick a Nigerian-accented voice in the ElevenLabs Voice Library and put its id in .env.");
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=mp3_44100_128`, {
    method: "POST",
    headers: { "xi-api-key": key, "content-type": "application/json" },
    body: JSON.stringify({ text, model_id: env("ELEVENLABS_MODEL") ?? "eleven_multilingual_v2" }),
  });
  await save(res, outFile);
};

const openai: Provider = async (text, outFile) => {
  const key = requireEnv("OPENAI_API_KEY", "Add it to .env (laptop) or as a network secret for api.openai.com (cloud).");
  const res = await fetch("https://api.openai.com/v1/audio/speech", {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({
      model: env("OPENAI_TTS_MODEL") ?? "gpt-4o-mini-tts",
      voice: env("OPENAI_TTS_VOICE") ?? "sage",
      input: text,
      instructions: "Warm, confident Nigerian English speaker addressing school owners. Natural pace.",
      response_format: "mp3",
    }),
  });
  await save(res, outFile);
};

const PROVIDERS: Record<string, Provider> = { elevenlabs, openai };

export const synthesise = async (text: string, outFile: string) => {
  const name = env("TTS_PROVIDER");
  if (!name) throw new Error(`No AI Voiceover provider chosen. Set TTS_PROVIDER in .env to one of: ${Object.keys(PROVIDERS).join(", ")}.`);
  const provider = PROVIDERS[name];
  if (!provider) throw new Error(`Unknown TTS_PROVIDER "${name}". Options: ${Object.keys(PROVIDERS).join(", ")}.`);
  await provider(text, outFile);
  return name;
};
