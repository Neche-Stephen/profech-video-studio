import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
export const PUBLIC = join(ROOT, "public");
export const VIDEOS = join(ROOT, "videos");

export const videoDir = (id: string) => join(VIDEOS, id);
export const scriptPath = (id: string) => join(videoDir(id), "script.json");
export const renderPath = (id: string) => join(videoDir(id), "video.mp4");
export const postCopyPath = (id: string) => join(videoDir(id), "post-copy.md");
export const voiceoverPath = (id: string) => join(PUBLIC, "voiceovers", `${id}.mp3`);
export const captionsPath = (id: string) => join(PUBLIC, "voiceovers", `${id}.captions.json`);
